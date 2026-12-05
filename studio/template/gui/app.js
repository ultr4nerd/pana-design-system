// __NAME__ GUI: rendering, navigation and loading only. Every change goes
// through an event, the same path Pana uses, so the GUI and chat never disagree.
// Navigation follows docs/design.md (list -> detail -> host Back).
const POLL_MS = 10_000;

let trick;
let items = null; // null while the first load is pending
let loadError = null;
let lastPayload = '';
const view = document.getElementById('view');
const confirmDialog = document.getElementById('confirm-remove');

const listRoute = () => ({ page: 'list', scrollY: 0, focusId: 'view' });
const route = () => history.state?.trickRoute || listRoute();
const stateFor = (next) => ({ ...(history.state || {}), trickRoute: next });
const replaceRoute = (next) => history.replaceState(stateFor(next), '');

export function start(sdk) {
  trick = sdk;
  if (!history.state?.trickRoute) replaceRoute(listRoute());
  history.scrollRestoration = 'manual';
  window.addEventListener('popstate', render);
  // Pana can change the data from chat at any time: refresh when visible.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
  setInterval(() => { if (!document.hidden) load(); }, POLL_MS);
  render();
  load();
}

async function load() {
  try {
    const r = await trick.query('items');
    if (!r.ok) throw new Error(r.error || 'Could not load');
    const payload = JSON.stringify(r.items);
    loadError = null;
    if (payload === lastPayload && items) return; // unchanged: keep focus and scroll
    lastPayload = payload;
    items = r.items;
  } catch (err) {
    loadError = err.message || String(err);
  }
  render();
}

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'className') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

const icon = (name, paths) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'pana-icon pana-icon--sm pana-icon--secondary');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.dataset.icon = name;
  svg.innerHTML = paths;
  return svg;
};
// Hugeicons, inline (`studio icon arrow-right-01`, `studio icon note-01`).
const chevron = () => icon('arrow-right-01', '<path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 6s6 4.419 6 6s-6 6-6 6"/>');
const emptyIcon = () => {
  const svg = icon('note-01', '<path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16.5 2v3m-9-3v3M12 2v3m1-1.5h-2c-3.3 0-4.95 0-5.975 1.025S4 7.2 4 10.5V15c0 3.3 0 4.95 1.025 5.975S7.7 22 11 22h2c3.3 0 4.95 0 5.975-1.025S20 18.3 20 15v-4.5c0-3.3 0-4.95-1.025-5.975S16.3 3.5 13 3.5M8 15h4m-4-4h8"/>');
  svg.setAttribute('class', 'pana-icon pana-icon--lg pana-icon--secondary');
  return svg;
};

const when = (ms) => new Date(ms).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

function openDetail(id) {
  replaceRoute({ ...route(), scrollY: window.scrollY, focusId: document.activeElement?.id || 'view' });
  history.pushState(stateFor({ page: 'detail', id, scrollY: 0, focusId: 'detail-title' }), '');
  render();
}

function renderList() {
  if (loadError && !items) {
    return h('div', { className: 'pana-empty-state', role: 'alert' },
      h('div', { className: 'pana-empty-state__text' },
        h('h2', { className: 'pana-empty-state__title' }, 'Could not load'),
        h('p', { className: 'pana-empty-state__description' }, loadError)),
      h('div', { className: 'pana-empty-state__actions' },
        h('button', { className: 'pana-button pana-button--secondary', type: 'button', onClick: load }, 'Try again')));
  }
  if (!items) {
    return h('div', { className: 'skeleton', 'aria-busy': 'true', 'aria-label': 'Loading' },
      [0, 1, 2].map((i) => h('div', { className: 'pana-skeleton', 'aria-hidden': 'true', style: `--pana-skeleton-height: 48px; --pana-skeleton-index: ${i}` })));
  }
  if (!items.length) {
    return h('div', { className: 'pana-empty-state' },
      h('div', { className: 'pana-empty-state__icon', 'aria-hidden': 'true' }, emptyIcon()),
      h('div', { className: 'pana-empty-state__text' },
        h('h2', { className: 'pana-empty-state__title' }, 'Nothing here yet'),
        h('p', { className: 'pana-empty-state__description' }, 'Ask Pana in chat to add the first one.')));
  }
  const open = (id) => (event) => {
    if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openDetail(id);
  };
  return h('ul', { className: 'pana-list pana-list--contained pana-list--comfortable', role: 'list' },
    items.map((item) => h('li', {
      className: 'pana-list__item', id: `item-${item.id}`, tabindex: '0', role: 'button', onClick: open(item.id), onKeydown: open(item.id),
    },
    h('span', { className: 'pana-list__content' },
      h('span', { className: 'pana-list__title' }, item.title),
      h('span', { className: 'pana-list__description' }, item.note || when(item.created_at))),
    h('span', { className: 'pana-list__end' }, chevron()))));
}

function renderDetail(current) {
  const item = (items || []).find((i) => i.id === current.id);
  if (!item) {
    if (!items) return h('div', { className: 'pana-skeleton', 'aria-busy': 'true', 'aria-label': 'Loading', style: '--pana-skeleton-height: 32px' });
    replaceRoute(listRoute()); // deleted elsewhere: back to the list without new history
    return renderList();
  }
  const remove = h('button', { className: 'pana-button pana-button--destructive', type: 'button', id: 'remove' }, 'Remove');
  remove.addEventListener('click', () => askRemove(item, remove));
  return h('article', { className: 'detail' },
    h('h1', { id: 'detail-title', tabindex: '-1' }, item.title),
    item.note ? h('p', {}, item.note) : null,
    h('p', { className: 'muted' }, `Added ${when(item.created_at)}`),
    h('div', { className: 'actions' }, remove));
}

function askRemove(item, button) {
  confirmDialog.returnValue = '';
  confirmDialog.showModal();
  confirmDialog.addEventListener('close', async () => {
    if (confirmDialog.returnValue !== 'remove') return;
    button.disabled = true;
    try {
      const r = await trick.sendEvent('item_removed', { id: item.id });
      if (!r.ok) throw new Error(r.error);
      items = items.filter((i) => i.id !== item.id);
      if (window.navigation?.canGoBack) window.navigation.back();
      else { replaceRoute(listRoute()); render(); }
    } catch (err) {
      button.disabled = false;
      button.after(h('p', { className: 'error', role: 'alert' }, `Could not remove: ${err.message}`));
    }
  }, { once: true });
}

function render() {
  const current = route();
  view.replaceChildren(current.page === 'detail' ? renderDetail(current) : renderList());
  requestAnimationFrame(() => {
    if (route() !== current) return; // superseded by a newer navigation
    (document.getElementById(current.focusId) || view).focus({ preventScroll: true });
    window.scrollTo(0, current.scrollY || 0);
  });
}
