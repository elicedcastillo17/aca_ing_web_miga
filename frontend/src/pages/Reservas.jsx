import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  obtenerDisponibilidad,
  obtenerReservas,
  crearReserva,
  cancelarReserva,
} from '../services/reservasService'
import Mensaje from '../components/Mensaje'
import Pagination from '../components/Pagination'
import { usePaginacion } from '../hooks/usePaginacion'

const ESTADOS_RESERVA = {
  pendiente: {
    texto: 'Pendiente',
    clases: 'bg-amber-100 text-amber-900',
  },
  confirmada: {
    texto: 'Confirmada',
    clases: 'bg-green-100 text-green-900',
  },
  cancelada: {
    texto: 'Cancelada',
    clases: 'bg-red-100 text-red-900',
  },
}

function obtenerFechaLocal() {
  const fecha = new Date()
  fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset())
  return fecha.toISOString().split('T')[0]
}

function validarCelular(valor) {
  const limpio = valor.trim()
  if (!limpio) return 'Ingresa un número de celular de contacto.'
  if (!/^[0-9+\s()-]+$/.test(limpio)) {
    return 'El celular solo puede contener dígitos y símbolos (+, -, espacios).'
  }
  const digitos = limpio.replace(/\D/g, '')
  if (digitos.length < 7 || digitos.length > 15) {
    return 'El celular debe tener entre 7 y 15 dígitos.'
  }
  return ''
}

