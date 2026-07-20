"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsuarioController = void 0;
const usuario_model_1 = require("../models/usuario.model");
const errors_1 = require("../utils/errors");
class UsuarioController {
    static createSocio = (0, errors_1.catchAsync)(async (req, res) => {
        const { nombre, ci, telefono, email, password, sindicato } = req.body;
        if (!nombre || !email || !password || !sindicato) {
            throw new errors_1.BadRequestError('Nombre, email, password y sindicato son requeridos');
        }
        const socio = await usuario_model_1.UsuarioModel.createSocioTransaction({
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
    static getSocios = (0, errors_1.catchAsync)(async (req, res) => {
        const socios = await usuario_model_1.UsuarioModel.getAllSocios();
        res.json(socios);
    });
    static getRoles = (0, errors_1.catchAsync)(async (req, res) => {
        const roles = await usuario_model_1.UsuarioModel.getAllRoles();
        res.json(roles);
    });
    static getUsuarios = (0, errors_1.catchAsync)(async (req, res) => {
        const usuarios = await usuario_model_1.UsuarioModel.getAllUsuarios();
        res.json(usuarios);
    });
    static createUsuario = (0, errors_1.catchAsync)(async (req, res) => {
        const { nombre, ci, telefono, email, password, rol_id, sindicato, fecha_ingreso } = req.body;
        if (!nombre || !email || !password || !rol_id) {
            throw new errors_1.BadRequestError('Nombre, email, password y rol son requeridos');
        }
        const usuario = await usuario_model_1.UsuarioModel.createUsuarioGeneric({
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
    static getPermisosLista = (0, errors_1.catchAsync)(async (req, res) => {
        const permisos = await usuario_model_1.UsuarioModel.getAllPermisos();
        res.json(permisos);
    });
    static getUserPermisos = (0, errors_1.catchAsync)(async (req, res) => {
        const userId = Number(req.params.id);
        const permisos = await usuario_model_1.UsuarioModel.getUserPermisos(userId);
        res.json(permisos);
    });
    static updateUserRol = (0, errors_1.catchAsync)(async (req, res) => {
        const { rol_id, sindicato, fecha_ingreso } = req.body;
        const userId = Number(req.params.id);
        if (!rol_id) {
            throw new errors_1.BadRequestError('rol_id es requerido');
        }
        await usuario_model_1.UsuarioModel.updateUserRol(userId, Number(rol_id), { sindicato, fecha_ingreso });
        res.json({ message: 'Rol actualizado exitosamente' });
    });
    static updateUserPermisos = (0, errors_1.catchAsync)(async (req, res) => {
        const { permisos } = req.body;
        const userId = Number(req.params.id);
        if (!Array.isArray(permisos)) {
            throw new errors_1.BadRequestError('Permisos debe ser un array de IDs');
        }
        await usuario_model_1.UsuarioModel.updateUserPermisos(userId, permisos.map(Number));
        res.json({ message: 'Permisos actualizados exitosamente' });
    });
}
exports.UsuarioController = UsuarioController;
