import { GroupFilter } from './GroupFilter.js';

/** Keeps only the groups of one course. Owner: Artesa. */
export class CourseFilter extends GroupFilter {
  #course;

  /** @param {Course} course */
  constructor(course) {
    super();
    this.#course = course;
  }

  matches(group) { throw new Error('Not implemented yet: CourseFilter.matches (Artesa)'); }
}
