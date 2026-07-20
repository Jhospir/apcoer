"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const usuarios_routes_1 = __importDefault(require("./routes/usuarios.routes"));
const acopio_routes_1 = __importDefault(require("./routes/acopio.routes"));
const trazabilidad_routes_1 = __importDefault(require("./routes/trazabilidad.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
const productos_routes_1 = __importDefault(require("./routes/productos.routes"));
const notificacion_routes_1 = __importDefault(require("./routes/notificacion.routes"));
const errorHandler_1 = require("./middlewares/errorHandler");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middlewares
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ limit: '10mb', extended: true }));
app.use('/uploads', express_1.default.static('uploads'));
// API Gateway / Rutas
app.use('/api/auth', auth_routes_1.default);
app.use('/api/usuarios', usuarios_routes_1.default);
app.use('/api/acopio', acopio_routes_1.default);
app.use('/api/trazabilidad', trazabilidad_routes_1.default);
app.use('/api/dashboard', dashboard_routes_1.default);
app.use('/api/productos', productos_routes_1.default);
app.use('/api/notificaciones', notificacion_routes_1.default);
// Ruta base
app.get('/', (req, res) => {
    res.json({ message: 'Bienvenido a la API de APCOER v2.0' });
});
// Middleware Global de Errores (debe ser el último)
app.use(errorHandler_1.errorHandler);
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});
