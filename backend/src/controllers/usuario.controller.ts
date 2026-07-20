import { Request, Response } from 'express';
import { UsuarioModel } from '../models/usuario.model';
import { BadRequestError, catchAsync } from '../utils/errors';

export class UsuarioController {
  static createSocio = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { nombre, ci, telefono, email, password, sindicato } = req.body;

    if (!nombre || !email || !password || !sindicato) {
      throw new BadRequestError('Nombre, email, password y sindicato son requeridos');
    }

    const socio = await UsuarioModel.createSocioTransaction({
      nombre,
      ci,
      telefono,
      email,
      passwordPlain: password,
      sindicato
    });

    res.status(201).json({
      message: 'Socio registrado exitosamente',
      socio
    });
  });

  static getSocios = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const socios = await UsuarioModel.getAllSocios();
    res.json(socios);
  });

  static getRoles = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const roles = await UsuarioModel.getAllRoles();
    res.json(roles);
  });

  static getUsuarios = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const usuarios = await UsuarioModel.getAllUsuarios();
    res.json(usuarios);
  });

  static createUsuario = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { nombre, ci, telefono, email, password, rol_id, sindicato, fecha_ingreso } = req.body;

    if (!nombre || !email || !password || !rol_id) {
      throw new BadRequestError('Nombre, email, password y rol son requeridos');
    }

    const usuario = await UsuarioModel.createUsuarioGeneric({
      nombre,
      ci,
      telefono,
      email,
      passwordPlain: password,
      rolId: Number(rol_id),
      sindicato,
      fecha_ingreso
    });

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      usuario
    });
  });

  static getPermisosLista = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const permisos = await UsuarioModel.getAllPermisos();
    res.json(permisos);
  });

  static getUserPermisos = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const userId = Number(req.params.id);
    const permisos = await UsuarioModel.getUserPermisos(userId);
    res.json(permisos);
  });

  static updateUserRol = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { rol_id, sindicato, fecha_ingreso } = req.body;
    const userId = Number(req.params.id);

    if (!rol_id) {
      throw new BadRequestError('rol_id es requerido');
    }

    await UsuarioModel.updateUserRol(userId, Number(rol_id), { sindicato, fecha_ingreso });
    res.json({ message: 'Rol actualizado exitosamente' });
  });

  static updateUserPermisos = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { permisos } = req.body;
    const userId = Number(req.params.id);

    if (!Array.isArray(permisos)) {
      throw new BadRequestError('Permisos debe ser un array de IDs');
    }

    await UsuarioModel.updateUserPermisos(userId, permisos.map(Number));
    res.json({ message: 'Permisos actualizados exitosamente' });
  });
}
