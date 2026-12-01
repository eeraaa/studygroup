/**
 * Observer interface: anything that wants to hear news from a study group. Owner: Era.
 * JavaScript has no interfaces, so this is a base class whose method must be overridden.
 */
export class GroupObserver {
  /**
   * @param {StudyGroup} group the group the news is about
   * @param {string} message for example "New session on Mon 7 Dec · 10:00"
   */
  update(group, message) {
    throw new Error(`${this.constructor.name} must implement update(group, message)`);
  }
}
