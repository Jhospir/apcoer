"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const auth_model_1 = require("../models/auth.model");
const errors_1 = require("../utils/errors");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const secret = process.env.JWT_SECRET || 'supersecretjwtkey_apcoer_v2';
class AuthController {
    static login = (0, errors_1.catchAsync)(async (req, res) => {
        const { email, password } = req.body;
        if (!email || !password) {
            throw new errors_1.BadRequestError('Email y contraseña son obligatorios');
        }
        const user = await auth_model_1.AuthModel.verifyCredentials(email, password);
        if (!user) {
            throw new errors_1.UnauthorizedError('Credenciales inválidas');
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, nombre: user.nombre, email: user.email, rol: user.rol }, secret, { expiresIn: '24h' });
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
    static updatePerfil = (0, errors_1.catchAsync)(async (req, res) => {
        const userId = req.user?.id;
        const { nombre, email, password, ci, telefono, foto_perfil } = req.body;
        if (!userId) {
            throw new errors_1.UnauthorizedError('No autorizado');
        }
        if (email) {
            const emailExists = await auth_model_1.AuthModel.checkEmailExists(email, userId);
            if (emailExists) {
                throw new errors_1.BadRequestError('El correo electrónico ya está registrado por otro usuario');
            }
        }
        if (ci) {
            const ciExists = await auth_model_1.AuthModel.checkCIExists(ci, userId);
            if (ciExists) {
                throw new errors_1.BadRequestError('El CI ya está registrado por otro usuario');
            }
        }
        await auth_model_1.AuthModel.updateUserProfile(userId, {
            nombre,
            email,
            ci,
            telefono,
            foto_perfil,
            password
        });
        const updatedUser = await auth_model_1.AuthModel.getUserById(userId);
        if (!updatedUser) {
            throw new errors_1.NotFoundError('Usuario no encontrado tras actualización');
        }
        const token = jsonwebtoken_1.default.sign({ id: updatedUser.id, email: updatedUser.email, rol: updatedUser.rol }, secret, { expiresIn: '24h' });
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
    static register = (0, errors_1.catchAsync)(async (req, res) => {
        const { nombre, email, password, ci, telefono } = req.body;
        if (!nombre || !email || !password) {
            throw new errors_1.BadRequestError('Nombre, email y contraseña son obligatorios');
        }
        const emailExists = await auth_model_1.AuthModel.checkEmailExists(email);
        if (emailExists) {
            throw new errors_1.BadRequestError('El correo electrónico ya está registrado');
        }
        const rolClienteId = await auth_model_1.AuthModel.getRoleIdByName('Cliente');
        if (!rolClienteId) {
            throw new errors_2.AppError('El rol Cliente no está configurado en el sistema', 500);
        }
        const newUser = await auth_model_1.AuthModel.registerClientUser({
            nombre,
            email,
            passwordPlain: password,
            rolId: rolClienteId,
            ci,
            telefono
        });
        const token = jsonwebtoken_1.default.sign({ id: newUser.id, email: newUser.email, rol: 'Cliente' }, secret, { expiresIn: '24h' });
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
exports.AuthController = AuthController;
// Import AppError dynamically to handle general error inside register
const errors_2 = require("../utils/errors");
