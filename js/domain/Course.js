/** A course from the catalogue, for example NSSA-383. Owner: Dea. */
export class Course {
  #code;
  #title;

  constructor(code, title) {
    this.#code = code;
    this.#title = title;
  }

  get code() { return this.#code; }
  get title() { return this.#title; }
}
