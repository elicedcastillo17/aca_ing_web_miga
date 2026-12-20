import { useEffect, useState } from 'react'
import { obtenerHorarios } from '../services/horariosService'
import Mensaje from './Mensaje'

const DIAS_SEMANA = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
]

function Horarios() {
  const [horarios, setHorarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true

    async function cargarHorarios() {
      setCargando(true)
      setError('')

      try {
        const data = await obtenerHorarios()
        if (activo) {
          setHorarios(Array.isArray(data) ? data : [])
        }
      } catch (err) {
        if (activo) {
          setError(err.message || 'No fue posible cargar los horarios.')
        }
      } finally {
        if (activo) {
          setCargando(false)
        }
      }
    }

    cargarHorarios()

    return () => {
      activo = false
    }
  }, [])

  const formatoHora = (hora) => String(hora || '').slice(0, 5)

  return (
    <section id="horario" className="bg-ink px-6 py-20 text-white">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
        <div>
          <p className="font-bold uppercase tracking-widest text-crumb">
            Ven a visitarnos
          </p>

          <h2 className="mt-3 font-display text-4xl font-bold">
            El tiempo sabe mejor con pan recién hecho.
          </h2>

          <p className="mt-5 leading-relaxed text-white/70">
            Te esperamos para compartir un buen café y el sabor de nuestra
            panadería artesanal.
          </p>

          <div className="mt-10 rounded-2xl border border-white/20 p-6">
            <p className="text-sm font-bold uppercase tracking-widest text-crumb">
              Próximos horneados
            </p>

            <div className="mt-5 flex flex-wrap gap-4">
              {['6:30 a. m.', '11:00 a. m.', '4:00 p. m.'].map((hora) => (
                <div key={hora} className="rounded-xl bg-white/10 px-5 py-4">
                  <span className="text-xl font-bold">{hora}</span>
                </div>
              ))}
            </div>

            <p className="mt-4 text-sm text-white/60">
              Horarios de referencia para disfrutar el pan recién horneado.
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-7 text-ink">
          <h3 className="font-display text-2xl font-bold">
            Nuestros horarios
          </h3>

          <p className="mt-2 text-sm text-soft">
            Estamos aquí para recibirte.
          </p>

          {error && (
            <div className="mt-4">
              <Mensaje tipo="error" texto={error} />
            </div>
          )}

          {cargando ? (
            <p className="py-8 text-center text-sm text-soft">
              Cargando horarios...
            </p>
          ) : (
            <div className="mt-6 divide-y divide-line">
              {horarios.map((item) => {
                const nombreDia = DIAS_SEMANA[item.dia_semana] || item.dia || `Día ${item.dia_semana}`
                const cerrado = item.activo === false

                return (
                  <div
                    key={item.id ?? item.dia_semana}
                    className="flex items-center justify-between gap-4 py-4"
                  >
                    <span className="font-semibold">{nombreDia}</span>

                    <span className={cerrado ? 'text-crust font-semibold' : 'text-soft'}>
                      {cerrado
                        ? 'Cerrado'
                        : `${formatoHora(item.hora_apertura)} – ${formatoHora(item.hora_cierre)}`}
                    </span>
                  </div>
                )
              })}
            </div>
          )}

          <p className="mt-5 rounded-xl bg-flour p-4 text-sm text-soft">
            Consulta nuestra disponibilidad en tiempo real para reservar tu mesa.
          </p>
        </div>
      </div>
    </section>
  )
}

export default Horarios