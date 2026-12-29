import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from '../services/productosService'
import {
  obtenerPedidos,
  actualizarEstadoPedido,
} from '../services/pedidosService'
import {
  obtenerReservas,
  actualizarEstadoReserva,
} from '../services/reservasService'
import { obtenerHorarios, actualizarHorario } from '../services/horariosService'
import Mensaje from '../components/Mensaje'
import Pagination from '../components/Pagination'
import { usePaginacion } from '../hooks/usePaginacion'

const DIAS_SEMANA = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
]

const PRODUCTO_INICIAL = {
  nombre: '',
  descripcion: '',
  precio: '',
  stock: '',
  categoria: 'Panes',
  imagen_url: '',
  disponible: true,
}

const CATEGORIAS_SUGERIDAS = ['Panes', 'Dulces', 'Café y bebidas', 'Salados']

const ESTADOS_BADGE = {
  pendiente: 'bg-amber-100 text-amber-900',
  preparando: 'bg-blue-100 text-blue-900',
  entregado: 'bg-green-100 text-green-900',
  confirmada: 'bg-green-100 text-green-900',
  cancelado: 'bg-red-100 text-red-900',
  cancelada: 'bg-red-100 text-red-900',
}

function formatoCOP(valor) {
  if (valor == null) return 'No disponible'
  return Number(valor).toLocaleString('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  })
}

function formatoEstado(estado) {
  const estados = {
    pendiente: 'Pendiente',
    preparando: 'En preparación',
    entregado: 'Entregado',
    cancelado: 'Cancelado',
    cancelada: 'Cancelada',
    confirmada: 'Confirmada',
  }

  return estados[estado] || estado || 'Sin estado'
}

function Admin() {
  const { esAdmin, usuario } = useAuth()

  const [productos, setProductos] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [reservas, setReservas] = useState([])
  const [horarios, setHorarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  // Estado CRUD productos (solo admin)
  const [formProducto, setFormProducto] = useState(PRODUCTO_INICIAL)
  const [editandoId, setEditandoId] = useState(null)
  const [guardandoProducto, setGuardandoProducto] = useState(false)
  const [eliminandoId, setEliminandoId] = useState(null)
  const [errorProducto, setErrorProducto] = useState('')
  const [mensajeProducto, setMensajeProducto] = useState('')
  const [busquedaProductos, setBusquedaProductos] = useState('')

  // Edición de horarios (solo admin)
  const [horarioEditandoId, setHorarioEditandoId] = useState(null)
  const [formHorario, setFormHorario] = useState(null)
  const [guardandoHorario, setGuardandoHorario] = useState(false)
  const [errorHorario, setErrorHorario] = useState('')
  const [mensajeHorario, setMensajeHorario] = useState('')

  // Búsquedas staff
  const [busquedaPedidos, setBusquedaPedidos] = useState('')
  const [busquedaReservas, setBusquedaReservas] = useState('')

  useEffect(() => {
    async function cargarDatos() {
      setCargando(true)
      setError('')

      const resultados = await Promise.allSettled([
        obtenerProductos(),
        obtenerPedidos(),
        obtenerReservas(),
        obtenerHorarios(),
      ])

      const [
        resultadoProductos,
        resultadoPedidos,
        resultadoReservas,
        resultadoHorarios,
      ] = resultados

      if (resultadoProductos.status === 'fulfilled') {
        setProductos(
          Array.isArray(resultadoProductos.value) ? resultadoProductos.value : []
        )
      }

      if (resultadoPedidos.status === 'fulfilled') {
        setPedidos(
          Array.isArray(resultadoPedidos.value) ? resultadoPedidos.value : []
        )
      }

      if (resultadoReservas.status === 'fulfilled') {
        setReservas(
          Array.isArray(resultadoReservas.value) ? resultadoReservas.value : []
        )
      }

      if (resultadoHorarios.status === 'fulfilled') {
        setHorarios(
          Array.isArray(resultadoHorarios.value) ? resultadoHorarios.value : []
        )
      }

      if (resultados.some((resultado) => resultado.status === 'rejected')) {
        setError(
          'No fue posible cargar toda la información. Verifica la conexión con el servidor.'
        )
      }

      setCargando(false)
    }

    cargarDatos()
  }, [])

  // --- CRUD Productos ---
  const handleCambioProducto = (campo, valor) => {
    setFormProducto((prev) => ({ ...prev, [campo]: valor }))
    if (errorProducto) setErrorProducto('')
  }

  const iniciarEdicion = (producto) => {
    setEditandoId(producto.id)
    setFormProducto({
      nombre: producto.nombre || '',
      descripcion: producto.descripcion || '',
      precio: String(producto.precio ?? ''),
      stock: String(producto.stock ?? 0),
      categoria: producto.categoria || '',
      imagen_url: producto.imagen_url || '',
      disponible: producto.disponible !== false,
    })
    setErrorProducto('')
    setMensajeProducto('')
  }

  const cancelarEdicion = () => {
    setEditandoId(null)
    setFormProducto(PRODUCTO_INICIAL)
    setErrorProducto('')
  }

  const guardarProducto = async (e) => {
    e.preventDefault()
    setErrorProducto('')
    setMensajeProducto('')

    const nombre = formProducto.nombre.trim()
    const categoria = formProducto.categoria.trim()
    const precioNum = Number(formProducto.precio)
    const stockNum = Number(formProducto.stock)

    if (!nombre) {
      setErrorProducto('El nombre del producto es obligatorio.')
      return
    }
    if (!categoria) {
      setErrorProducto('La categoría del producto es obligatoria.')
      return
    }
    if (!Number.isFinite(precioNum) || precioNum <= 0) {
      setErrorProducto('El precio debe ser un número mayor a 0.')
      return
    }
    if (
      formProducto.stock === '' ||
      !Number.isFinite(stockNum) ||
      stockNum < 0 ||
      !Number.isInteger(stockNum)
    ) {
      setErrorProducto('El stock debe ser un número entero mayor o igual a 0.')
      return
    }

    const payload = {
      nombre,
      descripcion: formProducto.descripcion.trim(),
      precio: precioNum,
      stock: stockNum,
      categoria,
      imagen_url: formProducto.imagen_url.trim(),
      disponible: Boolean(formProducto.disponible),
    }

    setGuardandoProducto(true)
    try {
      if (editandoId) {
        const actualizado = await actualizarProducto(editandoId, payload)
        setProductos((prev) =>
          prev.map((p) => (p.id === editandoId ? actualizado : p))
        )
        setMensajeProducto(`Producto #${editandoId} actualizado correctamente.`)
        setEditandoId(null)
        setFormProducto(PRODUCTO_INICIAL)
      } else {
        const creado = await crearProducto(payload)
        setProductos((prev) => [creado, ...prev])
        setMensajeProducto(`Producto "${creado.nombre}" creado correctamente.`)
        setFormProducto(PRODUCTO_INICIAL)
      }
    } catch (err) {
      setErrorProducto(err.message || 'No fue posible guardar el producto.')
    } finally {
      setGuardandoProducto(false)
    }
  }

  const handleEliminarProducto = async (producto) => {
    if (
      !window.confirm(
        `¿Seguro que deseas eliminar "${producto.nombre}" (#${producto.id})? Esta acción no se puede deshacer.`
      )
    ) {
      return
    }

    setErrorProducto('')
    setMensajeProducto('')
    setEliminandoId(producto.id)

    try {
      await eliminarProducto(producto.id)
      setProductos((prev) => prev.filter((p) => p.id !== producto.id))
      if (editandoId === producto.id) {
        cancelarEdicion()
      }
      setMensajeProducto(`Producto "${producto.nombre}" eliminado correctamente.`)
    } catch (err) {
      setErrorProducto(
        err.message || 'No fue posible eliminar el producto.'
      )
    } finally {
      setEliminandoId(null)
    }
  }

  // --- Edición de horarios (PUT /horarios/:id, solo admin) ---
  const iniciarEdicionHorario = (horario) => {
    setErrorHorario('')
    setMensajeHorario('')
    setHorarioEditandoId(horario.id)
    setFormHorario({
      hora_apertura: String(horario.hora_apertura || '').slice(0, 5),
      hora_cierre: String(horario.hora_cierre || '').slice(0, 5),
      cupo_por_franja: String(horario.cupo_por_franja ?? ''),
      activo: horario.activo !== false,
    })
  }

  const cancelarEdicionHorario = () => {
    setHorarioEditandoId(null)
    setFormHorario(null)
    setErrorHorario('')
  }

  const guardarHorario = async (e) => {
    e.preventDefault()
    setErrorHorario('')
    setMensajeHorario('')

    const cupo = Number(formHorario.cupo_por_franja)
    if (!formHorario.hora_apertura || !formHorario.hora_cierre) {
      setErrorHorario('Indica la hora de apertura y la hora de cierre.')
      return
    }
    if (formHorario.hora_cierre <= formHorario.hora_apertura) {
      setErrorHorario('La hora de cierre debe ser mayor que la hora de apertura.')
      return
    }
    if (!Number.isInteger(cupo) || cupo <= 0) {
      setErrorHorario('El cupo por franja debe ser un número entero mayor a 0.')
      return
    }

    setGuardandoHorario(true)
    try {
      const actualizado = await actualizarHorario(horarioEditandoId, {
        hora_apertura: formHorario.hora_apertura,
        hora_cierre: formHorario.hora_cierre,
        cupo_por_franja: cupo,
        activo: formHorario.activo,
      })

      setHorarios((anteriores) =>
        anteriores.map((horario) =>
          horario.id === horarioEditandoId
            ? { ...horario, ...(actualizado || {}) }
            : horario
        )
      )
      setMensajeHorario('El horario se actualizó correctamente.')
      setHorarioEditandoId(null)
      setFormHorario(null)
    } catch (err) {
      setErrorHorario(err.message || 'No fue posible actualizar el horario.')
    } finally {
      setGuardandoHorario(false)
    }
  }

  // --- Estados Pedidos & Reservas ---
  const cambiarEstado = async (id, estado) => {
    setError('')
    setMensaje('')

    try {
      await actualizarEstadoPedido(id, estado)

      setPedidos((anteriores) =>
        anteriores.map((pedido) =>
          pedido.id === id ? { ...pedido, estado } : pedido
        )
      )

      setMensaje(`El estado del pedido #${id} se actualizó correctamente.`)
    } catch (err) {
      setError(err.message || 'No fue posible actualizar el pedido.')
    }
  }

  const cambiarEstadoReserva = async (id, estado) => {
    setError('')
    setMensaje('')

    try {
      await actualizarEstadoReserva(id, estado)

      setReservas((anteriores) =>
        anteriores.map((reserva) =>
          reserva.id === id ? { ...reserva, estado } : reserva
        )
      )

      setMensaje(`El estado de la reserva #${id} se actualizó correctamente.`)
    } catch (err) {
      setError(err.message || 'No fue posible actualizar la reserva.')
    }
  }

  // --- Filtros y Paginaciones ---
  const terminoProductos = busquedaProductos.trim().toLowerCase()
  const productosFiltrados = productos.filter((producto) => {
    if (!terminoProductos) return true
    return (
      String(producto.id || '').includes(terminoProductos) ||
      (producto.nombre || '').toLowerCase().includes(terminoProductos) ||
      (producto.categoria || '').toLowerCase().includes(terminoProductos)
    )
  })

  const pagProductos = usePaginacion(productosFiltrados, 6, terminoProductos)

  const terminoPedidos = busquedaPedidos.trim().toLowerCase()
  const pedidosFiltrados = pedidos.filter((pedido) => {
    if (!terminoPedidos) return true
    const nombre = (
      pedido.nombre_cliente ||
      pedido.usuario_nombre ||
      pedido.usuario?.nombre ||
      ''
    ).toLowerCase()
    const celular = (pedido.celular_cliente || '').toLowerCase()
    return (
      String(pedido.id || '').includes(terminoPedidos) ||
      nombre.includes(terminoPedidos) ||
      celular.includes(terminoPedidos)
    )
  })

  const pagPedidos = usePaginacion(pedidosFiltrados, 6, terminoPedidos)

  const terminoReservas = busquedaReservas.trim().toLowerCase()
  const reservasFiltradas = reservas.filter((reserva) => {
    if (!terminoReservas) return true
    const nombre = (
      reserva.nombre_cliente ||
      reserva.usuario_nombre ||
      ''
    ).toLowerCase()
    const celular = (reserva.celular_cliente || '').toLowerCase()
    return (
      String(reserva.id || '').includes(terminoReservas) ||
      nombre.includes(terminoReservas) ||
      celular.includes(terminoReservas)
    )
  })

  const pagReservas = usePaginacion(reservasFiltradas, 6, terminoReservas)

  const tarjetas = [
    {
      titulo: 'Productos',
      cantidad: productos.length,
      descripcion: 'Productos registrados',
      icono: '🥖',
    },
    {
      titulo: 'Pedidos',
      cantidad: pedidos.length,
      descripcion: 'Pedidos registrados',
      icono: '🛍️',
    },
    {
      titulo: 'Reservas',
      cantidad: reservas.length,
      descripcion: 'Reservas registradas',
      icono: '📅',
    },
  ]

  return (
    <main className="min-h-screen bg-flour">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-line bg-paper p-6 shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm font-bold uppercase tracking-widest text-crust">
                Gestión del negocio
              </p>
              <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">
                {esAdmin ? 'Administrador' : 'Empleado'}
              </span>
            </div>

            <h1 className="mt-3 font-display text-4xl font-bold text-ink">
              {esAdmin ? 'Panel de administración' : 'Panel operativo'}
            </h1>

            <p className="mt-2 text-sm text-soft">
              Hola, {usuario?.nombre || 'equipo'}.{' '}
              {esAdmin
                ? 'Gestiona la carta, los pedidos, las reservas y los horarios de Miga Madre.'
                : 'Gestiona los pedidos y las reservas de Miga Madre.'}
            </p>
          </div>

          <Link
            to="/"
            className="rounded-full border border-line bg-flour px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-crust hover:text-crust"
          >
            ← Volver al sitio
          </Link>
        </div>

        <div className="mt-6 space-y-3">
          {error && <Mensaje tipo="error" texto={error} />}
          {mensaje && <Mensaje tipo="exito" texto={mensaje} />}
        </div>

        {cargando ? (
          <p className="mt-10 text-center text-soft">
            Cargando información del negocio...
          </p>
        ) : (
          <>
            <section className="mt-8 grid gap-5 md:grid-cols-3">
              {tarjetas.map((item) => (
                <article
                  key={item.titulo}
                  className="rounded-2xl border border-line bg-paper p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-soft">{item.titulo}</p>
                    <span className="text-3xl">{item.icono}</span>
                  </div>

                  <p className="mt-5 font-display text-4xl font-bold text-ink">
                    {item.cantidad}
                  </p>

                  <p className="mt-2 text-sm text-soft">
                    {item.descripcion}
                  </p>
                </article>
              ))}
            </section>

            {esAdmin && (
              <section className="mt-10 rounded-3xl bg-paper p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-ink">
                      Gestión de productos (Carta)
                    </h2>
                    <p className="mt-1 text-sm text-soft">
                      Crea, edita o elimina productos disponibles en la carta.
                    </p>
                  </div>

                  <div className="w-full sm:w-72">
                    <input
                      type="search"
                      value={busquedaProductos}
                      onChange={(e) => setBusquedaProductos(e.target.value)}
                      placeholder="Buscar producto por #ID, nombre o categoría..."
                      aria-label="Buscar producto"
                      className="w-full rounded-xl border border-line bg-flour px-4 py-2.5 text-sm text-ink outline-none focus:border-crust"
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {errorProducto && <Mensaje tipo="error" texto={errorProducto} />}
                  {mensajeProducto && (
                    <Mensaje tipo="exito" texto={mensajeProducto} />
                  )}
                </div>

                <form
                  onSubmit={guardarProducto}
                  noValidate
                  className="mt-6 rounded-2xl border border-line bg-flour p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-ink">
                      {editandoId
                        ? `Editando producto #${editandoId}`
                        : 'Nuevo producto'}
                    </h3>
                    {editandoId && (
                      <button
                        type="button"
                        onClick={cancelarEdicion}
                        className="text-xs font-semibold text-crust hover:underline"
                      >
                        Cancelar edición
                      </button>
                    )}
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label
                        htmlFor="prod-nombre"
                        className="mb-1.5 block text-xs font-semibold text-ink"
                      >
                        Nombre *
                      </label>
                      <input
                        id="prod-nombre"
                        type="text"
                        required
                        value={formProducto.nombre}
                        onChange={(e) =>
                          handleCambioProducto('nombre', e.target.value)
                        }
                        placeholder="Ej: Hogaza de centeno"
                        className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-crust"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="prod-categoria"
                        className="mb-1.5 block text-xs font-semibold text-ink"
                      >
                        Categoría *
                      </label>
                      <input
                        id="prod-categoria"
                        type="text"
                        list="categorias-productos"
                        required
                        value={formProducto.categoria}
                        onChange={(e) =>
                          handleCambioProducto('categoria', e.target.value)
                        }
                        placeholder="Ej: Panes"
                        className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-crust"
                      />
                      <datalist id="categorias-productos">
                        {CATEGORIAS_SUGERIDAS.map((cat) => (
                          <option key={cat} value={cat} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label
                        htmlFor="prod-precio"
                        className="mb-1.5 block text-xs font-semibold text-ink"
                      >
                        Precio (COP) *
                      </label>
                      <input
                        id="prod-precio"
                        type="number"
                        min="1"
                        step="100"
                        required
                        value={formProducto.precio}
                        onChange={(e) =>
                          handleCambioProducto('precio', e.target.value)
                        }
                        placeholder="18000"
                        className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-crust"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="prod-stock"
                        className="mb-1.5 block text-xs font-semibold text-ink"
                      >
                        Stock *
                      </label>
                      <input
                        id="prod-stock"
                        type="number"
                        min="0"
                        step="1"
                        required
                        value={formProducto.stock}
                        onChange={(e) =>
                          handleCambioProducto('stock', e.target.value)
                        }
                        placeholder="20"
                        className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-crust"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="prod-imagen"
                        className="mb-1.5 block text-xs font-semibold text-ink"
                      >
                        URL de imagen (opcional)
                      </label>
                      <input
                        id="prod-imagen"
                        type="url"
                        value={formProducto.imagen_url}
                        onChange={(e) =>
                          handleCambioProducto('imagen_url', e.target.value)
                        }
                        placeholder="https://..."
                        className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-crust"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label
                        htmlFor="prod-descripcion"
                        className="mb-1.5 block text-xs font-semibold text-ink"
                      >
                        Descripción
                      </label>
                      <textarea
                        id="prod-descripcion"
                        rows="2"
                        value={formProducto.descripcion}
                        onChange={(e) =>
                          handleCambioProducto('descripcion', e.target.value)
                        }
                        placeholder="Ingredientes, fermentación o notas de sabor..."
                        className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none focus:border-crust"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
                      <input
                        type="checkbox"
                        checked={formProducto.disponible}
                        onChange={(e) =>
                          handleCambioProducto('disponible', e.target.checked)
                        }
                        className="h-4 w-4 accent-crust"
                      />
                      Disponible en la carta
                    </label>

                    <div className="flex flex-wrap items-center gap-3">
                      {editandoId && (
                        <button
                          type="button"
                          onClick={cancelarEdicion}
                          className="rounded-full border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-crust"
                        >
                          Cancelar
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={guardandoProducto}
                        className="rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-crust disabled:opacity-50"
                      >
                        {guardandoProducto
                          ? 'Guardando...'
                          : editandoId
                            ? 'Guardar cambios'
                            : 'Crear producto'}
                      </button>
                    </div>
                  </div>
                </form>

                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[740px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-line text-soft">
                        <th className="px-3 py-3">#ID</th>
                        <th className="px-3 py-3">Nombre</th>
                        <th className="px-3 py-3">Categoría</th>
                        <th className="px-3 py-3">Precio</th>
                        <th className="px-3 py-3">Stock</th>
                        <th className="px-3 py-3">Estado</th>
                        <th className="px-3 py-3">Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {pagProductos.itemsPaginados.map((producto) => {
                        const disponible = producto.disponible !== false
                        return (
                          <tr key={producto.id} className="border-b border-line">
                            <td className="px-3 py-3.5 font-bold text-ink">
                              #{producto.id}
                            </td>
                            <td className="px-3 py-3.5">
                              <p className="font-semibold text-ink">
                                {producto.nombre}
                              </p>
                              {producto.descripcion && (
                                <p className="max-w-xs truncate text-xs text-soft">
                                  {producto.descripcion}
                                </p>
                              )}
                            </td>
                            <td className="px-3 py-3.5 text-ink">
                              {producto.categoria}
                            </td>
                            <td className="px-3 py-3.5 font-semibold text-ink">
                              {formatoCOP(producto.precio)}
                            </td>
                            <td className="px-3 py-3.5 text-ink">
                              {producto.stock ?? 0}
                            </td>
                            <td className="px-3 py-3.5">
                              <span
                                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                                  disponible
                                    ? 'bg-green-100 text-green-900'
                                    : 'bg-gray-200 text-gray-700'
                                }`}
                              >
                                {disponible ? 'Disponible' : 'No disponible'}
                              </span>
                            </td>
                            <td className="px-3 py-3.5">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => iniciarEdicion(producto)}
                                  className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink transition hover:border-crust hover:text-crust"
                                >
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleEliminarProducto(producto)}
                                  disabled={eliminandoId === producto.id}
                                  className="rounded-full border border-red-300 bg-paper px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                  {eliminandoId === producto.id
                                    ? 'Eliminando...'
                                    : 'Eliminar'}
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}

                      {productosFiltrados.length === 0 && (
                        <tr>
                          <td
                            colSpan="7"
                            className="px-4 py-8 text-center text-soft"
                          >
                            {productos.length === 0
                              ? 'Todavía no hay productos registrados.'
                              : 'No encontramos productos con esa búsqueda.'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  paginaActual={pagProductos.paginaActual}
                  totalPaginas={pagProductos.totalPaginas}
                  totalRegistros={pagProductos.totalRegistros}
                  inicio={pagProductos.inicio}
                  fin={pagProductos.fin}
                  onCambiarPagina={pagProductos.irAPagina}
                />
              </section>
            )}

            <section className="mt-10 rounded-3xl bg-paper p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-ink">
                  Gestión de pedidos
                </h2>

                <div className="w-full sm:w-80">
                  <input
                    type="search"
                    value={busquedaPedidos}
                    onChange={(e) => setBusquedaPedidos(e.target.value)}
                    placeholder="Buscar por #ID, nombre o celular..."
                    aria-label="Buscar pedidos"
                    className="w-full rounded-xl border border-line bg-flour px-4 py-2.5 text-sm text-ink outline-none focus:border-crust"
                  />
                </div>
              </div>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-soft">
                      <th className="px-4 py-3">#ID</th>
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3">Celular</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3">Actualizar</th>
                    </tr>
                  </thead>

                  <tbody>
                    {pagPedidos.itemsPaginados.map((pedido) => (
                      <tr key={pedido.id} className="border-b border-line">
                        <td className="px-4 py-4 font-bold text-ink">
                          #{pedido.id}
                        </td>
                        <td className="px-4 py-4 text-ink">
                          {pedido.nombre_cliente ||
                            pedido.usuario_nombre ||
                            pedido.usuario?.nombre ||
                            pedido.cliente?.nombre ||
                            'Cliente'}
                        </td>
                        <td className="px-4 py-4 text-soft">
                          {pedido.celular_cliente || '—'}
                        </td>
                        <td className="px-4 py-4 font-semibold text-ink">
                          {formatoCOP(pedido.total)}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                              ESTADOS_BADGE[pedido.estado] ||
                              'bg-flour text-ink'
                            }`}
                          >
                            {formatoEstado(pedido.estado)}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <select
                            value={pedido.estado || 'pendiente'}
                            onChange={(e) =>
                              cambiarEstado(pedido.id, e.target.value)
                            }
                            disabled={['cancelado', 'entregado'].includes(
                              pedido.estado
                            )}
                            aria-label={`Actualizar estado del pedido #${pedido.id}`}
                            className="rounded-lg border border-line bg-flour px-3 py-2 text-ink disabled:opacity-50"
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="preparando">En preparación</option>
                            <option value="entregado">Entregado</option>
                            <option value="cancelado">Cancelado</option>
                          </select>
                        </td>
                      </tr>
                    ))}

                    {pedidosFiltrados.length === 0 && (
                      <tr>
                        <td
                          colSpan="6"
                          className="px-4 py-8 text-center text-soft"
                        >
                          {pedidos.length === 0
                            ? 'Todavía no hay pedidos registrados.'
                            : 'No encontramos pedidos con esa búsqueda.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <Pagination
                paginaActual={pagPedidos.paginaActual}
                totalPaginas={pagPedidos.totalPaginas}
                totalRegistros={pagPedidos.totalRegistros}
                inicio={pagPedidos.inicio}
                fin={pagPedidos.fin}
                onCambiarPagina={pagPedidos.irAPagina}
              />
            </section>

            <section className="mt-10 rounded-3xl bg-paper p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-ink">
                  Reservas registradas
                </h2>

                <div className="w-full sm:w-80">
                  <input
                    type="search"
                    value={busquedaReservas}
                    onChange={(e) => setBusquedaReservas(e.target.value)}
                    placeholder="Buscar por #ID, nombre o celular..."
                    aria-label="Buscar reservas"
                    className="w-full rounded-xl border border-line bg-flour px-4 py-2.5 text-sm text-ink outline-none focus:border-crust"
                  />
                </div>
              </div>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-soft">
                      <th className="px-4 py-3">#ID</th>
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3">Celular</th>
                      <th className="px-4 py-3">Fecha</th>
                      <th className="px-4 py-3">Hora</th>
                      <th className="px-4 py-3">Personas</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3">Actualizar</th>
                    </tr>
                  </thead>

                  <tbody>
                    {pagReservas.itemsPaginados.map((reserva) => (
                      <tr key={reserva.id} className="border-b border-line">
                        <td className="px-4 py-4 font-bold text-ink">
                          #{reserva.id}
                        </td>
                        <td className="px-4 py-4 text-ink">
                          {reserva.nombre_cliente ||
                            reserva.usuario_nombre ||
                            `Usuario #${reserva.usuario_id}`}
                        </td>
                        <td className="px-4 py-4 text-soft">
                          {reserva.celular_cliente || '—'}
                        </td>
                        <td className="px-4 py-4 text-ink">
                          {String(reserva.fecha || '').slice(0, 10)}
                        </td>
                        <td className="px-4 py-4 text-ink">
                          {String(reserva.hora || '').slice(0, 5)}
                        </td>
                        <td className="px-4 py-4 text-ink">
                          {reserva.num_personas}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                              ESTADOS_BADGE[reserva.estado] ||
                              'bg-flour text-ink'
                            }`}
                          >
                            {formatoEstado(reserva.estado)}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <select
                            value={reserva.estado || 'pendiente'}
                            onChange={(e) =>
                              cambiarEstadoReserva(reserva.id, e.target.value)
                            }
                            disabled={reserva.estado === 'cancelada'}
                            aria-label={`Actualizar estado de la reserva #${reserva.id}`}
                            className="rounded-lg border border-line bg-flour px-3 py-2 text-ink disabled:opacity-50"
                          >
                            <option value="pendiente" disabled>
                              Pendiente
                            </option>
                            <option value="confirmada">Confirmada</option>
                            <option value="cancelada">Cancelada</option>
                          </select>
                        </td>
                      </tr>
                    ))}

                    {reservasFiltradas.length === 0 && (
                      <tr>
                        <td
                          colSpan="8"
                          className="px-4 py-8 text-center text-soft"
                        >
                          {reservas.length === 0
                            ? 'Todavía no hay reservas registradas.'
                            : 'No encontramos reservas con esa búsqueda.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <Pagination
                paginaActual={pagReservas.paginaActual}
                totalPaginas={pagReservas.totalPaginas}
                totalRegistros={pagReservas.totalRegistros}
                inicio={pagReservas.inicio}
                fin={pagReservas.fin}
                onCambiarPagina={pagReservas.irAPagina}
              />
            </section>

            <section className="mt-10 rounded-3xl bg-paper p-6 shadow-sm">
              <h2 className="text-xl font-bold text-ink">
                Horarios del negocio
              </h2>

              {esAdmin && (
                <p className="mt-2 text-sm text-soft">
                  Usa «Editar» para cambiar la apertura, el cierre, el cupo o cerrar un día.
                </p>
              )}

              <div className="mt-4 space-y-3">
                {mensajeHorario && <Mensaje tipo="exito" texto={mensajeHorario} />}
                {errorHorario && <Mensaje tipo="error" texto={errorHorario} />}
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {horarios.map((horario) => {
                  const nombreDia =
                    DIAS_SEMANA[horario.dia_semana] ||
                    horario.dia ||
                    `Día ${horario.dia_semana}`
                  const cerrado = horario.activo === false

                  if (esAdmin && horarioEditandoId === horario.id && formHorario) {
                    return (
                      <form
                        key={horario.id}
                        onSubmit={guardarHorario}
                        noValidate
                        className="rounded-xl border border-crust bg-flour p-4"
                      >
                        <span className="font-semibold text-ink">{nombreDia}</span>

                        <div className="mt-3 grid grid-cols-2 gap-3">
                          <label className="text-xs font-semibold text-soft">
                            Apertura
                            <input
                              type="time"
                              value={formHorario.hora_apertura}
                              onChange={(e) =>
                                setFormHorario({ ...formHorario, hora_apertura: e.target.value })
                              }
                              className="mt-1 w-full rounded-lg border border-line bg-paper px-2 py-2 text-sm text-ink"
                            />
                          </label>
                          <label className="text-xs font-semibold text-soft">
                            Cierre
                            <input
                              type="time"
                              value={formHorario.hora_cierre}
                              onChange={(e) =>
                                setFormHorario({ ...formHorario, hora_cierre: e.target.value })
                              }
                              className="mt-1 w-full rounded-lg border border-line bg-paper px-2 py-2 text-sm text-ink"
                            />
                          </label>
                          <label className="text-xs font-semibold text-soft">
                            Cupo por franja
                            <input
                              type="number"
                              min="1"
                              value={formHorario.cupo_por_franja}
                              onChange={(e) =>
                                setFormHorario({ ...formHorario, cupo_por_franja: e.target.value })
                              }
                              className="mt-1 w-full rounded-lg border border-line bg-paper px-2 py-2 text-sm text-ink"
                            />
                          </label>
                          <label className="flex items-end gap-2 pb-2 text-sm font-semibold text-ink">
                            <input
                              type="checkbox"
                              checked={formHorario.activo}
                              onChange={(e) =>
                                setFormHorario({ ...formHorario, activo: e.target.checked })
                              }
                            />
                            Abierto
                          </label>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="submit"
                            disabled={guardandoHorario}
                            className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-crust disabled:opacity-50"
                          >
                            {guardandoHorario ? 'Guardando...' : 'Guardar'}
                          </button>
                          <button
                            type="button"
                            onClick={cancelarEdicionHorario}
                            disabled={guardandoHorario}
                            className="rounded-full border border-line bg-paper px-4 py-2 text-xs font-semibold text-ink disabled:opacity-50"
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    )
                  }

                  return (
                    <div
                      key={horario.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-line bg-flour p-4"
                    >
                      <div>
                        <span className="font-semibold text-ink">
                          {nombreDia}
                        </span>
                        {horario.cupo_por_franja != null && (
                          <p className="text-xs text-soft">
                            Cupo por franja: {horario.cupo_por_franja} personas
                          </p>
                        )}
                      </div>
                      <span
                        className={
                          cerrado ? 'font-semibold text-crust' : 'text-soft'
                        }
                      >
                        {cerrado
                          ? 'Cerrado'
                          : `${String(horario.hora_apertura || '').slice(0, 5)} - ${String(horario.hora_cierre || '').slice(0, 5)}`}
                      </span>
                      {esAdmin && (
                        <button
                          type="button"
                          onClick={() => iniciarEdicionHorario(horario)}
                          className="rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink transition hover:border-crust"
                        >
                          Editar
                        </button>
                      )}
                    </div>
                  )
                })}

                {horarios.length === 0 && (
                  <p className="text-soft">
                    No hay horarios disponibles para mostrar.
                  </p>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  )
}

export default Admin
