const AppError = require('../utils/AppError');
const repo = require('../repositories/pedidosRepository');

const ESTADOS_PEDIDO = ['pendiente', 'preparando', 'entregado', 'cancelado'];
const MAX_PG_INT = 2147483647;
const MAX_TOTAL = 99999999.99;
const CELULAR_REGEX = /^[0-9+\-\s()]{7,20}$/;

const esStaff = (u) => Boolean(u && (u.rol === 'admin' || u.rol === 'empleado'));

function validarContactoCliente(contacto = {}) {
  let nombreCliente = null;
  if (contacto.nombre_cliente !== undefined && contacto.nombre_cliente !== null) {
    if (typeof contacto.nombre_cliente !== 'string') {
      throw new AppError(400, 'El nombre del cliente debe ser un texto válido');
    }
    const trimmed = contacto.nombre_cliente.trim();
    if (!trimmed || trimmed.length > 100) {
      throw new AppError(400, 'El nombre del cliente debe tener entre 1 y 100 caracteres');
    }
    nombreCliente = trimmed;
  } else if (typeof contacto.usuarioNombre === 'string' && contacto.usuarioNombre.trim()) {
    nombreCliente = contacto.usuarioNombre.trim().slice(0, 100);
  }

  let celularCliente = null;
  if (contacto.celular_cliente !== undefined && contacto.celular_cliente !== null) {
    if (typeof contacto.celular_cliente !== 'string') {
      throw new AppError(400, 'El celular del cliente debe ser un texto válido');
    }
    const trimmed = contacto.celular_cliente.trim();
    if (trimmed.length > 0) {
      if (!CELULAR_REGEX.test(trimmed)) {
        throw new AppError(400, 'El celular del cliente debe tener entre 7 y 20 caracteres numéricos válidos');
      }
      celularCliente = trimmed;
    }
  }

  return { nombre_cliente: nombreCliente, celular_cliente: celularCliente };
}

function parseFiltrosBusqueda(filtros = {}) {
  let id = null;
  if (filtros.id !== undefined && filtros.id !== null && String(filtros.id).trim() !== '') {
    const parsed = Number(filtros.id);
    if (!Number.isInteger(parsed) || parsed <= 0 || parsed > MAX_PG_INT) {
      throw new AppError(400, 'El parámetro id debe ser un entero positivo');
    }
    id = parsed;
  }
  const q = typeof filtros.q === 'string' && filtros.q.trim() !== '' ? filtros.q.trim() : null;
  return { id, q };
}

function calcularTotal(items) {
  const suma = items.reduce((acc, i) => acc + Number(i.precio) * i.cantidad, 0);
  return Math.round(suma * 100) / 100;
}

function validarStock(producto, cantidad) {
  if (cantidad > producto.stock) {
    throw new AppError(
      400,
      `Stock insuficiente de ${producto.nombre}: quedan ${producto.stock}`,
    );
  }
}

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0 || id > MAX_PG_INT) {
    throw new AppError(400, 'El id del pedido debe ser un entero positivo');
  }
  return id;
}

function normalizarDetalle(d) {
  return {
    ...d,
    precio_unitario: Number(d.precio_unitario),
  };
}

function normalizarPedido(pedido) {
  return {
    ...pedido,
    total: Number(pedido.total),
  };
}

async function rollbackSeguro(client) {
  try {
    await client.query('ROLLBACK');
  } catch {
    // Evita enmascarar el error original que provocó la reversión.
  }
}

function validarYConsolidarItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError(400, 'El pedido debe incluir al menos un producto en items');
  }

  const porProducto = new Map();
  for (const item of items) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new AppError(400, 'Cada item del pedido debe ser un objeto válido');
    }
    if (!Number.isInteger(item.producto_id) || item.producto_id <= 0 || item.producto_id > MAX_PG_INT) {
      throw new AppError(400, 'Cada item debe tener un producto_id entero positivo');
    }
    if (!Number.isInteger(item.cantidad) || item.cantidad <= 0 || item.cantidad > MAX_PG_INT) {
      throw new AppError(400, 'La cantidad de cada item debe ser un entero mayor a 0');
    }

    const acumulado = (porProducto.get(item.producto_id) || 0) + item.cantidad;
    if (acumulado > MAX_PG_INT) {
      throw new AppError(400, 'La cantidad total por producto excede el límite permitido');
    }
    porProducto.set(item.producto_id, acumulado);
  }

  // Orden determinista por producto_id para evitar interbloqueos en FOR UPDATE.
  return Array.from(porProducto.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([producto_id, cantidad]) => ({ producto_id, cantidad }));
}

async function restaurarStockPedido(client, pedidoId) {
  const detalles = await repo.listarItemsPedido(client, pedidoId);
  for (const d of detalles) {
    await repo.sumarStock(client, d.producto_id, d.cantidad);
  }
}

