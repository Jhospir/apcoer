"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const router = (0, express_1.Router)();
const secret = process.env.JWT_SECRET || 'supersecretjwtkey_apcoer_v2';
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        res.status(400).json({ error: 'Email y contraseña son obligatorios' });
        return;
    }
    try {
        // Usar pgcrypto para verificar la contraseña
        // La consulta verifica si el hash almacenado coincide con el hash generado con la contraseña ingresada
        const result = await db_1.pool.query(`SELECT u.id, u.nombre, u.email, r.nombre as rol 
       FROM usuario u 
       JOIN rol r ON u.rol_id = r.id 
       WHERE u.email = $1 AND u.password_hash = crypt($2, u.password_hash)`, [email, password]);
        if (result.rows.length === 0) {
            res.status(401).json({ error: 'Credenciales inválidas' });
            return;
        }
        const user = result.rows[0];
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, rol: user.rol }, secret, { expiresIn: '24h' });
        res.json({
            message: 'Inicio de sesión exitoso',
            token,
            user: {
                id: user.id,
                nombre: user.nombre,
                email: user.email,
                rol: user.rol
            }
        });
    }
    catch (error) {
        console.error('Error en el login:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
});
exports.default = router;
