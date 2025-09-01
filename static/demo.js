/* global HoverLog */
document.body.classList.add('js');

const pages = Array.from(document.querySelectorAll('.page'));
const navLinks = Array.from(document.querySelectorAll('.nav-btn'));
const nextLinks = Array.from(document.querySelectorAll('.next'));

function showPage(id) {
  const page = typeof id === 'string' ? document.getElementById(id) : pages[id];
  pages.forEach(p => {
    const active = p === page;
    p.classList.toggle('active', active);
    p.hidden = !active;
  });
  navLinks.forEach(link => {
    const active = link.getAttribute('href').slice(1) === page.id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
}

[...navLinks, ...nextLinks].forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const target = link.getAttribute('href').slice(1);
    showPage(target);
  });
});

const out = document.getElementById('out');
const sessionEl = document.getElementById('session');
const countEl = document.getElementById('count');
sessionEl.textContent = 'Session ID: ' + HoverLog.getSessionId();
function render() {
  const ev = HoverLog.getEvents();
  out.textContent = JSON.stringify(ev, null, 2) || '[]';
  countEl.textContent = 'Event count: ' + ev.length;
}
function downloadJSON(filename, obj) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
document.getElementById('clear').onclick = () => {
  HoverLog.clearEvents();
  render();
};
document.getElementById('export').onclick = () => downloadJSON('hoverlog-events.json', HoverLog.getEvents());
document.getElementById('flush').onclick = async () => {
  const res = await HoverLog.flush({ url: '/api/hoverlog' });
  out.textContent = 'Flush result: ' + JSON.stringify(res, null, 2);
};

document.getElementById('add-item').onclick = () => {
  const li = document.createElement('li');
  li.textContent = 'Dynamically added list item to demonstrate auto-observe';
  li.setAttribute('data-hoverlog', '');
  li.setAttribute('data-hoverlog-id', 'list_dynamic_' + Date.now());
  li.setAttribute('data-hoverlog-category', 'list');
  document.getElementById('demo-list').appendChild(li);
};

const rateRange = document.getElementById('rate_range');
const rateValue = document.getElementById('rate_value');
rateRange.addEventListener('input', () => {
  rateValue.textContent = rateRange.value;
});

const toggleSidebar = document.getElementById('toggle-sidebar');
const themeToggle = document.getElementById('toggle-theme');
const savedTheme = localStorage.getItem('theme');
const prefersDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : false;
const theme = savedTheme || (prefersDark ? 'dark' : 'light');
document.body.dataset.theme = theme;
themeToggle.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
themeToggle.onclick = () => {
  const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  document.body.dataset.theme = next;
  localStorage.setItem('theme', next);
  themeToggle.textContent = next === 'dark' ? 'Light mode' : 'Dark mode';
};
const sidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
document.body.classList.toggle('collapsed', sidebarCollapsed);
toggleSidebar.textContent = sidebarCollapsed ? 'Show logs' : 'Hide logs';
toggleSidebar.onclick = () => {
  const collapsed = document.body.classList.toggle('collapsed');
  toggleSidebar.textContent = collapsed ? 'Show logs' : 'Hide logs';
  localStorage.setItem('sidebarCollapsed', collapsed);
};

window.addEventListener('hoverlog', () => {
  render();
  if (toggleSidebar && document.body.classList.contains('collapsed')) {
    const hasSpace = window.matchMedia
      ? window.matchMedia('(min-width: 800px)').matches
      : window.innerWidth >= 800;
    if (hasSpace) {
      document.body.classList.remove('collapsed');
      toggleSidebar.textContent = 'Hide logs';
      localStorage.setItem('sidebarCollapsed', 'false');
    }
  }
});
showPage('landing');
render();
