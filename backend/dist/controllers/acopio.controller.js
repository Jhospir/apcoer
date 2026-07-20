"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AcopioController = void 0;
const qrcode_1 = __importDefault(require("qrcode"));
const acopio_model_1 = require("../models/acopio.model");
const errors_1 = require("../utils/errors");
class AcopioController {
    static createParcela = (0, errors_1.catchAsync)(async (req, res) => {
        const { socio_id, codigo, lat, lng, hectareas, variedad, anio_plantacion, etapa } = req.body;
        if (!socio_id || !codigo || lat === undefined || lng === undefined || !hectareas) {
            throw new errors_1.BadRequestError('socio_id, codigo, lat, lng y hectareas son obligatorios');
        }
        const parcela = await acopio_model_1.AcopioModel.createParcela({
            socio_id: Number(socio_id),
            codigo,
            lat: Number(lat),
            lng: Number(lng),
            hectareas: Number(hectareas),
            variedad,
            anio_plantacion: anio_plantacion ? Number(anio_plantacion) : undefined,
            etapa
        });
        res.status(201).json({
            message: 'Parcela registrada exitosamente',
            parcela
        });
    });
    static createEntrega = (0, errors_1.catchAsync)(async (req, res) => {
        const { socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra, total_pago, producto_id } = req.body;
        const acopiadorId = req.user?.id;
        if (!acopiadorId) {
            throw new errors_1.UnauthorizedError('No autorizado');
        }
        if (!socio_id || !parcela_id || !peso_kg || !calidad || !tipo_cacao || precio_compra === undefined || total_pago === undefined) {
            throw new errors_1.BadRequestError('socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra y total_pago son obligatorios');
        }
        try {
            const entrega = await acopio_model_1.AcopioModel.registrarEntregaTransaction({
                socio_id: Number(socio_id),
                parcela_id: Number(parcela_id),
                peso_kg: Number(peso_kg),
                calidad,
                tipo_cacao,
                precio_compra: Number(precio_compra),
                total_pago: Number(total_pago),
                producto_id: producto_id ? Number(producto_id) : undefined
            }, acopiadorId);
            const qr_url = await qrcode_1.default.toDataURL(entrega.codigo_qr);
            res.status(201).json({
                message: 'Entrega registrada exitosamente',
                entrega: {
                    id: entrega.id,
                    socio_id,
                    parcela_id,
                    peso_kg,
                    calidad,
                    tipo_cacao,
                    precio_compra,
                    total_pago,
                    codigo_qr: entrega.codigo_qr,
                    producto_id
                },
                qr_url
            });
        }
        catch (error) {
            if (error.message === 'La parcela no existe o no pertenece al socio indicado') {
                throw new errors_1.BadRequestError(error.message);
            }
            throw error;
        }
    });
    static getEntregas = (0, errors_1.catchAsync)(async (req, res) => {
        const entregas = await acopio_model_1.AcopioModel.getAllEntregas();
        res.json(entregas);
    });
    static deleteEntrega = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        await acopio_model_1.AcopioModel.anularEntregaTransaction(id);
        res.json({ message: 'Entrega erased y eliminada exitosamente' });
    });
    static updateEntrega = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        const { socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra, total_pago, producto_id } = req.body;
        if (!socio_id || !parcela_id || !peso_kg || !calidad || !tipo_cacao || precio_compra === undefined || total_pago === undefined) {
            throw new errors_1.BadRequestError('socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra y total_pago son obligatorios');
        }
        try {
            await acopio_model_1.AcopioModel.actualizarEntregaTransaction(id, {
                socio_id: Number(socio_id),
                parcela_id: Number(parcela_id),
                peso_kg: Number(peso_kg),
                calidad,
                tipo_cacao,
                precio_compra: Number(precio_compra),
                total_pago: Number(total_pago),
                producto_id: producto_id ? Number(producto_id) : undefined
            });
            res.json({ message: 'Entrega actualizada exitosamente' });
        }
        catch (error) {
            if (error.message === 'La parcela no existe o no pertenece al socio indicado' || error.message === 'Entrega no encontrada') {
                throw new errors_1.BadRequestError(error.message);
            }
            throw error;
        }
    });
    static getEntregaQR = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        const qrCode = await acopio_model_1.AcopioModel.getEntregaQR(id);
        if (!qrCode) {
            throw new errors_1.NotFoundError('Entrega no encontrada');
        }
        const qr_url = await qrcode_1.default.toDataURL(qrCode);
        res.json({ qr_url });
    });
    static getParcelas = (0, errors_1.catchAsync)(async (req, res) => {
        const parcelas = await acopio_model_1.AcopioModel.getAllParcelas();
        res.json(parcelas);
    });
    static updateParcela = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        const { codigo, hectareas, estado_organico, variedad, anio_plantacion, etapa, lat, lng } = req.body;
        await acopio_model_1.AcopioModel.updateParcela(id, {
            codigo,
            hectareas: Number(hectareas),
            estado_organico: Boolean(estado_organico),
            variedad,
            anio_plantacion: anio_plantacion ? Number(anio_plantacion) : undefined,
            etapa,
            lat: lat !== undefined ? Number(lat) : undefined,
            lng: lng !== undefined ? Number(lng) : undefined
        });
        res.json({ message: 'Parcela actualizada exitosamente' });
    });
    static deleteParcela = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        await acopio_model_1.AcopioModel.deleteParcela(id);
        res.json({ message: 'Parcela eliminada exitosamente' });
    });
    static getMisParcelas = (0, errors_1.catchAsync)(async (req, res) => {
        const usuarioId = req.user?.id;
        if (!usuarioId) {
            throw new errors_1.UnauthorizedError('No autorizado');
        }
        const parcelas = await acopio_model_1.AcopioModel.getParcelasBySocioUsuarioId(usuarioId);
        res.json(parcelas);
    });
    static getMisEntregas = (0, errors_1.catchAsync)(async (req, res) => {
        const usuarioId = req.user?.id;
        if (!usuarioId) {
            throw new errors_1.UnauthorizedError('No autorizado');
        }
        const entregas = await acopio_model_1.AcopioModel.getEntregasBySocioUsuarioId(usuarioId);
        res.json(entregas);
    });
}
exports.AcopioController = AcopioController;
