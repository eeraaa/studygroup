// "Group detail" screen. Owner: Era. Built from the "Group detail" mockup.
// Shows one group (?id=…): its sessions and members, and what the logged-in student can do.
// The organiser adds sessions here (Observer: every member is notified) and can leave, which closes the group.
import { AppController } from '../controller/AppController.js';
import { renderSidebar } from './sidebar.js';
import { el, icon, formatDateTime, joinNames } from './dom.js';

renderSidebar('');

const main = document.getElementById('group-page');
const groupId = Number(new URLSearchParams(location.search).get('id')) || 1;

// Until AppController (Dea) and DataStore (Sibora) are finished, the page shows the mockup's sample group.
let app = null;
try {
  app = await AppController.start();
} catch (error) {
  console.warn('Showing sample data until AppController is ready:', error.message);
}

const SAMPLE = {
  name: 'Patterns Exam Prep',
  courseCode: 'NSSA-383',
  courseTitle: 'SW Design Principles and Patterns',
  organiserName: 'Era Saqipi',
  closed: false,
  maxMembers: 6,
  members: [
    { name: 'Era Saqipi', isOrganiser: true, isMe: true },
    { name: 'Dea Lika', isOrganiser: false, isMe: false },
    { name: 'Artesa Qela', isOrganiser: false, isMe: false }
  ],
  sessions: [{ start: new Date(Date.now() + 2 * 86400000), location: 'Library room 2' }],
  iAmOrganiser: true,
  iAmMember: true,
  full: false
};

const state = {
  sessionError: '',
  sessionNotice: '',
  pageNotice: null,
  confirmingLeave: false,
  form: { date: '', time: '', location: '' }
};

/** Turns a StudyGroup into the plain values the page shows. */
function toView(group, me) {
  return {
    name: group.name,
    courseCode: group.course.code,
    courseTitle: group.course.title,
    organiserName: group.organiser.name,
    closed: group.isClosed(),
    maxMembers: group.maxMembers,
    members: group.members.map((m) => ({ name: m.name, isOrganiser: group.isOrganiser(m), isMe: m.id === me.id })),
    sessions: group.upcomingSessions().map((s) => ({ start: s.start, location: s.location })),
    iAmOrganiser: group.isOrganiser(me),
    iAmMember: group.isMember(me),
    full: group.isFull()
  };
}

function loadView() {
  if (!app) return SAMPLE;
  const me = app.getCurrentStudent();
  if (!me) {
    location.href = '../index.html';
    return null;
  }
  return toView(app.getGroup(groupId), me);
}

