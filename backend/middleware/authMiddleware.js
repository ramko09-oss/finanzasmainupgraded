import jwt from 'jsonwebtoken';
export function createAuthenticateToken(secret) {
  return (req, res, next) => {
    const match = /^Bearer ([^ ]+)$/i.exec(req.headers.authorization || '');
    if (!match) return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
    try {
      const user = jwt.verify(match[1], secret, { algorithms: ['HS256'] });
      if (!Number.isSafeInteger(user.id) || user.id <= 0) throw new Error('Identificador inválido');
      req.user = user;
      next();
    } catch {
      res.status(403).json({ error: 'Token inválido o expirado.' });
    }
  };
}
