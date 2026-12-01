import { GroupObserver } from './GroupObserver.js';

/**
 * A second observer that writes every group event to the console. Owner: Era (at the end).
 * It shows that a new kind of notification needs no change to StudyGroup.
 */
export class LoggingObserver extends GroupObserver {
  update(group, message) { throw new Error('Not implemented yet: LoggingObserver.update (Era)'); }
}
