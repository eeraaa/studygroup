/**
 * The sidebar on every page except Log in. Owner: Dea.
 * For now it only shows plain links so everyone can move between pages; Dea styles it from the mockups.
 */
const LINKS = [
  { id: 'browse', href: 'browse.html', label: 'Browse groups' },
  { id: 'my-groups', href: 'my-groups.html', label: 'My groups' },
  { id: 'create', href: 'create.html', label: 'Create a group' },
  { id: 'notifications', href: 'notifications.html', label: 'Notifications' }
];

/** @param {string} active the id of the current page */
export function renderSidebar(active) {
  const nav = document.getElementById('sidebar');
  if (!nav) return;
  const list = document.createElement('ul');
  for (const link of LINKS) {
    const item = document.createElement('li');
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.label;
    if (link.id === active) a.setAttribute('aria-current', 'page');
    item.append(a);
    list.append(item);
  }
  const logout = document.createElement('a');
  logout.href = '../index.html';
  logout.textContent = 'Log out';
  nav.replaceChildren(list, logout);
}
