import { Router, Request, Response } from 'express';
import { pool } from '../db';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { verifyToken, AuthRequest } from '../middlewares/authJWT';

dotenv.config();

const router = Router();
const secret = process.env.JWT_SECRET || 'supersecretjwtkey_apcoer_v2';

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: 'Email y contraseña son obligatorios' });
    return;
  }

  try {
    // Usar pgcrypto para verificar la contraseña
    // La consulta verifica si el hash almacenado coincide con el hash generado con la contraseña ingresada
    const result = await pool.query(
      `SELECT u.id, u.nombre, u.email, u.foto_perfil, u.ci, u.telefono, r.nombre as rol 
       FROM usuario u 
       JOIN rol r ON u.rol_id = r.id 
       WHERE u.email = $1 AND u.password_hash = crypt($2, u.password_hash)`,
      [email, password]
    );

    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Credenciales inválidas' });
      return;
    }

    const user = result.rows[0];

    const token = jwt.sign(
      { id: user.id, email: user.email, rol: user.rol },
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
  } catch (error) {
    console.error('Error en el login:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// PUT /api/auth/perfil
router.put('/perfil', verifyToken, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { nombre, email, password, ci, telefono, foto_perfil } = req.body;

  if (!userId) {
    res.status(401).json({ error: 'No autorizado' });
    return;
  }

  try {
    // Verificar si el correo ya existe en otro usuario
    if (email) {
      const emailCheck = await pool.query(
        'SELECT id FROM usuario WHERE email = $1 AND id != $2',
        [email, userId]
      );
      if (emailCheck.rows.length > 0) {
        res.status(400).json({ error: 'El correo electrónico ya está registrado por otro usuario' });
        return;
      }
    }

    // Verificar si el CI ya existe en otro usuario
    if (ci) {
      const ciCheck = await pool.query(
        'SELECT id FROM usuario WHERE ci = $1 AND id != $2',
        [ci, userId]
      );
      if (ciCheck.rows.length > 0) {
        res.status(400).json({ error: 'El CI ya está registrado por otro usuario' });
        return;
      }
    }

    // Actualizar campos
    let query = 'UPDATE usuario SET nombre = $1, email = $2, ci = $3, telefono = $4, foto_perfil = $5';
    const params = [nombre, email, ci, telefono, foto_perfil];

    if (password && password.trim() !== '') {
      query += `, password_hash = crypt($6, gen_salt('bf')) WHERE id = $7`;
      params.push(password);
      params.push(userId);
    } else {
      query += ' WHERE id = $6';
      params.push(userId);
    }

    await pool.query(query, params);

    // Obtener datos actualizados del usuario
    const result = await pool.query(
      `SELECT u.id, u.nombre, u.email, u.foto_perfil, u.ci, u.telefono, r.nombre as rol 
       FROM usuario u 
       JOIN rol r ON u.rol_id = r.id 
       WHERE u.id = $1`,
      [userId]
    );

    const updatedUser = result.rows[0];

    // Re-firmar el token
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

  } catch (error) {
    console.error('Error al actualizar el perfil:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

export default router;
