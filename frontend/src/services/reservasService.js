import api from './api'
import { MODO_MOCK } from './mock'

let reservasSimuladas = []

const horariosDisponiblesMock = [
  { hora: '08:00', cupos_libres: 12 },
  { hora: '09:00', cupos_libres: 12 },
  { hora: '10:00', cupos_libres: 12 },
  { hora: '11:00', cupos_libres: 12 },
  { hora: '14:00', cupos_libres: 12 },
  { hora: '15:00', cupos_libres: 12 },
  { hora: '16:00', cupos_libres: 12 },
]

export async function obtenerDisponibilidad(fecha) {
  if (MODO_MOCK) {
    return horariosDisponiblesMock
  }

  const respuesta = await api.get(
    `/reservas/disponibilidad?fecha=${fecha}`
  )

  return respuesta.data
}

export async function obtenerReservas(q = '') {
  if (MODO_MOCK) {
    const termino = String(q || '').trim().toLowerCase()
    if (!termino) return [...reservasSimuladas]

    return reservasSimuladas.filter((reserva) => {
      const idTexto = String(reserva.id || '')
      const nombre = (reserva.nombre_cliente || reserva.usuario_nombre || '').toLowerCase()
      const celular = (reserva.celular_cliente || '').toLowerCase()
      return (
        idTexto.includes(termino) ||
        nombre.includes(termino) ||
        celular.includes(termino)
      )
    })
  }

  const config = q && String(q).trim() ? { params: { q: String(q).trim() } } : undefined
  const respuesta = await api.get('/reservas', config)
  return respuesta.data
}

export async function crearReserva(datos) {
  if (MODO_MOCK) {
    const nuevaReserva = {
      id: Date.now(),
      usuario_id: 2,
      usuario_nombre: datos.nombre_cliente || 'Cliente Demo',
      nombre_cliente: datos.nombre_cliente || 'Cliente Demo',
      celular_cliente: datos.celular_cliente || '',
      fecha: datos.fecha,
      hora: datos.hora,
      num_personas: datos.num_personas,
      notas: datos.notas || '',
      estado: 'pendiente',
    }

    reservasSimuladas = [nuevaReserva, ...reservasSimuladas]

    return nuevaReserva
  }

  const respuesta = await api.post('/reservas', datos)
  return respuesta.data
}

export async function actualizarEstadoReserva(id, estado) {
  if (MODO_MOCK) {
    reservasSimuladas = reservasSimuladas.map((reserva) =>
      reserva.id === Number(id) ? { ...reserva, estado } : reserva
    )

    return reservasSimuladas.find(
      (reserva) => reserva.id === Number(id)
    )
  }

  const respuesta = await api.patch(`/reservas/${id}/estado`, { estado })
  return respuesta.data
}

export async function cancelarReserva(id) {
  if (MODO_MOCK) {
    reservasSimuladas = reservasSimuladas.map((reserva) =>
      reserva.id === Number(id)
        ? { ...reserva, estado: 'cancelada' }
        : reserva
    )

    return reservasSimuladas.find(
      (reserva) => reserva.id === Number(id)
    )
  }

  const respuesta = await api.delete(`/reservas/${id}`)
  return respuesta.data
}
