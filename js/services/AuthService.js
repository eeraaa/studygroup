import { Student } from '../domain/Student.js';

const MIN_PASSWORD_LENGTH = 8;
const PBKDF2_ITERATIONS = 100000;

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
   * Creates an account and logs the new student in ("You can join groups right after").
   * Errors: an empty field, a password under 8 characters, or an email that is already registered.
   * @returns {Promise<Student>}
   */
  async register(name, email, password) {
    const cleanName = String(name ?? '').trim();
    const cleanEmail = AuthService.#normalise(email);
    password = String(password ?? '');

    if (!cleanName) throw new Error('Enter your full name.');
    if (!cleanEmail.includes('@')) throw new Error('Enter your university email.');
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`The password needs at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    if (this.#findByEmail(cleanEmail)) {
      throw new Error('An account with this email already exists. Log in instead, or use another email.');
    }

    const salt = AuthService.newSalt();
    const passwordHash = await AuthService.hashPassword(password, salt);
    const id = Math.max(0, ...this.#students.map((s) => s.id)) + 1;
    const student = new Student({ id, name: cleanName, email: cleanEmail, salt, passwordHash });

    this.#students.push(student);
    this.#setCurrent(student);
    return student;
  }

  /**
   * Error: "Wrong email or password" (the same message for both cases,
   * so nobody can find out which emails have an account).
   * @returns {Promise<Student>}
   */
  async login(email, password) {
    const student = this.#findByEmail(AuthService.#normalise(email));
    const hash = student ? await AuthService.hashPassword(String(password ?? ''), student.salt) : null;

    if (!student || hash !== student.passwordHash) {
      throw new Error('Wrong email or password.');
    }

    this.#setCurrent(student);
    return student;
  }

  logout() {
    this.#current = null;
    this.#store.clearLoggedIn();
  }

  /**
   * Every page is a new start, so the logged-in student is looked up again
   * from the ID that DataStore kept in sessionStorage.
   * @returns {Student|null}
   */
  getCurrentStudent() {
    if (!this.#current) {
      const id = this.#store.getLoggedInId();
      this.#current = id === null ? null : this.findStudentById(id) ?? null;
    }
    return this.#current;
  }

  /** Used by DataStore when loading. */
  addStudent(student) {
    if (this.findStudentById(student.id)) throw new Error(`Student ${student.id} already exists.`);
    this.#students.push(student);
  }

  /** @returns {Student|undefined} */
  findStudentById(id) {
    return this.#students.find((s) => s.id === id);
  }

  /** @returns {Student[]} used by DataStore when saving */
  getAllStudents() {
    return [...this.#students];
  }

  /** @returns {string} a random salt, as hex */
  static newSalt() {
    return AuthService.#toHex(crypto.getRandomValues(new Uint8Array(16)));
  }

  /** @returns {Promise<string>} the PBKDF2 hash of password + salt, as hex */
  static async hashPassword(password, salt) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: PBKDF2_ITERATIONS },
      key,
      256
    );
    return AuthService.#toHex(new Uint8Array(bits));
  }

  #setCurrent(student) {
    this.#current = student;
    this.#store.setLoggedInId(student.id);
  }

  #findByEmail(email) {
    return this.#students.find((s) => s.email === email);
  }

  static #normalise(email) {
    return String(email ?? '').trim().toLowerCase();
  }

  static #toHex(bytes) {
    return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
}
