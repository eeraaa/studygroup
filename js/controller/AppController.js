import { AuthService } from '../services/AuthService.js';
import { GroupFactory } from '../services/GroupFactory.js';
import { GroupManager } from '../services/GroupManager.js';
import { DataStore } from '../data/DataStore.js';

/**
 * The only class the pages talk to. Owner: Dea.
 *
 * Every method that changes data calls the service, then this.#store.save(...).
 * Errors are thrown as Error objects; the page catches them and shows the message.
 */
export class AppController {
  #store;
  #auth;
  #factory;
  #manager;

  constructor(store, auth, factory, manager) {
    this.#store = store;
    this.#auth = auth;
    this.#factory = factory;
    this.#manager = manager;
  }

  /**
   * Builds everything and loads the saved data (or the demo data the first time).
   * Every page calls this once: const app = await AppController.start();
   * @returns {Promise<AppController>}
   */
  static async start() {
    throw new Error('Not implemented yet: AppController.start (Dea)');
    // Planned wiring:
    // const store = new DataStore();
    // const factory = new GroupFactory();
    // const manager = new GroupManager(factory);
    // const auth = new AuthService(store);
    // await store.load({ auth, factory, manager });
    // return new AppController(store, auth, factory, manager);
  }

  /** @returns {Promise<Student>} */
  async register(name, email, password) { throw new Error('Not implemented yet: AppController.register (Dea)'); }

  /** @returns {Promise<Student>} */
  async login(email, password) { throw new Error('Not implemented yet: AppController.login (Dea)'); }

  logout() { throw new Error('Not implemented yet: AppController.logout (Dea)'); }

  /** @returns {Student|null} */
  getCurrentStudent() { throw new Error('Not implemented yet: AppController.getCurrentStudent (Dea)'); }

  /** @returns {Course[]} for the course list on Browse and Create */
  getCourses() { throw new Error('Not implemented yet: AppController.getCourses (Dea)'); }

  /**
   * Builds the filters (CourseFilter, HasSpaceFilter) and passes them to GroupManager.browseGroups().
   * @param {string} courseCode 'all' for every course
   * @param {boolean} onlyWithSpace
   * @returns {StudyGroup[]}
   */
  browseGroups(courseCode = 'all', onlyWithSpace = false) { throw new Error('Not implemented yet: AppController.browseGroups (Dea)'); }

  /** @returns {StudyGroup[]} the current student's groups, closed ones included */
  getMyGroups() { throw new Error('Not implemented yet: AppController.getMyGroups (Dea)'); }

  /** @returns {StudyGroup} */
  getGroup(groupId) { throw new Error('Not implemented yet: AppController.getGroup (Dea)'); }

  /** @returns {StudyGroup} */
  createGroup(courseCode, name, maxMembers) { throw new Error('Not implemented yet: AppController.createGroup (Dea)'); }

  joinGroup(groupId) { throw new Error('Not implemented yet: AppController.joinGroup (Dea)'); }

  leaveGroup(groupId) { throw new Error('Not implemented yet: AppController.leaveGroup (Dea)'); }

  /** @returns {StudySession} */
  addSession(groupId, start, location) { throw new Error('Not implemented yet: AppController.addSession (Dea)'); }

  /** @returns {object[]} the current student's notifications, newest first */
  getNotifications() { throw new Error('Not implemented yet: AppController.getNotifications (Dea)'); }

  markAllRead() { throw new Error('Not implemented yet: AppController.markAllRead (Dea)'); }

  /** Restores the demo data (the link under the sidebar). */
  resetDemoData() { throw new Error('Not implemented yet: AppController.resetDemoData (Dea)'); }
}
