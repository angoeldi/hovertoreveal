process.env.HOVERLOG_DB = ':memory:';
const request = require('supertest');
const app = require('./server');
const db = app.db;

describe('demo pages', () => {
  test('serves Qualtrics example', async () => {
    const res = await request(app).get('/demos/qualtrics.html');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('Qualtrics example');
  });

  test('serves plain form example', async () => {
    const res = await request(app).get('/demos/plain.html');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('Plain HTML form example');
  });

  afterAll(() => {
    db.close();
  });
});
