function obtenerPaginasVisibles(paginaActual, totalPaginas) {
  if (totalPaginas <= 7) {
    return Array.from({ length: totalPaginas }, (_, i) => i + 1)
  }

  const paginas = [1]

  if (paginaActual > 3) {
    paginas.push('...')
  }

  const desde = Math.max(2, paginaActual - 1)
  const hasta = Math.min(totalPaginas - 1, paginaActual + 1)

  for (let p = desde; p <= hasta; p += 1) {
    paginas.push(p)
  }

  if (paginaActual < totalPaginas - 2) {
    paginas.push('...')
  }

  paginas.push(totalPaginas)
  return paginas
}

export function Pagination({
  paginaActual,
  totalPaginas,
  totalRegistros,
  inicio,
  fin,
  onCambiarPagina,
}) {
  if (totalPaginas <= 1) {
    return null
  }

  const paginas = obtenerPaginasVisibles(paginaActual, totalPaginas)

  return (
    <nav
      aria-label="Paginación"
      className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4"
    >
      <p className="text-sm text-soft">
        Mostrando <span className="font-semibold text-ink">{inicio}–{fin}</span> de{' '}
        <span className="font-semibold text-ink">{totalRegistros}</span>
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onCambiarPagina(paginaActual - 1)}
          disabled={paginaActual <= 1}
          className="rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink transition hover:border-crust hover:bg-crust hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-paper disabled:hover:text-ink"
        >
          Anterior
        </button>

        {paginas.map((pagina, idx) =>
          pagina === '...' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 text-sm font-semibold text-soft"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={pagina}
              type="button"
              onClick={() => onCambiarPagina(pagina)}
              aria-current={pagina === paginaActual ? 'page' : undefined}
              className={`min-w-9 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                pagina === paginaActual
                  ? 'bg-ink text-white'
                  : 'border border-line bg-paper text-ink hover:border-crust hover:bg-crust hover:text-white'
              }`}
            >
              {pagina}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onCambiarPagina(paginaActual + 1)}
          disabled={paginaActual >= totalPaginas}
          className="rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink transition hover:border-crust hover:bg-crust hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-paper disabled:hover:text-ink"
        >
          Siguiente
        </button>
      </div>
    </nav>
  )
}

export default Pagination
