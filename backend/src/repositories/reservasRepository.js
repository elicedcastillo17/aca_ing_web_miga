// Único lugar donde se escribe SQL de reservas (y la consulta del horario del día).
const pool = require('../config/db');

exports.horarioDelDia = async (diaSemana) =>
  (await pool.query(
    'SELECT * FROM horarios WHERE dia_semana = $1 AND activo = true',
    [diaSemana]
  )).rows[0];

// Personas ya reservadas en una fecha y hora (no cuentan las canceladas)
exports.ocupados = async (fecha, hora) =>
  Number((await pool.query(
    `SELECT COALESCE(SUM(num_personas), 0) AS ocupados
     FROM reservas
     WHERE fecha = $1 AND hora = $2 AND estado <> 'cancelada'`,
    [fecha, hora]
  )).rows[0].ocupados);

exports.crear = async ({
  usuarioId,
  fecha,
  hora,
  numPersonas,
  notas,
  nombreCliente = null,
  celularCliente = null,
}) =>
  (await pool.query(
    `INSERT INTO reservas (usuario_id, fecha, hora, num_personas, notas, nombre_cliente, celular_cliente)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, usuario_id, to_char(fecha, 'YYYY-MM-DD') AS fecha,
               to_char(hora, 'HH24:MI') AS hora, num_personas, estado, notas,
               nombre_cliente, celular_cliente`,
    [usuarioId, fecha, hora, numPersonas, notas, nombreCliente, celularCliente],
  )).rows[0];

const CAMPOS = `r.id, r.usuario_id, to_char(r.fecha, 'YYYY-MM-DD') AS fecha,
                to_char(r.hora, 'HH24:MI') AS hora, r.num_personas, r.estado, r.notas,
                r.nombre_cliente, r.celular_cliente`;

const CAMPOS_LISTADO = `r.id, r.usuario_id, to_char(r.fecha, 'YYYY-MM-DD') AS fecha,
                        to_char(r.hora, 'HH24:MI') AS hora, r.num_personas, r.estado, r.notas,
                        COALESCE(r.nombre_cliente, u.nombre) AS nombre_cliente,
                        r.celular_cliente,
                        u.nombre AS usuario_nombre`;

function construirFiltrosReservas(condiciones, params, filtros = {}) {
  if (filtros.id) {
    params.push(filtros.id);
    condiciones.push(`r.id = $${params.length}`);
  }
  if (filtros.q) {
    params.push(`%${filtros.q}%`);
    const idx = params.length;
    condiciones.push(
      `(r.id::text ILIKE $${idx} OR COALESCE(r.nombre_cliente, u.nombre) ILIKE $${idx} OR COALESCE(r.celular_cliente, '') ILIKE $${idx})`,
    );
  }
}

exports.listarTodas = async (filtros = {}) => {
  const condiciones = [];
  const params = [];
  construirFiltrosReservas(condiciones, params, filtros);
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  return (await pool.query(
    `SELECT ${CAMPOS_LISTADO}
     FROM reservas r
     JOIN usuarios u ON u.id = r.usuario_id
     ${where}
     ORDER BY r.fecha, r.hora`,
    params,
  )).rows;
};

exports.listarDeUsuario = async (usuarioId, filtros = {}) => {
  const condiciones = ['r.usuario_id = $1'];
  const params = [usuarioId];
  construirFiltrosReservas(condiciones, params, filtros);
  return (await pool.query(
    `SELECT ${CAMPOS_LISTADO}
     FROM reservas r
     JOIN usuarios u ON u.id = r.usuario_id
     WHERE ${condiciones.join(' AND ')}
     ORDER BY r.fecha, r.hora`,
    params,
  )).rows;
};

exports.buscarPorId = async (id) =>
  (await pool.query('SELECT * FROM reservas WHERE id = $1', [id])).rows[0];

exports.cambiarEstado = async (id, estado) =>
  (await pool.query(
    `UPDATE reservas r SET estado = $2 WHERE r.id = $1 RETURNING ${CAMPOS}`,
    [id, estado]
  )).rows[0];
