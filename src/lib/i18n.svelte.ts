/**
 * UI translations and the reactive current locale.
 *
 * Deliberately tiny: two languages and one page don't justify an i18n
 * library. `en` defines the shape of the message catalogue and `de` is typed
 * against it, so a missing German string is a type error in `npm run check`.
 *
 * The chosen locale is remembered in localStorage (per device, not synced).
 * First visit falls back to the browser's language.
 *
 * The 12/24-hour clock is a separate preference: `auto` follows the locale's
 * convention, otherwise it overrides it. Format times with `i18n.timeStyle`
 * rather than a bare `timeStyle: 'short'` so the override applies.
 */

export const LOCALES = ['en', 'de'] as const;
export type Locale = (typeof LOCALES)[number];

export const TIME_FORMATS = ['auto', '12', '24'] as const;
export type TimeFormat = (typeof TIME_FORMATS)[number];

/** Which weekday starts a calendar week. Matches `Date.getDay()`: 0 is Sunday. */
export const FIRST_DAYS = ['auto', 'mon', 'sun'] as const;
export type FirstDayPreference = (typeof FIRST_DAYS)[number];
export type WeekStart = 0 | 1;

const FIRST_DAY_BY_LOCALE: Record<Locale, WeekStart> = { en: 0, de: 1 };

