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

  /**
   * @param {StudyGroup} group
   * @returns {boolean} true if one of the group's upcoming sessions is on the chosen weekday
   */
  matches(group) {
    return group.upcomingSessions().some((session) => session.start.getDay() === this.#weekday);
  }
}
