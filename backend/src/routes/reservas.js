const router = require('express').Router();
const ctrl = require('../controllers/reservasController');
const { verificarToken, soloStaff } = require('../middlewares/auth');

/**
 * @openapi
 * /api/reservas/disponibilidad:
 *   get:
 *     summary: Franjas de una hora con sus cupos libres para una fecha
 *     tags: [Reservas]
 *     parameters:
 *       - in: query
 *         name: fecha
 *         required: true
 *         schema: { type: string, example: "2027-06-15" }
 *     responses:
 *       200: { description: Arreglo de franjas con hora y cupos_libres (vacío si ese día está cerrado) }
 *       400: { description: Falta la fecha o el formato no es AAAA-MM-DD }
 */
router.get('/disponibilidad', ctrl.disponibilidad);

/**
 * @openapi
 * /api/reservas:
 *   post:
 *     summary: Crea una reserva para el cliente que inició sesión
 *     tags: [Reservas]
 *     security: [ { bearerAuth: [] } ]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fecha, hora, num_personas]
 *             properties:
 *               fecha: { type: string, example: "2027-06-15" }
 *               hora: { type: string, example: "10:00" }
 *               num_personas: { type: integer, example: 2 }
 *               notas: { type: string, example: "" }
 *               nombre_cliente: { type: string, maxLength: 100, example: "Camila Torres" }
 *               celular_cliente: { type: string, maxLength: 20, example: "3001234567" }
 *     responses:
 *       201: { description: Reserva creada }
 *       400: { description: Datos inválidos, fecha pasada, fuera de horario o sin cupo }
 *       401: { description: Sin sesión }
 *   get:
 *     summary: Lista las reservas (el cliente ve las suyas; admin y empleado ven todas)
 *     tags: [Reservas]
 *     security: [ { bearerAuth: [] } ]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: false
 *         schema: { type: string }
 *         description: Búsqueda por id, nombre_cliente o celular_cliente
 *       - in: query
 *         name: id
 *         required: false
 *         schema: { type: integer }
 *         description: Filtro exacto por id de la reserva
 *     responses:
 *       200: { description: Arreglo de reservas }
 *       401: { description: Sin sesión }
 */
router.post('/', verificarToken, ctrl.crear);
router.get('/', verificarToken, ctrl.listar);

/**
 * @openapi
 * /api/reservas/{id}/estado:
 *   patch:
 *     summary: Admin o empleado confirma o rechaza (cancelada) una reserva
 *     tags: [Reservas]
 *     security: [ { bearerAuth: [] } ]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               estado: { type: string, enum: [confirmada, cancelada] }
 *     responses:
 *       200: { description: Reserva actualizada }
 *       400: { description: Estado inválido }
 *       401: { description: Sin sesión }
 *       403: { description: No es personal autorizado }
 *       404: { description: La reserva no existe }
 */
router.patch('/:id/estado', verificarToken, soloStaff, ctrl.cambiarEstado);

/**
 * @openapi
 * /api/reservas/{id}:
 *   delete:
 *     summary: Cancela una reserva (no la borra, la deja en estado cancelada)
 *     tags: [Reservas]
 *     security: [ { bearerAuth: [] } ]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Reserva cancelada }
 *       401: { description: Sin sesión }
 *       404: { description: La reserva no existe o no es del cliente }
 */
router.delete('/:id', verificarToken, ctrl.cancelar);

module.exports = router;
