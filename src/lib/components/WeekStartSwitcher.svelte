<script lang="ts">
	/**
	 * Segmented buttons for the first day of the calendar week, independent of
	 * the language. "Auto" keeps the locale's own convention.
	 */
	import { FIRST_DAYS, i18n, type FirstDayPreference } from '#lib/i18n.svelte.js';

	const t = $derived(i18n.t);

	/** Weekday names come from Intl, so they read naturally in the chosen language. */
	const weekdayName = (dayOfWeek: 0 | 1) =>
		new Intl.DateTimeFormat(i18n.locale, { weekday: 'long' }).format(
			// 2024-01-01 was a Monday; 2024-01-07 a Sunday.
			dayOfWeek === 1 ? new Date(2024, 0, 1) : new Date(2024, 0, 7)
		);

	const labels = $derived<Record<FirstDayPreference, string>>({
		auto: t.weekStartAuto,
		mon: weekdayName(1),
		sun: weekdayName(0)
	});
</script>

<div class="switcher" role="group" aria-label={t.weekStart}>
	{#each FIRST_DAYS as day (day)}
		<button
			type="button"
			aria-pressed={i18n.firstDayPreference === day}
			title={day === 'auto' ? t.weekStartAutoHint : undefined}
			onclick={() => (i18n.firstDayPreference = day)}
		>
			{labels[day]}
		</button>
	{/each}
</div>

<style>
	.switcher {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
	}

	button {
		padding: 0.25rem 0.6rem;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: 0.9rem;
		border: 2px solid transparent;
		border-radius: 0.4rem;
		cursor: pointer;
		opacity: 0.45;
		transition: opacity 0.15s;
	}

	button:hover {
		opacity: 0.8;
	}

	button[aria-pressed='true'] {
		opacity: 1;
		border-color: #4c8dff;
	}

	button:focus-visible {
		outline: 2px solid #4c8dff;
		outline-offset: 1px;
	}
</style>