const en = {
	appTitle: 'PupsFit',
	appDescription: 'A simple offline-capable workout log.',
	language: 'Language',
	timeFormat: 'Time format',
	timeFormatAuto: 'Auto',
	timeFormatAutoHint: 'Follow the language',
	weekStart: 'Week starts on',
	weekStartAuto: 'Auto',
	weekStartAutoHint: 'Follow the language',
	offline: 'Offline — changes sync when you reconnect',
	authFailed: 'Auth failed.',
	authHint:
		'If this says the sign-in method is disabled, enable Email/Password under Firebase Console → Authentication → Sign-in method.',
	signingIn: 'Signing in…',
	logSet: 'Log a set',
	locker: 'Locker',
	lockerSave: 'Save',
	lockerClear: 'Clear',
	lockerChange: (n: number) => `Locker ${n}, tap to change`,
	exercise: 'Exercise',
	weightKg: 'Weight (kg)',
	reps: 'Reps',
	saving: 'Saving…',
	addSet: 'Add set',
	todaysSets: "Today's sets",
	noSetsToday: 'Nothing logged today yet. Add your first set above.',
	otherDayHint: 'Sets for other days show up on each exercise’s history page.',
	delete: 'Delete',
	deleteSet: (exercise: string) => `Delete ${exercise} set`,
	edit: 'Edit',
	editSet: (exercise: string) => `Edit ${exercise} set`,
	saveChanges: 'Save changes',
	syncing: 'syncing…',
	pickerPlaceholder: 'Search or add a machine or exercise',
	pickerAdd: (name: string) => `Add “${name}”`,
	pickerEmpty: 'Type to add an exercise',
	pickerNoMatch: 'No matching exercise',
	pickerShow: 'Show exercises',
	pickerHide: 'Hide exercises',
	pickerRecent: 'Recent',
	pickerMachines: 'Machines',
	pickerExercises: 'Exercises',
	tabLog: 'Log',
	account: 'Account',
	accountGuestTitle: 'Request access',
	accountGuestBody:
		'This app is invite-only. Create an account with your email and confirm the address. You can use the app once the owner has approved it.',
	checkingAccess: 'Checking your access…',
	awaitingApprovalTitle: 'Waiting for approval',
	awaitingApprovalBody:
		'Your email is confirmed, but this app is invite-only and your account hasn’t been approved yet. You’ll get access as soon as it has.',
	accessCheckFailed: 'Couldn’t check your access.',
	checkAgain: 'Check again',
	createAccount: 'Create account',
	signIn: 'Sign in',
	signOut: 'Sign out',
	email: 'Email',
	password: 'Password',
	passwordHint: 'At least 8 characters.',
	forgotPassword: 'Forgot password?',
	sendResetLink: 'Send reset link',
	backToSignIn: 'Back to sign in',
	resetSent: (email: string) => `If an account exists for ${email}, a reset link is on its way.`,
	working: 'One moment…',
	signedInAsEmail: 'Signed in as',
	verifyPending: 'Please confirm your email address — check your inbox for a link.',
	verifyResend: 'Resend email',
	verifySent: 'Sent. Check your inbox (and spam folder).',
	verifyDone: 'I’ve confirmed it',
	verified: 'Email confirmed',
	signInMergeNote: 'Sets logged on this device without an account will be copied into it.',
	copied: (sets: number) =>
		sets === 1 ? 'Copied 1 set from this device.' : `Copied ${sets} sets from this device.`,
	signOutNote: 'Signing out leaves the app on this device. Your data stays in your account.',
	authErrors: {
		'invalid-email': 'That email address doesn’t look right.',
		'email-already-in-use': 'There’s already an account with that email. Sign in instead.',
		'credential-already-in-use': 'There’s already an account with that email. Sign in instead.',
		'weak-password': 'Password is too weak — use at least 8 characters.',
		'invalid-credential': 'Email or password is incorrect.',
		'wrong-password': 'Email or password is incorrect.',
		'user-not-found': 'Email or password is incorrect.',
		'user-disabled': 'This account has been disabled.',
		'requires-recent-login': 'For your security, please enter your password again.',
		'too-many-requests': 'Too many attempts. Wait a moment and try again.',
		'network-request-failed': 'You’re offline. Connect to the internet and try again.',
		'operation-not-allowed':
			'Email sign-in isn’t enabled. In the Firebase Console, enable Email/Password under Authentication → Sign-in method.'
	} as Record<string, string>,
	authErrorGeneric: 'Something went wrong. Please try again.',
	deleteAccount: 'Delete account',
	deleteData: 'Delete my data',
	deleteAccountBody:
		'Permanently deletes your account and every set and exercise you’ve logged. This can’t be undone.',
	deleteDataBody:
		'Permanently deletes every set and exercise logged on this device. This can’t be undone.',
	deleteConfirmPassword: 'Enter your password to confirm',
	deleteConfirmWord: 'DELETE',
	deleteConfirmType: (word: string) => `Type ${word} to confirm`,
	deleteForever: 'Delete permanently',
	cancel: 'Cancel',
	deleted: 'Your account and data have been deleted.',
	dataDeleted: 'Your data has been deleted.',
	deleteNeedsOnline: 'You’re offline. Connect to the internet to delete your account.',
	privacyTitle: 'Privacy notice',
	privacyLink: 'Privacy notice',
	privacySignupNote: 'How we handle your data:',
	yourId: 'Your ID',
	yourIdHint: 'Quote this if you contact us about your data.',
	pickExercise: 'Pick an exercise above to see its progression.',
	viewOnGym80: 'View on gym80.de',
	historyTitle: 'Training history',
	exerciseCount: (n: number) => (n === 1 ? '1 exercise' : `${n} exercises`),
	best: 'best',
	showSets: 'Show sets',
	hideSets: 'Hide sets',
	loadOlder: 'Load older',
	loading: 'Loading…',
	noTrainingDays: 'No training logged yet. Your sessions will appear here by date.',
	date: 'Date',
	today: 'Today',
	back: 'Back',
	viewHistory: (exercise: string) => `View history for ${exercise}`,
	progress: 'Progress',
	history: 'History',
	metricE1rm: 'Est. 1RM',
	metricWeight: 'Top weight',
	metricVolume: 'Volume',
	metricHint: {
		e1rm: 'Estimated one-rep max per day (Epley formula). Most reliable for sets under ~10 reps.',
		weight: 'Heaviest set per day.',
		volume: 'Total weight × reps per day.'
	},
	bestWeight: 'Heaviest set',
	bestE1rm: 'Best est. 1RM',
	totalSets: 'Sets logged',
	lastSession: 'Last session',
	noHistory: 'No sets logged for this exercise yet.',
	oneSession: 'Log another session to see your progression.',
	personalBest: 'PB',
	personalBestLong: 'Personal best',
	setCount: (n: number) => (n === 1 ? '1 set' : `${n} sets`),
	inSessions: (n: number) => (n === 1 ? 'in 1 session' : `in ${n} sessions`),
	chartLabel: (exercise: string, metric: string) => `${metric} over time for ${exercise}`,
	installTitle: 'Install PupsFit',
	installBody: 'Open it from your home screen like an app — full screen, and it works offline.',
	installButton: 'Install',
	// {share} is replaced by the Share icon and label.
	installIosSteps: 'Tap {share} in Safari, then “Add to Home Screen”.',
	installIosShare: 'Share',
	installIosOther: 'To install it, open this page in Safari, tap Share, then “Add to Home Screen”.',
	dismiss: 'Dismiss',
	viewList: 'List',
	viewCalendar: 'Calendar',
	previousMonth: 'Previous month',
	nextMonth: 'Next month',
	calendarHint: 'Tap a day to see what you trained.',
	noTrainingOnDay: 'No training logged on this day.'
};

