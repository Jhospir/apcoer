-- Activar extensión para geolocalización (PostGIS)
CREATE EXTENSION IF NOT EXISTS postgis;
-- Activar extensión para encriptar contraseñas
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. rol(id, nombre) - Valores: Administrador, Socio, Tecnico, Acopiador, Cliente
CREATE TABLE IF NOT EXISTS rol (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL
);

-- 1. usuario(id, nombre, email, password_hash, rol_id)
CREATE TABLE IF NOT EXISTS usuario (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    ci VARCHAR(20) UNIQUE,
    telefono VARCHAR(20),
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol_id INTEGER REFERENCES rol(id) ON DELETE RESTRICT
);

-- 3. socio(id, usuario_id, sindicato, fecha_ingreso)
CREATE TABLE IF NOT EXISTS socio (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER UNIQUE REFERENCES usuario(id) ON DELETE CASCADE,
    sindicato VARCHAR(100),
    fecha_ingreso DATE DEFAULT CURRENT_DATE
);

-- 4. parcela(id, socio_id, codigo, geolocalizacion GEOGRAPHY, hectareas, estado_organico, variedad, anio_plantacion, etapa)
CREATE TABLE IF NOT EXISTS parcela (
    id SERIAL PRIMARY KEY,
    socio_id INTEGER REFERENCES socio(id) ON DELETE CASCADE,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    geolocalizacion GEOGRAPHY(Point, 4326),
    hectareas DECIMAL(10, 2),
    estado_organico BOOLEAN DEFAULT true,
    variedad VARCHAR(100) DEFAULT 'Cacao Criollo',
    anio_plantacion INTEGER DEFAULT 2024,
    etapa VARCHAR(100) DEFAULT 'Desarrollo vegetativo'
);

-- 8. producto(id, nombre, precio_unitario, stock_kg, trazabilidad_disponible)
CREATE TABLE IF NOT EXISTS producto (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    stock_kg DECIMAL(10, 2) DEFAULT 0,
    trazabilidad_disponible BOOLEAN DEFAULT true,
    imagen_url TEXT,
    descripcion TEXT,
    organico BOOLEAN DEFAULT true,
    certificaciones JSONB DEFAULT '[]',
    qr_lote VARCHAR(100),
    socios_count INTEGER DEFAULT 0,
    parcelas_count INTEGER DEFAULT 0
);

-- 5. entrega(id, socio_id, acopiador_id, parcela_id, fecha_entrega, peso_kg, calidad, codigo_qr, tipo_cacao, precio_compra, total_pago, producto_id)
CREATE TABLE IF NOT EXISTS entrega (
    id SERIAL PRIMARY KEY,
    socio_id INTEGER REFERENCES socio(id) ON DELETE RESTRICT,
    acopiador_id INTEGER REFERENCES usuario(id) ON DELETE RESTRICT,
    parcela_id INTEGER REFERENCES parcela(id) ON DELETE RESTRICT,
    fecha_entrega TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    peso_kg DECIMAL(10, 2) NOT NULL,
    calidad VARCHAR(50),
    codigo_qr VARCHAR(255) UNIQUE,
    tipo_cacao VARCHAR(50) DEFAULT 'Grano',
    precio_compra DECIMAL(10, 2) DEFAULT 0,
    total_pago DECIMAL(10, 2) DEFAULT 0,
    producto_id INTEGER REFERENCES producto(id) ON DELETE SET NULL
);

-- 6. trazabilidad(id, entrega_id, parcela_id, estado_organico, certificacion_id)
CREATE TABLE IF NOT EXISTS trazabilidad (
    id SERIAL PRIMARY KEY,
    entrega_id INTEGER UNIQUE REFERENCES entrega(id) ON DELETE CASCADE,
    parcela_id INTEGER REFERENCES parcela(id) ON DELETE RESTRICT,
    estado_organico BOOLEAN DEFAULT true,
    certificacion_id VARCHAR(100)
);

-- 7. insumo_organico(id, trazabilidad_id, nombre, fecha_aplicacion, tecnico_id)
CREATE TABLE IF NOT EXISTS insumo_organico (
    id SERIAL PRIMARY KEY,
    trazabilidad_id INTEGER REFERENCES trazabilidad(id) ON DELETE CASCADE,
    nombre VARCHAR(100) NOT NULL,
    fecha_aplicacion DATE NOT NULL,
    tecnico_id INTEGER REFERENCES usuario(id) ON DELETE RESTRICT
);



-- 9. orden(id, cliente_id, fecha_orden, estado, total)
CREATE TABLE IF NOT EXISTS orden (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES usuario(id) ON DELETE RESTRICT,
    producto_id INTEGER REFERENCES producto(id) ON DELETE SET NULL,
    cantidad_kg DECIMAL(10, 2) DEFAULT 0,
    direccion_entrega VARCHAR(255) DEFAULT '',
    forma_pago VARCHAR(100) DEFAULT '',
    comprobante_url TEXT DEFAULT '',
    fecha_orden TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(50) DEFAULT 'PENDIENTE',
    total DECIMAL(10, 2) NOT NULL
);

-- SEED DATA (Datos Iniciales)
INSERT INTO rol (nombre) VALUES 
('Administrador'), 
('Socio'), 
('Tecnico'), 
('Acopiador'), 
('Cliente')
ON CONFLICT (nombre) DO NOTHING;

-- Insertar usuario administrador por defecto: 
-- email: josechoque10199@gmail.com
-- password: jose#1243
INSERT INTO usuario (nombre, email, password_hash, rol_id)
SELECT 
    'Jose Luis Choque', 
    'josechoque10199@gmail.com', 
    crypt('jose#1243', gen_salt('bf')),
    (SELECT id FROM rol WHERE nombre = 'Administrador')
WHERE NOT EXISTS (
    SELECT 1 FROM usuario WHERE email = 'josechoque10199@gmail.com'
);

-- 10. configuracion_pago
CREATE TABLE IF NOT EXISTS configuracion_pago (
    id SERIAL PRIMARY KEY,
    banco_detalles TEXT DEFAULT '',
    qr_pago_url TEXT DEFAULT '',
    usdt_binance_address TEXT DEFAULT '',
    usdt_binance_qr TEXT DEFAULT '',
    usdt_bitget_address TEXT DEFAULT '',
    usdt_bitget_qr TEXT DEFAULT '',
    usdt_bybit_address TEXT DEFAULT '',
    usdt_bybit_qr TEXT DEFAULT ''
);

INSERT INTO configuracion_pago (id, banco_detalles, usdt_binance_address, usdt_bitget_address, usdt_bybit_address)
VALUES (
  1, 
  'Banco Unión\nTitular: APCOER SRL\nCuenta: 100000456123\nTipo: Corriente', 
  '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', 
  '0x1234567890abcdef1234567890abcdef12345678', 
  '0xabcdef1234567890abcdef1234567890abcdef'
)
ON CONFLICT (id) DO NOTHING;

-- 11. notificacion
CREATE TABLE IF NOT EXISTS notificacion (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuario(id) ON DELETE CASCADE,
    titulo VARCHAR(255) NOT NULL,
    mensaje TEXT NOT NULL,
    tipo VARCHAR(50) DEFAULT 'COMPRA_PENDIENTE',
    leido BOOLEAN DEFAULT false,
    link VARCHAR(255) DEFAULT '/dashboard/admin/ordenes',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

