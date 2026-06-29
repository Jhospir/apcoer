import { Router, Request, Response } from 'express';
import { pool } from '../db';
import { verifyToken, isAdmin, isRole } from '../middlewares/authJWT';

const router = Router();

// RF-01: Registro de Socio
// POST /api/usuarios/socios
router.post('/socios', verifyToken, isAdmin, async (req: Request, res: Response): Promise<void> => {
  const { nombre, ci, telefono, email, password, sindicato } = req.body;

  if (!nombre || !email || !password || !sindicato) {
    res.status(400).json({ error: 'Nombre, email, password y sindicato son requeridos' });
    return;
  }

  const client = await pool.connect();

  try {
    // Iniciar transacción
    await client.query('BEGIN');

    // 1. Obtener ID del rol "Socio"
    const rolResult = await client.query('SELECT id FROM rol WHERE nombre = $1', ['Socio']);
    if (rolResult.rows.length === 0) {
      throw new Error('Rol de Socio no encontrado en la base de datos');
    }
    const rolId = rolResult.rows[0].id;

    // 2. Crear usuario
    const userResult = await client.query(
      `INSERT INTO usuario (nombre, ci, telefono, email, password_hash, rol_id)
       VALUES ($1, $2, $3, $4, crypt($5, gen_salt('bf')), $6) RETURNING id`,
      [nombre, ci, telefono, email, password, rolId]
    );
    const usuarioId = userResult.rows[0].id;

    // 3. Crear registro en socio
    const socioResult = await client.query(
      `INSERT INTO socio (usuario_id, sindicato) VALUES ($1, $2) RETURNING id`,
      [usuarioId, sindicato]
    );
    
    // Confirmar transacción
    await client.query('COMMIT');

    res.status(201).json({
      message: 'Socio registrado exitosamente',
      socio: {
        id: socioResult.rows[0].id,
        usuario_id: usuarioId,
        nombre,
        email,
        sindicato
      }
    });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error al registrar socio:', error);
    
    // Manejo de errores de unicidad
    if (error.code === '23505') {
       res.status(400).json({ error: 'El email o CI ya está registrado' });
       return;
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  } finally {
    client.release();
  }
});

// GET /api/usuarios/socios
// Obtener lista de todos los socios
router.get('/socios', verifyToken, isAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT 
        s.id AS socio_id,
        u.id AS usuario_id,
        u.nombre,
        u.ci,
        u.telefono,
        u.email,
        s.sindicato,
        s.fecha_ingreso
      FROM socio s
      JOIN usuario u ON s.usuario_id = u.id
      ORDER BY s.fecha_ingreso DESC, u.nombre ASC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener la lista de socios:', error);
    res.status(500).json({ error: 'Error interno del servidor al obtener socios' });
  }
});

// GET /api/usuarios/roles
// Obtener todos los roles
router.get('/roles', verifyToken, isAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query('SELECT id, nombre FROM rol ORDER BY id ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener roles:', error);
    res.status(500).json({ error: 'Error interno al obtener roles' });
  }
});

// GET /api/usuarios
// Obtener todos los usuarios con su rol
router.get('/', verifyToken, isRole(['Administrador', 'Acopiador', 'Tecnico']), async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.nombre, u.ci, u.telefono, u.email, r.nombre as rol, s.sindicato, s.fecha_ingreso, s.id as socio_id 
      FROM usuario u 
      JOIN rol r ON u.rol_id = r.id 
      LEFT JOIN socio s ON u.id = s.usuario_id
      ORDER BY u.id DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ error: 'Error interno al obtener usuarios' });
  }
});

// POST /api/usuarios
// Crear un nuevo usuario genérico (o Socio si el rol es Socio)
router.post('/', verifyToken, isAdmin, async (req: Request, res: Response): Promise<void> => {
  const { nombre, ci, telefono, email, password, rol_id, sindicato, fecha_ingreso } = req.body;

  if (!nombre || !email || !password || !rol_id) {
    res.status(400).json({ error: 'Nombre, email, password y rol son requeridos' });
    return;
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Validar si el rol es Socio para requerir sindicato
    const rolResult = await client.query('SELECT nombre FROM rol WHERE id = $1', [rol_id]);
    if (rolResult.rows.length === 0) {
      throw new Error('El rol seleccionado no existe');
    }
    const isSocio = rolResult.rows[0].nombre === 'Socio';

    if (isSocio && !sindicato) {
       throw new Error('El sindicato es requerido para registrar a un Socio');
    }

    // 1. Crear usuario
    const userResult = await client.query(
      `INSERT INTO usuario (nombre, ci, telefono, email, password_hash, rol_id)
       VALUES ($1, $2, $3, $4, crypt($5, gen_salt('bf')), $6) RETURNING id`,
      [nombre, ci, telefono, email, password, rol_id]
    );
    const usuarioId = userResult.rows[0].id;

    // 2. Si es socio, crear registro en socio
    if (isSocio) {
      await client.query(
        `INSERT INTO socio (usuario_id, sindicato, fecha_ingreso) VALUES ($1, $2, COALESCE($3, CURRENT_DATE))`,
        [usuarioId, sindicato, fecha_ingreso || null]
      );
    }
    
    await client.query('COMMIT');

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      usuario: {
        id: usuarioId,
        nombre,
        email,
        rol: rolResult.rows[0].nombre
      }
    });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error al registrar usuario:', error);
    
    if (error.code === '23505') {
       res.status(400).json({ error: 'El email o CI ya está registrado' });
       return;
    }
    
    res.status(400).json({ error: error.message || 'Error interno del servidor' });
  } finally {
    client.release();
  }
});

