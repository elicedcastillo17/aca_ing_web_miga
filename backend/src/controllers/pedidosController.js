const service = require('../services/pedidoService');

exports.crear = async (req, res) => {
  const pedido = await service.crearPedido(req.usuario.id, req.body?.items, {
    nombre_cliente: req.body?.nombre_cliente,
    celular_cliente: req.body?.celular_cliente,
    usuarioNombre: req.usuario?.nombre,
  });
  res.status(201).json(pedido);
};

exports.listar = async (req, res) => {
  const pedidos = await service.listarPedidos(req.usuario, {
    q: req.query?.q,
    id: req.query?.id,
  });
  res.status(200).json(pedidos);
};

exports.obtener = async (req, res) => {
  const pedido = await service.obtenerPedidoPorId(req.params.id, req.usuario);
  res.status(200).json(pedido);
};

exports.actualizarEstado = async (req, res) => {
  const actualizado = await service.actualizarEstado(req.params.id, req.body?.estado);
  res.status(200).json(actualizado);
};

exports.cancelar = async (req, res) => {
  const resultado = await service.cancelarPedido(req.params.id, req.usuario);
  res.status(200).json(resultado);
};
