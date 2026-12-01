import { Student } from '../domain/Student.js';

/**
 * Accounts: register, login, logout, who is logged in. Owner: Sibora.
 * Passwords are hashed with Web Crypto (PBKDF2) and a random salt; the password itself is never stored.
 */
export class AuthService {
  #store;
  #students = [];
  #current = null;

  /** @param {DataStore} store used to remember who is logged in (sessionStorage) */
  constructor(store) {
    this.#store = store;
  }

  /**
   * Errors: an empty field, or an email that is already registered.
   * @returns {Promise<Student>}
   */
  async register(name, email, password) { throw new Error('Not implemented yet: AuthService.register (Sibora)'); }

  /**
   * Error: "Wrong email or password" (the same message for both cases).
   * @returns {Promise<Student>}
   */
  async login(email, password) { throw new Error('Not implemented yet: AuthService.login (Sibora)'); }

  logout() { throw new Error('Not implemented yet: AuthService.logout (Sibora)'); }

  /** @returns {Student|null} */
  getCurrentStudent() { throw new Error('Not implemented yet: AuthService.getCurrentStudent (Sibora)'); }

  /** Used by DataStore when loading. */
  addStudent(student) { throw new Error('Not implemented yet: AuthService.addStudent (Sibora)'); }

  /** @returns {Student|undefined} */
  findStudentById(id) { throw new Error('Not implemented yet: AuthService.findStudentById (Sibora)'); }

  /** @returns {Student[]} used by DataStore when saving */
  getAllStudents() { throw new Error('Not implemented yet: AuthService.getAllStudents (Sibora)'); }

  /** @returns {string} a random salt, as hex */
  static newSalt() { throw new Error('Not implemented yet: AuthService.newSalt (Sibora)'); }

  /** @returns {Promise<string>} the PBKDF2 hash of password + salt, as hex */
  static async hashPassword(password, salt) { throw new Error('Not implemented yet: AuthService.hashPassword (Sibora)'); }
}
