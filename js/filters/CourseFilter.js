import { GroupFilter } from './GroupFilter.js';

/** Keeps only the groups of one course. Owner: Artesa. */
export class CourseFilter extends GroupFilter {
  #course;

  /** @param {Course} course */
  constructor(course) {
    super();
    this.#course = course;
  }

  /**
   * @param {StudyGroup} group
   * @returns {boolean} true if the group belongs to the chosen course
   */
  matches(group) {
    return group.course.code === this.#course.code;
  }
}
