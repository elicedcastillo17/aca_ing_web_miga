const pool = require('../config/db');

exports.obtenerClient = () => pool.connect();

exports.buscarProductoParaActualizar = async (client, productoId) => {
  const { rows } = await client.query(
    'SELECT id, nombre, precio, stock, disponible FROM productos WHERE id = $1 FOR UPDATE',
    [productoId],
  );
  return rows[0] || null;
};

exports.descontarStock = async (client, productoId, cantidad) => {
  await client.query(
    'UPDATE productos SET stock = stock - $1 WHERE id = $2',
    [cantidad, productoId],
  );
};

exports.sumarStock = async (client, productoId, cantidad) => {
  await client.query(
    'UPDATE productos SET stock = stock + $1 WHERE id = $2',
    [cantidad, productoId],
  );
};

exports.crearPedido = async (client, usuarioId, total, contacto = {}) => {
  const nombreCliente = contacto?.nombre_cliente ?? null;
  const celularCliente = contacto?.celular_cliente ?? null;
  const { rows } = await client.query(
    `INSERT INTO pedidos (usuario_id, total, nombre_cliente, celular_cliente)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [usuarioId, total, nombreCliente, celularCliente],
  );
  return rows[0];
};

exports.crearDetallePedido = async (client, pedidoId, productoId, cantidad, precioUnitario) => {
  await client.query(
    `INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario)
     VALUES ($1, $2, $3, $4)`,
    [pedidoId, productoId, cantidad, precioUnitario],
  );
};

exports.buscarPedidoParaActualizar = async (client, id) => {
  const { rows } = await client.query(
    'SELECT * FROM pedidos WHERE id = $1 FOR UPDATE',
    [id],
  );
  return rows[0] || null;
};

exports.listarItemsPedido = async (client, pedidoId) => {
  const { rows } = await client.query(
    'SELECT producto_id, cantidad FROM detalle_pedido WHERE pedido_id = $1 ORDER BY producto_id ASC',
    [pedidoId],
  );
  return rows;
};

exports.actualizarEstadoConClient = async (client, id, estado) => {
  const { rows } = await client.query(
    'UPDATE pedidos SET estado = $1 WHERE id = $2 RETURNING *',
    [estado, id],
  );
  return rows[0] || null;
};

const CAMPOS_PEDIDO = `p.id, p.usuario_id, p.fecha, p.estado, p.total,
  COALESCE(p.nombre_cliente, u.nombre) AS nombre_cliente,
  p.celular_cliente,
  u.nombre AS usuario_nombre,
  u.correo AS usuario_correo`;

function construirFiltrosPedidos(condiciones, params, filtros = {}) {
  if (filtros.id) {
    params.push(filtros.id);
    condiciones.push(`p.id = $${params.length}`);
  }
  if (filtros.q) {
    params.push(`%${filtros.q}%`);
    const idx = params.length;
    condiciones.push(
      `(p.id::text ILIKE $${idx} OR COALESCE(p.nombre_cliente, u.nombre) ILIKE $${idx} OR COALESCE(p.celular_cliente, '') ILIKE $${idx})`,
    );
  }
}

exports.listarTodos = async (filtros = {}) => {
  const condiciones = [];
  const params = [];
  construirFiltrosPedidos(condiciones, params, filtros);
  const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  const { rows } = await pool.query(
    `SELECT ${CAMPOS_PEDIDO}
     FROM pedidos p
     JOIN usuarios u ON u.id = p.usuario_id
     ${where}
     ORDER BY p.fecha DESC, p.id DESC`,
    params,
  );
  return rows;
};

exports.listarPorUsuario = async (usuarioId, filtros = {}) => {
  const condiciones = ['p.usuario_id = $1'];
  const params = [usuarioId];
  construirFiltrosPedidos(condiciones, params, filtros);
  const { rows } = await pool.query(
    `SELECT ${CAMPOS_PEDIDO}
     FROM pedidos p
     JOIN usuarios u ON u.id = p.usuario_id
     WHERE ${condiciones.join(' AND ')}
     ORDER BY p.fecha DESC, p.id DESC`,
    params,
  );
  return rows;
};

exports.buscarPorId = async (id) => {
  const { rows } = await pool.query(
    `SELECT ${CAMPOS_PEDIDO}
     FROM pedidos p
     JOIN usuarios u ON u.id = p.usuario_id
     WHERE p.id = $1`,
    [id],
  );
  return rows[0] || null;
};

exports.listarDetallesPorPedido = async (pedidoId) => {
  const { rows } = await pool.query(
    `SELECT d.id, d.pedido_id, d.producto_id, p.nombre AS producto_nombre,
            d.cantidad, d.precio_unitario
     FROM detalle_pedido d
     JOIN productos p ON p.id = d.producto_id
     WHERE d.pedido_id = $1
     ORDER BY d.id ASC`,
    [pedidoId],
  );
  return rows;
};

exports.listarDetallesPorPedidos = async (pedidoIds) => {
  if (!pedidoIds.length) return [];
  const { rows } = await pool.query(
    `SELECT d.id, d.pedido_id, d.producto_id, p.nombre AS producto_nombre,
            d.cantidad, d.precio_unitario
     FROM detalle_pedido d
     JOIN productos p ON p.id = d.producto_id
     WHERE d.pedido_id = ANY($1::int[])
     ORDER BY d.id ASC`,
    [pedidoIds],
  );
  return rows;
};

exports.actualizarEstado = async (id, estado) => {
  const { rows } = await pool.query(
    'UPDATE pedidos SET estado = $1 WHERE id = $2 RETURNING *',
    [estado, id],
  );
  return rows[0] || null;
};
