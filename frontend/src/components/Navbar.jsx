import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false)
  const { cantidadProductos } = useCart()
  const { usuario, estaAutenticado, esAdmin, esStaff, cerrarSesion } = useAuth()

  const etiquetaRol =
    usuario?.rol === 'admin'
      ? 'Admin'
      : usuario?.rol === 'empleado'
        ? 'Empleado'
        : 'Cliente'

  const enlace = ({ isActive }) =>
    `transition hover:text-crust ${
      isActive ? 'font-bold text-crust' : 'text-ink'
    }`

  const cerrarMenu = () => setMenuAbierto(false)

  const handleCerrarSesion = () => {
    cerrarSesion()
    cerrarMenu()
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link
          to="/"
          onClick={cerrarMenu}
          className="font-display text-2xl font-bold text-ink"
        >
          Miga Madre<span className="text-crust">.</span>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-medium md:flex">
          <NavLink to="/" className={enlace}>Inicio</NavLink>
          <NavLink to="/menu" className={enlace}>Menú</NavLink>
          <NavLink to="/horarios" className={enlace}>Horarios</NavLink>
          <NavLink to="/reservas" className={enlace}>Reservas</NavLink>
          <NavLink to="/pedidos" className={enlace}>
            Pedidos
            {cantidadProductos > 0 && (
              <span className="ml-2 rounded-full bg-crust px-2 py-1 text-xs text-white">
                {cantidadProductos}
              </span>
            )}
          </NavLink>
          {esStaff && (
            <NavLink to="/admin" className={enlace}>
              {esAdmin ? 'Admin' : 'Panel'}
            </NavLink>
          )}
          {estaAutenticado ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-soft">
                  {usuario?.nombre}
                </span>
                <span className="rounded-full bg-flour px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-crust">
                  {etiquetaRol}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCerrarSesion}
                className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-crust hover:text-crust"
              >
                Salir
              </button>
            </div>
          ) : (
            <NavLink to="/login" className={enlace}>Mi cuenta</NavLink>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMenuAbierto(!menuAbierto)}
          className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink md:hidden"
          aria-expanded={menuAbierto}
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
        >
          {menuAbierto ? 'Cerrar ✕' : 'Menú ☰'}
        </button>
      </div>

      {menuAbierto && (
        <nav className="flex flex-col gap-4 border-t border-line bg-paper px-6 py-5 text-sm font-medium md:hidden">
          <NavLink to="/" onClick={cerrarMenu} className={enlace}>Inicio</NavLink>
          <NavLink to="/menu" onClick={cerrarMenu} className={enlace}>Menú</NavLink>
          <NavLink to="/horarios" onClick={cerrarMenu} className={enlace}>Horarios</NavLink>
          <NavLink to="/reservas" onClick={cerrarMenu} className={enlace}>Reservas</NavLink>
          <NavLink to="/pedidos" onClick={cerrarMenu} className={enlace}>Pedidos</NavLink>
          {esStaff && (
            <NavLink to="/admin" onClick={cerrarMenu} className={enlace}>
              {esAdmin ? 'Admin' : 'Panel'}
            </NavLink>
          )}
          {estaAutenticado ? (
            <div className="flex items-center justify-between border-t border-line pt-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-soft">
                  {usuario?.nombre}
                </span>
                <span className="rounded-full bg-flour px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-crust">
                  {etiquetaRol}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCerrarSesion}
                className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink"
              >
                Salir
              </button>
            </div>
          ) : (
            <NavLink to="/login" onClick={cerrarMenu} className={enlace}>Mi cuenta</NavLink>
          )}
        </nav>
      )}
    </header>
  )
}

export default Navbar