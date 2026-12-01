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

  /**
   * Observer: called by StudyGroup when something happens in one of the student's groups.
   * Stores the news in the student's inbox. Owner: Era.
   * @param {StudyGroup} group
   * @param {string} message
   */
  update(group, message) {
    this.#notifications.push({
      groupId: group.id,
      groupName: group.name,
      message,
      at: new Date().toISOString(),
      read: false
    });
  }

  /** @returns {{groupId:number, groupName:string, message:string, at:string, read:boolean}[]} newest first. Owner: Era. */
  getNotifications() {
    return [...this.#notifications].sort((a, b) => b.at.localeCompare(a.at)).map((n) => ({ ...n }));
  }

  /** Owner: Era. */
  getUnreadCount() {
    return this.#notifications.filter((n) => !n.read).length;
  }

  /** Owner: Era. */
  markAllRead() {
    for (const n of this.#notifications) n.read = true;
  }
}
