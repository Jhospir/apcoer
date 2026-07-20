"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrazabilidadController = void 0;
const trazabilidad_model_1 = require("../models/trazabilidad.model");
const errors_1 = require("../utils/errors");
class TrazabilidadController {
    static registrarInsumo = (0, errors_1.catchAsync)(async (req, res) => {
        const authReq = req;
        const { trazabilidad_id, nombre_insumo, fecha_aplicacion, cantidad } = req.body;
        const tecnicoId = authReq.user?.id;
        if (!tecnicoId) {
            throw new errors_1.UnauthorizedError('No autorizado');
        }
        if (!trazabilidad_id || !nombre_insumo || !fecha_aplicacion || cantidad === undefined) {
            throw new errors_1.BadRequestError('trazabilidad_id, nombre_insumo, fecha_aplicacion y cantidad son requeridos');
        }
        const result = await trazabilidad_model_1.TrazabilidadModel.registrarInsumoTransaction({
            trazabilidad_id: Number(trazabilidad_id),
            nombre_insumo,
            fecha_aplicacion
        }, tecnicoId);
        res.status(201).json({
            message: result.message,
            estado_organico: result.estado_organico
        });
    });
    static getTrazabilidad = (0, errors_1.catchAsync)(async (req, res) => {
        const trazabilidad = await trazabilidad_model_1.TrazabilidadModel.getAllTrazabilidad();
        res.json(trazabilidad);
    });
    static getInsumos = (0, errors_1.catchAsync)(async (req, res) => {
        const id = Number(req.params.id);
        const insumos = await trazabilidad_model_1.TrazabilidadModel.getInsumosByTrazabilidadId(id);
        res.json(insumos);
    });
}
exports.TrazabilidadController = TrazabilidadController;
