import React, { useState, useEffect } from 'react';
import { QrCode, MapPin, ShieldCheck, Leaf, Search, ArrowRight, Award } from 'lucide-react';

interface Producto {
  id: number;
  nombre: string;
  precio_unitario: string;
  stock_kg: string;
  trazable: boolean;
  imagen: string;
  descripcion: string;
  organico: boolean;
  certificaciones: string[];
  qr_lote: string;
  socios_count: number;
  parcelas_count: number;
}

const Productos = () => {
  const [busquedaQR, setBusquedaQR] = useState('');
  const [productos, setProductos] = useState<Producto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filtros
  const [soloOrganico, setSoloOrganico] = useState(true);
  const [soloTrazable, setSoloTrazable] = useState(true);

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/productos');
        if (response.ok) {
          const data = await response.json();
          setProductos(data);
        }
      } catch (error) {
        console.error('Error fetching productos:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProductos();
  }, []);

  const productosFiltrados = productos.filter(p => {
    if (soloOrganico && !p.organico) return false;
    if (soloTrazable && !p.trazable) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">

      {/* HERO SECTION */}
      <div className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-cacao">
        <div className="absolute inset-0">
          <img
            src="https://i.postimg.cc/59gkxvcP/cacao-Premiun.png"
            alt="Cacao Background"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cacao to-transparent"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 drop-shadow-lg tracking-tight">
            Catálogo Orgánico <span className="text-oro">Premium</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-200 max-w-3xl mx-auto font-light leading-relaxed mb-10">
            Descubre el cacao boliviano más fino. Cada grano de nuestro catálogo está respaldado por
            tecnología blockchain y trazabilidad satelital. Conoce el origen exacto de tu chocolate.
          </p>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-16 relative z-10 w-full">

        {/* 1. BARRA DE BÚSQUEDA Y FILTROS (GLASSMORPHISM) */}
        <div className="bg-white/80 backdrop-blur-xl p-6 md:p-8 rounded-3xl shadow-xl border border-white/50 mb-12">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">

            {/* Buscador por QR - Diferencial APCOER */}
            <div className="w-full lg:w-1/2">
              <label className="block text-sm font-bold text-cacao mb-3 flex items-center gap-2">
                <QrCode className="w-5 h-5 text-oro" />
                Verificación de Trazabilidad por Lote
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Ej. APCOER-2026-L15"
                    className="w-full pl-12 pr-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all"
                    value={busquedaQR}
                    onChange={(e) => setBusquedaQR(e.target.value)}
                  />
                </div>
                <button className="bg-cacao text-white px-8 py-3 rounded-xl hover:bg-opacity-90 font-semibold shadow-md shadow-cacao/20 transition-all flex items-center justify-center gap-2 whitespace-nowrap">
                  Escanear Lote <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Filtros */}
            <div className="w-full lg:w-auto flex flex-wrap items-center gap-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    checked={soloOrganico}
                    onChange={e => setSoloOrganico(e.target.checked)}
                    className="peer w-6 h-6 border-2 border-gray-300 rounded-md text-green-600 focus:ring-green-500 cursor-pointer transition-all"
                  />
                </div>
                <div className="flex items-center gap-1.5 text-gray-700 group-hover:text-green-700 font-medium transition-colors">
                  <Leaf className="w-5 h-5 text-green-500" /> Orgánico Certificado
                </div>
              </label>

              <div className="w-px h-8 bg-gray-200 hidden sm:block"></div>

              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    checked={soloTrazable}
                    onChange={e => setSoloTrazable(e.target.checked)}
                    className="peer w-6 h-6 border-2 border-gray-300 rounded-md text-blue-600 focus:ring-blue-500 cursor-pointer transition-all"
                  />
                </div>
                <div className="flex items-center gap-1.5 text-gray-700 group-hover:text-blue-700 font-medium transition-colors">
                  <ShieldCheck className="w-5 h-5 text-blue-500" /> Trazabilidad Completa
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* 2. GRID DE PRODUCTOS DINÁMICO */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-oro"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {productosFiltrados.map((producto) => (
              <div key={producto.id} className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:shadow-[0_20px_50px_rgba(8,112,184,0.07)] hover:-translate-y-2 transition-all duration-300 group flex flex-col">

                {/* Imagen & Badges */}
                <div className="relative h-64 bg-gray-100 overflow-hidden">
                  <img
                    src={producto.imagen}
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

                  {/* Certificaciones y Specs */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {producto.certificaciones.map(cert => (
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
                        <div className="text-xl font-black text-cacao">{producto.socios_count}</div>
                        <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Socios Productores</div>
                      </div>
                      <div className="w-px bg-gray-200"></div>
                      <div className="flex-1">
                        <div className="text-xl font-black text-cacao">{producto.parcelas_count}</div>
                        <div className="text-[10px] text-gray-500 uppercase tracking-wider font-semibold">Parcelas Auditadas</div>
                      </div>
                    </div>
                  </div>

                  {/* Spacer to push pricing to bottom */}
                  <div className="mt-auto">
                    {/* Precio y CTA */}
                    <div className="flex justify-between items-end mb-6">
                      <div>
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Precio Mayorista</p>
                        <p className="text-4xl font-black text-green-600 flex items-baseline gap-1">
                          {producto.precio_unitario} <span className="text-sm font-bold text-gray-500">BOB/kg</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Stock Disponible</p>
                        <p className="text-lg font-bold text-gray-800">{producto.stock_kg} kg</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button className="flex-1 bg-white text-cacao border-2 border-gray-100 py-3 rounded-xl hover:border-cacao hover:bg-gray-50 font-bold transition-all flex items-center justify-center gap-2">
                        <QrCode className="w-4 h-4" /> Trazabilidad
                      </button>
                      <button className="flex-1 bg-oro text-white py-3 rounded-xl hover:bg-yellow-600 font-bold shadow-lg shadow-oro/30 transition-all">
                        Comprar Lote
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Productos;
