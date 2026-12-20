
export const MODO_MOCK =
  import.meta.env.VITE_USE_MOCK === 'true'

export const productosMock = [
  {
    id: 1,
    nombre: 'Hogaza de masa madre',
    categoria: 'Panes',
    precio: 18000,
    stock: 60,
    disponible: true,
    imagen_url: '',
    descripcion: 'Pan artesanal de fermentación lenta.',
    destacado: true,
  },
  {
    id: 2,
    nombre: 'Croissant',
    categoria: 'Dulces',
    precio: 7000,
    stock: 30,
    disponible: true,
    imagen_url: '',
    descripcion: 'Croissant artesanal de mantequilla.',
    destacado: false,
  },
  {
    id: 3,
    nombre: 'Café americano',
    categoria: 'Café y bebidas',
    precio: 5000,
    stock: 40,
    disponible: true,
    imagen_url: '',
    descripcion: 'Café colombiano recién preparado.',
    destacado: false,
  },
]

export const usuarioMock = {
  id: 2,
  nombre: 'Cliente Demo',
  correo: 'cliente@panaderia.com',
  rol: 'cliente',
}

export const administradorMock = {
  id: 1,
  nombre: 'Administrador',
  correo: 'admin@panaderia.com',
  rol: 'admin',
}

export const empleadoMock = {
  id: 3,
  nombre: 'Empleado Demo',
  correo: 'empleado@panaderia.com',
  rol: 'empleado',
}
