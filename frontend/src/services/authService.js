
import api from './api'
import {
  MODO_MOCK,
  usuarioMock,
  administradorMock,
  empleadoMock,
} from './mock'

export async function iniciarSesion(datos) {
  if (MODO_MOCK) {
    let usuario

    if (datos.correo === administradorMock.correo) {
      usuario = administradorMock
    } else if (datos.correo === empleadoMock.correo) {
      usuario = empleadoMock
    } else if (datos.correo === usuarioMock.correo) {
      usuario = usuarioMock
    } else {
      throw new Error('No existe un usuario de prueba con ese correo.')
    }

    return {
      token: 'mock-token',
      usuario,
    }
  }

  const respuesta = await api.post('/auth/login', datos)

  localStorage.setItem('token', respuesta.data.token)

  return respuesta.data
}

export async function registrarUsuario(datos) {
  if (MODO_MOCK) {
    return {
      token: 'mock-token',
      usuario: {
        id: Date.now(),
        nombre: datos.nombre,
        correo: datos.correo,
        rol: 'cliente',
      },
    }
  }

  await api.post('/auth/register', datos)

  return iniciarSesion({
    correo: datos.correo,
    contrasena: datos.contrasena,
  })
}

export function cerrarSesion() {
  localStorage.removeItem('token')
}
