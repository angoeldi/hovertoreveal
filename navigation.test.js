const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

describe('landing page links', () => {
  test('lists demo links without hover instrumentation', () => {
    const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    const dom = new JSDOM(html);
    const links = Array.from(dom.window.document.querySelectorAll('.link-list a'));
    expect(links.length).toBeGreaterThan(0);
    links.forEach(link => {
      expect(link.hasAttribute('data-hoverlog')).toBe(false);
    });
  });
});
