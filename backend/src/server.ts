import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import usuariosRoutes from './routes/usuarios.routes';
import acopioRoutes from './routes/acopio.routes';
import trazabilidadRoutes from './routes/trazabilidad.routes';
import dashboardRoutes from './routes/dashboard.routes';
import productosRoutes from './routes/productos.routes';
import notificacionRoutes from './routes/notificacion.routes';
import { errorHandler } from './middlewares/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use('/uploads', express.static('uploads'));

// API Gateway / Rutas
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/acopio', acopioRoutes);
app.use('/api/trazabilidad', trazabilidadRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/notificaciones', notificacionRoutes);


// Ruta base
app.get('/', (req, res) => {
  res.json({ message: 'Bienvenido a la API de APCOER v2.0' });
});

// Middleware Global de Errores (debe ser el último)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});

