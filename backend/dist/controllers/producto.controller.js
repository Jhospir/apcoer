"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductoController = void 0;
const producto_model_1 = require("../models/producto.model");
const errors_1 = require("../utils/errors");
class ProductoController {
    static getProductos = (0, errors_1.catchAsync)(async (req, res) => {
        const productos = await producto_model_1.ProductoModel.getAllProductos();
        res.json(productos);
    });
    static createProducto = (0, errors_1.catchAsync)(async (req, res) => {
        const { nombre, precio_unitario, stock_kg, trazable, imagen, descripcion, organico, certificaciones, qr_lote, socios_count, parcelas_count } = req.body;
        if (!nombre || precio_unitario === undefined) {
            throw new errors_1.BadRequestError('El nombre y el precio unitario son obligatorios');
        }
        const newProduct = await producto_model_1.ProductoModel.createProducto({
            nombre,
            precio_unitario,
            stock_kg,
            trazable,
            imagen,
            descripcion,
            organico,
            certificaciones,
            qr_lote,
            socios_count,
            parcelas_count
        });
        res.status(201).json({
            message: 'Producto creado exitosamente',
            producto: newProduct
        });
    });
    static getPaymentConfig = (0, errors_1.catchAsync)(async (req, res) => {
        const config = await producto_model_1.ProductoModel.getPaymentConfig();
        if (!config) {
            throw new errors_1.NotFoundError('Configuración de pagos no encontrada');
        }
        res.json(config);
    });
    static updatePaymentConfig = (0, errors_1.catchAsync)(async (req, res) => {
        const { banco_detalles, qr_pago_url, usdt_binance_address, usdt_binance_qr, usdt_bitget_address, usdt_bitget_qr, usdt_bybit_address, usdt_bybit_qr } = req.body;
        const updatedConfig = await producto_model_1.ProductoModel.updatePaymentConfig({
            banco_detalles, qr_pago_url,
            usdt_binance_address, usdt_binance_qr,
            usdt_bitget_address, usdt_bitget_qr,
            usdt_bybit_address, usdt_bybit_qr
        });
        res.json({ message: 'Configuración de pagos actualizada', configuracion: updatedConfig });
    });
    static updateProducto = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        const { nombre, precio_unitario, stock_kg, trazable, imagen, descripcion, organico, certificaciones, qr_lote, socios_count, parcelas_count } = req.body;
        if (!nombre || precio_unitario === undefined) {
            throw new errors_1.BadRequestError('El nombre y el precio unitario son obligatorios');
        }
        const updatedProduct = await producto_model_1.ProductoModel.updateProducto(id, {
            nombre,
            precio_unitario,
            stock_kg,
            trazable,
            imagen,
            descripcion,
            organico,
            certificaciones,
            qr_lote,
            socios_count,
            parcelas_count
        });
        if (!updatedProduct) {
            throw new errors_1.NotFoundError('Producto no encontrado');
        }
        res.json({
            message: 'Producto actualizado exitosamente',
            producto: updatedProduct
        });
    });
    static deleteProducto = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        const success = await producto_model_1.ProductoModel.deleteProducto(id);
        if (!success) {
            throw new errors_1.NotFoundError('Producto no encontrado');
        }
        res.json({ message: 'Producto eliminado exitosamente' });
    });
    static getProductoTrazabilidad = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        const details = await producto_model_1.ProductoModel.getProductoTrazabilidad(id);
        if (!details) {
            throw new errors_1.NotFoundError('Producto no encontrado');
        }
        res.json(details);
    });
    static getProductoByQRLote = (0, errors_1.catchAsync)(async (req, res) => {
        const { qr_lote } = req.params;
        const id = await producto_model_1.ProductoModel.findProductoIdByQRLote(qr_lote);
        if (id === null) {
            throw new errors_1.NotFoundError('Lote de producto no encontrado');
        }
        res.json({ id });
    });
    static comprarProducto = (0, errors_1.catchAsync)(async (req, res) => {
        const { producto_id, cantidad_kg, direccion_entrega, forma_pago } = req.body;
        const clienteId = req.user?.id;
        if (!clienteId) {
            throw new errors_1.UnauthorizedError('No autorizado');
        }
        if (!producto_id || !cantidad_kg || cantidad_kg <= 0) {
            throw new errors_1.BadRequestError('producto_id y cantidad_kg (mayor a 0) son obligatorios');
        }
        try {
            const order = await producto_model_1.ProductoModel.comprarProductoTransaction(clienteId, Number(producto_id), Number(cantidad_kg), direccion_entrega, forma_pago);
            res.status(201).json({
                message: 'Compra realizada exitosamente',
                orden_id: order.ordenId,
                total: order.total
            });
        }
        catch (error) {
            throw new errors_1.BadRequestError(error.message);
        }
    });
    static getOrdenes = (0, errors_1.catchAsync)(async (req, res) => {
        const orders = await producto_model_1.ProductoModel.getAllOrdenes();
        res.json(orders);
    });
    static getMisOrdenes = (0, errors_1.catchAsync)(async (req, res) => {
        const clienteId = req.user?.id;
        if (!clienteId) {
            throw new errors_1.UnauthorizedError('No autorizado');
        }
        const orders = await producto_model_1.ProductoModel.getOrdenesByClienteId(clienteId);
        res.json(orders);
    });
    static updateOrdenEstado = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        const { estado } = req.body;
        if (!estado) {
            throw new errors_1.BadRequestError('El estado es obligatorio');
        }
        const order = await producto_model_1.ProductoModel.updateOrdenEstado(id, estado);
        if (!order) {
            throw new errors_1.NotFoundError('La orden no existe');
        }
        res.json({ message: 'Estado de la orden actualizado', orden: order });
    });
    static uploadImage = (0, errors_1.catchAsync)(async (req, res) => {
        const { file_name, file_data } = req.body;
        if (!file_name || !file_data) {
            throw new errors_1.BadRequestError('file_name y file_data son obligatorios');
        }
        res.json({ url: file_data });
    });
    static subirComprobante = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        const { comprobante_url } = req.body;
        const clienteId = req.user?.id;
        if (!comprobante_url) {
            throw new errors_1.BadRequestError('El comprobante_url es obligatorio');
        }
        const dbClienteId = await producto_model_1.ProductoModel.getOrdenClienteId(id);
        if (dbClienteId === null) {
            throw new errors_1.NotFoundError('Orden no encontrada');
        }
        if (dbClienteId !== clienteId && req.user?.rol !== 'Administrador') {
            throw new errors_1.ForbiddenError('No tienes permiso para actualizar esta orden');
        }
        const order = await producto_model_1.ProductoModel.updateOrdenComprobante(id, comprobante_url);
        res.json({ message: 'Comprobante de pago adjuntado con éxito', orden: order });
    });
}
exports.ProductoController = ProductoController;
