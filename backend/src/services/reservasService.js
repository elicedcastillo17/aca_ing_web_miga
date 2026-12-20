// Lógica de negocio de las reservas: fechas, franjas de una hora y cupo.
const AppError = require('../utils/AppError');
const repo = require('../repositories/reservasRepository');

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const CELULAR_REGEX = /^[0-9+\-\s()]{7,20}$/;

function validarContactoCliente(datos, usuarioNombre = null) {
  let nombreCliente = null;
  if (datos?.nombre_cliente !== undefined && datos?.nombre_cliente !== null) {
    if (typeof datos.nombre_cliente !== 'string') {
      throw new AppError(400, 'El nombre del cliente debe ser un texto válido');
    }
    const trimmed = datos.nombre_cliente.trim();
    if (!trimmed || trimmed.length > 100) {
      throw new AppError(400, 'El nombre del cliente debe tener entre 1 y 100 caracteres');
    }
    nombreCliente = trimmed;
  } else if (typeof usuarioNombre === 'string' && usuarioNombre.trim()) {
    nombreCliente = usuarioNombre.trim().slice(0, 100);
  }

  let celularCliente = null;
  if (datos?.celular_cliente !== undefined && datos?.celular_cliente !== null) {
    if (typeof datos.celular_cliente !== 'string') {
      throw new AppError(400, 'El celular del cliente debe ser un texto válido');
    }
    const trimmed = datos.celular_cliente.trim();
    if (trimmed.length > 0) {
      if (!CELULAR_REGEX.test(trimmed)) {
        throw new AppError(400, 'El celular del cliente debe tener entre 7 y 20 caracteres numéricos válidos');
      }
      celularCliente = trimmed;
    }
  }

  return { nombreCliente, celularCliente };
}

function fechaValida(fecha) {
  if (typeof fecha !== 'string' || !FECHA.test(fecha)) return false;
  const d = new Date(fecha + 'T12:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === fecha; // descarta 2027-02-31
}

// Fecha de hoy en Colombia (el servidor de AWS está en UTC). Formato AAAA-MM-DD.
const hoyColombia = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });

// 0 domingo ... 6 sábado, igual que la tabla horarios. Mediodía UTC para que no cambie el día.
const diaSemana = (fecha) => new Date(fecha + 'T12:00:00Z').getUTCDay();

// PostgreSQL devuelve '08:00:00'; nos quedamos con '08:00'
const hhmm = (t) => String(t).slice(0, 5);

// Franjas de una hora desde la apertura hasta antes del cierre: 08:00-12:00 => 08, 09, 10, 11
function franjas(horario) {
  const lista = [];
  const cierre = hhmm(horario.hora_cierre);
  let h = Number(hhmm(horario.hora_apertura).slice(0, 2));
  const minutos = hhmm(horario.hora_apertura).slice(3);
  while (`${String(h).padStart(2, '0')}:${minutos}` < cierre) {
    lista.push(`${String(h).padStart(2, '0')}:${minutos}`);
    h += 1;
  }
  return lista;
}

async function disponibilidad(fecha) {
  if (!fechaValida(fecha)) throw new AppError(400, 'La fecha es obligatoria y va en formato AAAA-MM-DD');
  const horario = await repo.horarioDelDia(diaSemana(fecha));
  if (!horario) return []; // ese día está cerrado
  const resultado = [];
  for (const hora of franjas(horario)) {
    const ocupados = await repo.ocupados(fecha, hora);
    resultado.push({ hora, cupos_libres: Math.max(0, horario.cupo_por_franja - ocupados) });
  }
  return resultado;
}

async function crear(usuarioId, datos, usuarioNombre = null) {
  const { fecha, hora, notas } = datos || {};
  const numPersonas = (datos || {}).num_personas;

  // (1) campos y formatos
  if (!fechaValida(fecha)) throw new AppError(400, 'La fecha es obligatoria y va en formato AAAA-MM-DD');
  if (typeof hora !== 'string' || !HORA.test(hora)) {
    throw new AppError(400, 'La hora es obligatoria y va en formato HH:MM de 24 horas');
  }
  // (2) fecha no pasada
  if (fecha < hoyColombia()) throw new AppError(400, 'No se puede reservar en una fecha pasada');
  // (3) número de personas y datos de contacto del cliente (en memoria, antes de consultar BD)
  if (!Number.isInteger(numPersonas) || numPersonas < 1 || numPersonas > 10) {
    throw new AppError(400, 'El número de personas debe ser un entero entre 1 y 10');
  }
  const { nombreCliente, celularCliente } = validarContactoCliente(datos, usuarioNombre);
  // (4) horario activo ese día  -> PRIMERA consulta a la base de datos (la prueba PA-06 depende de este orden)
  const horario = await repo.horarioDelDia(diaSemana(fecha));
  if (!horario) throw new AppError(400, 'La panadería no atiende ese día');
  // (5) la hora es una franja exacta del horario
  if (!franjas(horario).includes(hora)) {
    throw new AppError(
      400,
      `La hora está fuera del horario de atención (${hhmm(horario.hora_apertura)} a ${hhmm(horario.hora_cierre)}, en franjas de una hora)`
    );
  }
  // (6) cupo
  const ocupados = await repo.ocupados(fecha, hora);
  if (ocupados + numPersonas > horario.cupo_por_franja) {
    throw new AppError(400, `No hay cupo suficiente en esa franja: quedan ${Math.max(0, horario.cupo_por_franja - ocupados)} lugares`);
  }

  return repo.crear({
    usuarioId,
    fecha,
    hora,
    numPersonas,
    notas: notas || '',
    nombreCliente,
    celularCliente,
  });
}

module.exports = { disponibilidad, crear, franjas, diaSemana, fechaValida };
