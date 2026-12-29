
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Mensaje from '../components/Mensaje'

const CORREO_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Registro() {
  const navigate = useNavigate()
  const { registrarUsuario } = useAuth()

  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [telefono, setTelefono] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [error, setError] = useState('')
  const [errores, setErrores] = useState({})
  const [cargando, setCargando] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    // Validación en el cliente antes de enviar (PF-02): si hay errores no se hace la petición
    const nuevosErrores = {}
    if (nombre.trim().length < 3) {
      nuevosErrores.nombre = 'Escribe tu nombre completo (mínimo 3 caracteres).'
    }
    if (!correo.trim()) {
      nuevosErrores.correo = 'El correo es obligatorio.'
    } else if (!CORREO_REGEX.test(correo.trim())) {
      nuevosErrores.correo = 'Escribe un correo válido, por ejemplo nombre@correo.com.'
    }
    if (telefono.trim().length < 7) {
      nuevosErrores.telefono = 'Escribe un teléfono de contacto (mínimo 7 dígitos).'
    }
    if (contrasena.length < 8) {
      nuevosErrores.contrasena = 'La contraseña debe tener mínimo 8 caracteres.'
    }
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) {
      return
    }

    setCargando(true)

    try {
      await registrarUsuario({
        nombre,
        correo,
        contrasena,
      })

      navigate('/')
    } catch (error) {
      setError(error.message || 'No fue posible crear la cuenta.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-flour px-6 py-12">
      <div className="w-full max-w-md rounded-3xl bg-paper p-8 shadow-lg">
        <Link to="/" className="font-display text-2xl font-bold text-ink">
          Miga Madre<span className="text-crust">.</span>
        </Link>

        <p className="mt-8 text-sm font-bold uppercase tracking-widest text-crust">
          Forma parte de nuestra comunidad
        </p>

        <h1 className="mt-3 font-display text-4xl font-bold">
          Crear cuenta
        </h1>

        <p className="mt-3 text-sm text-soft">
          Regístrate para disfrutar nuestros productos y realizar tus pedidos.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
          <div>
            <label htmlFor="nombre" className="mb-2 block text-sm font-semibold">
              Nombre completo
            </label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Tu nombre"
              className="w-full rounded-xl border border-line bg-flour px-4 py-3 outline-none focus:border-crust"
            />
            {errores.nombre && (
              <p className="mt-2 text-sm font-semibold text-red-600" role="alert">
                {errores.nombre}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="correo" className="mb-2 block text-sm font-semibold">
              Correo electrónico
            </label>
            <input
              id="correo"
              name="correo"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full rounded-xl border border-line bg-flour px-4 py-3 outline-none focus:border-crust"
            />
            {errores.correo && (
              <p className="mt-2 text-sm font-semibold text-red-600" role="alert">
                {errores.correo}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="telefono" className="mb-2 block text-sm font-semibold">
              Teléfono
            </label>
            <input
              id="telefono"
              name="telefono"
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Tu número de contacto"
              className="w-full rounded-xl border border-line bg-flour px-4 py-3 outline-none focus:border-crust"
            />
            {errores.telefono && (
              <p className="mt-2 text-sm font-semibold text-red-600" role="alert">
                {errores.telefono}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="contrasena" className="mb-2 block text-sm font-semibold">
              Contraseña
            </label>
            <input
              id="contrasena"
              name="contrasena"
              type="password"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="w-full rounded-xl border border-line bg-flour px-4 py-3 outline-none focus:border-crust"
            />
            {errores.contrasena && (
              <p className="mt-2 text-sm font-semibold text-red-600" role="alert">
                {errores.contrasena}
              </p>
            )}
          </div>

          {error && <Mensaje tipo="error" texto={error} />}

          <button
            type="submit"
            disabled={cargando}
            className="w-full rounded-full bg-ink py-4 font-semibold text-white transition hover:bg-crust disabled:opacity-50"
          >
            {cargando ? 'Creando cuenta...' : 'Crear mi cuenta'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-soft">
          ¿Ya tienes una cuenta?{' '}
          <Link to="/login" className="font-bold text-crust hover:underline">
            Inicia sesión
          </Link>
        </p>

        <Link to="/" className="mt-6 block text-center text-sm text-soft hover:text-crust">
          ← Volver al inicio
        </Link>
      </div>
    </main>
  )
}

export default Registro
