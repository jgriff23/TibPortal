'use strict';

const list = document.getElementById('list');
const empty = document.getElementById('empty');
const action = document.getElementById('action');
const tabUnread = document.getElementById('tab-unread');
const tabRead = document.getElementById('tab-read');
const countUnread = document.getElementById('count-unread');
let tab = 'unread';
let data = { unread: [], read: [], colors: {}, retentionHours: 72 };

const ICONS = { death: '☠', ended: '⏸', activity: '●' };

function ago(ts) {
  const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}

function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text != null) n.textContent = text;
  return n;
}

function render() {
  tabUnread.classList.toggle('on', tab === 'unread');
  tabRead.classList.toggle('on', tab === 'read');
  countUnread.textContent = data.unread.length ? String(data.unread.length) : '';
  const items = tab === 'unread' ? data.unread : data.read;
  action.textContent = tab === 'unread' ? 'Mark all as read' : 'Clear history';
  action.disabled = items.length === 0;

  list.replaceChildren();
  for (const item of items) {
    const li = el('li', `item ${item.kind}`);
    li.title = new Date(item.ts).toLocaleString();
    const color = data.colors[item.profileId];
    if (color) {
      const sw = el('span', 'swatch');
      sw.style.background = color;
      li.append(sw);
    }
    li.append(el('span', 'icon', ICONS[item.kind] || ICONS.activity));
    const main = el('div', 'main');
    main.append(el('div', 'title', item.title.replace(/^☠\s*/, ''))); // the icon already shows it
    if (item.body) main.append(el('div', 'body', item.body));
    li.append(main, el('span', 'time', ago(item.ts)));
    if (!item.read) {
      const done = el('button', 'done', '✓');
      done.title = 'Mark as read';
      done.addEventListener('click', (e) => { e.stopPropagation(); window.portal.inboxRead(item.id); });
      li.append(done);
    }
    // Opening an alert switches to that tab and marks it read.
    li.addEventListener('click', () => window.portal.inboxOpen(item.id));
    list.append(li);
  }
  empty.textContent = tab === 'unread'
    ? 'No new notifications.'
    : `Notifications you've read from the last ${data.retentionHours} hours show here.`;
  empty.classList.toggle('on', items.length === 0);
  list.style.display = items.length ? '' : 'none';
}

tabUnread.addEventListener('click', () => { tab = 'unread'; render(); });
tabRead.addEventListener('click', () => { tab = 'read'; render(); });
action.addEventListener('click', () => {
  if (tab === 'unread') window.portal.inboxReadAll();
  else window.portal.inboxClearRead();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.portal.inboxClose(); });

window.portal.onInbox((next) => { data = next; render(); });
window.portal.onInboxShown(() => { tab = 'unread'; render(); });
setInterval(render, 60_000); // keep "5 min ago" fresh
window.portal.inboxGet().then((next) => { if (next) { data = next; render(); } });
