/** One scheduled meeting of a group. Created only by StudyGroup.addSession(). Owner: Era. */
export class StudySession {
  #start;
  #location;

  /** @param {Date} start @param {string} location */
  constructor(start, location) {
    this.#start = start;
    this.#location = location;
  }

  get start() { return this.#start; }
  get location() { return this.#location; }
}