type Messages = typeof en;

const de: Messages = {
	appTitle: 'PupsFit',
	appDescription: 'Ein einfaches, offline-fähiges Trainingstagebuch.',
	language: 'Sprache',
	timeFormat: 'Uhrzeitformat',
	timeFormatAuto: 'Auto',
	timeFormatAutoHint: 'Wie die Sprache',
	weekStart: 'Woche beginnt am',
	weekStartAuto: 'Auto',
	weekStartAutoHint: 'Wie die Sprache',
	offline: 'Offline – Änderungen werden synchronisiert, sobald du wieder online bist',
	authFailed: 'Anmeldung fehlgeschlagen.',
	authHint:
		'Wenn hier steht, dass die Anmeldemethode deaktiviert ist, aktiviere „Email/Password“ unter Firebase Console → Authentication → Sign-in method.',
	signingIn: 'Anmeldung läuft…',
	logSet: 'Satz eintragen',
	locker: 'Spind',
	lockerSave: 'Speichern',
	lockerClear: 'Löschen',
	lockerChange: (n: number) => `Spind ${n}, zum Ändern tippen`,
	exercise: 'Übung',
	weightKg: 'Gewicht (kg)',
	reps: 'Wiederholungen',
	saving: 'Speichern…',
	addSet: 'Satz hinzufügen',
	todaysSets: 'Heutige Sätze',
	noSetsToday: 'Heute noch nichts eingetragen. Trag oben deinen ersten Satz ein.',
	otherDayHint: 'Sätze für andere Tage findest du im Verlauf der jeweiligen Übung.',
	delete: 'Löschen',
	deleteSet: (exercise: string) => `Satz „${exercise}“ löschen`,
	edit: 'Bearbeiten',
	editSet: (exercise: string) => `Satz „${exercise}“ bearbeiten`,
	saveChanges: 'Änderungen speichern',
	syncing: 'wird synchronisiert…',
	pickerPlaceholder: 'Gerät oder Übung suchen oder hinzufügen',
	pickerAdd: (name: string) => `„${name}“ hinzufügen`,
	pickerEmpty: 'Tippen, um eine Übung hinzuzufügen',
	pickerNoMatch: 'Keine passende Übung',
	pickerShow: 'Übungen anzeigen',
	pickerHide: 'Übungen ausblenden',
	pickerRecent: 'Zuletzt',
	pickerMachines: 'Geräte',
	pickerExercises: 'Übungen',
	tabLog: 'Eintragen',
	account: 'Konto',
	accountGuestTitle: 'Zugang anfragen',
	accountGuestBody:
		'Diese App ist nur auf Einladung nutzbar. Erstelle ein Konto mit deiner E-Mail-Adresse und bestätige sie. Du kannst die App nutzen, sobald der Betreiber dich freigegeben hat.',
	checkingAccess: 'Dein Zugang wird geprüft…',
	awaitingApprovalTitle: 'Warten auf Freigabe',
	awaitingApprovalBody:
		'Deine E-Mail-Adresse ist bestätigt, die App ist aber nur auf Einladung nutzbar und dein Konto wurde noch nicht freigegeben. Sobald das passiert ist, hast du Zugang.',
	accessCheckFailed: 'Dein Zugang konnte nicht geprüft werden.',
	checkAgain: 'Erneut prüfen',
	createAccount: 'Konto erstellen',
	signIn: 'Anmelden',
	signOut: 'Abmelden',
	email: 'E-Mail',
	password: 'Passwort',
	passwordHint: 'Mindestens 8 Zeichen.',
	forgotPassword: 'Passwort vergessen?',
	sendResetLink: 'Link zum Zurücksetzen senden',
	backToSignIn: 'Zurück zur Anmeldung',
	resetSent: (email: string) =>
		`Falls ein Konto für ${email} existiert, ist ein Link zum Zurücksetzen unterwegs.`,
	working: 'Einen Moment…',
	signedInAsEmail: 'Angemeldet als',
	verifyPending: 'Bitte bestätige deine E-Mail-Adresse – du findest einen Link in deinem Posteingang.',
	verifyResend: 'E-Mail erneut senden',
	verifySent: 'Gesendet. Schau in deinen Posteingang (und den Spam-Ordner).',
	verifyDone: 'Ich habe bestätigt',
	verified: 'E-Mail bestätigt',
	signInMergeNote: 'Sätze, die auf diesem Gerät ohne Konto eingetragen wurden, werden ins Konto übernommen.',
	copied: (sets: number) =>
		sets === 1 ? '1 Satz von diesem Gerät übernommen.' : `${sets} Sätze von diesem Gerät übernommen.`,
	signOutNote: 'Beim Abmelden verlässt du die App auf diesem Gerät. Deine Daten bleiben in deinem Konto.',
	authErrors: {
		'invalid-email': 'Diese E-Mail-Adresse sieht nicht richtig aus.',
		'email-already-in-use': 'Für diese E-Mail gibt es schon ein Konto. Melde dich stattdessen an.',
		'credential-already-in-use': 'Für diese E-Mail gibt es schon ein Konto. Melde dich stattdessen an.',
		'weak-password': 'Das Passwort ist zu schwach – verwende mindestens 8 Zeichen.',
		'invalid-credential': 'E-Mail oder Passwort ist falsch.',
		'wrong-password': 'E-Mail oder Passwort ist falsch.',
		'user-not-found': 'E-Mail oder Passwort ist falsch.',
		'user-disabled': 'Dieses Konto wurde deaktiviert.',
		'requires-recent-login': 'Bitte gib zu deiner Sicherheit dein Passwort erneut ein.',
		'too-many-requests': 'Zu viele Versuche. Warte kurz und versuche es erneut.',
		'network-request-failed': 'Du bist offline. Verbinde dich mit dem Internet und versuche es erneut.',
		'operation-not-allowed':
			'Die Anmeldung per E-Mail ist nicht aktiviert. Aktiviere in der Firebase Console unter Authentication → Sign-in method „Email/Password“.'
	} as Record<string, string>,
	authErrorGeneric: 'Etwas ist schiefgelaufen. Bitte versuche es erneut.',
	deleteAccount: 'Konto löschen',
	deleteData: 'Meine Daten löschen',
	deleteAccountBody:
		'Löscht dein Konto und alle eingetragenen Sätze und Übungen endgültig. Das lässt sich nicht rückgängig machen.',
	deleteDataBody:
		'Löscht alle auf diesem Gerät eingetragenen Sätze und Übungen endgültig. Das lässt sich nicht rückgängig machen.',
	deleteConfirmPassword: 'Gib zur Bestätigung dein Passwort ein',
	deleteConfirmWord: 'LÖSCHEN',
	deleteConfirmType: (word: string) => `Tippe ${word} zur Bestätigung`,
	deleteForever: 'Endgültig löschen',
	cancel: 'Abbrechen',
	deleted: 'Dein Konto und deine Daten wurden gelöscht.',
	dataDeleted: 'Deine Daten wurden gelöscht.',
	deleteNeedsOnline: 'Du bist offline. Verbinde dich mit dem Internet, um dein Konto zu löschen.',
	privacyTitle: 'Datenschutzerklärung',
	privacyLink: 'Datenschutz',
	privacySignupNote: 'So gehen wir mit deinen Daten um:',
	yourId: 'Deine Kennung',
	yourIdHint: 'Gib sie an, wenn du uns wegen deiner Daten kontaktierst.',
	pickExercise: 'Wähle oben eine Übung aus, um deinen Fortschritt zu sehen.',
	viewOnGym80: 'Auf gym80.de ansehen',
	historyTitle: 'Trainingsverlauf',
	exerciseCount: (n: number) => (n === 1 ? '1 Übung' : `${n} Übungen`),
	best: 'bester',
	showSets: 'Sätze anzeigen',
	hideSets: 'Sätze ausblenden',
	loadOlder: 'Ältere laden',
	loading: 'Wird geladen…',
	noTrainingDays: 'Noch kein Training eingetragen. Deine Einheiten erscheinen hier nach Datum.',
	date: 'Datum',
	today: 'Heute',
	back: 'Zurück',
	viewHistory: (exercise: string) => `Verlauf für ${exercise} anzeigen`,
	progress: 'Fortschritt',
	history: 'Verlauf',
	metricE1rm: 'Gesch. 1RM',
	metricWeight: 'Höchstgewicht',
	metricVolume: 'Volumen',
	metricHint: {
		e1rm: 'Geschätztes Einwiederholungsmaximum pro Tag (Epley-Formel). Am zuverlässigsten bei Sätzen unter ca. 10 Wiederholungen.',
		weight: 'Schwerster Satz pro Tag.',
		volume: 'Gesamtgewicht × Wiederholungen pro Tag.'
	},
	bestWeight: 'Schwerster Satz',
	bestE1rm: 'Bestes gesch. 1RM',
	totalSets: 'Sätze gesamt',
	lastSession: 'Letztes Training',
	noHistory: 'Für diese Übung wurden noch keine Sätze eingetragen.',
	oneSession: 'Trag ein weiteres Training ein, um deinen Fortschritt zu sehen.',
	personalBest: 'PB',
	personalBestLong: 'Persönliche Bestleistung',
	setCount: (n: number) => (n === 1 ? '1 Satz' : `${n} Sätze`),
	inSessions: (n: number) => (n === 1 ? 'in 1 Einheit' : `in ${n} Einheiten`),
	chartLabel: (exercise: string, metric: string) => `${metric} im Zeitverlauf für ${exercise}`,
	installTitle: 'PupsFit installieren',
	installBody: 'Öffne sie wie eine App vom Home-Bildschirm – im Vollbild und auch offline.',
	installButton: 'Installieren',
	installIosSteps: 'Tippe in Safari auf {share} und dann auf „Zum Home-Bildschirm“.',
	installIosShare: 'Teilen',
	installIosOther: 'Öffne diese Seite zum Installieren in Safari, tippe auf Teilen und dann auf „Zum Home-Bildschirm“.',
	dismiss: 'Schließen',
	viewList: 'Liste',
	viewCalendar: 'Kalender',
	previousMonth: 'Vorheriger Monat',
	nextMonth: 'Nächster Monat',
	calendarHint: 'Tippe auf einen Tag, um dein Training zu sehen.',
	noTrainingOnDay: 'An diesem Tag ist kein Training eingetragen.'
};

