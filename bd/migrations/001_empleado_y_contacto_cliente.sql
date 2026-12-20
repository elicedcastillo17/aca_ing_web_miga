-- ============================================================================
-- Migración 001: Rol 'empleado' y datos de contacto del cliente en pedidos y reservas
-- Idempotente y segura para bases de datos PostgreSQL 16 existentes.
-- ============================================================================

ALTER TABLE usuarios
  DROP CONSTRAINT IF EXISTS usuarios_rol_check;

ALTER TABLE usuarios
  ADD CONSTRAINT usuarios_rol_check
  CHECK (rol IN ('cliente', 'empleado', 'admin'));

ALTER TABLE pedidos
  ADD COLUMN IF NOT EXISTS nombre_cliente VARCHAR(100),
  ADD COLUMN IF NOT EXISTS celular_cliente VARCHAR(20);

ALTER TABLE reservas
  ADD COLUMN IF NOT EXISTS nombre_cliente VARCHAR(100),
  ADD COLUMN IF NOT EXISTS celular_cliente VARCHAR(20);

INSERT INTO usuarios (nombre, correo, contrasena, rol)
VALUES (
  'Empleado Panadería',
  'empleado@panaderia.com',
  '$2b$10$eRAIvqrXBzrthmwwuZYDRukksSKaWmLXaGq8RiVluqnH0WuZ2/P7m',
  'empleado'
)
ON CONFLICT (correo) DO NOTHING;