// GET /api/usuarios/permisos (Se agregará en index.ts una ruta aparte o la montamos aquí)
// En realidad, esta ruta se maneja desde /api/usuarios/permisos_lista para no chocar con /:id
router.get('/permisos_lista', verifyToken, isAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query('SELECT * FROM permiso ORDER BY id ASC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener permisos:', error);
    res.status(500).json({ error: 'Error interno al obtener permisos' });
  }
});

// GET /api/usuarios/:id/permisos
router.get('/:id/permisos', verifyToken, isAdmin, async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT permiso_id FROM usuario_permiso WHERE usuario_id = $1',
      [req.params.id]
    );
    res.json(result.rows.map(r => r.permiso_id));
  } catch (error) {
    console.error('Error al obtener permisos de usuario:', error);
    res.status(500).json({ error: 'Error al obtener permisos de usuario' });
  }
});

// PUT /api/usuarios/:id/rol
router.put('/:id/rol', verifyToken, isAdmin, async (req: Request, res: Response): Promise<void> => {
  const { rol_id, sindicato, fecha_ingreso } = req.body;
  const usuario_id = req.params.id;

  if (!rol_id) {
    res.status(400).json({ error: 'rol_id es requerido' });
    return;
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Obtener información del nuevo rol
    const rolResult = await client.query('SELECT nombre FROM rol WHERE id = $1', [rol_id]);
    if (rolResult.rows.length === 0) throw new Error('Rol no existe');
    const isSocio = rolResult.rows[0].nombre === 'Socio';

    if (isSocio && !sindicato) {
      throw new Error('Sindicato requerido para rol Socio');
    }

    // 2. Actualizar rol_id en usuario
    await client.query('UPDATE usuario SET rol_id = $1 WHERE id = $2', [rol_id, usuario_id]);

    // 3. Manejar tabla socio
    const socioExist = await client.query('SELECT id FROM socio WHERE usuario_id = $1', [usuario_id]);
    
    if (isSocio) {
      if (socioExist.rows.length > 0) {
        // Actualizar socio
        await client.query(
          'UPDATE socio SET sindicato = $1, fecha_ingreso = COALESCE($2, fecha_ingreso) WHERE usuario_id = $3',
          [sindicato, fecha_ingreso || null, usuario_id]
        );
      } else {
        // Crear socio
        await client.query(
          'INSERT INTO socio (usuario_id, sindicato, fecha_ingreso) VALUES ($1, $2, COALESCE($3, CURRENT_DATE))',
          [usuario_id, sindicato, fecha_ingreso || null]
        );
      }
    } else {
      // Si ya no es socio, borrar el registro (por on delete cascade u on delete restrict, aquí es seguro si no tiene parcelas/entregas)
      if (socioExist.rows.length > 0) {
         try {
           await client.query('DELETE FROM socio WHERE usuario_id = $1', [usuario_id]);
         } catch(e:any) {
           throw new Error('No se puede remover el rol de Socio porque el usuario ya tiene parcelas o entregas registradas.');
         }
      }
    }

    await client.query('COMMIT');
    res.json({ message: 'Rol actualizado exitosamente' });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error al actualizar rol:', error);
    res.status(400).json({ error: error.message || 'Error al actualizar rol' });
  } finally {
    client.release();
  }
});

// PUT /api/usuarios/:id/permisos
router.put('/:id/permisos', verifyToken, isAdmin, async (req: Request, res: Response): Promise<void> => {
  const { permisos } = req.body; // array de IDs de permisos
  const usuario_id = req.params.id;

  if (!Array.isArray(permisos)) {
    res.status(400).json({ error: 'Permisos debe ser un array de IDs' });
    return;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Eliminar permisos actuales
    await client.query('DELETE FROM usuario_permiso WHERE usuario_id = $1', [usuario_id]);
    
    // Insertar nuevos permisos
    if (permisos.length > 0) {
      const values = permisos.map((pId: number) => `(${usuario_id}, ${pId})`).join(', ');
      await client.query(`INSERT INTO usuario_permiso (usuario_id, permiso_id) VALUES ${values}`);
    }

    await client.query('COMMIT');
    res.json({ message: 'Permisos actualizados exitosamente' });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error al actualizar permisos:', error);
    res.status(500).json({ error: 'Error interno al actualizar permisos' });
  } finally {
    client.release();
  }
});

export default router;