const messages: Record<Locale, Messages> = { en, de };

const STORAGE_KEY = 'locale';

function isLocale(value: unknown): value is Locale {
	return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

function detectLocale(): Locale {
	if (typeof window === 'undefined') return 'en';
	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (isLocale(stored)) return stored;
	} catch {
		// Storage can be unavailable (private mode, blocked site data).
	}
	for (const tag of navigator.languages ?? [navigator.language]) {
		const base = tag.split('-')[0].toLowerCase();
		if (isLocale(base)) return base;
	}
	return 'en';
}

let current = $state<Locale>(detectLocale());

const TIME_FORMAT_KEY = 'timeFormat';

function detectTimeFormat(): TimeFormat {
	if (typeof window === 'undefined') return 'auto';
	try {
		const stored = localStorage.getItem(TIME_FORMAT_KEY);
		if ((TIME_FORMATS as readonly (string | null)[]).includes(stored)) return stored as TimeFormat;
	} catch {
		// Storage can be unavailable (private mode, blocked site data).
	}
	return 'auto';
}

let currentTimeFormat = $state<TimeFormat>(detectTimeFormat());

const FIRST_DAY_KEY = 'firstDay';

function detectFirstDay(): FirstDayPreference {
	if (typeof window === 'undefined') return 'auto';
	try {
		const stored = localStorage.getItem(FIRST_DAY_KEY);
		if ((FIRST_DAYS as readonly (string | null)[]).includes(stored)) {
			return stored as FirstDayPreference;
		}
	} catch {
		// Storage can be unavailable (private mode, blocked site data).
	}
	return 'auto';
}

