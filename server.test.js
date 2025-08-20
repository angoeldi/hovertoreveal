process.env.HOVERLOG_DB = ':memory:';
const request = require('supertest');
const app = require('./server');
const db = app.db;

describe('server', () => {
  test('serves index.html', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('HoverLog demo');
  });

  test('serves static hoverlog script', async () => {
    const res = await request(app).get('/static/hoverlog.js');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('HoverLog');
  });

  test('accepts hoverlog events', async () => {
    const payload = { events: [{ id: '1', type: 'hover' }], sessionId: 'test' };
    const res = await request(app).post('/api/hoverlog').send(payload);
    expect(res.statusCode).toBe(204);
    const rows = await new Promise((resolve, reject) => {
      db.all('SELECT sessionId, events FROM hoverlog', (err, rows) => {
        if (err) reject(err); else resolve(rows);
      });
    });
    expect(rows[0].sessionId).toBe('test');
    expect(JSON.parse(rows[0].events)[0].type).toBe('hover');
  });

  afterAll(() => {
    db.close();
  });
});
