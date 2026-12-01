// "Notifications" screen. Owner: Era. Built from the "Notifications" mockup.
// Shows what Student.update() stored: news from every group the student is in, newest first.
import { AppController } from '../controller/AppController.js';
import { renderSidebar } from './sidebar.js';
import { el, icon, formatWhen } from './dom.js';

renderSidebar('notifications');

const main = document.getElementById('notifications-page');

// Until AppController (Dea) and DataStore (Sibora) are finished, the page shows the mockup's sample notifications.
let app = null;
try {
  app = await AppController.start();
} catch (error) {
  console.warn('Showing sample data until AppController is ready:', error.message);
}

const minutesAgo = (m) => new Date(Date.now() - m * 60000).toISOString();
const SAMPLE = [
  { groupId: 4, groupName: 'Final Review Marathon', message: 'New session on Sat 5 Dec, 11:00 · Library room 1', at: minutesAgo(25), read: false },
  { groupId: 1, groupName: 'Patterns Exam Prep', message: 'New session on Thu 3 Dec, 14:00 · Library room 2', at: minutesAgo(190), read: false },
  { groupId: 7, groupName: 'Exam Week Crammers', message: 'Group closed: the organiser left the group.', at: minutesAgo(3 * 1440), read: true },
  { groupId: 6, groupName: 'Proofs Before Breakfast', message: 'New session on Fri 4 Dec, 08:00 · Café corner', at: minutesAgo(5 * 1440), read: true }
];

function loadNotifications() {
  if (!app) return SAMPLE;
  if (!app.getCurrentStudent()) {
    location.href = '../index.html';
    return [];
  }
  return app.getNotifications();
}

function markAllRead() {
  if (app) app.markAllRead();
  else SAMPLE.forEach((n) => { n.read = true; });
  render();
}

/** Splits a stored message into a title and a body line, as in the mockup. */
function describe(n) {
  if (n.message.startsWith('New session on ')) {
    return { kind: 'session', title: `New session in ${n.groupName}`, body: n.message.slice('New session on '.length) };
  }
  if (n.message.startsWith('Group closed')) {
    return { kind: 'closed', title: `${n.groupName} was closed`, body: 'The organiser left the group, so it no longer appears in search.' };
  }
  return { kind: 'session', title: n.groupName, body: n.message };
}

function render() {
  const items = loadNotifications();
  const unread = items.filter((n) => !n.read).length;
  const summary = unread === 0 ? 'You are all caught up.' : `${unread} unread notification${unread === 1 ? '' : 's'}.`;

  const list = items.length
    ? el('ul', { class: 'list' }, items.map((n) => {
        const d = describe(n);
        return el('li', {},
          el('a', { class: `item${n.read ? '' : ' unread'}`, href: `group.html?id=${encodeURIComponent(n.groupId)}` },
            el('span', { class: `badge${d.kind === 'closed' ? ' closed' : ''}` }, icon(d.kind === 'closed' ? 'closed' : 'calendar', 18)),
            el('span', { class: 'text' },
              el('span', { class: 'title' }, d.title),
              el('span', { class: 'body' }, d.body),
              el('span', { class: 'when' }, formatWhen(n.at))),
            !n.read && el('span', { class: 'dot' }, el('span', { class: 'visually-hidden' }, 'Unread'))));
      }))
    : el('div', { class: 'empty' },
        el('p', {}, el('strong', {}, 'No notifications yet')),
        el('p', { class: 'note' }, 'Join a group, and you will hear here when its organiser adds a session.'));

  main.replaceChildren(
    el('div', { class: 'wrap' },
      !app && el('p', { class: 'alert info' }, 'Sample data: this page shows your real notifications once AppController and DataStore are connected.'),
      el('div', { class: 'head' },
        el('div', {}, el('h1', {}, 'Notifications'), el('p', { class: 'summary', 'aria-live': 'polite' }, summary)),
        unread > 0 && el('button', { type: 'button', class: 'btn', onClick: markAllRead }, 'Mark all as read')),
      list,
      el('p', { class: 'note' }, 'You are notified when an organiser adds a session to one of your groups, and when a group you are in closes.')));
}

render();
