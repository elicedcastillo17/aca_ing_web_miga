import api from './api'
import { MODO_MOCK, productosMock } from './mock'

let pedidosSimulados = []

export async function obtenerPedidos(q = '') {
  if (MODO_MOCK) {
    const termino = String(q || '').trim().toLowerCase()
    if (!termino) return [...pedidosSimulados]

    return pedidosSimulados.filter((pedido) => {
      const idTexto = String(pedido.id || '')
      const nombre = (pedido.nombre_cliente || pedido.usuario_nombre || '').toLowerCase()
      const celular = (pedido.celular_cliente || '').toLowerCase()
      return (
        idTexto.includes(termino) ||
        nombre.includes(termino) ||
        celular.includes(termino)
      )
    })
  }

  const config = q && String(q).trim() ? { params: { q: String(q).trim() } } : undefined
  const respuesta = await api.get('/pedidos', config)
  return respuesta.data
}

export async function obtenerPedidoPorId(id) {
  if (MODO_MOCK) {
    const pedido = pedidosSimulados.find(
      (pedido) => pedido.id === Number(id)
    )

    if (!pedido) {
      throw new Error('No se encontró el pedido.')
    }

    return pedido
  }

  const respuesta = await api.get(`/pedidos/${id}`)
  return respuesta.data
}

export async function crearPedido(datos) {
  const payload = Array.isArray(datos)
    ? { items: datos }
    : {
        items: datos.items,
        nombre_cliente: datos.nombre_cliente,
        celular_cliente: datos.celular_cliente,
      }

  if (MODO_MOCK) {
    const total = (payload.items || []).reduce((acumulado, item) => {
      const producto = productosMock.find(
        (producto) => producto.id === item.producto_id
      )

      return acumulado + (producto?.precio || 0) * item.cantidad
    }, 0)

    const nuevoPedido = {
      id: Date.now(),
      usuario_id: 2,
      usuario_nombre: payload.nombre_cliente || 'Cliente Demo',
      nombre_cliente: payload.nombre_cliente || 'Cliente Demo',
      celular_cliente: payload.celular_cliente || '',
      fecha: new Date().toISOString(),
      detalles: payload.items || [],
      total,
      estado: 'pendiente',
    }

    pedidosSimulados = [nuevoPedido, ...pedidosSimulados]

    return nuevoPedido
  }

  const respuesta = await api.post('/pedidos', payload)
  return respuesta.data
}

export async function actualizarEstadoPedido(id, estado) {
  if (MODO_MOCK) {
    pedidosSimulados = pedidosSimulados.map((pedido) =>
      pedido.id === Number(id) ? { ...pedido, estado } : pedido
    )

    return pedidosSimulados.find(
      (pedido) => pedido.id === Number(id)
    )
  }

  const respuesta = await api.patch(`/pedidos/${id}/estado`, { estado })
  return respuesta.data
}

export async function cancelarPedido(id) {
  if (MODO_MOCK) {
    return actualizarEstadoPedido(id, 'cancelado')
  }

  const respuesta = await api.delete(`/pedidos/${id}`)
  return respuesta.data
}
