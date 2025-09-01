import { summarise } from './hoverlog-summary.mjs';
/* global HoverLog */
document.body.classList.add('js');

const out = document.getElementById('out');
const sessionEl = document.getElementById('session');
const countEl = document.getElementById('count');

let summaryEl = document.getElementById('summary');
if (countEl && !summaryEl) {
  summaryEl = document.createElement('pre');
  summaryEl.id = 'summary';
  summaryEl.setAttribute('aria-live', 'polite');
  countEl.insertAdjacentElement('afterend', summaryEl);
}

if (sessionEl) {
  const id = HoverLog.getSessionId();
  sessionEl.textContent = 'Session ID:';
  sessionEl.append(' ');
  const copyBtn = document.createElement('button');
  copyBtn.className = 'btn ghost';
  copyBtn.textContent = id;
  sessionEl.appendChild(copyBtn);
  const status = document.createElement('span');
  status.className = 'note';
  status.setAttribute('aria-live', 'polite');
  sessionEl.appendChild(status);
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(id);
      status.textContent = 'Copied!';
    } catch {
      status.textContent = 'Copy failed';
    }
    setTimeout(() => { status.textContent = ''; }, 2000);
  });
}

function render() {
  const ev = HoverLog.getEvents();
  if (out) out.textContent = JSON.stringify(ev, null, 2) || '[]';
  if (countEl) countEl.textContent = 'Event count: ' + ev.length;
  if (summaryEl) {
    const summary = summarise(ev);
    const lines = [];
    lines.push('Event counts:');
    for (const [type, cnt] of Object.entries(summary.counts)) {
      lines.push(`  ${type}: ${cnt}`);
    }
    if (summary.elements.length) {
      lines.push('');
      lines.push('Hover averages:');
      for (const el of summary.elements) {
        lines.push(`  ${el.elementId || '(none)'}: ${el.reveals} × ${el.avgHoverMs}ms`);
      }
    }
    summaryEl.textContent = lines.join('\n');
  }
}

function highlightLatest() {
  if (!out) return;
  let target;
  if (out.tagName === 'UL' || out.tagName === 'OL') {
    target = out.lastElementChild;
  } else if (out.tagName === 'TABLE') {
    const rows = out.tBodies && out.tBodies[0] ? out.tBodies[0].rows : out.rows;
    target = rows && rows.length ? rows[rows.length - 1] : null;
  }
  if (target) {
    target.classList.add('log-highlight');
    target.addEventListener(
      'animationend',
      () => target.classList.remove('log-highlight'),
      { once: true }
    );
  }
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

function summaryToCSV(summary) {
  const lines = [];
  lines.push('eventType,count');
  for (const [type, count] of Object.entries(summary.counts)) {
    lines.push(`${type},${count}`);
  }
  lines.push('');
  lines.push('elementId,reveals,avgHoverMs');
  for (const el of summary.elements) {
    lines.push(`${el.elementId},${el.reveals},${el.avgHoverMs}`);
  }
  return lines.join('\n');
}
function downloadCSV(filename, summary) {
  const csv = summaryToCSV(summary);
  const blob = new Blob([csv], { type: 'text/csv' });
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

let exportSummaryBtn = document.getElementById('export-summary');
if (!exportSummaryBtn && exportBtn) {
  exportSummaryBtn = document.createElement('button');
  exportSummaryBtn.id = 'export-summary';
  exportSummaryBtn.className = 'btn ghost';
  exportSummaryBtn.textContent = 'Export CSV';
  exportBtn.insertAdjacentElement('afterend', exportSummaryBtn);
}
if (exportSummaryBtn)
  exportSummaryBtn.onclick = () => {
    const summary = summarise(HoverLog.getEvents());
    downloadCSV('hoverlog-summary.csv', summary);
  };

const copyEventsBtn = document.getElementById('copy');
const copyEventsStatus = document.getElementById('copy-status');
if (copyEventsBtn) copyEventsBtn.onclick = async () => {
  try {
    await navigator.clipboard.writeText(JSON.stringify(HoverLog.getEvents(), null, 2));
    if (copyEventsStatus) copyEventsStatus.textContent = 'Copied events to clipboard';
  } catch (err) {
    if (copyEventsStatus) copyEventsStatus.textContent = 'Copy failed';
    console.error(err);
  }
};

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

// Sidebar: preserve collapsed state and label
if (toggleSidebar) {
  const sidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
  document.body.classList.toggle('collapsed', sidebarCollapsed);
  toggleSidebar.textContent = sidebarCollapsed ? 'Show logs' : 'Hide logs';
  toggleSidebar.onclick = () => {
    const collapsed = document.body.classList.toggle('collapsed');
    toggleSidebar.textContent = collapsed ? 'Show logs' : 'Hide logs';
    localStorage.setItem('sidebarCollapsed', collapsed);
  };
}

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

// Re-render on hoverlog events and highlight the newest entry
window.addEventListener('hoverlog', () => {
  render();
  highlightLatest();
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

render();