function Reservas() {
  const { usuario } = useAuth()
  const fechaMinima = obtenerFechaLocal()

  const [nombreCliente, setNombreCliente] = useState(usuario?.nombre || '')
  const [celularCliente, setCelularCliente] = useState('')
  const [erroresFormulario, setErroresFormulario] = useState({})
  const [fecha, setFecha] = useState(fechaMinima)
  const [hora, setHora] = useState('')
  const [numPersonas, setNumPersonas] = useState('2')
  const [notas, setNotas] = useState('')
  const [horarios, setHorarios] = useState([])
  const [cargandoHorarios, setCargandoHorarios] = useState(false)
  const [cargandoReserva, setCargandoReserva] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')

  const [misReservas, setMisReservas] = useState([])
  const [cargandoReservas, setCargandoReservas] = useState(true)
  const [errorReservas, setErrorReservas] = useState('')
  const [busquedaReservas, setBusquedaReservas] = useState('')
  const [cancelandoId, setCancelandoId] = useState(null)

  const cargarMisReservas = useCallback(async () => {
    setCargandoReservas(true)
    setErrorReservas('')
    try {
      const lista = await obtenerReservas()
      setMisReservas(Array.isArray(lista) ? lista : [])
    } catch (err) {
      setErrorReservas(err.message || 'No fue posible cargar tus reservas.')
    } finally {
      setCargandoReservas(false)
    }
  }, [])

  useEffect(() => {
    let activo = true

    async function inicializarReservas() {
      try {
        const lista = await obtenerReservas()
        if (activo) {
          setMisReservas(Array.isArray(lista) ? lista : [])
        }
      } catch (err) {
        if (activo) {
          setErrorReservas(err.message || 'No fue posible cargar tus reservas.')
        }
      } finally {
        if (activo) {
          setCargandoReservas(false)
        }
      }
    }

    inicializarReservas()

    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    let activo = true

    async function cargarHorarios() {
      setCargandoHorarios(true)
      setError('')
      setHora('')

      try {
        const disponibles = await obtenerDisponibilidad(fecha)

        if (activo) {
          setHorarios(disponibles)
        }
      } catch (err) {
        if (activo) {
          setHorarios([])
          setError(err.message || 'No se pudieron consultar los horarios.')
        }
      } finally {
        if (activo) {
          setCargandoHorarios(false)
        }
      }
    }

    cargarHorarios()

    return () => {
      activo = false
    }
  }, [fecha])

  const horariosFiltrados = horarios.filter(
    (horario) => horario.cupos_libres >= Number(numPersonas)
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setExito('')

    const nuevosErrores = {}
    if (!nombreCliente.trim()) {
      nuevosErrores.nombre_cliente = 'Ingresa el nombre para la reserva.'
    }
    const errCelular = validarCelular(celularCliente)
    if (errCelular) {
      nuevosErrores.celular_cliente = errCelular
    }
    if (fecha < fechaMinima) {
      nuevosErrores.fecha = 'No puedes reservar en una fecha pasada.'
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErroresFormulario(nuevosErrores)
      return
    }

    setErroresFormulario({})
    setCargandoReserva(true)

    try {
      await crearReserva({
        fecha,
        hora,
        num_personas: Number(numPersonas),
        notas,
        nombre_cliente: nombreCliente.trim(),
        celular_cliente: celularCliente.trim(),
      })

      setExito('¡Tu reserva fue registrada correctamente!')
      setHora('')
      setNotas('')
      const [disponibles] = await Promise.all([
        obtenerDisponibilidad(fecha),
        cargarMisReservas(),
      ])
      setHorarios(disponibles)
    } catch (err) {
      setError(err.message || 'No fue posible registrar la reserva.')
    } finally {
      setCargandoReserva(false)
    }
  }

  const handleCancelarReserva = async (reserva) => {
    if (!window.confirm(`¿Deseas cancelar la reserva #${reserva.id}?`)) return

    setCancelandoId(reserva.id)
    setErrorReservas('')
    try {
      await cancelarReserva(reserva.id)
      setMisReservas((anteriores) =>
        anteriores.map((item) =>
          item.id === reserva.id ? { ...item, estado: 'cancelada' } : item
        )
      )
      if (String(reserva.fecha || '').slice(0, 10) === fecha) {
        const disponibles = await obtenerDisponibilidad(fecha)
        setHorarios(disponibles)
      }
    } catch (err) {
      setErrorReservas(err.message || 'No fue posible cancelar la reserva.')
    } finally {
      setCancelandoId(null)
    }
  }

  const termino = busquedaReservas.trim().toLowerCase()
  const reservasFiltradas = misReservas.filter((reserva) => {
    if (!termino) return true
    const idTexto = String(reserva.id || '')
    const nombre = (reserva.nombre_cliente || reserva.usuario_nombre || '').toLowerCase()
    const celular = (reserva.celular_cliente || '').toLowerCase()
    return (
      idTexto.includes(termino) ||
      nombre.includes(termino) ||
      celular.includes(termino)
    )
  })

  const {
    itemsPaginados: reservasPaginadas,
    paginaActual,
    totalPaginas,
    totalRegistros,
    inicio,
    fin,
    irAPagina,
  } = usePaginacion(reservasFiltradas, 5, termino)

  return (
    <main className="min-h-screen bg-flour px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="mx-auto max-w-2xl rounded-3xl bg-paper p-8 shadow-sm">
          <p className="text-sm font-bold uppercase tracking-widest text-crust">
            Una mesa para disfrutar
          </p>

          <h1 className="mt-3 font-display text-4xl font-bold text-ink">
            Reserva tu mesa
          </h1>

          <p className="mt-3 text-sm text-soft">
            Cuéntanos cuándo quieres visitarnos y cuántas personas te acompañarán.
          </p>

          <div className="mt-6 space-y-3">
            {error && <Mensaje tipo="error" texto={error} />}
            {exito && <Mensaje tipo="exito" texto={exito} />}
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reserva-nombre-cliente"
                  className="mb-2 block text-sm font-semibold text-ink"
                >
                  Nombre para la reserva *
                </label>
                <input
                  id="reserva-nombre-cliente"
                  type="text"
                  required
                  value={nombreCliente}
                  onChange={(e) => {
                    setNombreCliente(e.target.value)
                    if (erroresFormulario.nombre_cliente) {
                      setErroresFormulario((prev) => ({
                        ...prev,
                        nombre_cliente: '',
                      }))
                    }
                  }}
                  placeholder="Ej: Ana María Gómez"
                  className="w-full rounded-xl border border-line bg-flour px-4 py-3 text-ink outline-none focus:border-crust"
                />
                {erroresFormulario.nombre_cliente && (
                  <p className="mt-1.5 text-xs font-semibold text-red-700">
                    {erroresFormulario.nombre_cliente}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reserva-celular-cliente"
                  className="mb-2 block text-sm font-semibold text-ink"
                >
                  Celular de contacto *
                </label>
                <input
                  id="reserva-celular-cliente"
                  type="tel"
                  required
                  value={celularCliente}
                  onChange={(e) => {
                    setCelularCliente(e.target.value)
                    if (erroresFormulario.celular_cliente) {
                      setErroresFormulario((prev) => ({
                        ...prev,
                        celular_cliente: '',
                      }))
                    }
                  }}
                  placeholder="Ej: 3001234567"
                  className="w-full rounded-xl border border-line bg-flour px-4 py-3 text-ink outline-none focus:border-crust"
                />
                {erroresFormulario.celular_cliente && (
                  <p className="mt-1.5 text-xs font-semibold text-red-700">
                    {erroresFormulario.celular_cliente}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fecha" className="mb-2 block text-sm font-semibold text-ink">
                  Fecha de reserva
                </label>
                <input
                  id="fecha"
                  type="date"
                  required
                  min={fechaMinima}
                  value={fecha}
                  onChange={(e) => {
                    setFecha(e.target.value)
                    if (erroresFormulario.fecha) {
                      setErroresFormulario((prev) => ({ ...prev, fecha: '' }))
                    }
                  }}
                  className="w-full rounded-xl border border-line bg-flour px-4 py-3 text-ink outline-none focus:border-crust"
                />
                {erroresFormulario.fecha && (
                  <p className="mt-1.5 text-xs font-semibold text-red-700">
                    {erroresFormulario.fecha}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="personas" className="mb-2 block text-sm font-semibold text-ink">
                  Número de personas
                </label>
                <select
                  id="personas"
                  required
                  value={numPersonas}
                  onChange={(e) => setNumPersonas(e.target.value)}
                  className="w-full rounded-xl border border-line bg-flour px-4 py-3 text-ink outline-none focus:border-crust"
                >
                  {[1, 2, 3, 4, 5, 6].map((cantidad) => (
                    <option key={cantidad} value={cantidad}>
                      {cantidad} {cantidad === 1 ? 'persona' : 'personas'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="hora" className="mb-2 block text-sm font-semibold text-ink">
                Hora disponible
              </label>
              <select
                id="hora"
                required
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                disabled={cargandoHorarios || horariosFiltrados.length === 0}
                className="w-full rounded-xl border border-line bg-flour px-4 py-3 text-ink outline-none focus:border-crust disabled:opacity-50"
              >
                <option value="">
                  {cargandoHorarios
                    ? 'Consultando horarios...'
                    : 'Selecciona una hora'}
                </option>

                {horariosFiltrados.map((horario) => (
                  <option key={horario.hora} value={horario.hora}>
                    {horario.hora} — {horario.cupos_libres} cupos disponibles
                  </option>
                ))}
              </select>

              {!cargandoHorarios && horariosFiltrados.length === 0 && (
                <p className="mt-2 text-sm text-crust">
                  No hay horarios disponibles para esta fecha y cantidad de personas.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="notas" className="mb-2 block text-sm font-semibold text-ink">
                Comentarios adicionales (opcional)
              </label>
              <textarea
                id="notas"
                rows="3"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="¿Alguna solicitud especial?"
                className="w-full rounded-xl border border-line bg-flour px-4 py-3 text-ink outline-none focus:border-crust"
              />
            </div>

            <button
              type="submit"
              disabled={cargandoReserva || cargandoHorarios || !hora}
              className="w-full rounded-full bg-ink py-4 font-semibold text-white transition hover:bg-crust disabled:opacity-50"
            >
              {cargandoReserva ? 'Registrando reserva...' : 'Solicitar reserva'}
            </button>
          </form>
        </div>

        <section className="mt-10 rounded-3xl bg-paper p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-ink">Mis reservas</h2>
              <p className="mt-1 text-sm text-soft">
                Consulta tus reservas registradas y cancélalas si cambian tus planes.
              </p>
            </div>

            <div className="w-full sm:w-80">
              <input
                type="search"
                value={busquedaReservas}
                onChange={(e) => setBusquedaReservas(e.target.value)}
                placeholder="Buscar por #ID, nombre o celular..."
                aria-label="Buscar en mis reservas"
                className="w-full rounded-xl border border-line bg-flour px-4 py-2.5 text-sm text-ink outline-none focus:border-crust"
              />
            </div>
          </div>

          {errorReservas && (
            <div className="mt-4">
              <Mensaje tipo="error" texto={errorReservas} />
            </div>
          )}

          {cargandoReservas ? (
            <p className="py-10 text-center text-sm text-soft">
              Cargando tus reservas...
            </p>
          ) : reservasFiltradas.length === 0 ? (
            <p className="py-10 text-center text-sm text-soft">
              {misReservas.length === 0
                ? 'Aún no tienes reservas registradas.'
                : 'No encontramos reservas que coincidan con tu búsqueda.'}
            </p>
          ) : (
            <>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-soft">
                      <th className="px-3 py-3">#ID</th>
                      <th className="px-3 py-3">Cliente</th>
                      <th className="px-3 py-3">Celular</th>
                      <th className="px-3 py-3">Fecha</th>
                      <th className="px-3 py-3">Hora</th>
                      <th className="px-3 py-3">Personas</th>
                      <th className="px-3 py-3">Estado</th>
                      <th className="px-3 py-3">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservasPaginadas.map((reserva) => {
                      const infoEstado = ESTADOS_RESERVA[reserva.estado] || {
                        texto: reserva.estado || 'Sin estado',
                        clases: 'bg-flour text-ink',
                      }

                      return (
                        <tr key={reserva.id} className="border-b border-line">
                          <td className="px-3 py-3.5 font-bold text-ink">
                            #{reserva.id}
                          </td>
                          <td className="px-3 py-3.5 text-ink">
                            {reserva.nombre_cliente || reserva.usuario_nombre || 'Cliente'}
                          </td>
                          <td className="px-3 py-3.5 text-soft">
                            {reserva.celular_cliente || '—'}
                          </td>
                          <td className="px-3 py-3.5 text-ink">
                            {String(reserva.fecha || '').slice(0, 10)}
                          </td>
                          <td className="px-3 py-3.5 text-ink">
                            {String(reserva.hora || '').slice(0, 5)}
                          </td>
                          <td className="px-3 py-3.5 text-ink">
                            {reserva.num_personas}
                          </td>
                          <td className="px-3 py-3.5">
                            <span
                              className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${infoEstado.clases}`}
                            >
                              {infoEstado.texto}
                            </span>
                          </td>
                          <td className="px-3 py-3.5">
                            {reserva.estado !== 'cancelada' ? (
                              <button
                                type="button"
                                onClick={() => handleCancelarReserva(reserva)}
                                disabled={cancelandoId === reserva.id}
                                className="rounded-full border border-red-300 px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                {cancelandoId === reserva.id ? 'Cancelando...' : 'Cancelar'}
                              </button>
                            ) : (
                              <span className="text-xs text-soft">—</span>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <Pagination
                paginaActual={paginaActual}
                totalPaginas={totalPaginas}
                totalRegistros={totalRegistros}
                inicio={inicio}
                fin={fin}
                onCambiarPagina={irAPagina}
              />
            </>
          )}
        </section>

        <Link to="/" className="mt-6 inline-block text-sm font-semibold text-crust hover:underline">
          ← Volver al inicio
        </Link>
      </div>
    </main>
  )
}

export default Reservas
