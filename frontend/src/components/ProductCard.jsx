
import { Link } from 'react-router-dom'

function ProductCard({ producto, onAgregar }) {
  const formatoPrecio = (precio) =>
    Number(precio).toLocaleString('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    })

  return (
    <article className="rounded-2xl border border-line bg-paper p-6 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap gap-2">
            {producto.destacado && (
              <span className="rounded-full bg-crumb px-3 py-1 text-xs font-bold text-ink">
                De la casa
              </span>
            )}

            <span className="rounded-full bg-flour px-3 py-1 text-xs text-soft">
              {producto.categoria}
            </span>
          </div>

          <h3 className="text-lg font-bold text-ink">
            <Link to={`/producto/${producto.id}`} className="hover:text-crust hover:underline">
              {producto.nombre}
            </Link>
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-soft">
            {producto.descripcion}
          </p>
        </div>

        <p className="whitespace-nowrap font-bold text-crust">
          {formatoPrecio(producto.precio)}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onAgregar({ ...producto, precio: Number(producto.precio) })}
        className="mt-5 w-full rounded-xl bg-ink px-5 py-3 font-semibold text-white transition hover:bg-crust"
      >
        + Agregar al carrito
      </button>
    </article>
  )
}

export default ProductCard
