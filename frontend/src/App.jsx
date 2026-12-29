
import { Routes, Route } from 'react-router-dom'

import Menu from './components/Menu'
import Horarios from './components/Horarios'
import Ubicacion from './components/Ubicacion'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import RutaPrivada from './components/RutaPrivada'
import RutaAdmin from './components/RutaAdmin'

import Login from './pages/Login'
import Registro from './pages/Registro'
import Pedidos from './pages/Pedidos'
import Reservas from './pages/Reservas'
import Admin from './pages/Admin'
import ProductoDetalle from './pages/ProductoDetalle'

function Inicio() {
  return (
    <main className="min-h-screen bg-flour text-ink">
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-2">
        <div>
          <p className="mb-5 text-sm font-bold uppercase tracking-widest text-crust">
            Panadería de masa madre y café · La Soledad, Bogotá
          </p>

          <h1 className="max-w-xl font-display text-5xl font-bold leading-tight md:text-6xl">
            Pan de 72 horas, café de 30 segundos.
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-soft">
            Pan hecho con paciencia, ingredientes honestos y mucho amor.
            Un espacio para disfrutar los pequeños momentos.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="/menu"
              className="rounded-full bg-crust px-7 py-4 font-semibold text-white"
            >
              Descubrir la carta
            </a>

            <a
              href="#horario"
              className="rounded-full border border-line px-7 py-4 font-semibold"
            >
              Nuestros horarios
            </a>
          </div>
        </div>

        <div className="flex min-h-80 items-center justify-center rounded-3xl bg-crumb p-8">
          <div className="text-center">
            <span className="text-8xl">🥖</span>
            <p className="mt-5 font-display text-2xl font-bold">
              Hecho lentamente,
              <br />
              disfrutado sin prisa.
            </p>
          </div>
        </div>
      </section>

      <Menu />
      <Horarios />
      <Ubicacion />
      <Footer />
    </main>
  )
}

// Vista propia de horarios (/horarios): tabla de lunes a domingo con estado abierto o cerrado
function PaginaHorarios() {
  return (
    <main className="min-h-screen bg-flour text-ink">
      <Horarios />
      <Footer />
    </main>
  )
}

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<Inicio />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/horarios" element={<PaginaHorarios />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/producto/:id" element={<ProductoDetalle />} />

        {/* Rutas para usuarios autenticados */}
        <Route element={<RutaPrivada />}>
          <Route path="/pedidos" element={<Pedidos />} />
          <Route path="/reservas" element={<Reservas />} />
        </Route>

        {/* Ruta exclusiva para administradores */}
        <Route element={<RutaAdmin />}>
          <Route path="/admin" element={<Admin />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
