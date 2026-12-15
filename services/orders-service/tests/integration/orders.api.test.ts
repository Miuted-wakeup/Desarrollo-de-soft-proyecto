import request from 'supertest';
import { createApp } from '../../src/app';
import { CLIENTE_A, CLIENTE_B, PEDIDO_A1, PEDIDO_B1, SECRET, seededRepo, token } from '../helpers';

const app = createApp({ repo: seededRepo(), auth: { jwtSecret: SECRET } });
const bearer = (clienteId: string) => `Bearer ${token({ sub: 'u1', role: 'cliente', cliente_id: clienteId })}`;

describe('autenticación', () => {
  it('401 sin token', async () => {
    const res = await request(app).get('/orders/me');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('NO_AUTORIZADO');
  });

  it('401 con token firmado con otro secreto', async () => {
    const bad = token({ sub: 'u1', cliente_id: CLIENTE_A }, 'otro-secreto-completamente-distinto');
    expect((await request(app).get('/orders/me').set('Authorization', `Bearer ${bad}`)).status).toBe(401);
  });

  it('403 si el token no trae cliente_id', async () => {
    const t = token({ sub: 'u1', role: 'admin' });
    expect((await request(app).get('/orders/me').set('Authorization', `Bearer ${t}`)).status).toBe(403);
  });
});

describe('GET /orders/me', () => {
  it('lista solo los pedidos del cliente autenticado', async () => {
    const res = await request(app).get('/orders/me').set('Authorization', bearer(CLIENTE_A));
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].id).toBe(PEDIDO_A1);
  });

  it('ignora un cliente_id enviado por query (no sirve como autorización)', async () => {
    const res = await request(app).get(`/orders/me?cliente_id=${CLIENTE_B}`).set('Authorization', bearer(CLIENTE_A));
    expect(res.body.data.map((o: { id: string }) => o.id)).toEqual([PEDIDO_A1]);
  });

  it('400 con paginación inválida', async () => {
    const res = await request(app).get('/orders/me?limit=0').set('Authorization', bearer(CLIENTE_A));
    expect(res.status).toBe(400);
  });
});

describe('GET /orders/me/:orderId/status', () => {
  it('200 para un pedido propio', async () => {
    const res = await request(app).get(`/orders/me/${PEDIDO_A1}/status`).set('Authorization', bearer(CLIENTE_A));
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('en_produccion');
  });

  it('pedido ajeno, inexistente e id inválido dan EXACTAMENTE la misma respuesta 404', async () => {
    const ajeno = await request(app).get(`/orders/me/${PEDIDO_B1}/status`).set('Authorization', bearer(CLIENTE_A));
    const inexistente = await request(app)
      .get('/orders/me/dddddddd-dddd-4ddd-8ddd-dddddddddddd/status').set('Authorization', bearer(CLIENTE_A));
    const invalido = await request(app).get('/orders/me/abc/status').set('Authorization', bearer(CLIENTE_A));
    expect(ajeno.status).toBe(404);
    expect(ajeno.body).toEqual(inexistente.body);
    expect(ajeno.body).toEqual(invalido.body);
  });
});

describe('infra', () => {
  it('/health responde sin token', async () => {
    expect((await request(app).get('/health')).status).toBe(200);
  });
});
