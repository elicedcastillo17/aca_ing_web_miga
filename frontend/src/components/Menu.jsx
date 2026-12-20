
import { useEffect, useState } from 'react'
import { useCart } from '../context/CartContext'
import { obtenerMenu } from '../services/productosService'
import ProductCard from './ProductCard'
import Mensaje from './Mensaje'
import Pagination from './Pagination'
import { usePaginacion } from '../hooks/usePaginacion'

function Menu() {
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState(['Todo'])
  const [categoriaActiva, setCategoriaActiva] = useState('Todo')
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const { agregarAlCarrito } = useCart()

  useEffect(() => {
    let activo = true

    async function cargarMenu() {
      setCargando(true)
      setError('')

      try {
        const data = await obtenerMenu()
        if (!activo) return

        const categoriasMenu = Object.keys(data || {})
        const lista = categoriasMenu.flatMap((cat) =>
          (Array.isArray(data[cat]) ? data[cat] : []).map((producto) => ({
            ...producto,
            precio: Number(producto.precio),
          }))
        )

        setCategorias(['Todo', ...categoriasMenu])
        setProductos(lista)
      } catch (err) {
        if (activo) {
          setError(err.message || 'No fue posible cargar la carta.')
        }
      } finally {
        if (activo) {
          setCargando(false)
        }
      }
    }

    cargarMenu()

    return () => {
      activo = false
    }
  }, [])

  const termino = busqueda.trim().toLowerCase()
  const productosFiltrados = productos.filter((producto) => {
    const coincideCategoria =
      categoriaActiva === 'Todo' || producto.categoria === categoriaActiva

    const coincideBusqueda =
      !termino ||
      producto.nombre.toLowerCase().includes(termino) ||
      (producto.descripcion || '').toLowerCase().includes(termino)

    return coincideCategoria && coincideBusqueda
  })

  const {
    itemsPaginados,
    paginaActual,
    totalPaginas,
    totalRegistros,
    inicio,
    fin,
    irAPagina,
  } = usePaginacion(productosFiltrados, 6, `${categoriaActiva}|${termino}`)

  return (
    <section id="carta" className="bg-flour px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="font-bold uppercase tracking-widest text-crust">
            Hecho con paciencia
          </p>

          <h2 className="mt-3 font-display text-4xl font-bold">
            Nuestra carta
          </h2>

          <p className="mt-4 text-soft">
            Descubre los sabores que preparamos para ti.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {categorias.map((categoria) => (
            <button
              key={categoria}
              type="button"
              onClick={() => setCategoriaActiva(categoria)}
              className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                categoriaActiva === categoria
                  ? 'bg-ink text-white'
                  : 'border border-line bg-paper text-ink hover:border-crust'
              }`}
            >
              {categoria}
            </button>
          ))}
        </div>

        <div className="mx-auto mt-8 max-w-md">
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar un producto..."
            className="w-full rounded-xl border border-line bg-paper px-5 py-4 outline-none focus:border-crust"
          />
        </div>

        {error && (
          <div className="mt-6">
            <Mensaje tipo="error" texto={error} />
          </div>
        )}

        {cargando ? (
          <p className="py-12 text-center text-soft">Cargando nuestra carta...</p>
        ) : (
          <>
            <p className="mt-8 text-sm text-soft">
              {productosFiltrados.length} productos disponibles
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {itemsPaginados.map((producto) => (
                <ProductCard
                  key={producto.id}
                  producto={producto}
                  onAgregar={agregarAlCarrito}
                />
              ))}
            </div>

            <Pagination
              paginaActual={paginaActual}
              totalPaginas={totalPaginas}
              totalRegistros={totalRegistros}
              inicio={inicio}
              fin={fin}
              onCambiarPagina={irAPagina}
            />

            {productosFiltrados.length === 0 && !error && (
              <p className="py-12 text-center text-soft">
                No encontramos productos con esa búsqueda.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default Menu
