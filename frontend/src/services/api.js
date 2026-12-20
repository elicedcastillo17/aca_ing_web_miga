
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Agregar automáticamente el token de autenticación
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token && token !== 'undefined') {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Manejar errores de las solicitudes
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const mensaje =
      error.response?.data?.mensaje ||
      error.response?.data?.message ||
      'Ocurrió un error al comunicarse con el servidor.'

    return Promise.reject(new Error(mensaje))
  }
)

export default api
