const AppError = require('../utils/AppError');
const servicio = require('../services/reservasService');
const repo = require('../repositories/reservasRepository');

const idValido = (id) => /^\d+$/.test(String(id));
const MAX_PG_INT = 2147483647;
const esStaff = (u) => Boolean(u && (u.rol === 'admin' || u.rol === 'empleado'));

function parseFiltros(query = {}) {
  let id = null;
  if (query.id !== undefined && query.id !== null && String(query.id).trim() !== '') {
    const parsed = Number(query.id);
    if (!Number.isInteger(parsed) || parsed <= 0 || parsed > MAX_PG_INT) {
      throw new AppError(400, 'El parámetro id debe ser un entero positivo');
    }
    id = parsed;
  }
  const q = typeof query.q === 'string' && query.q.trim() !== '' ? query.q.trim() : null;
  return { id, q };
}

// GET /api/reservas/disponibilidad?fecha=AAAA-MM-DD  (público)
exports.disponibilidad = async (req, res, next) => {
  try {
    res.json(await servicio.disponibilidad(req.query.fecha));
  } catch (err) { next(err); }
};

// POST /api/reservas  (cliente con sesión)
exports.crear = async (req, res, next) => {
  try {
    res.status(201).json(await servicio.crear(req.usuario.id, req.body, req.usuario?.nombre));
  } catch (err) { next(err); }
};

// GET /api/reservas  (el cliente ve las suyas; admin y empleado ven todas)
exports.listar = async (req, res, next) => {
  try {
    const filtros = parseFiltros(req.query);
    const lista = esStaff(req.usuario)
      ? await repo.listarTodas(filtros)
      : await repo.listarDeUsuario(req.usuario.id, filtros);
    res.json(lista);
  } catch (err) { next(err); }
};

// PATCH /api/reservas/:id/estado  (admin o empleado). Rechazar = cancelada
exports.cambiarEstado = async (req, res, next) => {
  try {
    const { estado } = req.body || {};
    if (!['confirmada', 'cancelada'].includes(estado)) {
      throw new AppError(400, 'El estado debe ser confirmada o cancelada');
    }
    if (!idValido(req.params.id) || !(await repo.buscarPorId(req.params.id))) {
      throw new AppError(404, 'La reserva no existe');
    }
    res.json(await repo.cambiarEstado(req.params.id, estado));
  } catch (err) { next(err); }
};

// DELETE /api/reservas/:id  (cancelar). No borra la fila: la deja en estado cancelada
exports.cancelar = async (req, res, next) => {
  try {
    const reserva = idValido(req.params.id) ? await repo.buscarPorId(req.params.id) : null;
    const esDuenio = reserva && reserva.usuario_id === req.usuario.id;
    if (!reserva || (!esStaff(req.usuario) && !esDuenio)) {
      throw new AppError(404, 'La reserva no existe');
    }
    const actualizada = await repo.cambiarEstado(req.params.id, 'cancelada');
    res.json({ mensaje: 'Reserva cancelada', reserva: actualizada });
  } catch (err) { next(err); }
};
