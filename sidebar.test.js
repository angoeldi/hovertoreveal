const { JSDOM } = require('jsdom');

function setup(widthMatches) {
  jest.resetModules();
  const dom = new JSDOM(`<!doctype html><body data-theme="light" class="collapsed">
    <button id="toggle-sidebar"></button>
    <button id="toggle-theme"></button>
    <div id="session"></div>
    <pre id="out"></pre>
    <p id="count"></p>
    <button id="clear"></button>
    <button id="export"></button>
    <button id="copy"></button>
    <span id="copy-status"></span>
    <button id="flush"></button>
    <button id="add-item"></button>
    <input id="rate_range" />
    <span id="rate_value"></span>
    <div id="landing" class="page"></div>
  </body>`, { url: 'http://localhost', pretendToBeVisual: true });

  global.window = dom.window;
  global.document = dom.window.document;
  global.navigator = dom.window.navigator;
  global.localStorage = dom.window.localStorage;
  dom.window.localStorage.setItem('sidebarCollapsed', 'true');

  global.HoverLog = {
    getEvents: () => [],
    getSessionId: () => 'id',
    clearEvents: () => {},
    flush: () => {},
  };

  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches: query === '(min-width: 800px)' ? widthMatches : false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));

  require('./static/demo.js');
  return dom;
}

describe('sidebar auto unhide', () => {
  afterEach(() => {
    delete global.window;
    delete global.document;
    delete global.navigator;
    delete global.localStorage;
    delete global.HoverLog;
  });

  test('reveals sidebar when space available', () => {
    const dom = setup(true);
    expect(dom.window.document.body.classList.contains('collapsed')).toBe(true);
    dom.window.dispatchEvent(new dom.window.Event('hoverlog'));
    expect(dom.window.document.body.classList.contains('collapsed')).toBe(false);
    expect(dom.window.localStorage.getItem('sidebarCollapsed')).toBe('false');
  });

  test('keeps sidebar hidden without space', () => {
    const dom = setup(false);
    expect(dom.window.document.body.classList.contains('collapsed')).toBe(true);
    dom.window.dispatchEvent(new dom.window.Event('hoverlog'));
    expect(dom.window.document.body.classList.contains('collapsed')).toBe(true);
    expect(dom.window.localStorage.getItem('sidebarCollapsed')).toBe('true');
  });
});
