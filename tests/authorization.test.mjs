import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from '../backend/node_modules/express/index.js';
import jwt from '../backend/node_modules/jsonwebtoken/index.js';
import { createTransactionsRouter } from '../backend/routes/transactions.js';
import { createAuthenticateToken } from '../backend/middleware/authMiddleware.js';

test('Autorización y recuperación con rutas reales y base aislada', async t => {
  const secret = 'isolated-test-key-never-used-in-production';
  let fail = false;
  const rows = [{ id: 1, usuario_id: 1, monto: 50 }, { id: 2, usuario_id: 2, monto: 80 }];
  const db = { async execute(sql, args) {
    if (fail) throw new Error('isolated unavailable database');
    if (sql.startsWith('SELECT')) return [rows.filter(row => row.usuario_id === args[0])];
    if (sql.startsWith('UPDATE')) {
      const row = rows.find(item => item.id === args[4] && item.usuario_id === args[5]);
      if (row) Object.assign(row, { tipo: args[0], monto: args[1], descripcion: args[2], fecha: args[3] });
      return [{ affectedRows: row ? 1 : 0 }];
    }
    if (sql.startsWith('DELETE')) {
      const index = rows.findIndex(row => row.id === args[0] && row.usuario_id === args[1]);
      if (index >= 0) rows.splice(index, 1);
      return [{ affectedRows: index >= 0 ? 1 : 0 }];
    }
    throw new Error('Unexpected database call');
  }};
  const app = express(); app.use(express.json());
  app.use('/api/transactions', createTransactionsRouter({ db, authenticateToken: createAuthenticateToken(secret) }));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/transactions`;
  const sign = (id, options = {}) => jwt.sign({ id }, secret, { expiresIn: '1h', ...options });
  const send = (token, path = '', method = 'GET', body) => fetch(url + path, { method, headers: { ...(token ? { authorization: token } : {}), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  for (const [label, token, status] of [
    ['sin token', '', 401], ['esquema Basic', `Basic ${sign(1)}`, 401],
    ['token alterado', `Bearer ${sign(1)}x`, 403],
    ['token vencido', `Bearer ${sign(1, { expiresIn: -1 })}`, 403],
    ['firma ajena', `Bearer ${jwt.sign({ id: 1 }, 'different-key')}`, 403],
    ['identidad ausente', `Bearer ${jwt.sign({}, secret)}`, 403],
  ]) await t.test(label, async () => assert.equal((await send(token)).status, status));
  const token = `Bearer ${sign(1)}`;
  await t.test('usuario A solo recibe movimientos de A', async () => {
    assert.deepEqual((await (await send(token)).json()).map(row => row.id), [1]);
  });
  await t.test('A no puede borrar un movimiento de B', async () => {
    assert.equal((await send(token, '/2', 'DELETE')).status, 404);
    assert.ok(rows.some(row => row.id === 2));
  });
  await t.test('editar corrige solo el movimiento propio y redondea a centavos', async () => {
    const body = { tipo: 'Gasto', monto: 3.157, descripcion: 'Pasaje', fecha: '2026-12-01' };
    assert.equal((await send(token, '/2', 'PUT', body)).status, 404);
    assert.equal(rows[1].monto, 80);
    assert.equal((await send(token, '/1', 'PUT', body)).status, 200);
    assert.equal(rows[0].monto, 3.16);
  });
  await t.test('rechaza importes y fechas inválidos antes de tocar la base', async () => {
    for (const [monto, fecha] of [[0.002,'2026-12-04'], [100000000,'2026-12-04'], [-10,'2026-12-04'], ['3abc','2026-12-04'], [10,'2026-02-31']]) {
      assert.equal((await send(token, '', 'POST', { tipo: 'Ingreso', monto, descripcion: 'Prueba', fecha })).status, 400);
    }
  });
  await t.test('error de base no expone detalles y una petición posterior se recupera', async () => {
    fail = true; const response = await send(token); assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: 'Error interno del servidor' });
    fail = false; assert.equal((await send(token)).status, 200);
  });
});
