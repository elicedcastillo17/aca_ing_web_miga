import { useState } from 'react'

export function usePaginacion(items = [], porPagina = 6, filtroKey = '') {
  const claveActual = `${items.length}|${filtroKey}`
  const [estado, setEstado] = useState({ clave: claveActual, pagina: 1 })

  const paginaActualRaw = estado.clave === claveActual ? estado.pagina : 1
  const totalRegistros = items.length
  const totalPaginas = Math.max(1, Math.ceil(totalRegistros / porPagina))
  const paginaSegura = Math.min(Math.max(1, paginaActualRaw), totalPaginas)
  const indiceInicio = (paginaSegura - 1) * porPagina
  const itemsPaginados = items.slice(indiceInicio, indiceInicio + porPagina)
  const inicio = totalRegistros === 0 ? 0 : indiceInicio + 1
  const fin = Math.min(indiceInicio + porPagina, totalRegistros)

  const irAPagina = (pagina) => {
    const destino = Math.max(1, Math.min(pagina, totalPaginas))
    setEstado({ clave: claveActual, pagina: destino })
  }

  return {
    itemsPaginados,
    paginaActual: paginaSegura,
    totalPaginas,
    totalRegistros,
    inicio,
    fin,
    irAPagina,
  }
}

export default usePaginacion
