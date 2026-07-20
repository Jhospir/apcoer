import React from 'react';
import { Leaf, QrCode, Award } from 'lucide-react';
import type { Producto } from '../catalogo/ProductoCard';

interface ProductoCardPublicoProps {
  producto: Producto;
  onAuditoria: (id: number) => void;
  onComprar: (producto: Producto) => void;
}

const resolveImageUrl = (url: string | null) => {
  if (!url) return '';
  if (url.startsWith('/uploads')) {
    return `http://localhost:5000${url}`;
  }
  return url;
};

const ProductoCardPublico: React.FC<ProductoCardPublicoProps> = ({
  producto,
  onAuditoria,
  onComprar
}) => {
  const certificacionesParsed = Array.isArray(producto.certificaciones)
    ? producto.certificaciones
    : typeof producto.certificaciones === 'string'
      ? JSON.parse(producto.certificaciones)
      : [];

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-[0_20px_50px_rgba(8,112,184,0.07)] hover:-translate-y-2 transition-all duration-300 group flex flex-col">
      {/* Imagen & Badges */}
      <div className="relative h-64 bg-gray-150 overflow-hidden">
        <img
          src={resolveImageUrl(producto.imagen)}
          alt={producto.nombre}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80"></div>

        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {producto.organico && (
            <span className="bg-green-500/90 backdrop-blur-sm text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg">
              <Leaf className="w-3.5 h-3.5" /> 100% ORGÁNICO
            </span>
          )}
        </div>
        <div className="absolute top-4 right-4">
          {producto.trazable && (
            <span className="bg-blue-600/90 backdrop-blur-sm text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg">
              <QrCode className="w-3.5 h-3.5" /> LOTE TRAZABLE
            </span>
          )}
        </div>
      </div>

      {/* Contenido Card */}
      <div className="p-8 flex-1 flex flex-col">
        <div className="mb-4">
          <h3 className="font-bold text-2xl text-cacao mb-2 leading-tight group-hover:text-oro transition-colors">
            {producto.nombre}
          </h3>
          <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">
            {producto.descripcion}
          </p>
        </div>

        {/* Certificaciones */}
        <div className="flex flex-wrap gap-2 mb-6">
          {certificacionesParsed.map((cert: string) => (
            <span key={cert} className="bg-orange-50 text-orange-700 border border-orange-100 px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
              <Award className="w-3 h-3" /> {cert}
            </span>
          ))}
        </div>

        {/* Stats de Trazabilidad */}
        <div className="bg-gray-50 rounded-2xl p-4 mb-6 border border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">Código Lote QR</span>
            <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{producto.qr_lote}</span>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="text-xl font-black text-cacao">{producto.socios_count || 0}</div>
              <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Socios Productores</div>
            </div>
            <div className="w-px bg-gray-200"></div>
            <div className="flex-1">
              <div className="text-xl font-black text-cacao">{producto.parcelas_count || 0}</div>
              <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Parcelas Auditadas</div>
            </div>
          </div>
        </div>

        <div className="mt-auto">
          {/* Precio y CTA */}
          <div className="flex justify-between items-end mb-6">
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Precio Mayorista</p>
              <p className="text-4xl font-black text-green-600 flex items-baseline gap-1">
                Bs. {parseFloat(producto.precio_unitario.toString()).toFixed(2)} <span className="text-xs font-bold text-gray-400">/kg</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Stock Disponible</p>
              <p className="text-lg font-bold text-gray-800">
                {parseFloat(producto.stock_kg.toString()).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => onAuditoria(producto.id)}
              className="flex-1 bg-white text-cacao border-2 border-gray-100 py-3 rounded-xl hover:border-cacao hover:bg-gray-50 font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <QrCode className="w-4 h-4" /> Trazabilidad
            </button>
            <button
              onClick={() => onComprar(producto)}
              className="flex-1 bg-oro text-white py-3 rounded-xl hover:bg-yellow-600 font-bold shadow-lg shadow-oro/30 transition-all cursor-pointer"
            >
              Comprar Lote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductoCardPublico;
