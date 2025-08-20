const hoverlog = require('./static/hoverlog');

describe('hoverlog module', () => {
  test('exports public API when required in Node', () => {
    expect(typeof hoverlog.attach).toBe('function');
    expect(typeof hoverlog.version).toBe('string');
  });
});
