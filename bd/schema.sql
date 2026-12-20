-- ============================================================================
-- Miga Madre Panadería — Esquema de Base de Datos (PostgreSQL 16)
-- Issue #20 · Contrato: bd/SPEC_BD.md
-- ============================================================================

CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) NOT NULL UNIQUE,
  contrasena VARCHAR(255) NOT NULL,
  rol VARCHAR(10) NOT NULL DEFAULT 'cliente' CHECK (rol IN ('cliente', 'empleado', 'admin'))
);

CREATE TABLE productos (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT,
  precio NUMERIC(10, 2) NOT NULL CHECK (precio > 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  categoria VARCHAR(50) NOT NULL,
  imagen_url TEXT,
  disponible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE pedidos (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  fecha TIMESTAMP NOT NULL DEFAULT NOW(),
  estado VARCHAR(15) NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'preparando', 'entregado', 'cancelado')),
  total NUMERIC(10, 2) NOT NULL DEFAULT 0,
  nombre_cliente VARCHAR(100),
  celular_cliente VARCHAR(20)
);

CREATE TABLE detalle_pedido (
  id SERIAL PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10, 2) NOT NULL
);

CREATE TABLE horarios (
  id SERIAL PRIMARY KEY,
  dia_semana INTEGER NOT NULL UNIQUE CHECK (dia_semana BETWEEN 0 AND 6),
  hora_apertura TIME NOT NULL,
  hora_cierre TIME NOT NULL,
  cupo_por_franja INTEGER NOT NULL CHECK (cupo_por_franja > 0),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  CHECK (hora_cierre > hora_apertura)
);

CREATE TABLE reservas (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
  fecha DATE NOT NULL,
  hora TIME NOT NULL,
  num_personas INTEGER NOT NULL CHECK (num_personas BETWEEN 1 AND 10),
  estado VARCHAR(15) NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'confirmada', 'cancelada')),
  notas TEXT,
  nombre_cliente VARCHAR(100),
  celular_cliente VARCHAR(20)
);
