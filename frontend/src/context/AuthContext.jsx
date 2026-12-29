
import { createContext, useContext, useState } from 'react'
import * as authService from '../services/authService'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    try {
      const usuarioGuardado = localStorage.getItem('usuario')
      return usuarioGuardado ? JSON.parse(usuarioGuardado) : null
    } catch {
      localStorage.removeItem('usuario')
      localStorage.removeItem('token')
      return null
    }
  })

  const iniciarSesion = async (datos) => {
    const respuesta = await authService.iniciarSesion(datos)

    if (respuesta?.usuario) {
      setUsuario(respuesta.usuario)
      localStorage.setItem('usuario', JSON.stringify(respuesta.usuario))
    }

    return respuesta.usuario
  }

  const registrarUsuario = async (datos) => {
    const respuesta = await authService.registrarUsuario(datos)

    if (respuesta?.usuario) {
      setUsuario(respuesta.usuario)
      localStorage.setItem('usuario', JSON.stringify(respuesta.usuario))
    }

    return respuesta.usuario
  }

  const cerrarSesion = () => {
    authService.cerrarSesion()
    localStorage.removeItem('usuario')
    setUsuario(null)
  }

  const estaAutenticado = Boolean(usuario)
  const esAdmin = usuario?.rol === 'admin'
  const esEmpleado = usuario?.rol === 'empleado'
  const esStaff = esAdmin || esEmpleado

  return (
    <AuthContext.Provider
      value={{
        usuario,
        iniciarSesion,
        registrarUsuario,
        cerrarSesion,
        estaAutenticado,
        esAdmin,
        esEmpleado,
        esStaff,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
