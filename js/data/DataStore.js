/**
 * Saves everything in the browser and loads it again on every page. Owner: Sibora.
 * Data: localStorage key "studygroups-v1". Who is logged in: sessionStorage, so each tab can be a different student.
 * Write the saved JSON format into the README so Artesa can write the demo data in it.
 */
export const STORAGE_KEY = 'studygroups-v1';
export const SESSION_KEY = 'studygroups-current-student';

export class DataStore {
  /**
   * Loads the saved data into the services, or the demo data if nothing is saved yet.
   * Groups are rebuilt through factory.restore().
   */
  async load({ auth, factory, manager }) { throw new Error('Not implemented yet: DataStore.load (Sibora)'); }

  /** Saves students, courses, groups, sessions, notifications and the factory's nextId. */
  save({ auth, factory, manager }) { throw new Error('Not implemented yet: DataStore.save (Sibora)'); }

  /** Deletes the saved data, so the next load starts from the demo data. */
  reset() { throw new Error('Not implemented yet: DataStore.reset (Sibora)'); }

  /** @returns {number|null} */
  getLoggedInId() { throw new Error('Not implemented yet: DataStore.getLoggedInId (Sibora)'); }

  setLoggedInId(id) { throw new Error('Not implemented yet: DataStore.setLoggedInId (Sibora)'); }

  clearLoggedIn() { throw new Error('Not implemented yet: DataStore.clearLoggedIn (Sibora)'); }
}
