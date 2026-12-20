import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import {
  crearPedido,
  obtenerPedidos,
  cancelarPedido,
} from '../services/pedidosService'
import Mensaje from '../components/Mensaje'
import Pagination from '../components/Pagination'
import { usePaginacion } from '../hooks/usePaginacion'

const ESTADOS_PEDIDO = {
  pendiente: {
    texto: 'Pendiente',
    clases: 'bg-amber-100 text-amber-900',
  },
  preparando: {
    texto: 'En preparación',
    clases: 'bg-blue-100 text-blue-900',
  },
  entregado: {
    texto: 'Entregado',
    clases: 'bg-green-100 text-green-900',
  },
  cancelado: {
    texto: 'Cancelado',
    clases: 'bg-red-100 text-red-900',
  },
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

function formatoPrecio(precio) {
  return Number(precio || 0).toLocaleString('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  })
}

function formatoFecha(fecha) {
  if (!fecha) return '—'
  const date = new Date(fecha)
  if (Number.isNaN(date.getTime())) return String(fecha)
  return date.toLocaleString('es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function Pedidos() {
  const { usuario } = useAuth()
  const {
    items,
    eliminarDelCarrito,
    actualizarCantidad,
    vaciarCarrito,
    total,
  } = useCart()

  const [nombreCliente, setNombreCliente] = useState(usuario?.nombre || '')
  const [celularCliente, setCelularCliente] = useState('')
  const [erroresFormulario, setErroresFormulario] = useState({})
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState('')
  const [pedidoCreado, setPedidoCreado] = useState(null)

  const [misPedidos, setMisPedidos] = useState([])
  const [cargandoPedidos, setCargandoPedidos] = useState(true)
  const [errorPedidos, setErrorPedidos] = useState('')
  const [busquedaPedidos, setBusquedaPedidos] = useState('')
  const [cancelandoId, setCancelandoId] = useState(null)

  const cargarMisPedidos = useCallback(async () => {
    setCargandoPedidos(true)
    setErrorPedidos('')
    try {
      const lista = await obtenerPedidos()
      setMisPedidos(Array.isArray(lista) ? lista : [])
    } catch (err) {
      setErrorPedidos(err.message || 'No fue posible cargar tus pedidos.')
    } finally {
      setCargandoPedidos(false)
    }
  }, [])

  useEffect(() => {
    let activo = true

    async function inicializarPedidos() {
      try {
        const lista = await obtenerPedidos()
        if (activo) {
          setMisPedidos(Array.isArray(lista) ? lista : [])
        }
      } catch (err) {
        if (activo) {
          setErrorPedidos(err.message || 'No fue posible cargar tus pedidos.')
        }
      } finally {
        if (activo) {
          setCargandoPedidos(false)
        }
      }
    }

    inicializarPedidos()

    return () => {
      activo = false
    }
  }, [])

  const confirmarPedido = async (e) => {
    if (e) e.preventDefault()
    if (items.length === 0) return

    const nuevosErrores = {}
    if (!nombreCliente.trim()) {
      nuevosErrores.nombre_cliente = 'Ingresa el nombre de quien recibe el pedido.'
    }
    const errCelular = validarCelular(celularCliente)
    if (errCelular) {
      nuevosErrores.celular_cliente = errCelular
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErroresFormulario(nuevosErrores)
      return
    }

    setErroresFormulario({})
    setCargando(true)
    setError('')
    setExito('')
    setPedidoCreado(null)

    try {
      const productos = items.map((producto) => ({
        producto_id: producto.id,
        cantidad: producto.cantidad,
      }))

      const respuesta = await crearPedido({
        items: productos,
        nombre_cliente: nombreCliente.trim(),
        celular_cliente: celularCliente.trim(),
      })

      setPedidoCreado(respuesta.id)
      setExito('¡Tu pedido fue registrado correctamente!')
      vaciarCarrito()
      await cargarMisPedidos()
    } catch (err) {
      setError(err.message || 'No fue posible registrar tu pedido.')
    } finally {
      setCargando(false)
    }
  }

  const handleCancelarPedido = async (id) => {
    if (!window.confirm(`¿Deseas cancelar el pedido #${id}?`)) return

    setCancelandoId(id)
    setErrorPedidos('')
    try {
      await cancelarPedido(id)
      setMisPedidos((anteriores) =>
        anteriores.map((pedido) =>
          pedido.id === id ? { ...pedido, estado: 'cancelado' } : pedido
        )
      )
    } catch (err) {
      setErrorPedidos(err.message || 'No fue posible cancelar el pedido.')
    } finally {
      setCancelandoId(null)
    }
  }

  const termino = busquedaPedidos.trim().toLowerCase()
  const pedidosFiltrados = misPedidos.filter((pedido) => {
    if (!termino) return true
    const idTexto = String(pedido.id || '')
    const nombre = (pedido.nombre_cliente || pedido.usuario_nombre || '').toLowerCase()
    const celular = (pedido.celular_cliente || '').toLowerCase()
    return (
      idTexto.includes(termino) ||
      nombre.includes(termino) ||
      celular.includes(termino)
    )
  })

  const {
    itemsPaginados: pedidosPaginados,
    paginaActual,
    totalPaginas,
    totalRegistros,
    inicio,
    fin,
    irAPagina,
  } = usePaginacion(pedidosFiltrados, 5, termino)

  return (
    <main className="min-h-screen bg-flour px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <div>
          <p className="font-bold uppercase tracking-widest text-crust">
            Tu compra
          </p>

          <h1 className="mt-3 font-display text-4xl font-bold text-ink">
            Mi pedido
          </h1>

          <p className="mt-3 text-soft">
            Revisa los productos que has seleccionado y confirma tus datos de contacto.
          </p>
        </div>

        <div className="mt-6 space-y-3">
          {error && <Mensaje tipo="error" texto={error} />}
          {exito && <Mensaje tipo="exito" texto={exito} />}
          {pedidoCreado && (
            <p className="text-sm font-semibold text-soft">
              Número de pedido: #{pedidoCreado}
            </p>
          )}
        </div>

        <section className="mt-8 rounded-3xl bg-paper p-6 shadow-sm">
          <h2 className="text-xl font-bold text-ink">
            Productos seleccionados
          </h2>

          {items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-5xl">🛒</p>

              <h3 className="mt-4 text-xl font-bold text-ink">
                {exito ? '¡Gracias por tu compra!' : 'Tu carrito está vacío'}
              </h3>

              <p className="mt-2 text-soft">
                {exito
                  ? 'Estamos preparando tu pedido.'
                  : '¡Anímate a descubrir nuestros productos!'}
              </p>

              <Link
                to="/menu"
                className="mt-6 inline-block rounded-full bg-ink px-6 py-3 font-semibold text-white transition hover:bg-crust"
              >
                Ir al menú
              </Link>
            </div>
          ) : (
            <form onSubmit={confirmarPedido} noValidate>
              <div className="mt-6 space-y-5">
                {items.map((producto) => (
                  <article
                    key={producto.id}
                    className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-ink">
                        {producto.nombre}
                      </h3>

                      <p className="mt-1 text-sm text-soft">
                        Precio unitario: {formatoPrecio(producto.precio)}
                      </p>

                      <button
                        type="button"
                        onClick={() => eliminarDelCarrito(producto.id)}
                        className="mt-2 text-sm font-semibold text-crust hover:underline"
                      >
                        Eliminar
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          actualizarCantidad(
                            producto.id,
                            producto.cantidad - 1
                          )
                        }
                        disabled={producto.cantidad === 1}
                        className="h-9 w-9 rounded-full border border-line font-bold disabled:opacity-40"
                        aria-label="Disminuir cantidad"
                      >
                        −
                      </button>

                      <span className="font-semibold">
                        {producto.cantidad}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          actualizarCantidad(
                            producto.id,
                            producto.cantidad + 1
                          )
                        }
                        className="h-9 w-9 rounded-full border border-line font-bold"
                        aria-label="Aumentar cantidad"
                      >
                        +
                      </button>
                    </div>

                    <p className="w-full text-right font-bold text-crust sm:w-auto">
                      {formatoPrecio(producto.precio * producto.cantidad)}
                    </p>
                  </article>
                ))}
              </div>

              <button
                type="button"
                onClick={vaciarCarrito}
                className="mt-5 text-sm font-semibold text-crust hover:underline"
              >
                Vaciar carrito
              </button>

              <div className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="pedido-nombre-cliente"
                    className="mb-2 block text-sm font-semibold text-ink"
                  >
                    Nombre de quien recibe *
                  </label>
                  <input
                    id="pedido-nombre-cliente"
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
                    htmlFor="pedido-celular-cliente"
                    className="mb-2 block text-sm font-semibold text-ink"
                  >
                    Celular de contacto *
                  </label>
                  <input
                    id="pedido-celular-cliente"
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

              <div className="mt-6 flex items-center justify-between border-t border-line pt-6">
                <span className="text-lg font-bold text-ink">
                  Total estimado
                </span>

                <span className="text-2xl font-bold text-crust">
                  {formatoPrecio(total)}
                </span>
              </div>

              <button
                type="submit"
                disabled={cargando}
                className="mt-6 w-full rounded-full bg-ink py-4 font-semibold text-white transition hover:bg-crust disabled:opacity-50"
              >
                {cargando ? 'Registrando pedido...' : 'Confirmar pedido'}
              </button>
            </form>
          )}
        </section>

        <section className="mt-10 rounded-3xl bg-paper p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-ink">Mis pedidos</h2>
              <p className="mt-1 text-sm text-soft">
                Consulta el historial y el estado de tus pedidos.
              </p>
            </div>

            <div className="w-full sm:w-80">
              <input
                type="search"
                value={busquedaPedidos}
                onChange={(e) => setBusquedaPedidos(e.target.value)}
                placeholder="Buscar por #ID, nombre o celular..."
                aria-label="Buscar en mis pedidos"
                className="w-full rounded-xl border border-line bg-flour px-4 py-2.5 text-sm text-ink outline-none focus:border-crust"
              />
            </div>
          </div>

          {errorPedidos && (
            <div className="mt-4">
              <Mensaje tipo="error" texto={errorPedidos} />
            </div>
          )}

          {cargandoPedidos ? (
            <p className="py-10 text-center text-sm text-soft">
              Cargando tus pedidos...
            </p>
          ) : pedidosFiltrados.length === 0 ? (
            <p className="py-10 text-center text-sm text-soft">
              {misPedidos.length === 0
                ? 'Aún no has realizado pedidos.'
                : 'No encontramos pedidos que coincidan con tu búsqueda.'}
            </p>
          ) : (
            <>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-soft">
                      <th className="px-3 py-3">#ID</th>
                      <th className="px-3 py-3">Cliente</th>
                      <th className="px-3 py-3">Celular</th>
                      <th className="px-3 py-3">Fecha</th>
                      <th className="px-3 py-3">Total</th>
                      <th className="px-3 py-3">Estado</th>
                      <th className="px-3 py-3">Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedidosPaginados.map((pedido) => {
                      const infoEstado = ESTADOS_PEDIDO[pedido.estado] || {
                        texto: pedido.estado || 'Sin estado',
                        clases: 'bg-flour text-ink',
                      }

                      return (
                        <tr key={pedido.id} className="border-b border-line">
                          <td className="px-3 py-3.5 font-bold text-ink">
                            #{pedido.id}
                          </td>
                          <td className="px-3 py-3.5 text-ink">
                            {pedido.nombre_cliente || pedido.usuario_nombre || 'Cliente'}
                          </td>
                          <td className="px-3 py-3.5 text-soft">
                            {pedido.celular_cliente || '—'}
                          </td>
                          <td className="px-3 py-3.5 text-soft">
                            {formatoFecha(pedido.fecha)}
                          </td>
                          <td className="px-3 py-3.5 font-semibold text-ink">
                            {formatoPrecio(pedido.total)}
                          </td>
                          <td className="px-3 py-3.5">
                            <span
                              className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${infoEstado.clases}`}
                            >
                              {infoEstado.texto}
                            </span>
                          </td>
                          <td className="px-3 py-3.5">
                            {pedido.estado === 'pendiente' ? (
                              <button
                                type="button"
                                onClick={() => handleCancelarPedido(pedido.id)}
                                disabled={cancelandoId === pedido.id}
                                className="rounded-full border border-red-300 px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                              >
                                {cancelandoId === pedido.id ? 'Cancelando...' : 'Cancelar'}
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

        <Link
          to="/menu"
          className="mt-6 inline-block font-semibold text-crust hover:underline"
        >
          ← Seguir comprando
        </Link>
      </div>
    </main>
  )
}

export default Pedidos
