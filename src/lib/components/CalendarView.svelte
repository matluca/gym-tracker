<script lang="ts">
	/**
	 * Month grid of training days. Tapping a day lists what was trained on it
	 * beneath the grid. Reads by performed date, so it only covers sets saved
	 * with `performedAt`.
	 */
	import DaySets from '#lib/components/DaySets.svelte';
	import { monthWeeks } from '#lib/calendar.js';
	import { auth } from '#lib/firebase/auth.svelte.js';
	import {
		buildExerciseOptions,
		subscribeToExercises
	} from '#lib/firebase/exercises.js';
	import { subscribeToPeriod, type Workout } from '#lib/firebase/workouts.js';
	import { toLocalDateString } from '#lib/dates.js';
	import { i18n } from '#lib/i18n.svelte.js';
	import { byExercise } from '#lib/progress.js';

	const t = $derived(i18n.t);

	const now = new Date();
	let month = $state(new Date(now.getFullYear(), now.getMonth(), 1));
	let selected = $state<Date | null>(null);
	let workouts = $state<Workout[] | null>(null);
	let error = $state<string | null>(null);
	let customExercises = $state<string[]>([]);

	const weeks = $derived(monthWeeks(month.getFullYear(), month.getMonth(), i18n.firstDay));
	const range = $derived.by(() => {
		const first = weeks[0][0];
		const last = weeks[weeks.length - 1][6];
		return {
			from: first,
			to: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1)
		};
	});

	$effect(() => {
		const uid = auth.user?.uid;
		if (!uid) return;
		const { from, to } = range;
		return subscribeToPeriod(
			uid,
			from,
			to,
			(next) => {
				workouts = next;
				error = null;
			},
			(e) => (error = e.message)
		);
	});

	$effect(() => {
		const uid = auth.user?.uid;
		if (!uid) return;
		return subscribeToExercises(
			uid,
			(names) => (customExercises = names),
			() => {}
		);
	});

	const byDay = $derived.by(() => {
		const map = new Map<string, Workout[]>();
		for (const w of workouts ?? []) {
			const key = toLocalDateString(w.date ?? new Date());
			const list = map.get(key);
			if (list) list.push(w);
			else map.set(key, [w]);
		}
		return map;
	});

	const selectedKey = $derived(selected ? toLocalDateString(selected) : null);
	const selectedGroups = $derived(
		selectedKey ? byExercise(byDay.get(selectedKey) ?? []) : []
	);

	const exerciseOptions = $derived(
		buildExerciseOptions(
			customExercises,
			(workouts ?? []).map((w) => w.exercise),
			i18n.locale
		)
	);

	const monthFormat = $derived(
		new Intl.DateTimeFormat(i18n.locale, { month: 'long', year: 'numeric' })
	);
	const weekdayFormat = $derived(new Intl.DateTimeFormat(i18n.locale, { weekday: 'short' }));
	const dayFormat = $derived(
		new Intl.DateTimeFormat(i18n.locale, {
			weekday: 'long',
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		})
	);

	const todayKey = toLocalDateString(now);
	const weekdayHeaders = $derived(weeks[0].map((d) => weekdayFormat.format(d)));

	function shiftMonth(by: number) {
		month = new Date(month.getFullYear(), month.getMonth() + by, 1);
		selected = null;
	}

	function countOn(day: Date): number {
		return byDay.get(toLocalDateString(day))?.length ?? 0;
	}
</script>

<section class="calendar card">
	<header>
		<button type="button" class="step" onclick={() => shiftMonth(-1)} aria-label={t.previousMonth}>
			<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 5 7.5 10l5 5" /></svg>
		</button>
		<h2>{monthFormat.format(month)}</h2>
		<button type="button" class="step" onclick={() => shiftMonth(1)} aria-label={t.nextMonth}>
			<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 5 12.5 10l-5 5" /></svg>
		</button>
	</header>

	<div class="grid">
		<div class="row">
			{#each weekdayHeaders as label, i (i)}
				<span class="weekday">{label}</span>
			{/each}
		</div>

		{#each weeks as week, r (r)}
			<div class="row">
				{#each week as day (day.getTime())}
					{@const key = toLocalDateString(day)}
					{@const count = countOn(day)}
					<button
						type="button"
						class="day"
						class:outside={day.getMonth() !== month.getMonth()}
						class:today={key === todayKey}
						class:trained={count > 0}
						aria-pressed={selectedKey === key}
						aria-label={count > 0
							? `${dayFormat.format(day)}, ${t.setCount(count)}`
							: dayFormat.format(day)}
						onclick={() => (selected = day)}
					>
						<span class="num">{day.getDate()}</span>
						{#if count > 0}
							<span class="count">{count}</span>
						{/if}
					</button>
				{/each}
			</div>
		{/each}
	</div>

	{#if error}
		<p class="error">{error}</p>
	{/if}

	{#if workouts === null && !error}
		<p class="muted">{t.loading}</p>
	{:else if !selected}
		<p class="muted hint">{t.calendarHint}</p>
	{:else}
		<div class="selected">
			<h3>{dayFormat.format(selected)}</h3>
			{#if selectedGroups.length === 0}
				<p class="muted">{t.noTrainingOnDay}</p>
			{:else}
				<DaySets groups={selectedGroups} options={exerciseOptions} showSets={true} />
			{/if}
		</div>
	{/if}
</section>

<style>
	.card {
		background: #171a21;
		border: 1px solid #252a33;
		border-radius: 0.75rem;
		padding: 1rem;
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	h2 {
		margin: 0;
		font-size: 1.05rem;
		text-transform: capitalize;
	}

	h3 {
		margin: 0 0 0.6rem;
		font-size: 0.95rem;
	}

	.step {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		background: transparent;
		border: 1px solid #2d333d;
		border-radius: 0.5rem;
		color: #c3c9d1;
		cursor: pointer;
	}

	.step svg {
		width: 1.1rem;
		height: 1.1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
	}

	.step:focus-visible,
	.day:focus-visible {
		outline: 2px solid #4c8dff;
		outline-offset: 2px;
	}

	.row {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 0.25rem;
	}

	.weekday {
		text-align: center;
		font-size: 0.7rem;
		color: #78818c;
		text-transform: uppercase;
		padding-bottom: 0.25rem;
	}

	.day {
		aspect-ratio: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.1rem;
		padding: 0;
		background: transparent;
		border: 1px solid transparent;
		border-radius: 0.5rem;
		color: #c3c9d1;
		font: inherit;
		font-size: 0.9rem;
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}

	.day.outside {
		color: #4a525e;
	}

	.day.today {
		border-color: #2d333d;
	}

	.day.trained {
		background: rgba(76, 141, 255, 0.2);
		border-color: rgba(76, 141, 255, 0.4);
	}

	.day.trained:not(.outside) .num {
		color: #eef3fb;
		font-weight: 700;
	}

	.count {
		font-size: 0.62rem;
		line-height: 1;
		color: #9dbfff;
		font-variant-numeric: tabular-nums;
	}

	.day[aria-pressed='true'] {
		border-color: #eef3fb;
	}

	.selected {
		margin-top: 1.25rem;
		padding-top: 1rem;
		border-top: 1px solid #252a33;
	}

	.muted {
		color: #78818c;
		font-size: 0.9rem;
	}

	.hint {
		margin: 1rem 0 0;
		text-align: center;
	}

	.error {
		color: #ff8080;
		font-size: 0.9rem;
	}
</style>
