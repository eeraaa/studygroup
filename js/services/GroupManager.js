
/**
 * Stores courses and groups, finds them, and passes work on to the factory and the groups.
 * Owners: Dea (courses, create, find, join, leave, add session) · Artesa (browseGroups, getMyGroups).
 */
export class GroupManager {
  #factory;
  #courses = [];
  #groups = [];

  /** @param {GroupFactory} factory */
  constructor(factory) {
    this.#factory = factory;
  }

  // ---- Dea ----

  addCourse(course) {
    if (!course || !course.code) {
      throw new Error('A valid course is required.');
    }

    if (this.findCourse(course.code)) {
      throw new Error('This course already exists.');
    }

    this.#courses.push(course);
  }

  /** @returns {Course|null} */
  findCourse(code) {
    return this.#courses.find(
      (course) => course.code.toLowerCase() === String(code).trim().toLowerCase()
    ) ?? null;
  }

  /** @returns {Course[]} */
  getCourses() {
    return [...this.#courses];
  }

  /** Asks the factory for a new group, then stores it. @returns {StudyGroup} */
  createGroup(organiser, course, name, maxMembers) {
    const group = this.#factory.createGroup(
      organiser, course, name, maxMembers
    );

    this.#groups.push(group);
    return group;
  }

  /** Stores a group rebuilt by GroupFactory.restore() (used by DataStore). */
  addRestoredGroup(group) {
    if (!group || group.id == null) {
      throw new Error('A valid restored group is required.');
    }

    if (this.#groups.some((existing) => existing.id === group.id)) {
      throw new Error('This group already exists.');
    }

    this.#groups.push(group);
  }

  /** Error: "Group not found". @returns {StudyGroup} */
  getGroup(id) {
    const group = this.#groups.find((group) => group.id === id);

    if (!group) {
      throw new Error('Group not found.');
    }

    return group;
  }

  /** @returns {StudyGroup[]} every group, closed ones included (used by DataStore) */
  getAllGroups() {
    return [...this.#groups];
  }

  joinGroup(student, groupId) {
    const group = this.getGroup(groupId);
    group.addMember(student);
    return group;
  }

  leaveGroup(student, groupId) {
    const group = this.getGroup(groupId);
    group.removeMember(student);
    return group;
  }

  /** @returns {StudySession} */
  addSession(student, groupId, start, location) {
    const group = this.getGroup(groupId);
    return group.addSession(student, start, location);
  }

  // ---- Artesa ----

  /**
   * Strategy context: returns every OPEN group that all the given filters accept.
   * Closed groups are skipped here, so no filter can forget them.
   * @param {...GroupFilter} filters
   * @returns {StudyGroup[]}
   */
  browseGroups(...filters) {
    return this.#groups
      .filter((group) => !group.isClosed())
      .filter((group) => filters.every((filter) => filter.matches(group)));
  }

  /** @returns {StudyGroup[]} groups the student belongs to, closed ones included */
  getMyGroups(student) {
    if (!student) return [];
    return this.#groups.filter((group) => group.isMember(student));
  }
}