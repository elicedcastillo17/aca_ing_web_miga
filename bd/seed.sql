-- ============================================================================
-- Miga Madre Panadería — Datos Iniciales (Seed PostgreSQL 16)
-- Issue #20 · Contrato: bd/SPEC_BD.md
--
-- Resumen de registros precargados:
--   - 5 usuarios (1 admin, 1 empleado, 3 clientes; hashes bcrypt coste 10)
--   - 30 productos en 5 categorías colombianas (precios en COP; 29 disponibles)
--   - 7 horarios de atención (0 = domingo .. 6 = sábado)
--   - 4 pedidos y 8 detalles de pedido (cubriendo los 4 estados)
--   - 4 reservas (cubriendo los 3 estados, sin colisión con pruebas Bruno)
--
-- Credenciales de demostración:
--   Admin:    admin@panaderia.com          / Admin12345
--   Empleado: empleado@panaderia.com       / Empleado12345
--   Cliente:  cliente@panaderia.com        / Cliente12345
--   Cliente:  camila.torres@migamadre.co   / Cliente12345
--   Cliente:  andres.morales@migamadre.co  / Cliente12345
-- ============================================================================

-- 1. Usuarios de demostración (5 registros; siempre primero)
INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES
('Administrador', 'admin@panaderia.com', '$2b$10$R/BfcKQ7R69ijrgFJuXSNOJ7C8nsXUWV.JSEOh25x2OIWagDeOD0a', 'admin'),
('Cliente Demo', 'cliente@panaderia.com', '$2b$10$V9VNuXSggdbNX/OuuRnZN.G5fEpZ7Ovupz6q7Jm52C.wQ2gP2JuPi', 'cliente'),
('Camila Torres', 'camila.torres@migamadre.co', '$2b$10$mGHwU82x5WAwjaS7uBbf4.Sx4gIF3yjfFQmKOCgJlQNOyW4lIqw4K', 'cliente'),
('Andrés Morales', 'andres.morales@migamadre.co', '$2b$10$1ZjX9ycoJJn7xv5mOhiCCe.EkThHIxXvihTzHQcNdTOtypj.72bAC', 'cliente'),
('Empleado Panadería', 'empleado@panaderia.com', '$2b$10$eRAIvqrXBzrthmwwuZYDRukksSKaWmLXaGq8RiVluqnH0WuZ2/P7m', 'empleado');

