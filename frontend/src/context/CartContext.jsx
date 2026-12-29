
import { createContext, useContext, useState } from 'react'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [items, setItems] = useState([])

  // Agregar un producto al carrito
  const agregarAlCarrito = (producto) => {
    setItems((actuales) => {
      const existe = actuales.find((item) => item.id === producto.id)

      if (existe) {
        return actuales.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      }

      return [...actuales, { ...producto, cantidad: 1 }]
    })
  }

  // Eliminar un producto del carrito
  const eliminarDelCarrito = (id) => {
    setItems((actuales) => actuales.filter((item) => item.id !== id))
  }

  // Cambiar la cantidad de un producto
  const actualizarCantidad = (id, cantidad) => {
    if (cantidad < 1) return

    setItems((actuales) =>
      actuales.map((item) =>
        item.id === id ? { ...item, cantidad } : item
      )
    )
  }

  // Vaciar el carrito
  const vaciarCarrito = () => {
    setItems([])
  }

  // Calcular el total
  const total = items.reduce(
    (acumulado, item) => acumulado + item.precio * item.cantidad,
    0
  )

  // Calcular cuántas unidades hay
  const cantidadProductos = items.reduce(
    (acumulado, item) => acumulado + item.cantidad,
    0
  )

  return (
    <CartContext.Provider
      value={{
        items,
        agregarAlCarrito,
        eliminarDelCarrito,
        actualizarCantidad,
        vaciarCarrito,
        total,
        cantidadProductos,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext)
}
