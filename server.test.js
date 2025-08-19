const request = require('supertest');
const app = require('./server');

describe('server', () => {
  test('serves index.html', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('HoverLog demo');
  });

  test('accepts hoverlog events', async () => {
    const payload = { events: [{ id: '1', type: 'hover' }], sessionId: 'test' };
    const res = await request(app).post('/api/hoverlog').send(payload);
    expect(res.statusCode).toBe(204);
  });
});
