import 'dotenv/config';
import assert from 'node:assert/strict';

const base = process.env.SMOKE_BASE_URL ?? 'http://localhost:3000';
const password = process.env.SEED_PASSWORD;
if (!password) throw new Error('Define SEED_PASSWORD; no se imprime ni se registra.');
async function post(path, body, expected) {
  const response = await fetch(base + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, expected, path + ': estado inesperado');
  return expected === 204 ? null : response.json();
}
const health = await fetch(base + '/health').then(r => r.json());
assert.equal(health.service, 'api-gateway');
const login = await post('/auth/login', {email:'cliente.a@example.test', password}, 200);
let active = login.refreshToken;
try {
  assert.equal(login.user.id, '11111111-1111-4111-8111-111111111111');
  const renewed = await post('/auth/refresh', {refreshToken:active}, 200);
  active = renewed.refreshToken;
  assert.notEqual(renewed.refreshToken, login.refreshToken);
  await post('/auth/refresh', {refreshToken:login.refreshToken}, 401);
  await post('/auth/logout', {refreshToken:active}, 204);
  await post('/auth/refresh', {refreshToken:active}, 401);
  console.log('PASS: Gateway → Auth → PostgreSQL; login, rotación, rechazo de replay y logout.');
} finally {
  await post('/auth/logout', {refreshToken:active}, 204);
}
