import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AuthModel } from '../models/auth.model';
import { AuthRequest } from '../middlewares/authJWT';
import { BadRequestError, UnauthorizedError, NotFoundError, catchAsync } from '../utils/errors';
import dotenv from 'dotenv';

dotenv.config();

const secret = process.env.JWT_SECRET || 'supersecretjwtkey_apcoer_v2';

export class AuthController {
  static login = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new BadRequestError('Email y contraseña son obligatorios');
    }

    const user = await AuthModel.verifyCredentials(email, password);

    if (!user) {
      throw new UnauthorizedError('Credenciales inválidas');
    }

    const token = jwt.sign(
      { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol },
      secret,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Inicio de sesión exitoso',
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        foto_perfil: user.foto_perfil,
        ci: user.ci,
        telefono: user.telefono
      }
    });
  });

  static updatePerfil = catchAsync(async (req: AuthRequest, res: Response): Promise<void> => {
    const userId = req.user?.id;
    const { nombre, email, password, ci, telefono, foto_perfil } = req.body;

    if (!userId) {
      throw new UnauthorizedError('No autorizado');
    }

    if (email) {
      const emailExists = await AuthModel.checkEmailExists(email, userId);
      if (emailExists) {
        throw new BadRequestError('El correo electrónico ya está registrado por otro usuario');
      }
    }

    if (ci) {
      const ciExists = await AuthModel.checkCIExists(ci, userId);
      if (ciExists) {
        throw new BadRequestError('El CI ya está registrado por otro usuario');
      }
    }

    await AuthModel.updateUserProfile(userId, {
      nombre,
      email,
      ci,
      telefono,
      foto_perfil,
      password
    });

    const updatedUser = await AuthModel.getUserById(userId);

    if (!updatedUser) {
      throw new NotFoundError('Usuario no encontrado tras actualización');
    }

    const token = jwt.sign(
      { id: updatedUser.id, email: updatedUser.email, rol: updatedUser.rol },
      secret,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Perfil actualizado exitosamente',
      token,
      user: {
        id: updatedUser.id,
        nombre: updatedUser.nombre,
        email: updatedUser.email,
        rol: updatedUser.rol,
        foto_perfil: updatedUser.foto_perfil,
        ci: updatedUser.ci,
        telefono: updatedUser.telefono
      }
    });
  });

  static register = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const { nombre, email, password, ci, telefono } = req.body;

    if (!nombre || !email || !password) {
      throw new BadRequestError('Nombre, email y contraseña son obligatorios');
    }

    const emailExists = await AuthModel.checkEmailExists(email);
    if (emailExists) {
      throw new BadRequestError('El correo electrónico ya está registrado');
    }

    const rolClienteId = await AuthModel.getRoleIdByName('Cliente');
    if (!rolClienteId) {
      throw new AppError('El rol Cliente no está configurado en el sistema', 500);
    }

    const newUser = await AuthModel.registerClientUser({
      nombre,
      email,
      passwordPlain: password,
      rolId: rolClienteId,
      ci,
      telefono
    });

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, rol: 'Cliente' },
      secret,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user: {
        id: newUser.id,
        nombre: newUser.nombre,
        email: newUser.email,
        rol: 'Cliente',
        ci: newUser.ci,
        telefono: newUser.telefono
      }
    });
  });
}
// Import AppError dynamically to handle general error inside register
import { AppError } from '../utils/errors';
