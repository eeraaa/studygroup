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

  /** Errors: group closed, group full, already a member. Then adds the student and attach(student). */
  addMember(student) { throw new Error('Not implemented yet: StudyGroup.addMember (Era)'); }

  /**
   * Error: not a member. Removes and detach(student).
   * If the student is the organiser: #close(), then #notifyObservers('Group closed').
   */
  removeMember(student) { throw new Error('Not implemented yet: StudyGroup.removeMember (Era)'); }

  /**
   * Errors: not the organiser, group closed, start not in the future.
   * Creates the session, stores it, then #notifyObservers('New session on ...').
   * @returns {StudySession}
   */
  addSession(by, start, location) { throw new Error('Not implemented yet: StudyGroup.addSession (Era)'); }

  /** @param {GroupObserver} observer */
  attach(observer) { throw new Error('Not implemented yet: StudyGroup.attach (Era)'); }

  /** @param {GroupObserver} observer */
  detach(observer) { throw new Error('Not implemented yet: StudyGroup.detach (Era)'); }

  isMember(student) { throw new Error('Not implemented yet: StudyGroup.isMember (Era)'); }

  isFull() { throw new Error('Not implemented yet: StudyGroup.isFull (Era)'); }

  isClosed() { throw new Error('Not implemented yet: StudyGroup.isClosed (Era)'); }

  /** Used only by GroupFactory.restore() for a group that was saved as closed. */
  markClosedOnRestore(key) { throw new Error('Not implemented yet: StudyGroup.markClosedOnRestore (Era)'); }

  #close() { throw new Error('Not implemented yet: StudyGroup.#close (Era)'); }

  /** Calls update(this, message) on every observer. */
  #notifyObservers(message) { throw new Error('Not implemented yet: StudyGroup.#notifyObservers (Era)'); }
}
