import { GroupFilter } from './GroupFilter.js';

/**
 * Keeps only the groups with a session on a given weekday. Owner: Artesa (at the end).
 * It shows that a new search option needs no change to GroupManager.browseGroups().
 */
export class DayFilter extends GroupFilter {
  #weekday;

  /** @param {number} weekday 0 = Sunday … 6 = Saturday, as Date.getDay() */
  constructor(weekday) {
    super();
    this.#weekday = weekday;
  }

  matches(group) { throw new Error('Not implemented yet: DayFilter.matches (Artesa)'); }
}
