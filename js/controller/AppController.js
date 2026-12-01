
import { AuthService } from '../services/AuthService.js';
import { GroupFactory } from '../services/GroupFactory.js';
import { GroupManager } from '../services/GroupManager.js';
import { DataStore } from '../data/DataStore.js';
import { CourseFilter } from '../filters/CourseFilter.js';
import { HasSpaceFilter } from '../filters/HasSpaceFilter.js';

/**
 * The only class the pages talk to. Owner: Dea.
 * Connects the services and saves changes.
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
   * Builds the application and loads saved or demo data.
   */
  static async start() {
    const store = new DataStore();
    const factory = new GroupFactory();
    const manager = new GroupManager(factory);
    const auth = new AuthService(store);

    await store.load({ auth, factory, manager });

    return new AppController(store, auth, factory, manager);
  }

  async register(name, email, password) {
    const student = await this.#auth.register(name, email, password);
    this.#save();
    return student;
  }

  async login(email, password) {
    return this.#auth.login(email, password);
  }

  logout() {
    this.#auth.logout();
  }

  getCurrentStudent() {
    return this.#auth.getCurrentStudent();
  }

  getCourses() {
    return this.#manager.getCourses();
  }

  browseGroups(courseCode = 'all', onlyWithSpace = false) {
    const filters = [];

    if (courseCode && courseCode !== 'all') {
      const course = this.#manager.findCourse(courseCode);

      if (!course) {
        throw new Error('Course not found.');
      }

      filters.push(new CourseFilter(course));
    }

    if (onlyWithSpace) {
      filters.push(new HasSpaceFilter());
    }

    return this.#manager.browseGroups(...filters);
  }

  getMyGroups() {
    const student = this.#auth.getCurrentStudent();

    if (!student) return [];

    return this.#manager.getMyGroups(student);
  }

  getGroup(groupId) {
    return this.#manager.getGroup(Number(groupId));
  }

  createGroup(courseCode, name, maxMembers) {
    const student = this.#requireCurrentStudent();
    const course = this.#manager.findCourse(courseCode);

    if (!course) {
      throw new Error('Please select a valid course.');
    }

    const group = this.#manager.createGroup(
      student,
      course,
      name,
      Number(maxMembers)
    );

    this.#save();
    return group;
  }

  joinGroup(groupId) {
    const student = this.#requireCurrentStudent();
    const group = this.#manager.joinGroup(student, Number(groupId));

    this.#save();
    return group;
  }

  leaveGroup(groupId) {
    const student = this.#requireCurrentStudent();
    const group = this.#manager.leaveGroup(student, Number(groupId));

    this.#save();
    return group;
  }

  addSession(groupId, start, location) {
    const student = this.#requireCurrentStudent();

    const session = this.#manager.addSession(
      student,
      Number(groupId),
      start,
      location
    );

    this.#save();
    return session;
  }

  getNotifications() {
    const student = this.#auth.getCurrentStudent();

    if (!student) return [];

    return student.getNotifications();
  }

  markAllRead() {
    const student = this.#auth.getCurrentStudent();

    if (!student) return;

    student.markAllRead();
    this.#save();
  }

  resetDemoData() {
    this.#store.reset();
  }

  #requireCurrentStudent() {
    const student = this.#auth.getCurrentStudent();

    if (!student) {
      throw new Error('Please log in to continue.');
    }

    return student;
  }

  #save() {
    this.#store.save({
      auth: this.#auth,
      factory: this.#factory,
      manager: this.#manager
    });
  }
}
