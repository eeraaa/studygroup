
import { StudyGroup, FACTORY_KEY } from '../domain/StudyGroup.js';
import { Course } from '../domain/Course.js';
import { LoggingObserver } from '../observers/LoggingObserver.js';

/**
 * Simple Factory: the only place a StudyGroup is created.
 * Owner: Dea.
 *
 * Creates new groups, restores saved groups, and attaches a logger.
 */
export class GroupFactory {
  #nextId = 1;
  #logger = new LoggingObserver();

  /**
   * Validates and creates a new study group.
   * The organiser is automatically added as the first member.
   * @returns {StudyGroup}
   */
  createGroup(organiser, course, name, maxMembers) {
    this.#validate(course, name, maxMembers);

    if (!organiser || organiser.id == null) {
      throw new Error('A valid organiser is required.');
    }

    const group = new StudyGroup(FACTORY_KEY, {
      id: this.#nextId,
      name: name.trim(),
      course,
      organiser,
      maxMembers
    });

    group.addMember(organiser);
    group.attach(this.#logger);

    this.#nextId++;

    return group;
  }

  /**
   * Rebuilds a saved group through the factory.
   *
   * Saved group format:
   * {
   *   id, name, courseCode, organiserId, maxMembers,
   *   memberIds, sessions: [{ start, location }], closed
   * }
   *
   * @param {object} savedGroup
   * @param {Function} findStudent Finds a student by ID.
   * @param {Function} findCourse Finds a course by code.
   * @param {object|null} logger Optional LoggingObserver.
   * @returns {StudyGroup}
   */
  restore(savedGroup, findStudent, findCourse, logger = this.#logger) {
    if (!savedGroup || typeof savedGroup !== 'object') {
      throw new Error('Invalid saved group data.');
    }

    if (typeof findStudent !== 'function' ||
        typeof findCourse !== 'function') {
      throw new Error('Student and course lookup functions are required.');
    }

    if (!Number.isInteger(savedGroup.id) || savedGroup.id < 1) {
      throw new Error('Invalid saved group ID.');
    }

    const course = findCourse(savedGroup.courseCode);
    const organiser = findStudent(savedGroup.organiserId);

    if (!(course instanceof Course)) {
      throw new Error('Saved group course not found.');
    }

    if (!organiser) {
      throw new Error('Saved group organiser not found.');
    }

    this.#validate(course, savedGroup.name, savedGroup.maxMembers);

    if (!Array.isArray(savedGroup.memberIds) ||
        !Array.isArray(savedGroup.sessions)) {
      throw new Error('Invalid saved group members or sessions.');
    }

    const group = new StudyGroup(FACTORY_KEY, {
      id: savedGroup.id,
      name: savedGroup.name.trim(),
      course,
      organiser,
      maxMembers: savedGroup.maxMembers
    });

    // Restore only members recorded in memberIds.
    // This prevents a departed organiser from being added again.
    for (const memberId of savedGroup.memberIds) {
      const member = memberId === savedGroup.organiserId
        ? organiser
        : findStudent(memberId);

      if (!member) {
        throw new Error(`Saved group member ${memberId} not found.`);
      }

      group.addMember(member);
    }

    // Restore saved sessions.
    for (const session of savedGroup.sessions) {
      if (!session || typeof session !== 'object') {
        throw new Error('Invalid saved session.');
      }

      const start = new Date(session.start);

      if (Number.isNaN(start.getTime()) ||
          typeof session.location !== 'string' ||
          !session.location.trim()) {
        throw new Error('Invalid saved session.');
      }

      group.restoreSession(FACTORY_KEY, start, session.location);
    }

    // Restore closed status after restoring members.
    if (savedGroup.closed === true) {
      group.markClosedOnRestore(FACTORY_KEY);
    }

    // Attach the factory's logger to restored groups too.
    group.attach(logger ?? this.#logger);

    // Ensure the next new group gets an unused ID.
    this.#nextId = Math.max(this.#nextId, savedGroup.id + 1);

    return group;
  }

  /** Saved and restored by DataStore. */
  get nextId() {
    return this.#nextId;
  }

  set nextId(value) {
    if (!Number.isInteger(value) || value < 1) {
      throw new Error('The next group ID must be a positive integer.');
    }

    this.#nextId = value;
  }

  /**
   * Validates the course, group name, and maximum member count.
   */
  #validate(course, name, maxMembers) {
    if (!(course instanceof Course)) {
      throw new Error('Please select a valid course.');
    }

    if (typeof name !== 'string' || !name.trim()) {
      throw new Error('Enter a group name.');
    }

    if (!Number.isInteger(maxMembers) ||
        maxMembers < 2 ||
        maxMembers > 12) {
      throw new Error('Group size must be between 2 and 12.');
    }
  }
}
