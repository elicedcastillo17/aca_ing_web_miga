const router = require('express').Router();
const ctrl = require('../controllers/pedidosController');
const { verificarToken, soloStaff } = require('../utils/authBridge');

/**
 * @openapi
 * /api/pedidos:
 *   post:
 *     summary: Crea un nuevo pedido con validación de stock en transacción
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items]
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/PedidoItemInput'
 *               nombre_cliente:
 *                 type: string
 *                 maxLength: 100
 *                 example: Camila Torres
 *               celular_cliente:
 *                 type: string
 *                 maxLength: 20
 *                 example: '3001234567'
 *     responses:
 *       201:
 *         description: Pedido creado (total calculado en el servidor)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Pedido'
 *       400:
 *         description: Datos inválidos o stock insuficiente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Solicitud inválida
 *               mensaje: 'Stock insuficiente de Pandebono: quedan 5'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         description: Producto no disponible
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: No encontrado
 *               mensaje: Producto 1 no disponible
 */
router.post('/', verificarToken, ctrl.crear);

/**
 * @openapi
 * /api/pedidos:
 *   get:
 *     summary: Lista los pedidos (el cliente ve los suyos; admin y empleado ven todos)
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: false
 *         schema:
 *           type: string
 *         description: Búsqueda por id, nombre_cliente o celular_cliente
 *       - in: query
 *         name: id
 *         required: false
 *         schema:
 *           type: integer
 *         description: Filtro exacto por id del pedido
 *     responses:
 *       200:
 *         description: Arreglo de pedidos con su detalle
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Pedido'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', verificarToken, ctrl.listar);

/**
 * @openapi
 * /api/pedidos/{id}:
 *   get:
 *     summary: Obtiene el detalle de un pedido por id
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Pedido encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Pedido'
 *       400:
 *         description: Identificador inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Solicitud inválida
 *               mensaje: El id del pedido debe ser un entero positivo
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         description: El pedido no existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: No encontrado
 *               mensaje: El pedido no existe
 */
router.get('/:id', verificarToken, ctrl.obtener);

/**
 * @openapi
 * /api/pedidos/{id}/estado:
 *   patch:
 *     summary: Cambia el estado de un pedido (admin o empleado)
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [estado]
 *             properties:
 *               estado:
 *                 type: string
 *                 enum: [pendiente, preparando, entregado, cancelado]
 *     responses:
 *       200:
 *         description: Estado actualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Pedido'
 *       400:
 *         description: Estado inválido o transición no permitida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Solicitud inválida
 *               mensaje: 'Estado inválido. Valores permitidos: pendiente, preparando, entregado, cancelado'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         description: El pedido no existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: No encontrado
 *               mensaje: El pedido no existe
 */
router.patch('/:id/estado', verificarToken, soloStaff, ctrl.actualizarEstado);

/**
 * @openapi
 * /api/pedidos/{id}:
 *   delete:
 *     summary: Cancela lógicamente un pedido y devuelve el stock en transacción
 *     tags: [Pedidos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Pedido cancelado y stock devuelto
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 mensaje:
 *                   type: string
 *                   example: Pedido cancelado correctamente
 *                 pedido:
 *                   $ref: '#/components/schemas/Pedido'
 *       400:
 *         description: No se puede cancelar en el estado actual
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: Solicitud inválida
 *               mensaje: Solo puedes cancelar pedidos que estén en estado pendiente
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         description: El pedido no existe
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               error: No encontrado
 *               mensaje: El pedido no existe
 */
router.delete('/:id', verificarToken, ctrl.cancelar);

module.exports = router;