-- 2. Productos (30 productos en 5 categorías; id = 1 con stock >= 50 para pruebas Bruno 10 y 11)
INSERT INTO productos (nombre, descripcion, precio, stock, categoria, imagen_url, disponible) VALUES
-- Panes (8)
('Pandebono', 'Queso costeño y almidón de yuca recién horneado', 3000, 60, 'Panes', '', true),
('Almojábana', 'Cuajada fresca y harina de maíz, suave y esponjosa', 3200, 45, 'Panes', '', true),
('Pan de yuca', 'Almidón de yuca y queso campesino horneado al momento', 2800, 40, 'Panes', '', true),
('Buñuelo tradicional', 'Queso costeño dorado y crujiente por fuera, suave por dentro', 2500, 50, 'Panes', '', true),
('Mogolla integral', 'Pan tradicional con salvado de trigo y toque de panela', 2500, 35, 'Panes', '', true),
('Hogaza de masa madre', 'Trigo colombiano, 72 horas de fermentación y corteza crujiente', 18000, 20, 'Panes', '', true),
('Baguette de tradición', 'Miga abierta y corteza dorada que cruje al partirla', 7500, 25, 'Panes', '', true),
('Pan de centeno y semillas', 'Denso y aromático con linaza, girasol y ajonjolí', 16000, 15, 'Panes', '', true),
-- Salados (5)
('Pastel de pollo', 'Hojaldre dorado relleno de pollo desmechado de la casa', 5500, 30, 'Salados', '', true),
('Empanada horneada de carne', 'Masa crujiente al horno con carne desmechada y papa criolla', 4500, 35, 'Salados', '', true),
('Palito de queso costeño', 'Hojaldre artesanal relleno de queso costeño fundido', 4000, 40, 'Salados', '', true),
('Arepa de choclo con queso', 'Maíz tierno molido con tajada generosa de queso campesino', 6500, 25, 'Salados', '', true),
('Focaccia de romero', 'Aceite de oliva virgen, sal marina y romero de la huerta', 9000, 18, 'Salados', '', true),
-- Desayunos (4)
('Combo madrugador', 'Tinto campesino y pandebono caliente recién salido del horno', 5500, 40, 'Desayunos', '', true),
('Tostada de aguacate', 'Sobre pan de masa madre con aguacate Hass, ají dulce y limón', 16000, 20, 'Desayunos', '', true),
('Huevos pericos con hogaza', 'Huevos revueltos con tomate, cebolla larga y dos tajadas tostadas', 17000, 20, 'Desayunos', '', true),
('Calentado santafereño', 'Arroz, fríjol, hogao, huevo al gusto y arepa asada', 19500, 15, 'Desayunos', '', true),
-- Postres (7; incluye 1 de temporada con disponible = false para validar filtro de /api/menu)
('Roscón de arequipe', 'Masa suave rellena hasta el borde de arequipe y azúcar', 4500, 30, 'Postres', '', true),
('Roscón de bocadillo veleño', 'Relleno generoso de bocadillo de guayaba tradicional', 4500, 30, 'Postres', '', true),
('Mantecada campesina', 'Porción esponjosa con harina de maíz y esencia de vainilla', 4500, 25, 'Postres', '', true),
('Croissant de mantequilla', '27 capas laminadas a mano con mantequilla artesanal', 7000, 28, 'Postres', '', true),
('Rollo de canela', 'Masa brioche horneada con glaseado de queso crema y naranja', 8500, 22, 'Postres', '', true),
('Torta de chocolate colombiano', 'Porción húmeda elaborada con cacao origen Santander', 8500, 16, 'Postres', '', true),
('Milhoja de arequipe', 'Capas de hojaldre crujiente con crema pastelera y arequipe (de temporada, agotada)', 9500, 0, 'Postres', '', false),
-- Bebidas (6)
('Tinto campesino', 'Café colombiano colado en olleta, con toque opcional de panela', 3000, 100, 'Bebidas', '', true),
('Café americano', 'Espresso origen Huila tueste medio recién preparado', 4500, 90, 'Bebidas', '', true),
('Capuchino', 'Espresso doble origen Huila con leche cremosa vaporizada', 7500, 60, 'Bebidas', '', true),
('Filtrado en V60', 'Lote de Pitalito (Huila) con notas de panela y mandarina', 9000, 40, 'Bebidas', '', true),
('Chocolate santafereño', 'Chocolate espumoso en leche con porción de queso doble crema', 9500, 35, 'Bebidas', '', true),
('Jugo natural de lulo', 'Lulo colombiano fresco recién licuado en agua o leche', 6500, 40, 'Bebidas', '', true);

-- 3. Horarios de atención (7 registros: 0 = domingo .. 6 = sábado)
INSERT INTO horarios (dia_semana, hora_apertura, hora_cierre, cupo_por_franja, activo) VALUES
(0, '07:00', '15:00', 20, true),
(1, '07:00', '19:00', 20, true),
(2, '07:00', '19:00', 20, true),
(3, '07:00', '19:00', 20, true),
(4, '07:00', '19:00', 20, true),
(5, '07:00', '19:00', 20, true),
(6, '07:00', '20:00', 24, true);

-- 4. Pedidos de demostración (4 registros cubriendo los 4 estados)
INSERT INTO pedidos (usuario_id, estado, total, nombre_cliente, celular_cliente) VALUES
(2, 'entregado', 15500, 'Cliente Demo', '3001234567'),
(2, 'preparando', 25500, 'Cliente Demo', '3001234567'),
(3, 'pendiente', 23500, 'Camila Torres', '3109876543'),
(4, 'cancelado', 13500, 'Andrés Morales', '3204567890');

-- 5. Detalle de pedidos (8 registros alineados con los precios de productos y totales)
INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES
(1, 1, 2, 3000),
(1, 29, 1, 9500),
(2, 6, 1, 18000),
(2, 27, 1, 7500),
(3, 16, 1, 17000),
(3, 30, 1, 6500),
(4, 18, 2, 4500),
(4, 26, 1, 4500);

-- 6. Reservas de demostración (4 registros cubriendo los 3 estados; sin usar 2027-06-15 10:00 de Bruno 14)
INSERT INTO reservas (usuario_id, fecha, hora, num_personas, estado, notas, nombre_cliente, celular_cliente) VALUES
(2, '2027-06-18', '09:00', 2, 'confirmada', 'Mesa cerca de la ventana para desayuno santafereño', 'Cliente Demo', '3001234567'),
(2, '2027-06-19', '16:00', 4, 'pendiente', 'Onces con chocolate santafereño y almojábanas', 'Cliente Demo', '3001234567'),
(3, '2027-06-20', '10:00', 3, 'confirmada', 'Cumpleaños familiar, preguntar por torta de chocolate', 'Camila Torres', '3109876543'),
(4, '2027-06-21', '11:00', 2, 'cancelada', 'Cambio de horario personal', 'Andrés Morales', '3204567890');
