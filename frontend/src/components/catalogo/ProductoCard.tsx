import React from 'react';
import { Leaf, QrCode, Award, ShoppingCart } from 'lucide-react';

export interface Producto {
  id: number;
  nombre: string;
  precio_unitario: string | number;
  stock_kg: string | number;
  trazable: boolean;
  imagen: string;
  descripcion: string;
  organico: boolean;
  certificaciones: string[] | string;
  qr_lote: string;
  socios_count: number;
  parcelas_count: number;
}

interface ProductoCardProps {
  producto: Producto;
  onAuditoria: (id: number) => void;
  onComprar: (producto: Producto) => void;
}

const parseCertificaciones = (cert: string[] | string): string[] => {
  if (Array.isArray(cert)) return cert;
  if (typeof cert === 'string') {
    try {
      return JSON.parse(cert);
    } catch {
      return [cert];
    }
  }
  return [];
};

const resolveImageUrl = (url: string | null) => {
  if (!url) return '';
  if (url.startsWith('/uploads')) {
    return `http://localhost:5000${url}`;
  }
  return url;
};

const ProductoCard: React.FC<ProductoCardProps> = ({ producto, onAuditoria, onComprar }) => {
  const certificaciones = parseCertificaciones(producto.certificaciones);

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-primary-100/50 hover:shadow-[0_20px_50px_rgba(8,112,184,0.07)] hover:-translate-y-2 transition-all duration-300 group flex flex-col">
      {/* Imagen del Producto */}
      <div className="relative h-56 bg-gray-150 overflow-hidden">
        {producto.imagen ? (
          <img
            src={resolveImageUrl(producto.imagen)}
            alt={producto.nombre}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full bg-primary-100/30 flex items-center justify-center text-cacao">
            <ShoppingCart className="w-12 h-12" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-70"></div>

        {/* Badges de Calidad */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {producto.organico && (
            <span className="bg-green-500/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 shadow-md">
              <Leaf className="w-3 h-3" /> ORGÁNICO
            </span>
          )}
        </div>
        <div className="absolute top-4 right-4">
          {producto.trazable && (
            <span className="bg-blue-600/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 shadow-md">
              <QrCode className="w-3 h-3" /> TRAZABLE
            </span>
          )}
        </div>
      </div>

      {/* Contenido de la Tarjeta */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="mb-4">
          <h3 className="font-bold text-xl text-cacao mb-2 leading-tight group-hover:text-oro transition-colors">
            {producto.nombre}
          </h3>
          <p className="text-gray-500 text-xs leading-relaxed line-clamp-2">
            {producto.descripcion}
          </p>
        </div>

        {/* Certificaciones */}
        {certificaciones.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {certificaciones.map((cert) => (
              <span key={cert} className="bg-orange-50 text-orange-700 border border-orange-100 px-2 py-0.5 rounded-lg text-[10px] font-semibold flex items-center gap-0.5">
                <Award className="w-2.5 h-2.5" /> {cert}
              </span>
            ))}
          </div>
        )}

        {/* Datos del Lote */}
        <div className="bg-gray-50 rounded-2xl p-4 mb-5 border border-primary-50">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">Código Lote</span>
            <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{producto.qr_lote}</span>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="text-lg font-black text-cacao">{producto.socios_count || 0}</div>
              <div className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold">Socios</div>
            </div>
            <div className="w-px bg-gray-200"></div>
            <div className="flex-1">
              <div className="text-lg font-black text-cacao">{producto.parcelas_count || 0}</div>
              <div className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold">Parcelas</div>
            </div>
          </div>
        </div>

        <div className="mt-auto">
          {/* Precios y Stock */}
          <div className="flex justify-between items-end mb-5">
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Precio Unitario</p>
              <p className="text-2xl font-black text-green-600">
                Bs. {parseFloat(producto.precio_unitario.toString()).toFixed(2)} <span className="text-xs font-bold text-gray-400">/kg</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Stock</p>
              <p className="text-sm font-bold text-gray-800">
                {parseFloat(producto.stock_kg.toString()).toLocaleString('es-BO')} kg
              </p>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex gap-2">
            {producto.trazable && (
              <button
                onClick={() => onAuditoria(producto.id)}
                className="flex-1 bg-white text-cacao border border-gray-250 py-2.5 rounded-xl hover:border-cacao hover:bg-gray-50 font-bold transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" /> Auditoría
              </button>
            )}
            <button
              onClick={() => onComprar(producto)}
              className="flex-1 bg-oro text-white py-2.5 rounded-xl hover:bg-yellow-600 font-bold shadow-md shadow-oro/20 transition-all text-xs flex items-center justify-center gap-1 cursor-pointer"
            >
              Comprar Lote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductoCard;
