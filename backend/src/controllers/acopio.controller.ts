import { Request, Response } from 'express';
import QRCode from 'qrcode';
import { AcopioModel } from '../models/acopio.model';
import { AuthRequest } from '../middlewares/authJWT';
import { BadRequestError, UnauthorizedError, NotFoundError, catchAsync } from '../utils/errors';

export class AcopioController {
  static createParcela = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { socio_id, codigo, lat, lng, hectareas, variedad, anio_plantacion, etapa } = req.body;

    if (!socio_id || !codigo || lat === undefined || lng === undefined || !hectareas) {
      throw new BadRequestError('socio_id, codigo, lat, lng y hectareas son obligatorios');
    }

    const parcela = await AcopioModel.createParcela({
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

  static createEntrega = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const { socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra, total_pago, producto_id } = req.body;
    const acopiadorId = req.user?.id;

    if (!acopiadorId) {
      throw new UnauthorizedError('No autorizado');
    }

    if (!socio_id || !parcela_id || !peso_kg || !calidad || !tipo_cacao || precio_compra === undefined || total_pago === undefined) {
      throw new BadRequestError('socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra y total_pago son obligatorios');
    }

    try {
      const entrega = await AcopioModel.registrarEntregaTransaction(
        {
          socio_id: Number(socio_id),
          parcela_id: Number(parcela_id),
          peso_kg: Number(peso_kg),
          calidad,
          tipo_cacao,
          precio_compra: Number(precio_compra),
          total_pago: Number(total_pago),
          producto_id: producto_id ? Number(producto_id) : undefined
        },
        acopiadorId
      );

      const qr_url = await QRCode.toDataURL(entrega.codigo_qr);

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
    } catch (error: any) {
      if (error.message === 'La parcela no existe o no pertenece al socio indicado') {
        throw new BadRequestError(error.message);
      }
      throw error;
    }
  });

  static getEntregas = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const entregas = await AcopioModel.getAllEntregas();
    res.json(entregas);
  });

  static deleteEntrega = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    await AcopioModel.anularEntregaTransaction(id);
    res.json({ message: 'Entrega erased y eliminada exitosamente' });
  });

  static updateEntrega = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const { socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra, total_pago, producto_id } = req.body;

    if (!socio_id || !parcela_id || !peso_kg || !calidad || !tipo_cacao || precio_compra === undefined || total_pago === undefined) {
      throw new BadRequestError('socio_id, parcela_id, peso_kg, calidad, tipo_cacao, precio_compra y total_pago son obligatorios');
    }

    try {
      await AcopioModel.actualizarEntregaTransaction(id, {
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
    } catch (error: any) {
      if (error.message === 'La parcela no existe o no pertenece al socio indicado' || error.message === 'Entrega no encontrada') {
        throw new BadRequestError(error.message);
      }
      throw error;
    }
  });

  static getEntregaQR = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const qrCode = await AcopioModel.getEntregaQR(id);
    if (!qrCode) {
      throw new NotFoundError('Entrega no encontrada');
    }
    const qr_url = await QRCode.toDataURL(qrCode);
    res.json({ qr_url });
  });

  static getParcelas = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const parcelas = await AcopioModel.getAllParcelas();
    res.json(parcelas);
  });

  static updateParcela = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const { codigo, hectareas, estado_organico, variedad, anio_plantacion, etapa, lat, lng } = req.body;
    await AcopioModel.updateParcela(id, {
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

  static deleteParcela = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    await AcopioModel.deleteParcela(id);
    res.json({ message: 'Parcela eliminada exitosamente' });
  });

  static getMisParcelas = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const usuarioId = req.user?.id;
    if (!usuarioId) {
      throw new UnauthorizedError('No autorizado');
    }
    const parcelas = await AcopioModel.getParcelasBySocioUsuarioId(usuarioId);
    res.json(parcelas);
  });

  static getMisEntregas = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const usuarioId = req.user?.id;
    if (!usuarioId) {
      throw new UnauthorizedError('No autorizado');
    }
    const entregas = await AcopioModel.getEntregasBySocioUsuarioId(usuarioId);
    res.json(entregas);
  });
}
