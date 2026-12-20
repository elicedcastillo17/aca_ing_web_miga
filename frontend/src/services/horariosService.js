
import api from './api'
import { MODO_MOCK } from './mock'

const horariosMock = [
  { id: 1, dia_semana: 0, hora_apertura: '07:00:00', hora_cierre: '15:00:00', cupo_por_franja: 20, activo: true },
  { id: 2, dia_semana: 1, hora_apertura: '07:00:00', hora_cierre: '19:00:00', cupo_por_franja: 20, activo: true },
  { id: 3, dia_semana: 2, hora_apertura: '07:00:00', hora_cierre: '19:00:00', cupo_por_franja: 20, activo: true },
  { id: 4, dia_semana: 3, hora_apertura: '07:00:00', hora_cierre: '19:00:00', cupo_por_franja: 20, activo: true },
  { id: 5, dia_semana: 4, hora_apertura: '07:00:00', hora_cierre: '19:00:00', cupo_por_franja: 20, activo: true },
  { id: 6, dia_semana: 5, hora_apertura: '07:00:00', hora_cierre: '19:00:00', cupo_por_franja: 20, activo: true },
  { id: 7, dia_semana: 6, hora_apertura: '07:00:00', hora_cierre: '20:00:00', cupo_por_franja: 24, activo: true },
]

export async function obtenerHorarios() {
  if (MODO_MOCK) {
    return horariosMock
  }

  const respuesta = await api.get('/horarios')
  return respuesta.data
}

export async function actualizarHorario(id, datos) {
  if (MODO_MOCK) {
    const horario = horariosMock.find(
      (horario) => horario.id === Number(id)
    )

    if (!horario) {
      throw new Error('No se encontró el horario.')
    }

    Object.assign(horario, datos)
    return horario
  }

  const respuesta = await api.put(`/horarios/${id}`, datos)
  return respuesta.data
}
