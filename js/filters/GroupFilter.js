/**
 * Strategy interface: one search option. Owner: Artesa.
 * JavaScript has no interfaces, so this is a base class whose method must be overridden.
 */
export class GroupFilter {
  /**
   * @param {StudyGroup} group
   * @returns {boolean} true if the group should be shown
   */
  matches(group) {
    throw new Error(`${this.constructor.name} must implement matches(group)`);
  }
}
