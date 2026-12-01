import { StudySession } from './StudySession.js';

/**
 * One study group, and the Subject in the Observer pattern. Owner: Era.
 * It checks its own rules (join, leave, add session) because it owns the data they need.
 */

/** Only GroupFactory.js imports this, so only the factory can create a StudyGroup. */
export const FACTORY_KEY = Symbol('GroupFactory');

export class StudyGroup {
  #id;
  #name;
  #course;
  #organiser;
  #maxMembers;
  #now;
  #closed = false;
  #members = [];
  #sessions = [];
  #observers = [];

  /**
   * @param {symbol} key must be FACTORY_KEY
   * @param {{id:number, name:string, course:Course, organiser:Student, maxMembers:number, now?:() => Date}} data
   */
  constructor(key, { id, name, course, organiser, maxMembers, now = () => new Date() }) {
    if (key !== FACTORY_KEY) throw new Error('Study groups can only be created by GroupFactory.');
    this.#id = id;
    this.#name = name;
    this.#course = course;
    this.#organiser = organiser;
    this.#maxMembers = maxMembers;
    this.#now = now;
  }

  get id() { return this.#id; }
  get name() { return this.#name; }
  get course() { return this.#course; }
  get organiser() { return this.#organiser; }
  get maxMembers() { return this.#maxMembers; }
  get members() { return [...this.#members]; }
  get sessions() { return [...this.#sessions]; }

  /**
   * Lets a student into the group, then subscribes them to its news.
   * Errors: group closed, group full, already a member.
   * @param {Student} student
   */
  addMember(student) {
    if (this.#closed) throw new Error('This group is closed.');
    if (this.isMember(student)) throw new Error('You are already a member of this group.');
    if (this.isFull()) throw new Error('This group is full.');
    this.#members.push(student);
    this.attach(student);
  }

  /**
   * Subscribes an observer. Public so that other observers, such as a LoggingObserver,
   * can listen without being members.
   * @param {GroupObserver} observer
   */
  attach(observer) {
    if (!this.#observers.includes(observer)) this.#observers.push(observer);
  }

  /** @param {GroupObserver} observer */
  detach(observer) {
    this.#observers = this.#observers.filter((o) => o !== observer);
  }

  /** @param {Student} student */
  isMember(student) {
    return this.#members.some((m) => m.id === student.id);
  }

  /** True when the group has reached its own limit (maxMembers). */
  isFull() {
    return this.#members.length >= this.#maxMembers;
  }

  isClosed() {
    return this.#closed;
  }

  /** @param {Student} student */
  isOrganiser(student) {
    return this.#organiser.id === student.id;
  }

  /**
   * Takes a student out of the group and unsubscribes them first, so a leaving organiser
   * gets no message about their own action.
   * If the student is the organiser, the group closes and the remaining members are told.
   * Error: not a member.
   * @param {Student} student
   */
  removeMember(student) {
    if (!this.isMember(student)) throw new Error('You are not a member of this group.');
    this.#members = this.#members.filter((m) => m.id !== student.id);
    this.detach(this.#observers.find((o) => o.id === student.id) ?? student);
    if (this.isOrganiser(student)) {
      this.#close();
      this.#notifyObservers('Group closed: the organiser left the group.');
    }
  }

  /**
   * Schedules a session and tells every observer.
   * Errors: not the organiser, group closed, start not in the future, no location.
   * @param {Student} by who is asking
   * @param {Date} start
   * @param {string} location
   * @returns {StudySession}
   */
  addSession(by, start, location) {
    if (!this.isOrganiser(by)) throw new Error('Only the organiser can add sessions.');
    if (this.#closed) throw new Error('This group is closed.');
    if (!(start instanceof Date) || Number.isNaN(start.getTime())) throw new Error('Pick a date and a start time.');
    if (start <= this.#now()) throw new Error('The start time must be in the future.');
    const place = String(location ?? '').trim();
    if (!place) throw new Error('Add a location, for example a room or “Online”.');

    const session = new StudySession(start, place);
    this.#sessions.push(session);
    this.#sessions.sort((a, b) => a.start - b.start);
    this.#notifyObservers(`New session on ${StudyGroup.formatStart(start)} · ${place}`);
    return session;
  }

  /** Sessions that have not started yet, soonest first. */
  upcomingSessions() {
    const now = this.#now();
    return this.#sessions.filter((s) => s.start > now);
  }

  /**
   * Puts back a saved session without checks or notifications.
   * Used only by GroupFactory.restore().
   */
  restoreSession(key, start, location) {
    if (key !== FACTORY_KEY) throw new Error('Only GroupFactory can restore sessions.');
    this.#sessions.push(new StudySession(start, location));
    this.#sessions.sort((a, b) => a.start - b.start);
  }

  /**
   * Marks a group that was saved as closed. Used only by GroupFactory.restore(),
   * after the remaining members have been added back.
   */
  markClosedOnRestore(key) {
    if (key !== FACTORY_KEY) throw new Error('Only GroupFactory can restore a closed group.');
    this.#closed = true;
  }

  /** "Mon 7 Dec, 10:00" */
  static formatStart(date) {
    const day = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
    const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    return `${day}, ${time}`;
  }

  #close() {
    this.#closed = true;
  }

  /** Calls update(this, message) on every observer. StudyGroup never needs to know what they are. */
  #notifyObservers(message) {
    for (const observer of [...this.#observers]) {
      try {
        observer.update(this, message);
      } catch (error) {
        console.error(`An observer failed to handle "${message}":`, error);
      }
    }
  }
}
