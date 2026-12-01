import { GroupObserver } from './GroupObserver.js';

/**
 * A second observer that writes every group event to the browser console. Owner: Era.
 * It shows the Observer pattern paying off: a new kind of notification is one new class,
 * and StudyGroup did not change at all to support it.
 *
 * GroupFactory attaches one LoggingObserver to every group it creates or restores:
 *   group.attach(logger);
 */
export class LoggingObserver extends GroupObserver {
  #entries = [];

  update(group, message) {
    const entry = `[${new Date().toLocaleString('en-GB')}] ${group.name}: ${message}`;
    this.#entries.push(entry);
    console.info(entry);
  }

  /** Everything logged since the page opened, oldest first. */
  get entries() {
    return [...this.#entries];
  }
}
