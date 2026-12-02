<script lang="ts">
	/**
	 * One training day's exercises, optionally with each set's edit and delete
	 * controls. Shared by the History list and the calendar.
	 */
	import type { PickerOption } from '#lib/components/ExercisePicker.svelte';
	import SetEditor from '#lib/components/SetEditor.svelte';
	import { auth } from '#lib/firebase/auth.svelte.js';
	import { exerciseHref, exerciseLabel } from '#lib/firebase/exercises.js';
	import { deleteWorkout, type Workout } from '#lib/firebase/workouts.js';
	import { i18n } from '#lib/i18n.svelte.js';
	import { bestSet } from '#lib/progress.js';

	let {
		groups,
		options,
		showSets,
		id
	}: {
		groups: { exercise: string; sets: Workout[] }[];
		options: PickerOption[];
		showSets: boolean;
		id?: string;
	} = $props();

	const t = $derived(i18n.t);
	let editingId = $state<string | null>(null);
	let error = $state<string | null>(null);

	const timeFormat = $derived(new Intl.DateTimeFormat(i18n.locale, i18n.timeStyle));
	const number = $derived(new Intl.NumberFormat(i18n.locale, { maximumFractionDigits: 1 }));

	async function handleDelete(workoutId: string) {
		const uid = auth.user?.uid;
		if (!uid) return;
		try {
			await deleteWorkout(uid, workoutId);
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	}
</script>

{#if error}
	<p class="error">{error}</p>
{/if}

<ul class="exercises" {id}>
	{#each groups as group (group.exercise)}
		{@const name = exerciseLabel(group.exercise, i18n.locale)}
		{@const top = bestSet(group.sets)}
		<li>
			<div class="exercise-row">
				<a class="exercise" href={exerciseHref(group.exercise)} aria-label={t.viewHistory(name)}>
					{name}
				</a>
				<span class="summary">
					{t.setCount(group.sets.length)} · {t.best}
					<strong>{number.format(top.weight)} kg × {top.reps}</strong>
				</span>
			</div>

			{#if showSets}
				<ul class="sets">
					{#each group.sets as set (set.id)}
						<li class:editing={editingId === set.id}>
							{#if editingId === set.id}
								{#key set.id}
									<SetEditor workout={set} {options} onDone={() => (editingId = null)} />
								{/key}
							{:else}
								<span class="set-main">{number.format(set.weight)} kg × {set.reps}</span>
								<time class="set-time">
									{set.date ? timeFormat.format(set.date) : t.syncing}
								</time>
								<button
									type="button"
									class="edit"
									onclick={() => (editingId = set.id)}
									aria-label={t.editSet(name)}
								>
									{t.edit}
								</button>
								<button
									type="button"
									class="delete"
									onclick={() => handleDelete(set.id)}
									aria-label={t.deleteSet(name)}
								>
									{t.delete}
								</button>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.exercises,
	.sets {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.exercises {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.exercise-row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.1rem 0.75rem;
	}

	.exercise {
		font-weight: 600;
		color: inherit;
		text-decoration: underline;
		text-decoration-color: #4a525e;
		text-underline-offset: 0.2em;
	}

	.exercise:hover {
		text-decoration-color: #4c8dff;
	}

	.summary {
		font-size: 0.8rem;
		color: #78818c;
	}

	.summary strong {
		color: #c3c9d1;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.sets {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		margin-top: 0.4rem;
	}

	.sets li {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.35rem 0.35rem 0.35rem 0.75rem;
		background: #0f1115;
		border: 1px solid #252a33;
		border-radius: 0.5rem;
	}

	.set-main {
		color: #c3c9d1;
		font-variant-numeric: tabular-nums;
	}

	.set-time {
		margin-left: auto;
		font-size: 0.75rem;
		color: #78818c;
	}

	.sets li.editing {
		display: block;
	}

	.edit {
		background: transparent;
		color: #4c8dff;
		border: 1px solid #243454;
		border-radius: 0.5rem;
		padding: 0.3rem 0.55rem;
		font-size: 0.8rem;
		font-family: inherit;
		cursor: pointer;
	}

	.delete {
		background: transparent;
		color: #ff8080;
		border: 1px solid #45262a;
		border-radius: 0.5rem;
		padding: 0.3rem 0.55rem;
		font-size: 0.8rem;
		font-family: inherit;
		cursor: pointer;
	}

	.error {
		color: #ff8080;
		font-size: 0.9rem;
	}
</style>