let currentFirstDay = $state<FirstDayPreference>(detectFirstDay());

/**
 * Read `i18n.t.someKey` in markup; it re-renders when `i18n.locale` changes.
 */
export const i18n = {
	get locale(): Locale {
		return current;
	},
	set locale(next: Locale) {
		current = next;
		try {
			localStorage.setItem(STORAGE_KEY, next);
		} catch {
			// Not fatal — the choice just won't survive a reload.
		}
	},
	get t(): Messages {
		return messages[current];
	},
	get timeFormat(): TimeFormat {
		return currentTimeFormat;
	},
	set timeFormat(next: TimeFormat) {
		currentTimeFormat = next;
		try {
			localStorage.setItem(TIME_FORMAT_KEY, next);
		} catch {
			// Not fatal — the choice just won't survive a reload.
		}
	},
	get firstDayPreference(): FirstDayPreference {
		return currentFirstDay;
	},
	set firstDayPreference(next: FirstDayPreference) {
		currentFirstDay = next;
		try {
			localStorage.setItem(FIRST_DAY_KEY, next);
		} catch {
			// Not fatal — the choice just won't survive a reload.
		}
	},
	/** The weekday that starts a week: the explicit choice, else the language's convention. */
	get firstDay(): WeekStart {
		if (currentFirstDay === 'mon') return 1;
		if (currentFirstDay === 'sun') return 0;
		return FIRST_DAY_BY_LOCALE[current];
	},
	/**
	 * `Intl.DateTimeFormat` options for a short time of day that honour the
	 * 12/24-hour preference. `hourCycle` rather than `hour12`, because
	 * `hour12: false` yields "24:05" past midnight in some engines.
	 */
	get timeStyle(): Intl.DateTimeFormatOptions {
		if (currentTimeFormat === 'auto') return { timeStyle: 'short' };
		return { timeStyle: 'short', hourCycle: currentTimeFormat === '12' ? 'h12' : 'h23' };
	}
};
