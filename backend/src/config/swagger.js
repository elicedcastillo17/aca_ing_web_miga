const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Panadería Miga Madre',
      version: '1.0.0',
      description:
        'API REST para Miga Madre Panadería (ACA Ingeniería Web CUN): catálogo, menú, pedidos transaccionales, horarios, reservas y autenticación JWT.',
    },
    servers: [
      { url: '/', description: 'Servidor actual (local o despliegue)' },
      { url: 'http://localhost:3000', description: 'Servidor local' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          required: ['error', 'mensaje'],
          properties: {
            error: { type: 'string', description: 'Título corto del error HTTP' },
            mensaje: { type: 'string', description: 'Explicación clara para mostrar al usuario' },
          },
        },
        Producto: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            nombre: { type: 'string', example: 'Pan de bono' },
            descripcion: { type: 'string', example: 'Pan de bono recién horneado' },
            precio: { type: 'number', example: 1500 },
            stock: { type: 'integer', example: 50 },
            categoria: { type: 'string', example: 'Panes' },
            imagen_url: { type: 'string', example: '' },
            disponible: { type: 'boolean', example: true },
          },
        },
        ProductoInput: {
          type: 'object',
          required: ['nombre', 'precio', 'stock', 'categoria'],
          properties: {
            nombre: { type: 'string', example: 'Hogaza de masa madre' },
            descripcion: { type: 'string', example: 'Trigo colombiano, 72 horas de fermentación' },
            precio: { type: 'number', example: 18000 },
            stock: { type: 'integer', example: 20 },
            categoria: { type: 'string', example: 'Panes' },
            imagen_url: { type: 'string', example: '' },
            disponible: { type: 'boolean', example: true },
          },
        },
        PedidoItemInput: {
          type: 'object',
          required: ['producto_id', 'cantidad'],
          properties: {
            producto_id: { type: 'integer', example: 1 },
            cantidad: { type: 'integer', example: 2 },
          },
        },
        PedidoDetalle: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            pedido_id: { type: 'integer', example: 1 },
            producto_id: { type: 'integer', example: 1 },
            producto_nombre: { type: 'string', example: 'Pandebono' },
            cantidad: { type: 'integer', example: 2 },
            precio_unitario: { type: 'number', example: 3000 },
          },
        },
        Pedido: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            usuario_id: { type: 'integer', example: 2 },
            fecha: { type: 'string', format: 'date-time' },
            estado: {
              type: 'string',
              enum: ['pendiente', 'preparando', 'entregado', 'cancelado'],
            },
            total: { type: 'number', example: 6000 },
            nombre_cliente: { type: 'string', example: 'Camila Torres', nullable: true },
            celular_cliente: { type: 'string', example: '3001234567', nullable: true },
            detalles: {
              type: 'array',
              items: { $ref: '#/components/schemas/PedidoDetalle' },
            },
          },
        },
        Horario: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            dia_semana: { type: 'integer', minimum: 0, maximum: 6, example: 1 },
            hora_apertura: { type: 'string', example: '07:00:00' },
            hora_cierre: { type: 'string', example: '19:00:00' },
            cupo_por_franja: { type: 'integer', example: 20 },
            activo: { type: 'boolean', example: true },
          },
        },
      },
      responses: {
        Unauthorized: {
          description: 'No autorizado',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: {
                error: 'No autorizado',
                mensaje: 'Debes iniciar sesión',
              },
            },
          },
        },
        Forbidden: {
          description: 'Permisos insuficientes',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: {
                error: 'Acceso prohibido',
                mensaje: 'No tienes permisos para realizar esta acción',
              },
            },
          },
        },
        BadRequest: {
          description: 'Solicitud inválida',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: {
                error: 'Solicitud inválida',
                mensaje: 'Los datos enviados no son válidos',
              },
            },
          },
        },
        NotFound: {
          description: 'No encontrado',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              example: {
                error: 'No encontrado',
                mensaje: 'El recurso solicitado no existe',
              },
            },
          },
        },
      },
    },
  },
  apis: [
    path.join(__dirname, '..', 'app.js').replace(/\\/g, '/'),
    path.join(__dirname, '..', 'routes', '*.js').replace(/\\/g, '/'),
  ],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

module.exports = swaggerSpec;
