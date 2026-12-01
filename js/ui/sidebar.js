
import { AppController } from '../controller/AppController.js';

const LINKS = [
  { id: 'browse', href: 'browse.html', label: 'Browse groups' },
  { id: 'my-groups', href: 'my-groups.html', label: 'My groups' },
  { id: 'create', href: 'create.html', label: 'Create a group' },
  { id: 'notifications', href: 'notifications.html', label: 'Notifications' }
];

export function renderSidebar(active) {
  const nav = document.getElementById('sidebar');

  if (!nav) return;

  const brand = document.createElement('div');
  brand.className = 'sidebar-brand';

  const mark = document.createElement('div');
  mark.className = 'brand-mark';
  mark.textContent = 'SG';

  const brandName = document.createElement('span');
  brandName.textContent = 'Study Groups';

  brand.append(mark, brandName);

  const sectionLabel = document.createElement('p');
  sectionLabel.className = 'sidebar-section-label';
  sectionLabel.textContent = 'MENU';

  const list = document.createElement('ul');
  list.className = 'sidebar-nav';

  for (const link of LINKS) {
    const item = document.createElement('li');

    const anchor = document.createElement('a');
    anchor.className = 'sidebar-link';
    anchor.href = link.href;
    anchor.textContent = link.label;

    if (link.id === active) {
      anchor.setAttribute('aria-current', 'page');
    }

    item.append(anchor);
    list.append(item);
  }

  const footer = document.createElement('div');
  footer.className = 'sidebar-footer';

  // Log out
  const logout = document.createElement('a');
  logout.href = '../index.html';
  logout.textContent = 'Log out';

  logout.addEventListener('click', async (event) => {
    event.preventDefault();

    try {
      const app = await AppController.start();
      app.logout();
      window.location.href = '../index.html';
    } catch (error) {
      console.error('Could not log out:', error);
    }
  });

  // Reset demo data
  const reset = document.createElement('a');
  reset.href = '#';
  reset.textContent = 'Reset demo data';

  reset.addEventListener('click', async (event) => {
    event.preventDefault();

    const confirmed = window.confirm(
      'Reset all saved data and restore the original demo accounts and groups?'
    );

    if (!confirmed) return;

    try {
      const app = await AppController.start();
      app.resetDemoData();
      window.location.href = '../index.html';
    } catch (error) {
      console.error('Could not reset demo data:', error);
    }
  });

  footer.append(logout, reset);

  nav.replaceChildren(brand, sectionLabel, list, footer);
}
