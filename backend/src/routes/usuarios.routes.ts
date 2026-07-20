import { Router } from 'express';
import { verifyToken, isAdmin, isRole } from '../middlewares/authJWT';
import { UsuarioController } from '../controllers/usuario.controller';

const router = Router();

// RF-01: Registro de Socio
router.post('/socios', verifyToken, isAdmin, UsuarioController.createSocio);

// Obtener lista de todos los socios
router.get('/socios', verifyToken, isRole(['Administrador', 'Tecnico']), UsuarioController.getSocios);

// Obtener todos los roles
router.get('/roles', verifyToken, isAdmin, UsuarioController.getRoles);

// Obtener todos los usuarios con su rol
router.get('/', verifyToken, isRole(['Administrador', 'Acopiador', 'Tecnico']), UsuarioController.getUsuarios);

// Crear un nuevo usuario genérico (o Socio si el rol es Socio)
router.post('/', verifyToken, isAdmin, UsuarioController.createUsuario);

// Obtener permisos lista
router.get('/permisos_lista', verifyToken, isAdmin, UsuarioController.getPermisosLista);

// Obtener permisos de usuario
router.get('/:id/permisos', verifyToken, isAdmin, UsuarioController.getUserPermisos);

// Actualizar rol del usuario
router.put('/:id/rol', verifyToken, isAdmin, UsuarioController.updateUserRol);

// Actualizar permisos del usuario
router.put('/:id/permisos', verifyToken, isAdmin, UsuarioController.updateUserPermisos);

export default router;

