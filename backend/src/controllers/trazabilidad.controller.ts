import { Request, Response } from 'express';
import { TrazabilidadModel } from '../models/trazabilidad.model';
import { AuthRequest } from '../middlewares/authJWT';
import { BadRequestError, UnauthorizedError, catchAsync } from '../utils/errors';

export class TrazabilidadController {
  static registrarInsumo = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const authReq = req as AuthRequest;
    const { trazabilidad_id, nombre_insumo, fecha_aplicacion, cantidad } = req.body;
    const tecnicoId = authReq.user?.id;

    if (!tecnicoId) {
      throw new UnauthorizedError('No autorizado');
    }

    if (!trazabilidad_id || !nombre_insumo || !fecha_aplicacion || cantidad === undefined) {
      throw new BadRequestError('trazabilidad_id, nombre_insumo, fecha_aplicacion y cantidad son requeridos');
    }

    const result = await TrazabilidadModel.registrarInsumoTransaction(
      {
        trazabilidad_id: Number(trazabilidad_id),
        nombre_insumo,
        fecha_aplicacion
      },
      tecnicoId
    );

    res.status(201).json({
      message: result.message,
      estado_organico: result.estado_organico
    });
  });

  static getTrazabilidad = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const trazabilidad = await TrazabilidadModel.getAllTrazabilidad();
    res.json(trazabilidad);
  });

  static getInsumos = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const insumos = await TrazabilidadModel.getInsumosByTrazabilidadId(id);
    res.json(insumos);
  });
}
