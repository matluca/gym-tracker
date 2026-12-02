/**
 * Month grid for the calendar view. Pure date arithmetic, no Svelte.
 */
import type { WeekStart } from '#lib/i18n.svelte.js';

/**
 * Whole weeks covering one month, each a row of seven local dates. The first
 * and last rows reach into the neighbouring months so every row is full.
 */
export function monthWeeks(year: number, month: number, firstDay: WeekStart): Date[][] {
	const first = new Date(year, month, 1);
	const daysInMonth = new Date(year, month + 1, 0).getDate();
	const leading = (first.getDay() - firstDay + 7) % 7;
	const rows = Math.ceil((leading + daysInMonth) / 7);

	const weeks: Date[][] = [];
	for (let r = 0; r < rows; r++) {
		const week: Date[] = [];
		for (let c = 0; c < 7; c++) {
			week.push(new Date(year, month, 1 - leading + r * 7 + c));
		}
		weeks.push(week);
	}
	return weeks;
}
