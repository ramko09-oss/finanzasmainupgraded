import express from 'express';

const maxAmount = 99999999.99; // NUMERIC(10,2) en PostgreSQL.

export function createTransactionsRouter({ db, authenticateToken, onChange = () => {} }) {
  const router = express.Router();
  router.use(authenticateToken);
  router.param('id', (req, res, next, value) => {
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ error: 'Identificador inválido' });
    req.transactionId = id;
    next();
  });

  router.get('/', async (req, res) => {
    try {
      const [rows] = await db.execute(
        'SELECT id, tipo, monto, descripcion, DATE_FORMAT(fecha, "%Y-%m-%d") as fecha FROM transacciones WHERE usuario_id = ? ORDER BY fecha DESC, created_at DESC',
        [req.user.id]
      );
      res.json(rows);
    } catch (error) {
      console.error('Error obteniendo transacciones:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  });

  function validate(req, res, next) {
    const { tipo, monto, descripcion, fecha } = req.body ?? {};
    const amount = typeof monto === 'number' || typeof monto === 'string' ? Number(monto) : NaN;
    const rounded = Math.round((amount + Number.EPSILON) * 100) / 100;
    const validDate = typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
      Number.isFinite(Date.parse(fecha)) && new Date(fecha).toISOString().slice(0, 10) === fecha;
    if (!['Ingreso', 'Gasto'].includes(tipo) || !validDate || typeof descripcion !== 'string' ||
        !descripcion.trim() || descripcion.trim().length > 255) {
      return res.status(400).json({ error: 'Revisa el tipo, la descripción (hasta 255 caracteres) y la fecha.' });
    }
    if (!Number.isFinite(rounded) || rounded < 0.01 || rounded > maxAmount) {
      return res.status(400).json({ error: 'El importe convertido debe estar entre 0.01 y 99,999,999.99 USD.' });
    }
    req.movement = [tipo, rounded, descripcion.trim(), fecha];
    next();
  }

  router.post('/', validate, async (req, res) => {
    try {
      const [result] = await db.execute(
        'INSERT INTO transacciones (usuario_id, tipo, monto, descripcion, fecha) VALUES (?, ?, ?, ?, ?)',
        [req.user.id, ...req.movement]
      );
      onChange(req.user.id);
      res.status(201).json({ message: 'Transacción creada', id: result.insertId });
    } catch (error) {
      console.error('Error creando transacción:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  });

  router.put('/:id', validate, async (req, res) => {
    try {
      const [result] = await db.execute(
        'UPDATE transacciones SET tipo = ?, monto = ?, descripcion = ?, fecha = ? WHERE id = ? AND usuario_id = ?',
        [...req.movement, req.transactionId, req.user.id]
      );
      if (!result.affectedRows) return res.status(404).json({ error: 'Transacción no encontrada' });
      onChange(req.user.id);
      res.json({ message: 'Transacción actualizada' });
    } catch (error) {
      console.error('Error actualizando transacción:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  });

  router.delete('/:id', async (req, res) => {
    try {
      const [result] = await db.execute('DELETE FROM transacciones WHERE id = ? AND usuario_id = ?', [req.transactionId, req.user.id]);
      if (!result.affectedRows) return res.status(404).json({ error: 'Transacción no encontrada' });
      onChange(req.user.id);
      res.json({ message: 'Transacción eliminada' });
    } catch (error) {
      console.error('Error eliminando transacción:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  });
  return router;
}
