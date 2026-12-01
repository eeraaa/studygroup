import { StudyGroup, FACTORY_KEY } from '../domain/StudyGroup.js';

/**
 * Simple Factory: the only place a StudyGroup is created. Owner: Dea.
 * Risk it solves: group creation rules getting duplicated.
 */
export class GroupFactory {
  #nextId = 1;

  /**
   * Validates, creates the group with the next ID, and adds the organiser as the first member.
   * Errors: unknown course, empty name, size outside 2–12.
   * @returns {StudyGroup}
   */
  createGroup(organiser, course, name, maxMembers) { throw new Error('Not implemented yet: GroupFactory.createGroup (Dea)'); }

  /**
   * Rebuilds a saved group (used by DataStore), so loaded groups also come from the factory.
   * Re-adds the members, which attaches them again as observers.
   * @returns {StudyGroup}
   */
  restore(savedGroup, findStudent, findCourse) { throw new Error('Not implemented yet: GroupFactory.restore (Dea)'); }

  /** Saved and restored by DataStore. */
  get nextId() { return this.#nextId; }
  set nextId(value) { this.#nextId = value; }

  /** Checks: course exists, name not empty, 2 <= maxMembers <= 12. Throws on the first failure. */
  #validate(course, name, maxMembers) { throw new Error('Not implemented yet: GroupFactory.#validate (Dea)'); }
}
