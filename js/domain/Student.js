import { GroupObserver } from '../observers/GroupObserver.js';

/**
 * A registered student, and the concrete observer in the Observer pattern.
 * Owners: Sibora (account fields) · Era (update, notifications).
 */
export class Student extends GroupObserver {
  #id;
  #name;
  #email;
  #salt;
  #passwordHash;
  #notifications;

  /**
   * @param {{id:number, name:string, email:string, salt:string, passwordHash:string,
   *          notifications?: {groupName:string, message:string, at:string, read:boolean}[]}} data
   */
  constructor({ id, name, email, salt, passwordHash, notifications = [] }) {
    super();
    this.#id = id;
    this.#name = name;
    this.#email = email;
    this.#salt = salt;
    this.#passwordHash = passwordHash;
    this.#notifications = notifications;
  }

  get id() { return this.#id; }
  get name() { return this.#name; }
  get email() { return this.#email; }
  get salt() { return this.#salt; }
  get passwordHash() { return this.#passwordHash; }

  /** Observer: adds {groupName, message, at, read: false} to the notifications. Owner: Era. */
  update(group, message) { throw new Error('Not implemented yet: Student.update (Era)'); }

  /** @returns notifications, newest first. Owner: Era. */
  getNotifications() { throw new Error('Not implemented yet: Student.getNotifications (Era)'); }

  /** Owner: Era. */
  markAllRead() { throw new Error('Not implemented yet: Student.markAllRead (Era)'); }
}
