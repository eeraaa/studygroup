import { GroupFilter } from './GroupFilter.js';

/** Keeps only the groups that are not full. Owner: Artesa. */
export class HasSpaceFilter extends GroupFilter {
  matches(group) { throw new Error('Not implemented yet: HasSpaceFilter.matches (Artesa)'); }
}
