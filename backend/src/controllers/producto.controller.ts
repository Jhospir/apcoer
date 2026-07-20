import { Request, Response } from 'express';
import { ProductoModel } from '../models/producto.model';
import { NotificacionModel } from '../models/notificacion.model';
import { EmailService } from '../utils/emailService';
import { AuthRequest } from '../middlewares/authJWT';
import { BadRequestError, UnauthorizedError, NotFoundError, ForbiddenError, catchAsync } from '../utils/errors';

export class ProductoController {
  static getProductos = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const productos = await ProductoModel.getAllProductos();
    res.json(productos);
  });

  static createProducto = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { 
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
    } = req.body;

    if (!nombre || precio_unitario === undefined) {
      throw new BadRequestError('El nombre y el precio unitario son obligatorios');
    }

    const newProduct = await ProductoModel.createProducto({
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

  static getPaymentConfig = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const config = await ProductoModel.getPaymentConfig();
    if (!config) {
      throw new NotFoundError('Configuración de pagos no encontrada');
    }
    res.json(config);
  });

  static updatePaymentConfig = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { 
      banco_detalles, qr_pago_url, 
      usdt_binance_address, usdt_binance_qr,
      usdt_bitget_address, usdt_bitget_qr,
      usdt_bybit_address, usdt_bybit_qr 
    } = req.body;

    const updatedConfig = await ProductoModel.updatePaymentConfig({
      banco_detalles, qr_pago_url, 
      usdt_binance_address, usdt_binance_qr,
      usdt_bitget_address, usdt_bitget_qr,
      usdt_bybit_address, usdt_bybit_qr
    });
    res.json({ message: 'Configuración de pagos actualizada', configuracion: updatedConfig });
  });

  static updateProducto = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const { 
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
    } = req.body;

    if (!nombre || precio_unitario === undefined) {
      throw new BadRequestError('El nombre y el precio unitario son obligatorios');
    }

    const updatedProduct = await ProductoModel.updateProducto(id, {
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
      throw new NotFoundError('Producto no encontrado');
    }

    res.json({
      message: 'Producto actualizado exitosamente',
      producto: updatedProduct
    });
  });

  static deleteProducto = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const success = await ProductoModel.deleteProducto(id);
    if (!success) {
      throw new NotFoundError('Producto no encontrado');
    }
    res.json({ message: 'Producto eliminado exitosamente' });
  });

  static getProductoTrazabilidad = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const details = await ProductoModel.getProductoTrazabilidad(id);
    if (!details) {
      throw new NotFoundError('Producto no encontrado');
    }
    res.json(details);
  });

  static getProductoByQRLote = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { qr_lote } = req.params;
    const id = await ProductoModel.findProductoIdByQRLote(qr_lote as string);
    if (id === null) {
      throw new NotFoundError('Lote de producto no encontrado');
    }
    res.json({ id });
  });

  static comprarProducto = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const { producto_id, cantidad_kg, direccion_entrega, forma_pago } = req.body;
    const clienteId = req.user?.id;
    const clienteNombre = req.user?.nombre || 'Cliente';
    const clienteEmail = req.user?.email || '';

    if (!clienteId) {
      throw new UnauthorizedError('No autorizado');
    }
    
    if (!producto_id || !cantidad_kg || cantidad_kg <= 0) {
      throw new BadRequestError('producto_id y cantidad_kg (mayor a 0) son obligatorios');
    }

    try {
      const order = await ProductoModel.comprarProductoTransaction(
        clienteId,
        Number(producto_id),
        Number(cantidad_kg),
        direccion_entrega,
        forma_pago
      );

      // Obtener datos del producto para notificaciones
      const producto = await ProductoModel.getProductoTrazabilidad(Number(producto_id));
      const productoNombre = producto?.producto?.nombre || 'Producto de Cacao';

      // 1. Notificación dentro del sistema
      await NotificacionModel.createAdminNotification({
        titulo: `🛒 Compra Pendiente (#ORD-${order.ordenId})`,
        mensaje: `El cliente ${clienteNombre} solicitó ${cantidad_kg} kg de "${productoNombre}" por Bs. ${order.total}. Forma de pago: ${forma_pago || 'No definida'}.`,
        tipo: 'COMPRA_PENDIENTE',
        link: '/dashboard/admin/ordenes'
      });

      // 2. Notificación al correo del Administrador
      const adminEmails = await NotificacionModel.getAdminEmails();
      for (const email of adminEmails) {
        await EmailService.sendPendingPurchaseNotification(email, {
          ordenId: order.ordenId,
          clienteNombre,
          clienteEmail,
          productoNombre,
          cantidadKg: Number(cantidad_kg),
          total: order.total,
          direccionEntrega: direccion_entrega,
          formaPago: forma_pago
        });
      }

      res.status(201).json({
        message: 'Compra realizada exitosamente',
        orden_id: order.ordenId,
        total: order.total
      });
    } catch (error: any) {
      throw new BadRequestError(error.message);
    }
  });

  static getOrdenes = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const orders = await ProductoModel.getAllOrdenes();
    res.json(orders);
  });

  static getMisOrdenes = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const clienteId = req.user?.id;
    if (!clienteId) {
      throw new UnauthorizedError('No autorizado');
    }

    const orders = await ProductoModel.getOrdenesByClienteId(clienteId);
    res.json(orders);
  });

  static updateOrdenEstado = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const { estado } = req.body;

    if (!estado) {
      throw new BadRequestError('El estado es obligatorio');
    }

    const order = await ProductoModel.updateOrdenEstado(id, estado);
    if (!order) {
      throw new NotFoundError('La orden no existe');
    }
    res.json({ message: 'Estado de la orden actualizado', orden: order });
  });

  static uploadImage = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { file_name, file_data } = req.body;
    if (!file_name || !file_data) {
      throw new BadRequestError('file_name y file_data son obligatorios');
    }
    res.json({ url: file_data });
  });

  static subirComprobante = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    const { comprobante_url } = req.body;
    const clienteId = req.user?.id;
    const clienteNombre = req.user?.nombre || 'Cliente';
    const clienteEmail = req.user?.email || '';

    if (!comprobante_url) {
      throw new BadRequestError('El comprobante_url es obligatorio');
    }

    const dbClienteId = await ProductoModel.getOrdenClienteId(id);
    if (dbClienteId === null) {
      throw new NotFoundError('Orden no encontrada');
    }

    if (dbClienteId !== clienteId && req.user?.rol !== 'Administrador') {
      throw new ForbiddenError('No tienes permiso para actualizar esta orden');
    }

    const order = await ProductoModel.updateOrdenComprobante(id, comprobante_url);

    // Notificación en el sistema al adjuntar comprobante
    await NotificacionModel.createAdminNotification({
      titulo: `💳 Comprobante de Pago Adjuntado (#ORD-${id})`,
      mensaje: `El cliente ${clienteNombre} subió el comprobante de pago para la orden #ORD-${id}.`,
      tipo: 'COMPRA_PENDIENTE',
      link: '/dashboard/admin/ordenes'
    });

    // Notificación por correo al administrador
    const adminEmails = await NotificacionModel.getAdminEmails();
    for (const email of adminEmails) {
      await EmailService.sendPendingPurchaseNotification(email, {
        ordenId: id,
        clienteNombre,
        clienteEmail,
        productoNombre: order?.producto_nombre || 'Producto Cacao',
        cantidadKg: Number(order?.cantidad_kg || 0),
        total: Number(order?.total || 0),
        direccionEntrega: order?.direccion_entrega,
        formaPago: order?.forma_pago,
        comprobanteUrl: comprobante_url
      });
    }

    res.json({ message: 'Comprobante de pago adjuntado con éxito', orden: order });
  });
}

