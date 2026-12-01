import { GroupFilter } from './GroupFilter.js';

/** Keeps only the groups that are not full. Owner: Artesa. */
export class HasSpaceFilter extends GroupFilter {
  /**
   * @param {StudyGroup} group
   * @returns {boolean} true if the group still has a free place
   */
  matches(group) {
    return !group.isFull();
  }
}
