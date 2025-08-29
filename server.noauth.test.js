process.env.HOVERLOG_DB = ':memory:';
// auth intentionally unset
const request = require('supertest');
const app = require('./server');

describe('server without auth config', () => {
  test('rejects hover log retrieval without configured credentials', async () => {
    const res = await request(app).get('/api/hoverlog');
    expect(res.statusCode).toBe(401);
  });

  afterAll(() => {
    app.db.close();
  });
});
