const { JSDOM } = require('jsdom');

describe('hoverlog module', () => {
  test('exports public API when required in Node', () => {
    const hoverlog = require('./static/hoverlog');
    expect(typeof hoverlog.attach).toBe('function');
    expect(typeof hoverlog.version).toBe('string');
  });

  test('attaches to DOM elements and logs events', async () => {
    jest.resetModules();
    const dom = new JSDOM('<button id="btn" data-hoverlog>Sample button with long text</button>', { url: 'http://localhost' });
    global.window = dom.window;
    global.document = dom.window.document;
    global.navigator = dom.window.navigator;
    global.localStorage = dom.window.localStorage;
    global.location = dom.window.location;

    const HoverLog = require('./static/hoverlog');
    HoverLog.clearEvents();
    const btn = document.getElementById('btn');
    HoverLog.attach([btn]);

      expect(btn.textContent).toBe('Sample (...)');

    const dispatched = [];
    window.addEventListener('hoverlog', e => dispatched.push(e.detail.type));
    btn.dispatchEvent(new dom.window.Event('pointerenter', { bubbles: true }));
      btn.dispatchEvent(new dom.window.Event('pointerleave', { bubbles: true }));
      await new Promise(r => setTimeout(r, 50));
      btn.dispatchEvent(new dom.window.Event('click', { bubbles: true }));

    const events = HoverLog.getEvents();
    expect(events.map(e => e.type)).toEqual(['hover_start', 'hover_end', 'click']);
    expect(dispatched).toEqual(['hover_start', 'hover_end', 'click']);

    global.fetch = jest.fn(() => Promise.resolve({ ok: true }));
    const result = await HoverLog.flush({ url: 'http://example.com' });
    expect(result).toEqual({ sent: 3, remaining: 0 });
    expect(global.fetch).toHaveBeenCalled();

    HoverLog.clearEvents();
    delete global.window;
    delete global.document;
    delete global.navigator;
    delete global.localStorage;
    delete global.location;
    delete global.fetch;
  });

  test('respects data-hoverlog-words attribute', () => {
    jest.resetModules();
    const dom = new JSDOM('<button id="btn" data-hoverlog data-hoverlog-words="2">Sample button with long text</button>', { url: 'http://localhost' });
    global.window = dom.window;
    global.document = dom.window.document;
    global.navigator = dom.window.navigator;
    global.localStorage = dom.window.localStorage;
    global.location = dom.window.location;

    const HoverLog = require('./static/hoverlog');
    const btn = document.getElementById('btn');
    HoverLog.attach([btn]);

      expect(btn.textContent).toBe('Sample button (...)');

    delete global.window;
    delete global.document;
    delete global.navigator;
    delete global.localStorage;
    delete global.location;
  });

  test('exposes session id', () => {
    jest.resetModules();
    const dom = new JSDOM('', { url: 'http://localhost' });
    global.window = dom.window;
    global.document = dom.window.document;
    global.localStorage = dom.window.localStorage;
    const HoverLog = require('./static/hoverlog');
    const id1 = HoverLog.getSessionId();
    const id2 = HoverLog.getSessionId();
    expect(typeof id1).toBe('string');
    expect(id2).toBe(id1);
    delete global.window;
    delete global.document;
    delete global.localStorage;
  });

  test('touch pointerdown reveals and logs tap', async () => {
    jest.resetModules();
    const dom = new JSDOM('<button id="btn" data-hoverlog>Sample button with long text</button>', { url: 'http://localhost' });
    global.window = dom.window;
    global.document = dom.window.document;
    global.navigator = dom.window.navigator;
    global.localStorage = dom.window.localStorage;
    global.location = dom.window.location;

    const HoverLog = require('./static/hoverlog');
    HoverLog.clearEvents();
    const btn = document.getElementById('btn');
    HoverLog.attach([btn]);

    const ev1 = new dom.window.Event('pointerdown', { bubbles: true });
    ev1.pointerType = 'touch';
    btn.dispatchEvent(ev1);
    let events = HoverLog.getEvents();
    expect(events.map(e => e.type)).toEqual(['hover_start', 'tap']);

    const ev2 = new dom.window.Event('pointerdown', { bubbles: true });
    ev2.pointerType = 'touch';
    btn.dispatchEvent(ev2);
    await new Promise(r => setTimeout(r, 50));
    events = HoverLog.getEvents();
    expect(events.map(e => e.type)).toEqual(['hover_start', 'tap', 'tap', 'hover_end']);

    delete global.window;
    delete global.document;
    delete global.navigator;
    delete global.localStorage;
    delete global.location;
  });

  test('Enter key toggles reveal and logs click', async () => {
    jest.resetModules();
    const dom = new JSDOM('<div id="d" data-hoverlog>Sample div with long text</div>', { url: 'http://localhost' });
    global.window = dom.window;
    global.document = dom.window.document;
    global.navigator = dom.window.navigator;
    global.localStorage = dom.window.localStorage;
    global.location = dom.window.location;

    const HoverLog = require('./static/hoverlog');
    HoverLog.clearEvents();
    const d = document.getElementById('d');
    HoverLog.attach([d]);

      expect(d.getAttribute('role')).toBe('button');

    const ev1 = new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
    d.dispatchEvent(ev1);
    await new Promise(r => setTimeout(r, 50));
    let events = HoverLog.getEvents();
    expect(events.map(e => e.type)).toEqual(['hover_start', 'click']);
    expect(d.getAttribute('aria-expanded')).toBe('true');

    const ev2 = new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
    d.dispatchEvent(ev2);
    await new Promise(r => setTimeout(r, 50));
    events = HoverLog.getEvents();
    expect(events.map(e => e.type)).toEqual(['hover_start', 'click', 'click', 'hover_end']);
    expect(d.getAttribute('aria-expanded')).toBe('false');

    delete global.window;
    delete global.document;
    delete global.navigator;
    delete global.localStorage;
    delete global.location;
  });

  test('instrumenting table rows preserves cells', () => {
    jest.resetModules();
    const dom = new JSDOM('<table><tr id="row" data-hoverlog><td>A</td><td>B</td></tr></table>', { url: 'http://localhost' });
    global.window = dom.window;
    global.document = dom.window.document;
    global.navigator = dom.window.navigator;
    global.localStorage = dom.window.localStorage;
    global.location = dom.window.location;

    const HoverLog = require('./static/hoverlog');
    const row = document.getElementById('row');
    HoverLog.attach([row]);
    const cells = row.querySelectorAll('td');
    expect(cells.length).toBe(2);
    expect(Array.from(cells).map(td => td.textContent)).toEqual(['A', 'B']);

    delete global.window;
    delete global.document;
    delete global.navigator;
    delete global.localStorage;
    delete global.location;
  });

});