async function crearPedido(usuarioId, items, contacto = {}) {
  const itemsConsolidados = validarYConsolidarItems(items);
  const datosContacto = validarContactoCliente(contacto);

  const client = await repo.obtenerClient();
  try {
    await client.query('BEGIN');

    const detalles = [];
    for (const item of itemsConsolidados) {
      const producto = await repo.buscarProductoParaActualizar(client, item.producto_id);
      if (!producto || !producto.disponible) {
        throw new AppError(404, `Producto ${item.producto_id} no disponible`);
      }

      validarStock(producto, item.cantidad);

      detalles.push({
        producto_id: producto.id,
        nombre: producto.nombre,
        cantidad: item.cantidad,
        precio: Number(producto.precio),
      });

      await repo.descontarStock(client, producto.id, item.cantidad);
    }

    const total = calcularTotal(detalles);
    if (!Number.isFinite(total) || total > MAX_TOTAL) {
      throw new AppError(400, 'El total del pedido excede el límite permitido');
    }

    const pedido = await repo.crearPedido(client, usuarioId, total, datosContacto);

    for (const d of detalles) {
      await repo.crearDetallePedido(client, pedido.id, d.producto_id, d.cantidad, d.precio);
    }

    await client.query('COMMIT');
    return {
      ...normalizarPedido(pedido),
      detalles: detalles.map((d) => ({
        producto_id: d.producto_id,
        producto_nombre: d.nombre,
        cantidad: d.cantidad,
        precio_unitario: d.precio,
      })),
    };
  } catch (err) {
    await rollbackSeguro(client);
    throw err;
  } finally {
    client.release();
  }
}

async function listarPedidos(usuario, filtros = {}) {
  const { id, q } = parseFiltrosBusqueda(filtros);
  const pedidos =
    esStaff(usuario)
      ? await repo.listarTodos({ id, q })
      : await repo.listarPorUsuario(usuario.id, { id, q });

  if (pedidos.length === 0) return [];

  const detalles = await repo.listarDetallesPorPedidos(pedidos.map((p) => p.id));
  const detallesPorPedido = detalles.reduce((acc, d) => {
    if (!acc[d.pedido_id]) acc[d.pedido_id] = [];
    acc[d.pedido_id].push(normalizarDetalle(d));
    return acc;
  }, {});

  return pedidos.map((p) => ({
    ...normalizarPedido(p),
    detalles: detallesPorPedido[p.id] || [],
  }));
}

async function obtenerPedidoPorId(rawId, usuario) {
  const id = parseId(rawId);
  const pedido = await repo.buscarPorId(id);
  if (!pedido) {
    throw new AppError(404, 'El pedido no existe');
  }
  if (!esStaff(usuario) && Number(pedido.usuario_id) !== Number(usuario.id)) {
    throw new AppError(403, 'No tienes permiso para ver este pedido');
  }
  const detalles = await repo.listarDetallesPorPedido(id);
  return {
    ...normalizarPedido(pedido),
    detalles: detalles.map(normalizarDetalle),
  };
}

async function actualizarEstado(rawId, estado) {
  const id = parseId(rawId);
  if (!ESTADOS_PEDIDO.includes(estado)) {
    throw new AppError(
      400,
      `Estado inválido. Valores permitidos: ${ESTADOS_PEDIDO.join(', ')}`,
    );
  }

  const client = await repo.obtenerClient();
  try {
    await client.query('BEGIN');

    const pedido = await repo.buscarPedidoParaActualizar(client, id);
    if (!pedido) {
      throw new AppError(404, 'El pedido no existe');
    }
    if (pedido.estado === 'cancelado') {
      throw new AppError(400, 'No se puede cambiar el estado de un pedido cancelado');
    }
    if (pedido.estado === 'entregado') {
      throw new AppError(400, 'No se puede cambiar el estado de un pedido que ya fue entregado');
    }

    if (estado === 'cancelado') {
      await restaurarStockPedido(client, id);
    }

    const actualizado = await repo.actualizarEstadoConClient(client, id, estado);
    await client.query('COMMIT');
    return normalizarPedido(actualizado);
  } catch (err) {
    await rollbackSeguro(client);
    throw err;
  } finally {
    client.release();
  }
}

async function cancelarPedido(rawId, usuario) {
  const id = parseId(rawId);

  const client = await repo.obtenerClient();
  try {
    await client.query('BEGIN');

    const pedido = await repo.buscarPedidoParaActualizar(client, id);
    if (!pedido) {
      throw new AppError(404, 'El pedido no existe');
    }
    if (!esStaff(usuario) && Number(pedido.usuario_id) !== Number(usuario.id)) {
      throw new AppError(403, 'No tienes permiso para cancelar este pedido');
    }
    if (pedido.estado === 'cancelado') {
      throw new AppError(400, 'El pedido ya se encuentra cancelado');
    }
    if (pedido.estado === 'entregado') {
      throw new AppError(400, 'No se puede cancelar un pedido que ya fue entregado');
    }
    if (!esStaff(usuario) && pedido.estado !== 'pendiente') {
      throw new AppError(
        400,
        'Solo puedes cancelar pedidos que estén en estado pendiente',
      );
    }

    await restaurarStockPedido(client, id);

    const cancelado = await repo.actualizarEstadoConClient(client, id, 'cancelado');
    await client.query('COMMIT');
    return {
      mensaje: 'Pedido cancelado correctamente',
      pedido: normalizarPedido(cancelado),
    };
  } catch (err) {
    await rollbackSeguro(client);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  ESTADOS_PEDIDO,
  calcularTotal,
  validarStock,
  crearPedido,
  listarPedidos,
  obtenerPedidoPorId,
  actualizarEstado,
  cancelarPedido,
};
