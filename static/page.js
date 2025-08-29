/* global HoverLog */
document.body.classList.add('js');

const out = document.getElementById('out');
const sessionEl = document.getElementById('session');
const countEl = document.getElementById('count');
if (sessionEl) {
  sessionEl.textContent = 'Session ID: ' + HoverLog.getSessionId();
}
function render() {
  const ev = HoverLog.getEvents();
  if (out) out.textContent = JSON.stringify(ev, null, 2) || '[]';
  if (countEl) countEl.textContent = 'Event count: ' + ev.length;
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
const clearBtn = document.getElementById('clear');
if (clearBtn) clearBtn.onclick = () => { HoverLog.clearEvents(); render(); };
const exportBtn = document.getElementById('export');
if (exportBtn) exportBtn.onclick = () => downloadJSON('hoverlog-events.json', HoverLog.getEvents());
const flushBtn = document.getElementById('flush');
if (flushBtn) flushBtn.onclick = async () => {
  const res = await HoverLog.flush({ url: '/api/hoverlog' });
  if (out) out.textContent = 'Flush result: ' + JSON.stringify(res, null, 2);
};
const rateRange = document.getElementById('rate_range');
const rateValue = document.getElementById('rate_value');
if (rateRange && rateValue) {
  rateRange.addEventListener('input', () => {
    rateValue.textContent = rateRange.value;
  });
}
const addItem = document.getElementById('add-item');
if (addItem) {
  addItem.onclick = () => {
    const li = document.createElement('li');
    li.textContent = 'Dynamically added list item to demonstrate auto-observe';
    li.setAttribute('data-hoverlog', '');
    li.setAttribute('data-hoverlog-id', 'list_dynamic_' + Date.now());
    li.setAttribute('data-hoverlog-category', 'list');
    const list = document.getElementById('demo-list');
    if (list) list.appendChild(li);
  };
}
const toggleSidebar = document.getElementById('toggle-sidebar');
const themeToggle = document.getElementById('toggle-theme');
const savedTheme = localStorage.getItem('theme');
const prefersDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : false;
const theme = savedTheme || (prefersDark ? 'dark' : 'light');
document.body.dataset.theme = theme;
if (themeToggle) themeToggle.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
if (themeToggle) themeToggle.onclick = () => {
  const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  document.body.dataset.theme = next;
  localStorage.setItem('theme', next);
  if (themeToggle) themeToggle.textContent = next === 'dark' ? 'Light mode' : 'Dark mode';
};
if (toggleSidebar) toggleSidebar.onclick = () => {
  const collapsed = document.body.classList.toggle('collapsed');
  toggleSidebar.textContent = collapsed ? 'Show logs' : 'Hide logs';
};
const truncControls = document.querySelectorAll('#truncate-controls input[name="truncate"]');
const truncSample = document.getElementById('truncate-sample');
if (truncControls.length && truncSample) {
  const fullText = truncSample.dataset.hlFullText || truncSample.textContent;
  truncControls.forEach((radio) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      delete truncSample.dataset.hoverlogWords;
      delete truncSample.dataset.hoverlogChars;
      truncSample.dataset.hoverlogTruncate = radio.value;
      if (radio.value === 'words') {
        truncSample.dataset.hoverlogWords = '3';
      } else if (radio.value === 'chars') {
        truncSample.dataset.hoverlogChars = '20';
      }
      truncSample.dataset.hoverlogText = fullText;
      truncSample.textContent = fullText;
      HoverLog.detach(truncSample);
      HoverLog.attach(truncSample);
    });
  });
}
window.addEventListener('hoverlog', render);
render();
