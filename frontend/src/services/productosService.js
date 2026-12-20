import api from './api'
import { MODO_MOCK, productosMock } from './mock'

let productosSimulados = productosMock.map((producto) => ({ ...producto }))

export async function obtenerMenu() {
  if (MODO_MOCK) {
    return productosSimulados
      .filter((producto) => producto.disponible !== false)
      .reduce((menu, producto) => {
        const categoria = producto.categoria

        if (!menu[categoria]) {
          menu[categoria] = []
        }

        menu[categoria].push(producto)

        return menu
      }, {})
  }

  const respuesta = await api.get('/menu')
  return respuesta.data
}

export async function obtenerProductos() {
  if (MODO_MOCK) {
    return [...productosSimulados]
  }

  const respuesta = await api.get('/productos')
  return respuesta.data
}

export async function obtenerProductoPorId(id) {
  if (MODO_MOCK) {
    return productosSimulados.find(
      (producto) => producto.id === Number(id)
    )
  }

  const respuesta = await api.get(`/productos/${id}`)
  return respuesta.data
}

export async function crearProducto(datos) {
  if (MODO_MOCK) {
    const nuevoId =
      productosSimulados.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1

    const nuevoProducto = {
      id: nuevoId,
      nombre: datos.nombre,
      descripcion: datos.descripcion || '',
      precio: Number(datos.precio),
      stock: Number(datos.stock),
      categoria: datos.categoria,
      imagen_url: datos.imagen_url || '',
      disponible: datos.disponible !== false,
    }

    productosSimulados = [nuevoProducto, ...productosSimulados]
    return nuevoProducto
  }

  const respuesta = await api.post('/productos', datos)
  return respuesta.data
}

export async function actualizarProducto(id, datos) {
  if (MODO_MOCK) {
    let actualizado = null
    productosSimulados = productosSimulados.map((producto) => {
      if (producto.id === Number(id)) {
        actualizado = {
          ...producto,
          ...datos,
          id: Number(id),
          precio: Number(datos.precio),
          stock: Number(datos.stock),
          disponible: datos.disponible !== false,
        }
        return actualizado
      }
      return producto
    })

    if (!actualizado) {
      throw new Error('No se encontró el producto.')
    }

    return actualizado
  }

  const respuesta = await api.put(`/productos/${id}`, datos)
  return respuesta.data
}

export async function eliminarProducto(id) {
  if (MODO_MOCK) {
    const existe = productosSimulados.some(
      (producto) => producto.id === Number(id)
    )

    if (!existe) {
      throw new Error('No se encontró el producto.')
    }

    productosSimulados = productosSimulados.filter(
      (producto) => producto.id !== Number(id)
    )

    return { mensaje: 'Producto eliminado correctamente.' }
  }

  const respuesta = await api.delete(`/productos/${id}`)
  return respuesta.data
}
