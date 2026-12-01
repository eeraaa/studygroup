import { AuthService } from '../services/AuthService.js';
import { StudyGroup } from '../domain/StudyGroup.js';

/**
 * The demo data loaded the first time the app opens. Owner: Artesa.
 * Same JSON format as DataStore saves (see the README, "Saved data format").
 *
 * Matches the UI mockups:
 * - Era, Dea, Artesa and Sibora (password demo1234) plus 8 classmates
 * - Courses NSSA-383, MATH-241, ISTE-240
 * - Seven groups, one of them closed (Exam Week Crammers: the organiser left)
 * - Sessions and notifications, so each of the four sees unread news after logging in
 *
 * Session times are counted from today, so they still show as upcoming on the day we present.
 * @returns {Promise<object>}
 */

const DEMO_PASSWORD = 'demo1234';
const DAY = 86400000;
const MINUTE = 60000;

/** A date `days` from today at hh:mm local time. */
function inDays(days, hour, minute = 0) {
  const date = new Date(Date.now() + days * DAY);
  date.setHours(hour, minute, 0, 0);
  return date;
}

/** An ISO time `minutes` ago, for notifications. */
function minutesAgo(minutes) {
  return new Date(Date.now() - minutes * MINUTE).toISOString();
}

/** The same text StudyGroup.addSession() writes, so demo and real notifications look alike. */
function sessionMessage(start, location) {
  return `New session on ${StudyGroup.formatStart(start)} · ${location}`;
}

/** Builds one saved student with a hashed password (never the password itself). */
async function student(id, name, email, notifications = []) {
  const salt = AuthService.newSalt();
  return {
    id,
    name,
    email,
    salt,
    passwordHash: await AuthService.hashPassword(DEMO_PASSWORD, salt),
    notifications
  };
}

export async function demoData() {
  // ---- Sessions (start times computed from today) ----
  const patternsStart = inDays(2, 14);       // Patterns Exam Prep
  const umlStart = inDays(6, 10);            // UML Practice Sessions
  const linearStart = inDays(1, 16, 30);     // Linear Algebra Problem Sets
  const marathonStart = inDays(4, 11);       // Final Review Marathon
  const webStart = inDays(3, 18);            // Web Project Check-ins
  const proofsStart = inDays(3, 8);          // Proofs Before Breakfast

  const patterns = { start: patternsStart, location: 'Library room 2' };
  const uml = { start: umlStart, location: 'Room B12' };
  const linear = { start: linearStart, location: 'Online' };
  const marathon = { start: marathonStart, location: 'Library room 1' };
  const web = { start: webStart, location: 'Lab 3' };
  const proofs = { start: proofsStart, location: 'Café corner' };

  // ---- Notifications for the four of us ----
  const note = (groupId, groupName, session, minutes, read = false) => ({
    groupId, groupName, message: sessionMessage(session.start, session.location), at: minutesAgo(minutes), read
  });

  const eraNotes = [
    note(4, 'Final Review Marathon', marathon, 25),
    note(1, 'Patterns Exam Prep', patterns, 190),
    { groupId: 7, groupName: 'Exam Week Crammers', message: 'Group closed: the organiser left the group.', at: minutesAgo(3 * 1440), read: true },
    note(6, 'Proofs Before Breakfast', proofs, 5 * 1440, true)
  ];
  const deaNotes = [note(1, 'Patterns Exam Prep', patterns, 190)];
  const artesaNotes = [
    note(1, 'Patterns Exam Prep', patterns, 190),
    note(3, 'Linear Algebra Problem Sets', linear, 2 * 1440, true)
  ];
  const siboraNotes = [note(2, 'UML Practice Sessions', uml, 60)];

  // ---- Students: the team (1–4) and 8 classmates (5–12) ----
  const students = await Promise.all([
    student(1, 'Era Saqipi', 'era@studygroups.test', eraNotes),
    student(2, 'Dea Lika', 'dea@studygroups.test', deaNotes),
    student(3, 'Artesa Qela', 'artesa@studygroups.test', artesaNotes),
    student(4, 'Sibora Berisha', 'sibora@studygroups.test', siboraNotes),
    student(5, 'Liridon Gashi', 'liridon@studygroups.test'),
    student(6, 'Arta Morina', 'arta@studygroups.test'),
    student(7, 'Blerim Krasniqi', 'blerim@studygroups.test'),
    student(8, 'Drita Hoxha', 'drita@studygroups.test'),
    student(9, 'Valon Berisha', 'valon@studygroups.test'),
    student(10, 'Elira Shala', 'elira@studygroups.test'),
    student(11, 'Faton Rexhepi', 'faton@studygroups.test'),
    student(12, 'Lume Kelmendi', 'lume@studygroups.test')
  ]);

  const courses = [
    { code: 'NSSA-383', title: 'Software Design Principles and Patterns' },
    { code: 'MATH-241', title: 'Linear Algebra' },
    { code: 'ISTE-240', title: 'Web and Mobile II' }
  ];

  const saved = (s) => ({ start: s.start.toISOString(), location: s.location });

  // memberIds: organiser first, never more than maxMembers.
  const groups = [
    { id: 1, name: 'Patterns Exam Prep', courseCode: 'NSSA-383', organiserId: 1, maxMembers: 6,
      memberIds: [1, 2, 3], sessions: [saved(patterns)], closed: false },
    { id: 2, name: 'UML Practice Sessions', courseCode: 'NSSA-383', organiserId: 3, maxMembers: 6,
      memberIds: [3, 4, 5, 7, 8, 9], sessions: [saved(uml)], closed: false },               // full: 6 of 6
    { id: 3, name: 'Linear Algebra Problem Sets', courseCode: 'MATH-241', organiserId: 4, maxMembers: 4,
      memberIds: [4, 3], sessions: [saved(linear)], closed: false },
    { id: 4, name: 'Final Review Marathon', courseCode: 'NSSA-383', organiserId: 2, maxMembers: 12,
      memberIds: [2, 1, 5, 6, 7, 8, 9, 10, 11, 12], sessions: [saved(marathon)], closed: false }, // 10 of 12
    { id: 5, name: 'Web Project Check-ins', courseCode: 'ISTE-240', organiserId: 5, maxMembers: 5,
      memberIds: [5, 6, 10, 11], sessions: [saved(web)], closed: false },                    // 4 of 5
    { id: 6, name: 'Proofs Before Breakfast', courseCode: 'MATH-241', organiserId: 2, maxMembers: 8,
      memberIds: [2, 1, 9, 10, 12], sessions: [saved(proofs)], closed: false },             // 5 of 8
    // Closed: the organiser (Arta) left, Era and Valon are still listed.
    { id: 7, name: 'Exam Week Crammers', courseCode: 'MATH-241', organiserId: 6, maxMembers: 6,
      memberIds: [1, 9], sessions: [], closed: true }
  ];

  return { version: 1, students, courses, groups, nextGroupId: 8 };
}
