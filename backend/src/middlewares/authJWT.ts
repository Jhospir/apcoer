import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const secret = process.env.JWT_SECRET || 'supersecretjwtkey_apcoer_v2';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    nombre?: string;
    email: string;
    rol: string;
  };
}

// Verifica que el token JWT sea válido
export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const token = req.headers['authorization']?.split(' ')[1]; // Formato: Bearer <token>

  if (!token) {
    res.status(403).json({ error: 'No se proporcionó un token' });
    return;
  }

  try {
    const decoded = jwt.verify(token, secret) as any;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'No autorizado / Token expirado o inválido' });
  }
};

// Middlewares para verificar roles específicos
export const isRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Usuario no autenticado' });
      return;
    }

    if (!roles.includes(req.user.rol)) {
      res.status(403).json({ error: `Requiere uno de los siguientes roles: ${roles.join(', ')}` });
      return;
    }

    next();
  };
};

export const isAdmin = isRole(['Administrador']);
export const isSocio = isRole(['Socio']);
export const isTecnico = isRole(['Tecnico']);
export const isAcopiador = isRole(['Acopiador']);
export const isCliente = isRole(['Cliente']);
