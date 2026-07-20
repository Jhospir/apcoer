"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authJWT_1 = require("../middlewares/authJWT");
const usuario_controller_1 = require("../controllers/usuario.controller");
const router = (0, express_1.Router)();
// RF-01: Registro de Socio
router.post('/socios', authJWT_1.verifyToken, authJWT_1.isAdmin, usuario_controller_1.UsuarioController.createSocio);
// Obtener lista de todos los socios
router.get('/socios', authJWT_1.verifyToken, (0, authJWT_1.isRole)(['Administrador', 'Tecnico']), usuario_controller_1.UsuarioController.getSocios);
// Obtener todos los roles
router.get('/roles', authJWT_1.verifyToken, authJWT_1.isAdmin, usuario_controller_1.UsuarioController.getRoles);
// Obtener todos los usuarios con su rol
router.get('/', authJWT_1.verifyToken, (0, authJWT_1.isRole)(['Administrador', 'Acopiador', 'Tecnico']), usuario_controller_1.UsuarioController.getUsuarios);
// Crear un nuevo usuario genérico (o Socio si el rol es Socio)
router.post('/', authJWT_1.verifyToken, authJWT_1.isAdmin, usuario_controller_1.UsuarioController.createUsuario);
// Obtener permisos lista
router.get('/permisos_lista', authJWT_1.verifyToken, authJWT_1.isAdmin, usuario_controller_1.UsuarioController.getPermisosLista);
// Obtener permisos de usuario
router.get('/:id/permisos', authJWT_1.verifyToken, authJWT_1.isAdmin, usuario_controller_1.UsuarioController.getUserPermisos);
// Actualizar rol del usuario
router.put('/:id/rol', authJWT_1.verifyToken, authJWT_1.isAdmin, usuario_controller_1.UsuarioController.updateUserRol);
// Actualizar permisos del usuario
router.put('/:id/permisos', authJWT_1.verifyToken, authJWT_1.isAdmin, usuario_controller_1.UsuarioController.updateUserPermisos);
exports.default = router;