function initials(name) {
  return name.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

// ---- Actions ----

function addSession() {
  const { date, time, location: place } = state.form;
  const start = new Date(`${date}T${time}`);
  try {
    if (app) {
      app.addSession(groupId, start, place);
    } else {
      // Sample mode: same checks as StudyGroup.addSession, kept on this page only.
      if (Number.isNaN(start.getTime())) throw new Error('Pick a date and a start time.');
      if (start <= new Date()) throw new Error('The start time must be in the future.');
      if (!place.trim()) throw new Error('Add a location, for example a room or “Online”.');
      SAMPLE.sessions.push({ start, location: place.trim() });
      SAMPLE.sessions.sort((a, b) => a.start - b.start);
    }
    const view = loadView();
    state.sessionError = '';
    state.sessionNotice = `Session added. ${joinNames(view.members.map((m) => m.name.split(' ')[0]))} ${view.members.length === 1 ? 'was' : 'were'} notified.`;
    state.form = { date: '', time: '', location: '' };
  } catch (error) {
    state.sessionNotice = '';
    state.sessionError = error.message;
  }
  render();
}

function join() {
  try {
    if (!app) throw new Error('Joining works once AppController is connected.');
    app.joinGroup(groupId);
    state.pageNotice = { kind: 'success', text: 'You joined the group. You will be notified of new sessions.' };
  } catch (error) {
    state.pageNotice = { kind: 'error', text: error.message };
  }
  render();
}

function leave() {
  try {
    if (!app) throw new Error('Leaving works once AppController is connected.');
    app.leaveGroup(groupId);
    location.href = 'my-groups.html';
  } catch (error) {
    state.confirmingLeave = false;
    state.pageNotice = { kind: 'error', text: error.message };
    render();
  }
}

// ---- Rendering ----

function alertBox(kind, text) {
  return el('p', { class: `alert ${kind}`, role: kind === 'error' ? 'alert' : 'status' }, text);
}

function sessionsCard(view) {
  const list = view.sessions.length
    ? el('ul', { class: 'sessions' }, view.sessions.map((s) =>
        el('li', { class: 'session' },
          el('span', { class: 'badge' }, icon('calendar', 20)),
          el('div', {}, el('strong', {}, formatDateTime(s.start)), el('span', {}, s.location)))))
    : el('p', { class: 'hint' }, view.closed ? 'No sessions: this group is closed.' : 'No upcoming sessions yet.');
  return el('section', { class: 'card' }, el('h2', {}, 'Upcoming sessions'), list);
}

function addSessionCard(view) {
  const field = (id, label, type, key) =>
    el('div', { class: 'field' },
      el('label', { for: id }, label),
      el('input', { id, type, value: state.form[key], onInput: (e) => { state.form[key] = e.target.value; } }));
  return el('section', { class: 'card', 'aria-labelledby': 'add-session' },
    el('div', {},
      el('h2', { id: 'add-session' }, 'Add a session'),
      el('p', { class: 'hint' }, 'Only you, as organiser, can add sessions. Every member is notified.')),
    el('div', { class: 'fields' },
      field('s-date', 'Date', 'date', 'date'),
      field('s-time', 'Start time', 'time', 'time'),
      field('s-loc', 'Location', 'text', 'location')),
    state.sessionError && alertBox('error', state.sessionError),
    state.sessionNotice && alertBox('success', state.sessionNotice),
    el('div', { class: 'actions' },
      el('button', { type: 'button', class: 'btn', onClick: addSession }, 'Add session and notify members')));
}

function membersCard(view) {
  const percent = Math.round((view.members.length / view.maxMembers) * 100);
  return el('section', { class: 'card' },
    el('div', { class: 'card-head' },
      el('h2', {}, 'Members'),
      el('span', {}, `${view.members.length} of ${view.maxMembers}`)),
    el('div', { class: 'bar' }, el('div', { style: `width: ${percent}%` })),
    el('ul', { class: 'members' }, view.members.map((m) =>
      el('li', { class: 'member' },
        el('span', { class: `avatar${m.isMe ? ' me' : ''}`, 'aria-hidden': 'true' }, initials(m.name)),
        el('span', {}, m.isMe ? `${m.name} (you)` : m.name),
        m.isOrganiser && el('span', { class: 'role' }, 'Organiser')))));
}

function leaveCard(view) {
  const others = view.members.filter((m) => !m.isMe).map((m) => m.name.split(' ')[0]);
  const text = view.iAmOrganiser
    ? `You are the organiser. If you leave, the group closes, it disappears from search${others.length ? `, and ${joinNames(others)} ${others.length === 1 ? 'is' : 'are'} notified` : ''}.`
    : 'You will stop getting notifications from this group. You can join again later if there is space.';
  const confirm = el('div', { class: 'confirm' },
    el('strong', {}, view.iAmOrganiser ? `Close ${view.name} for everyone?` : `Leave ${view.name}?`),
    el('div', { class: 'actions' },
      el('button', { type: 'button', class: 'btn danger-solid', onClick: leave }, view.iAmOrganiser ? 'Yes, close it' : 'Yes, leave'),
      el('button', { type: 'button', class: 'btn secondary', onClick: () => { state.confirmingLeave = false; render(); } }, 'Cancel')));
  return el('section', { class: 'card warn' },
    el('h2', {}, 'Leave this group'),
    el('p', { class: 'hint' }, text),
    state.confirmingLeave
      ? confirm
      : el('button', { type: 'button', class: 'btn danger', onClick: () => { state.confirmingLeave = true; render(); } },
          view.iAmOrganiser ? 'Leave and close group' : 'Leave group'));
}

function joinCard(view) {
  return el('section', { class: 'card' },
    el('h2', {}, 'Join this group'),
    view.full
      ? el('p', { class: 'hint' }, 'This group is full. Try again later, or find another group with free places.')
      : [el('p', { class: 'hint' }, 'You will be notified whenever the organiser adds a session.'),
         el('button', { type: 'button', class: 'btn', onClick: join }, 'Join group')]);
}

function render() {
  let view;
  try {
    view = loadView();
  } catch (error) {
    main.replaceChildren(
      el('div', { class: 'wrap' },
        el('a', { class: 'back', href: 'browse.html' }, icon('back'), 'Back to browse'),
        alertBox('error', error.message)));
    return;
  }
  if (!view) return;
  document.title = `${view.name} · Study Groups`;

  const chips = el('div', { class: 'chips' },
    el('span', { class: 'chip course' }, view.courseCode),
    el('span', { class: `chip ${view.closed ? 'closed' : 'open'}` }, view.closed ? 'Closed' : 'Open'),
    view.iAmOrganiser && el('span', { class: 'chip' }, 'You organise this'),
    view.iAmMember && !view.iAmOrganiser && el('span', { class: 'chip' }, 'Member'));

  const side = [membersCard(view)];
  if (!view.closed && view.iAmMember) side.push(leaveCard(view));
  if (!view.closed && !view.iAmMember) side.push(joinCard(view));

  const mainCol = [sessionsCard(view)];
  if (!view.closed && view.iAmOrganiser) mainCol.push(addSessionCard(view));

  main.replaceChildren(
    el('div', { class: 'wrap' },
      el('a', { class: 'back', href: 'browse.html' }, icon('back'), 'Back to browse'),
      !app && alertBox('info', 'Sample data: this page shows real groups once AppController and DataStore are connected.'),
      state.pageNotice && alertBox(state.pageNotice.kind, state.pageNotice.text),
      el('header', {},
        chips,
        el('h1', {}, view.name),
        el('p', { class: 'sub' }, `${view.courseTitle} · Organised by ${view.iAmOrganiser ? 'you' : view.organiserName}`)),
      view.closed && alertBox('info', 'This group is closed: the organiser left, so it no longer appears in search.'),
      el('div', { class: 'columns' },
        el('div', { class: 'col-main' }, mainCol),
        el('div', { class: 'col-side' }, side))));
}

render();
