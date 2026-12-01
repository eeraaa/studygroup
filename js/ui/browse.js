// "Browse groups" screen. Owner: Artesa. Built from the "Browse groups" mockup.
// Shows every open group, filtered by course and "Only groups with free places" (Strategy:
// AppController turns the choices into CourseFilter / HasSpaceFilter for GroupManager.browseGroups()).
import { AppController } from '../controller/AppController.js';
import { renderSidebar } from './sidebar.js';
import { el, icon, formatDateTime } from './dom.js';

renderSidebar('browse');

const main = document.getElementById('browse-page');

const state = {
  course: 'all',        // 'all' or a course code
  onlyWithSpace: false,
  notice: null          // { kind: 'success' | 'error', text }
};

let app = null;
try {
  app = await AppController.start();
} catch (error) {
  console.error(error);
  main.replaceChildren(el('div', { class: 'wrap' },
    el('h1', {}, 'Find a study group'),
    el('p', { class: 'alert error', role: 'alert' }, `The app could not start: ${error.message}`)));
}

// ---- Actions ----

function pickCourse(code) {
  state.course = code;
  state.notice = null;
  render();
}

function toggleSpace() {
  state.onlyWithSpace = !state.onlyWithSpace;
  state.notice = null;
  render();
}

function join(group) {
  try {
    app.joinGroup(group.id);
    state.notice = { kind: 'success', text: `You joined ${group.name}. You will be notified of new sessions.` };
  } catch (error) {
    state.notice = { kind: 'error', text: error.message };
  }
  render();
}

// ---- Rendering ----

function nextSessionText(group) {
  const next = group.upcomingSessions()[0];
  return next ? `Next: ${formatDateTime(next.start)} · ${next.location}` : 'No sessions planned yet';
}

function filterBar(courses) {
  const options = [{ code: 'all', label: 'All courses' }, ...courses.map((c) => ({ code: c.code, label: c.code }))];
  return el('div', { class: 'filters' },
    el('span', { class: 'filters-label' }, 'Course'),
    options.map((o) =>
      el('button', {
        type: 'button',
        class: `pill${state.course === o.code ? ' selected' : ''}`,
        'aria-pressed': String(state.course === o.code),
        onClick: () => pickCourse(o.code)
      }, o.label)),
    el('span', { class: 'spacer' }),
    el('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': String(state.onlyWithSpace), onClick: toggleSpace },
      el('span', { class: `track${state.onlyWithSpace ? ' on' : ''}`, 'aria-hidden': 'true' }, el('span', { class: 'thumb' })),
      'Only groups with free places'));
}

function groupCard(group, me) {
  const count = group.members.length;
  const isOrganiser = group.isOrganiser(me);
  const isMember = group.isMember(me);
  const full = group.isFull();
  const percent = Math.round((count / group.maxMembers) * 100);

  let action = null;
  if (isMember && !isOrganiser) {
    action = el('span', { class: 'joined' }, icon('check'), 'You joined');
  } else if (!isMember && full) {
    action = el('button', { type: 'button', class: 'btn muted', disabled: true }, 'Group is full');
  } else if (!isMember) {
    action = el('button', { type: 'button', class: 'btn', onClick: () => join(group) }, 'Join group');
  }

  return el('article', { class: 'group-card' },
    el('div', { class: 'card-top' },
      el('span', { class: 'chip course' }, group.course.code),
      full && !isMember && el('span', { class: 'chip full' }, 'Full'),
      isOrganiser && el('span', { class: 'chip' }, 'You organise this')),
    el('div', { class: 'card-title' },
      el('h2', {}, group.name),
      el('p', {}, `Organised by ${isOrganiser ? 'you' : group.organiser.name}`)),
    el('div', { class: 'card-size' },
      el('span', {}, `${count} of ${group.maxMembers} members`),
      el('div', { class: 'bar' }, el('div', { class: full ? 'full' : '', style: `width: ${percent}%` }))),
    el('div', { class: 'card-next' }, icon('calendar'), el('span', {}, nextSessionText(group))),
    el('div', { class: 'actions' },
      el('a', { class: 'btn secondary', href: `group.html?id=${encodeURIComponent(group.id)}` }, 'View group'),
      action));
}

function render() {
  if (!app) return;
  const me = app.getCurrentStudent();
  if (!me) {
    location.href = '../index.html';
    return;
  }

  let groups = [];
  let loadError = '';
  try {
    groups = app.browseGroups(state.course, state.onlyWithSpace);
  } catch (error) {
    loadError = error.message;
  }

  main.replaceChildren(
    el('div', { class: 'wrap' },
      el('div', { class: 'head' },
        el('div', {},
          el('h1', {}, 'Find a study group'),
          el('p', { class: 'sub' }, 'Open groups for your courses. Join one with free places, or start your own.')),
        el('a', { class: 'btn', href: 'create.html' }, 'Create a group')),
      filterBar(app.getCourses()),
      state.notice && el('p', { class: `alert ${state.notice.kind}`, role: state.notice.kind === 'error' ? 'alert' : 'status' }, state.notice.text),
      loadError && el('p', { class: 'alert error', role: 'alert' }, loadError),
      el('p', { class: 'count' }, groups.length === 1 ? '1 open group' : `${groups.length} open groups`),
      groups.length
        ? el('div', { class: 'grid' }, groups.map((g) => groupCard(g, me)))
        : el('div', { class: 'empty' },
            el('p', { class: 'empty-title' }, 'No open groups match'),
            el('p', {}, 'Try another course, turn off the free-places filter, or ',
              el('a', { href: 'create.html' }, 'create a group'), '.'))));
}

render();
