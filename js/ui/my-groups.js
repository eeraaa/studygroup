// "My groups" screen. Owner: Artesa. Built from the "My groups" mockup.
// Lists the groups the logged-in student belongs to (GroupManager.getMyGroups()), closed ones included.
// Members can leave from here; the organiser leaves from the group page, where closing is confirmed.
import { AppController } from '../controller/AppController.js';
import { renderSidebar } from './sidebar.js';
import { el, formatDateTime } from './dom.js';

renderSidebar('my-groups');

const main = document.getElementById('my-groups-page');

const state = {
  notice: null,        // { kind: 'success' | 'error', text }
  confirmingId: null   // the group whose Leave button was pressed once
};

let app = null;
try {
  app = await AppController.start();
} catch (error) {
  console.error(error);
  main.replaceChildren(el('div', { class: 'wrap' },
    el('h1', {}, 'My groups'),
    el('p', { class: 'alert error', role: 'alert' }, `The app could not start: ${error.message}`)));
}

// ---- Actions ----

function leave(group) {
  try {
    app.leaveGroup(group.id);
    state.notice = { kind: 'success', text: `You left ${group.name}. You will not get its notifications any more.` };
  } catch (error) {
    state.notice = { kind: 'error', text: error.message };
  }
  state.confirmingId = null;
  render();
}

// ---- Rendering ----

function detailText(group) {
  if (group.isClosed()) return 'Closed: the organiser left the group.';
  const next = group.upcomingSessions()[0];
  const size = `${group.members.length} of ${group.maxMembers} members`;
  return next ? `${size} · Next: ${formatDateTime(next.start)} · ${next.location}` : `${size} · No sessions planned yet`;
}

function row(group, me) {
  const closed = group.isClosed();
  const organiser = group.isOrganiser(me);
  const link = `group.html?id=${encodeURIComponent(group.id)}`;

  const buttons = [];
  if (!closed) buttons.push(el('a', { class: 'btn secondary', href: link }, 'Open'));
  if (!closed && !organiser) {
    if (state.confirmingId === group.id) {
      buttons.push(
        el('button', { type: 'button', class: 'btn danger-solid', onClick: () => leave(group) }, 'Yes, leave'),
        el('button', { type: 'button', class: 'btn secondary', onClick: () => { state.confirmingId = null; render(); } }, 'Cancel'));
    } else {
      buttons.push(el('button', { type: 'button', class: 'btn danger', onClick: () => { state.confirmingId = group.id; render(); } }, 'Leave'));
    }
  }

  return el('li', { class: `row${closed ? ' closed' : ''}` },
    el('div', { class: 'row-text' },
      el('div', { class: 'chips' },
        el('span', { class: 'chip course' }, group.course.code),
        organiser && !closed && el('span', { class: 'chip' }, 'Organiser'),
        !organiser && !closed && el('span', { class: 'chip member' }, 'Member'),
        closed && el('span', { class: 'chip closed' }, 'Closed')),
      el('h2', {}, group.name),
      el('p', {}, detailText(group))),
    buttons.length > 0 && el('div', { class: 'actions' }, buttons));
}

function render() {
  if (!app) return;
  const me = app.getCurrentStudent();
  if (!me) {
    location.href = '../index.html';
    return;
  }

  const groups = app.getMyGroups();
  // Open groups first, closed ones at the bottom, as in the mockup.
  groups.sort((a, b) => Number(a.isClosed()) - Number(b.isClosed()));
  const active = groups.filter((g) => !g.isClosed()).length;
  const closed = groups.length - active;
  const summary = `${active} active group${active === 1 ? '' : 's'}${closed ? `, ${closed} closed` : ''}.`;

  main.replaceChildren(
    el('div', { class: 'wrap' },
      el('div', {},
        el('h1', {}, 'My groups'),
        el('p', { class: 'sub' }, summary)),
      state.notice && el('p', { class: `alert ${state.notice.kind}`, role: state.notice.kind === 'error' ? 'alert' : 'status' }, state.notice.text),
      groups.length
        ? el('ul', { class: 'rows' }, groups.map((g) => row(g, me)))
        : el('div', { class: 'empty' },
            el('p', { class: 'empty-title' }, 'You are not in any group yet'),
            el('p', {}, el('a', { href: 'browse.html' }, 'Browse groups'), ' to join one, or ',
              el('a', { href: 'create.html' }, 'create your own'), '.')),
      el('p', { class: 'note' }, 'Closed groups stay here so you can see what happened. They never appear in search.')));
}

render();
