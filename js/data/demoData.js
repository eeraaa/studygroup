/**
 * The demo data loaded the first time the app opens. Owner: Artesa.
 * Same JSON format as DataStore saves (see the README).
 *
 * Must contain, matching the UI mockups:
 * - Era, Dea, Artesa and Sibora (password demo1234) plus 8 classmates
 * - Courses NSSA-383, MATH-241, ISTE-240
 * - Patterns Exam Prep (Era organiser; Dea, Artesa), UML Practice Sessions (Artesa, full 6 of 6),
 *   Linear Algebra Problem Sets (Sibora; Artesa), Final Review Marathon (Dea; Era, 10 of 12),
 *   Proofs Before Breakfast (Dea; Era, 5 of 8), Web Project Check-ins (4 of 5),
 *   Exam Week Crammers (closed: the organiser left; Era still listed)
 * - Sessions and notifications so each of the four sees unread news after logging in
 *
 * @returns {Promise<object>}
 */
export async function demoData() {
  throw new Error('Not implemented yet: demoData (Artesa)');
}
