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

  addCourse(course) { throw new Error('Not implemented yet: GroupManager.addCourse (Dea)'); }

  /** @returns {Course|null} */
  findCourse(code) { throw new Error('Not implemented yet: GroupManager.findCourse (Dea)'); }

  /** @returns {Course[]} */
  getCourses() { throw new Error('Not implemented yet: GroupManager.getCourses (Dea)'); }

  /** Asks the factory for a new group, then stores it. @returns {StudyGroup} */
  createGroup(organiser, course, name, maxMembers) { throw new Error('Not implemented yet: GroupManager.createGroup (Dea)'); }

  /** Stores a group rebuilt by GroupFactory.restore() (used by DataStore). */
  addRestoredGroup(group) { throw new Error('Not implemented yet: GroupManager.addRestoredGroup (Dea)'); }

  /** Error: "Group not found". @returns {StudyGroup} */
  getGroup(id) { throw new Error('Not implemented yet: GroupManager.getGroup (Dea)'); }

  /** @returns {StudyGroup[]} every group, closed ones included (used by DataStore) */
  getAllGroups() { throw new Error('Not implemented yet: GroupManager.getAllGroups (Dea)'); }

  joinGroup(student, groupId) { throw new Error('Not implemented yet: GroupManager.joinGroup (Dea)'); }

  leaveGroup(student, groupId) { throw new Error('Not implemented yet: GroupManager.leaveGroup (Dea)'); }

  /** @returns {StudySession} */
  addSession(student, groupId, start, location) { throw new Error('Not implemented yet: GroupManager.addSession (Dea)'); }

  // ---- Artesa ----

  /**
   * Strategy context: returns every OPEN group that all the given filters accept.
   * Closed groups are skipped here, so no filter can forget them.
   * @param {...GroupFilter} filters
   * @returns {StudyGroup[]}
   */
  browseGroups(...filters) { throw new Error('Not implemented yet: GroupManager.browseGroups (Artesa)'); }

  /** @returns {StudyGroup[]} groups the student belongs to, closed ones included */
  getMyGroups(student) { throw new Error('Not implemented yet: GroupManager.getMyGroups (Artesa)'); }
}
