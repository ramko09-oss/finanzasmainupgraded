import express from 'express';

export function createTransactionsRouter({ db, authenticateToken, onChange = () => {} }) {
const router = express.Router();

// Todas las rutas de transacciones requieren autenticación
router.use(authenticateToken);

// Obtener todas las transacciones del usuario
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Obtener transacciones ordenadas por fecha descendente
    const [transactions] = await db.execute(
      'SELECT id, tipo, monto, descripcion, DATE_FORMAT(fecha, "%Y-%m-%d") as fecha FROM transacciones WHERE usuario_id = ? ORDER BY fecha DESC, created_at DESC',
      [userId]
    );

    res.json(transactions);
  } catch (error) {
    console.error('Error obteniendo transacciones:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Agregar una transacción
router.post('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { tipo, monto, descripcion, fecha } = req.body;

    if (!tipo || !monto || !descripcion || !fecha) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    if (tipo !== 'Ingreso' && tipo !== 'Gasto') {
      return res.status(400).json({ error: 'Tipo inválido (debe ser Ingreso o Gasto)' });
    }

    const amount = Number(monto);
    const validDate = typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(Date.parse(fecha)) && new Date(fecha).toISOString().slice(0,10) === fecha;
    if (!Number.isFinite(amount) || amount <= 0 || amount > 9999999999.99 || typeof descripcion !== 'string' || !descripcion.trim() || descripcion.length > 255 || !validDate) {
      return res.status(400).json({ error: 'Revisa el importe positivo, la descripción y la fecha válida.' });
    }
    const [result] = await db.execute(
      'INSERT INTO transacciones (usuario_id, tipo, monto, descripcion, fecha) VALUES (?, ?, ?, ?, ?)',
      [userId, tipo, amount, descripcion.trim(), fecha]
    );

    onChange(userId);
    res.status(201).json({ 
      message: 'Transacción creada', 
      id: result.insertId 
    });
  } catch (error) {
    console.error('Error creando transacción:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Eliminar una transacción
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const transactionId = Number(req.params.id);
    if (!Number.isSafeInteger(transactionId) || transactionId <= 0) return res.status(400).json({ error: 'Identificador inválido' });

    // Verificar que la transacción pertenezca al usuario antes de eliminar
    const [result] = await db.execute(
      'DELETE FROM transacciones WHERE id = ? AND usuario_id = ?',
      [transactionId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Transacción no encontrada o no autorizada' });
    }

    onChange(userId);
    res.json({ message: 'Transacción eliminada' });
  } catch (error) {
    console.error('Error eliminando transacción:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

return router;
}
