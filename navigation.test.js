const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

describe('navigation sidebar', () => {
  let dom;
  beforeAll(async () => {
    let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    html = html
      .replace('<script src="static/hoverlog.js" defer></script>', '')
      .replace(
        '<script type="module" src="static/demo.js"></script>',
        `<script>${fs.readFileSync(path.join(__dirname, 'static/demo.js'), 'utf8')}</script>`
      );
    dom = new JSDOM(html, {
      runScripts: 'dangerously',
      resources: 'usable',
      url: 'http://localhost',
      beforeParse(window) {
        window.HoverLog = {
          help: () => {},
          getSessionId: () => 'test',
          getEvents: () => [],
          clearEvents: () => {},
          flush: () => {},
          attach: () => {}
        };
      }
    });
    await new Promise(resolve => {
      dom.window.addEventListener('load', resolve);
    });
  });
  test('marks landing button active on load', () => {
    const { document } = dom.window;
    const landingBtn = document.querySelector('.nav-btn[href="#landing"]');
    expect(landingBtn.classList.contains('active')).toBe(true);
    expect(landingBtn.getAttribute('aria-current')).toBe('page');
  });

  test('highlights the active page button when navigating', () => {
    const { document } = dom.window;
    const chatBtn = document.querySelector('.nav-btn[href="#chat"]');
    chatBtn.click();
    const chatPage = document.getElementById('chat');
    expect(chatPage.classList.contains('active')).toBe(true);
    expect(chatBtn.classList.contains('active')).toBe(true);
    expect(chatBtn.getAttribute('aria-current')).toBe('page');
  });
});
