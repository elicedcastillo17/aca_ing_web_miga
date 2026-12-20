const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const AppError = require('./AppError');

/**
 * Puente de compatibilidad hacia `src/middlewares/auth.js`.
 * Si el módulo oficial de autenticación está presente, delega en él;
 * de lo contrario aplica el mismo contrato JWT/RBAC (401/403).
 */
let cachedAuthModule = null;
let authModuleChecked = false;

function loadAuthModule() {
  if (authModuleChecked) {
    return cachedAuthModule;
  }
  authModuleChecked = true;
  const authPath = path.join(__dirname, '..', 'middlewares', 'auth.js');
  if (fs.existsSync(authPath)) {
    // eslint-disable-next-line global-require, import/no-dynamic-require
    cachedAuthModule = require(authPath);
  }
  return cachedAuthModule;
}

function fallbackVerificarToken(req, res, next) {
  const header = typeof req.headers.authorization === 'string'
    ? req.headers.authorization.trim()
    : '';
  const partes = header ? header.split(/\s+/) : [];
  if (partes.length !== 2 || partes[0] !== 'Bearer' || !partes[1]) {
    throw new AppError(401, 'Debes iniciar sesión');
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET no está configurado en el servidor');
  }
  try {
    req.usuario = jwt.verify(partes[1], process.env.JWT_SECRET);
  } catch {
    throw new AppError(401, 'La sesión no es válida o expiró');
  }
  next();
}

function fallbackSoloAdmin(req, res, next) {
  if (!req.usuario || req.usuario.rol !== 'admin') {
    throw new AppError(403, 'No tienes permisos para realizar esta acción');
  }
  next();
}

function fallbackSoloStaff(req, res, next) {
  if (!req.usuario || (req.usuario.rol !== 'admin' && req.usuario.rol !== 'empleado')) {
    throw new AppError(403, 'Esta acción es solo para personal autorizado');
  }
  next();
}

function verificarToken(req, res, next) {
  const mod = loadAuthModule();
  if (mod && typeof mod.verificarToken === 'function') {
    return mod.verificarToken(req, res, next);
  }
  return fallbackVerificarToken(req, res, next);
}

function soloAdmin(req, res, next) {
  const mod = loadAuthModule();
  if (mod && typeof mod.soloAdmin === 'function') {
    return mod.soloAdmin(req, res, next);
  }
  return fallbackSoloAdmin(req, res, next);
}

function soloStaff(req, res, next) {
  const mod = loadAuthModule();
  if (mod && typeof mod.soloStaff === 'function') {
    return mod.soloStaff(req, res, next);
  }
  return fallbackSoloStaff(req, res, next);
}

module.exports = { verificarToken, soloAdmin, soloStaff };
