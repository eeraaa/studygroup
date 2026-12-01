import { Student } from '../domain/Student.js';
import { Course } from '../domain/Course.js';
import { demoData } from './demoData.js';

/**
 * Saves everything in the browser and loads it again on every page. Owner: Sibora.
 * Data: localStorage key "studygroups-v1". Who is logged in: sessionStorage, so each tab can be a different student.
 * The saved JSON format is described in the README ("Saved data format").
 */
export const STORAGE_KEY = 'studygroups-v1';
export const SESSION_KEY = 'studygroups-current-student';

export class DataStore {
  /**
   * Loads the saved data into the services, or the demo data if nothing is saved yet.
   * Order matters: students and courses first, because groups point to them by ID and code.
   * Groups are rebuilt through factory.restore(), which also attaches every member as an observer again.
   */
  async load({ auth, factory, manager }) {
    let data = this.#readSaved();
    const firstRun = data === null;

    if (firstRun) {
      data = await this.#readDemo();
    }

    for (const s of data.students) {
      auth.addStudent(new Student({
        id: s.id,
        name: s.name,
        email: s.email,
        salt: s.salt,
        passwordHash: s.passwordHash,
        notifications: s.notifications.map((n) => ({ ...n }))
      }));
    }

    for (const c of data.courses) {
      manager.addCourse(new Course(c.code, c.title));
    }

    for (const g of data.groups) {
      const group = factory.restore(
        g,
        (id) => auth.findStudentById(id),
        (code) => manager.findCourse(code)
      );
      manager.addRestoredGroup(group);
    }

    // After the groups, so a saved value can only move nextId forward, never back onto a used ID.
    factory.nextId = Math.max(factory.nextId, data.nextGroupId);

    // Save the demo data once, so every page and tab starts from the same copy.
    if (firstRun) this.save({ auth, factory, manager });
  }

  /** Saves students, courses, groups, sessions, notifications and the factory's nextId. */
  save({ auth, factory, manager }) {
    const data = {
      version: 1,
      students: auth.getAllStudents().map((s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        salt: s.salt,
        passwordHash: s.passwordHash,
        notifications: s.getNotifications()
      })),
      courses: manager.getCourses().map((c) => ({ code: c.code, title: c.title })),
      groups: manager.getAllGroups().map((g) => ({
        id: g.id,
        name: g.name,
        courseCode: g.course.code,
        organiserId: g.organiser.id,
        maxMembers: g.maxMembers,
        memberIds: g.members.map((m) => m.id),
        sessions: g.sessions.map((s) => ({ start: s.start.toISOString(), location: s.location })),
        closed: g.isClosed()
      })),
      nextGroupId: factory.nextId
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  /** Deletes the saved data, so the next load starts from the demo data. Also logs out. */
  reset() {
    localStorage.removeItem(STORAGE_KEY);
    this.clearLoggedIn();
  }

  /** @returns {number|null} */
  getLoggedInId() {
    const value = sessionStorage.getItem(SESSION_KEY);
    return value === null ? null : Number(value);
  }

  setLoggedInId(id) {
    sessionStorage.setItem(SESSION_KEY, String(id));
  }

  clearLoggedIn() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  /** @returns {object|null} the saved data, or null if there is none (or it is unreadable). */
  #readSaved() {
    const text = localStorage.getItem(STORAGE_KEY);
    if (text === null) return null;
    try {
      const data = JSON.parse(text);
      if (data?.version !== 1) throw new Error(`unknown version ${data?.version}`);
      return data;
    } catch (error) {
      console.error('Saved data could not be read, starting from the demo data:', error);
      return null;
    }
  }

  /** The demo data, or an empty app if demoData.js is not finished yet. */
  async #readDemo() {
    try {
      return await demoData();
    } catch (error) {
      console.warn('No demo data yet, starting empty:', error.message);
      return { version: 1, students: [], courses: [], groups: [], nextGroupId: 1 };
    }
  }
}
