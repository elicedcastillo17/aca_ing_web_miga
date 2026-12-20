// Middlewares de autenticación y roles.
// verificarToken: exige el encabezado  Authorization: Bearer EL_TOKEN  (si falta o es inválido: 401)
// soloAdmin:      exige que el usuario del token tenga rol admin        (si no: 403)
// soloStaff:      exige rol admin o empleado                            (si no: 403)
const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');

function verificarToken(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) return next(new AppError(401, 'Debes iniciar sesión'));
  try {
    // Deja en req.usuario lo que se guardó al firmar el token: { id, nombre, rol }
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(new AppError(401, 'La sesión no es válida o expiró'));
  }
  next();
}

function soloAdmin(req, res, next) {
  if (!req.usuario || req.usuario.rol !== 'admin') {
    return next(new AppError(403, 'Esta acción es solo para administradores'));
  }
  next();
}

function soloStaff(req, res, next) {
  if (!req.usuario || (req.usuario.rol !== 'admin' && req.usuario.rol !== 'empleado')) {
    return next(new AppError(403, 'Esta acción es solo para personal autorizado'));
  }
  next();
}

module.exports = { verificarToken, soloAdmin, soloStaff };
