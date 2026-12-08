<script lang="ts">
	import { resolve } from '$app/paths';

	import DeleteAccount from '#lib/components/DeleteAccount.svelte';
	import LocaleSwitcher from '#lib/components/LocaleSwitcher.svelte';
	import TimeFormatSwitcher from '#lib/components/TimeFormatSwitcher.svelte';
	import WeekStartSwitcher from '#lib/components/WeekStartSwitcher.svelte';
	import { auth, signOutUser } from '#lib/firebase/auth.svelte.js';
	import { isConfigured } from '#lib/firebase/client.js';
	import { i18n } from '#lib/i18n.svelte.js';

	const t = $derived(i18n.t);

	let busy = $state(false);
	let error = $state<string | null>(null);

	function handleSignOut() {
		busy = true;
		error = null;
		signOutUser()
			.catch((e: unknown) => (error = e instanceof Error ? e.message : String(e)))
			.finally(() => (busy = false));
	}
</script>

<svelte:head>
	<title>{t.account} · {t.appTitle}</title>
</svelte:head>

<main>
	<header>
		<h1>{t.account}</h1>
	</header>

	{#if !isConfigured}
		<p class="muted">Firebase isn't configured yet. See <code>README.md</code>.</p>
	{:else}
		<section class="card">
			<p class="label">{t.signedInAsEmail}</p>
			<p class="email">{auth.email}</p>
			<p class="ok"><span aria-hidden="true">✓</span> {t.verified}</p>

			{#if error}
				<p class="error" role="alert">{error}</p>
			{/if}
		</section>

		<section class="card">
			<button type="button" class="danger" onclick={handleSignOut} disabled={busy}>
				{t.signOut}
			</button>
			<p class="hint">{t.signOutNote}</p>
		</section>

		<DeleteAccount onDeleted={() => {}} />
	{/if}

	<section class="card language">
		<h2>{t.language}</h2>
		<LocaleSwitcher />
	</section>

	<section class="card language">
		<h2>{t.timeFormat}</h2>
		<TimeFormatSwitcher />
	</section>

	<section class="card language">
		<h2>{t.weekStart}</h2>
		<WeekStartSwitcher />
	</section>

	{#if isConfigured && auth.user}
		<footer>
			<div class="id">
				<span class="label">{t.yourId}</span>
				<code>{auth.user.uid}</code>
				<span class="hint">{t.yourIdHint}</span>
			</div>
			<a href={resolve('/privacy')}>{t.privacyLink}</a>
		</footer>
	{/if}
</main>

<style>
	main {
		max-width: 34rem;
		margin: 0 auto;
		padding: 1.5rem 1rem 6rem;
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-bottom: 1.5rem;
	}

	h1 {
		font-size: 1.5rem;
		margin: 0;
	}

	h2 {
		font-size: 1.05rem;
		margin: 0 0 0.35rem;
	}

	.card {
		background: #171a21;
		border: 1px solid #252a33;
		border-radius: 0.75rem;
		padding: 1rem;
		margin-bottom: 1rem;
	}

	button {
		background: #4c8dff;
		color: #061021;
		border: none;
		border-radius: 0.5rem;
		padding: 0.65rem 1rem;
		font-size: 0.95rem;
		font-weight: 600;
		font-family: inherit;
		cursor: pointer;
	}

	button:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	button:focus-visible {
		outline: 2px solid #4c8dff;
		outline-offset: 1px;
	}

	button.danger {
		width: 100%;
		background: transparent;
		color: #ff8080;
		border: 1px solid #45262a;
	}

	.label {
		margin: 0;
		font-size: 0.8rem;
		color: #9aa3ad;
	}

	.email {
		margin: 0.1rem 0 0.75rem;
		font-size: 1.05rem;
		font-weight: 600;
		word-break: break-all;
	}

	.ok {
		color: #7ad38f;
		font-size: 0.9rem;
		margin: 0.75rem 0 0;
	}

	.error {
		color: #ff8080;
		font-size: 0.9rem;
		margin: 0.75rem 0 0;
	}

	.hint {
		color: #78818c;
		font-size: 0.8rem;
		margin: 0.6rem 0 0;
	}

	.muted {
		color: #78818c;
		font-size: 0.9rem;
	}

	.language {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.language h2 {
		margin: 0;
	}

	a {
		color: #4c8dff;
	}

	footer {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-top: 1.5rem;
		font-size: 0.85rem;
	}

	.id {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.id code {
		align-self: flex-start;
		max-width: 100%;
		overflow-wrap: anywhere;
		user-select: all;
	}

	.id .hint {
		margin: 0;
	}

	code {
		background: #0b0d11;
		padding: 0.1rem 0.3rem;
		border-radius: 0.25rem;
		font-size: 0.85em;
	}
</style>
