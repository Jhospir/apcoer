"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isCliente = exports.isAcopiador = exports.isTecnico = exports.isSocio = exports.isAdmin = exports.isRole = exports.verifyToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const secret = process.env.JWT_SECRET || 'supersecretjwtkey_apcoer_v2';
// Verifica que el token JWT sea válido
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1]; // Formato: Bearer <token>
    if (!token) {
        res.status(403).json({ error: 'No se proporcionó un token' });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        req.user = decoded;
        next();
    }
    catch (error) {
        res.status(401).json({ error: 'No autorizado / Token expirado o inválido' });
    }
};
exports.verifyToken = verifyToken;
// Middlewares para verificar roles específicos
const isRole = (roles) => {
    return (req, res, next) => {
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
exports.isRole = isRole;
exports.isAdmin = (0, exports.isRole)(['Administrador']);
exports.isSocio = (0, exports.isRole)(['Socio']);
exports.isTecnico = (0, exports.isRole)(['Tecnico']);
exports.isAcopiador = (0, exports.isRole)(['Acopiador']);
exports.isCliente = (0, exports.isRole)(['Cliente']);
