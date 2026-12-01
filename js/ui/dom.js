/**
 * Small helpers for building pages. Owner: Era; anyone may use them.
 * Text always goes in as text, never as HTML, so a group name like "<b>" is shown as typed.
 */

/**
 * Creates an element. props: class, text, on<Event> handlers, any other attribute.
 * Children can be elements, strings or arrays; null and false are skipped.
 */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

const ICONS = {
  calendar: ['M2.5 6.5h11M5.5 2v3M10.5 2v3', 'rect'],
  back: ['M10 3L5 8l5 5'],
  check: ['M3 8.5l3 3 7-7'],
  closed: ['M5 11l6-6', 'circle'],
  warning: ['M8 5v3.5M8 11h.01', 'circle']
};

/** A small stroke icon, hidden from screen readers. */
export function icon(name, size = 16) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  for (const [k, v] of Object.entries({ width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) {
    svg.setAttribute(k, v);
  }
  const [path, shape] = ICONS[name] ?? [''];
  const shapes = {
    rect: ['rect', { x: 2.5, y: 3.5, width: 11, height: 10, rx: 1.5 }],
    circle: ['circle', { cx: 8, cy: 8, r: 6 }]
  };
  if (shapes[shape]) {
    const [tag, attrs] = shapes[shape];
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    svg.append(node);
  }
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', path);
  svg.append(p);
  return svg;
}

/** "Mon 7 Dec, 10:00" */
export function formatDateTime(date) {
  const day = date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day}, ${time}`;
}

/** "25 minutes ago", "Today, 18:40", "Yesterday, 09:10" or "Sat 28 Nov" */
export function formatWhen(iso, now = new Date()) {
  const date = new Date(iso);
  const minutes = Math.round((now - date) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (date >= startOfToday) return `Today, ${time}`;
  if (date >= new Date(startOfToday - 86400000)) return `Yesterday, ${time}`;
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
}

/** Joins names as "Era, Dea and Artesa". */
export function joinNames(names) {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}
