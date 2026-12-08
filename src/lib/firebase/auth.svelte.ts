/**
 * Reactive auth state, as a rune-backed singleton.
 *
 * `.svelte.ts` lets us use runes outside a component. Consumers import
 * `auth` and read its fields directly in markup — the object is deeply
 * reactive, so mutating a property re-renders readers.
 *
 * Access is by invitation. A person needs an email account, a verified
 * address and an entry in the `allowlist` collection (see firestore.rules).
 * Anonymous sign-in is off in the Firebase Console. An anonymous session left
 * over from before that is still read here, so its data can be moved into an
 * account: `createAccount` links a credential to it (same uid, so nothing
 * moves) and `signIn` copies it across.
 */
import {
	createUserWithEmailAndPassword,
	deleteUser,
	EmailAuthProvider,
	linkWithCredential,
	reauthenticateWithCredential,
	onAuthStateChanged,
	reload,
	sendEmailVerification,
	sendPasswordResetEmail,
	signInWithEmailAndPassword,
	signOut,
	type User
} from 'firebase/auth';
import { doc, onSnapshot, type Unsubscribe } from 'firebase/firestore';
import { FirebaseError } from 'firebase/app';

import { getFirebase } from './client';
import { deleteUserData, importUserData, readUserData } from './migrate';

export const auth = $state<{
	user: User | null;
	loading: boolean;
	error: string | null;
	/**
	 * Mirrored from `user`: the User object is a class instance (not deeply
	 * reactive) and is mutated in place by linking and `reload()`, so these
	 * are what markup should read.
	 */
	isAnonymous: boolean;
	email: string | null;
	emailVerified: boolean;
	/** Whether the signed-in address has an allowlist entry. Null until known. */
	approved: boolean | null;
	approvalError: string | null;
}>({
	user: null,
	loading: true,
	error: null,
	isAnonymous: true,
	email: null,
	emailVerified: false,
	approved: null,
	approvalError: null
});

function sync(user: User | null): void {
	auth.user = user;
	auth.isAnonymous = user?.isAnonymous ?? true;
	auth.email = user?.email ?? null;
	auth.emailVerified = user?.emailVerified ?? false;
	watchApproval(user);
}

let watchedEmail: string | null = null;
let stopWatching: Unsubscribe | null = null;

/**
 * Follow the allowlist entry for the signed-in address. A live listener, so a
 * grant or revocation shows without a reload. Offline it answers from cache.
 */
function watchApproval(user: User | null): void {
	const email = user && !user.isAnonymous ? user.email : null;
	if (email === watchedEmail) return;
	watchedEmail = email;
	stopWatching?.();
	stopWatching = null;
	auth.approved = null;
	auth.approvalError = null;
	if (!email) return;

	stopWatching = onSnapshot(
		doc(getFirebase().db, 'allowlist', email),
		(snapshot) => {
			// A cache miss while offline says nothing about the entry itself.
			if (snapshot.metadata.fromCache && !snapshot.exists()) return;
			auth.approved = snapshot.exists();
			auth.approvalError = null;
		},
		(error) => {
			auth.approvalError = describe(error);
		}
	);
}

let started = false;

/**
 * Begin watching auth state. Nobody is signed in on first visit, and the
 * gate asks them to sign in or create an account.
 */
export function initAuth(): void {
	if (started) return;
	started = true;

	try {
		const { auth: firebaseAuth } = getFirebase();

		onAuthStateChanged(
			firebaseAuth,
			(user) => {
				sync(user);
				auth.loading = false;
			},
			(error) => {
				auth.error = describe(error);
				auth.loading = false;
			}
		);
	} catch (error) {
		auth.error = describe(error);
		auth.loading = false;
	}
}

/** Language for Firebase's emails (verification, password reset). */
export function setAuthLanguage(locale: string): void {
	getFirebase().auth.languageCode = locale;
}

/** Addresses are stored and matched in lowercase, as the allowlist entries are. */
function normaliseEmail(email: string): string {
	return email.trim().toLowerCase();
}

/**
 * Create an account. An anonymous session is linked instead of replaced, so
 * its uid and any data logged on this device carry over.
 */
export async function createAccount(email: string, password: string): Promise<void> {
	const { auth: firebaseAuth } = getFirebase();
	const address = normaliseEmail(email);
	const current = firebaseAuth.currentUser;

	const user = current
		? (await linkWithCredential(current, EmailAuthProvider.credential(address, password))).user
		: (await createUserWithEmailAndPassword(firebaseAuth, address, password)).user;
	sync(user);
	// Best effort: the account works either way, and there's a resend button.
	await sendEmailVerification(user).catch(() => {});
}

/**
 * Sign in to an existing account. Anything logged anonymously on this device
 * is copied into it; returns how much was copied.
 */
export async function signIn(
	email: string,
	password: string,
	onCopyError: (error: Error) => void
): Promise<{ sets: number; exercises: number }> {
	const { auth: firebaseAuth } = getFirebase();
	const previous = firebaseAuth.currentUser;

	// Must be read before switching: afterwards the rules deny access to it.
	const pending = previous?.isAnonymous ? await readUserData(previous.uid) : null;

	const { user } = await signInWithEmailAndPassword(
		firebaseAuth,
		normaliseEmail(email),
		password
	);
	sync(user);

	if (!pending || (pending.workouts.length === 0 && pending.exercises.length === 0)) {
		return { sets: 0, exercises: 0 };
	}
	return importUserData(user.uid, pending, onCopyError);
}

export async function resetPassword(email: string): Promise<void> {
	const { auth: firebaseAuth } = getFirebase();
	await sendPasswordResetEmail(firebaseAuth, normaliseEmail(email));
}

export async function resendVerification(): Promise<void> {
	const user = getFirebase().auth.currentUser;
	if (user) await sendEmailVerification(user);
}

/**
 * Re-check whether access has been granted: pick up a verification, then
 * refresh the ID token, because the rules read `email_verified` from the
 * token and `reload()` alone doesn't update it.
 */
export async function recheckAccess(): Promise<void> {
	const user = getFirebase().auth.currentUser;
	if (!user) return;
	await reload(user);
	if (!user.isAnonymous) await user.getIdToken(true);
	watchedEmail = null;
	sync(user);
}

/**
 * Permanently delete the current user: all their Firestore data, then the
 * auth account. `onAuthStateChanged` then sees no user and the gate takes over.
 *
 * Email accounts must re-enter their password first. Firebase refuses to
 * delete an account without a recent sign-in, and asking up front avoids
 * deleting the data and then failing on the account.
 */
export async function deleteAccount(password?: string): Promise<void> {
	const { auth: firebaseAuth } = getFirebase();
	const user = firebaseAuth.currentUser;
	if (!user) throw new Error('Not signed in.');

	if (!user.isAnonymous) {
		if (!user.email || !password) throw new Error('Password required.');
		await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
	}

	// Data first: once the account is gone the rules lock everyone out of it.
	await deleteUserData(user.uid);
	await deleteUser(user);
}

export async function signOutUser(): Promise<void> {
	const { auth: firebaseAuth } = getFirebase();
	await signOut(firebaseAuth);
}

/** Firebase Auth error code without the `auth/` prefix, if it is one. */
export function authErrorCode(error: unknown): string | null {
	return error instanceof FirebaseError ? error.code.replace(/^auth\//, '') : null;
}

function describe(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}
