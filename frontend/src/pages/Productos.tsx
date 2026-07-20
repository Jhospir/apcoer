import { API_BASE_URL } from '../utils/api';
import React, { useState, useEffect } from 'react';
import { QrCode, Leaf, Search, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ProductoCardPublico from '../components/productos/ProductoCardPublico';
import TrazabilidadModal, { type TrazabilidadData } from '../components/catalogo/TrazabilidadModal';
import ComprarModalSimple from '../components/productos/ComprarModalSimple';
import type { Producto } from '../components/catalogo/ProductoCard';

const Productos = () => {
  const { user } = useAuth();

  const [busquedaQR, setBusquedaQR] = useState('');
  const [productos, setProductos] = useState<Producto[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filtros
  const [soloOrganico, setSoloOrganico] = useState(false);
  const [soloTrazable, setSoloTrazable] = useState(false);

  // Modal Trazabilidad / Auditoría
  const [showTrazabilidadModal, setShowTrazabilidadModal] = useState(false);
  const [trazabilidadData, setTrazabilidadData] = useState<TrazabilidadData | null>(null);
  const [isLoadingTrazabilidad, setIsLoadingTrazabilidad] = useState(false);
  const [errorTrazabilidad, setErrorTrazabilidad] = useState('');

  // Modal Compra
  const [showComprarModal, setShowComprarModal] = useState(false);
  const [selectedProducto, setSelectedProducto] = useState<Producto | null>(null);

  useEffect(() => {
    fetchProductos();
  }, []);

  const fetchProductos = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/productos`);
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

  const handleOpenTrazabilidad = async (productoId: number) => {
    setIsLoadingTrazabilidad(true);
    setErrorTrazabilidad('');
    setTrazabilidadData(null);
    setShowTrazabilidadModal(true);

    try {
      const response = await fetch(`${API_BASE_URL}/productos/${productoId}/trazabilidad`);
      if (response.ok) {
        const data = await response.json();
        setTrazabilidadData(data);
      } else {
        setErrorTrazabilidad('No se pudo encontrar los datos de trazabilidad para este lote.');
      }
    } catch (err) {
      console.error(err);
      setErrorTrazabilidad('Error al conectar con el servidor.');
    } finally {
      setIsLoadingTrazabilidad(false);
    }
  };

  const handleBuscarQR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!busquedaQR.trim()) return;

    setIsLoadingTrazabilidad(true);
    setErrorTrazabilidad('');
    setTrazabilidadData(null);
    setShowTrazabilidadModal(true);

    try {
      const qrResponse = await fetch(`${API_BASE_URL}/productos/qr/${encodeURIComponent(busquedaQR.trim())}`);
      if (qrResponse.ok) {
        const qrData = await qrResponse.json();
        const response = await fetch(`${API_BASE_URL}/productos/${qrData.id}/trazabilidad`);
        if (response.ok) {
          const data = await response.json();
          setTrazabilidadData(data);
        } else {
          setErrorTrazabilidad('No se pudo recuperar los detalles del lote.');
        }
      } else {
        setErrorTrazabilidad(`El código de lote "${busquedaQR}" no existe o no tiene trazabilidad registrada.`);
      }
    } catch (err) {
      console.error(err);
      setErrorTrazabilidad('Error de red al consultar el código de lote.');
    } finally {
      setIsLoadingTrazabilidad(false);
    }
  };

  const handleOpenComprar = (producto: Producto) => {
    setSelectedProducto(producto);
    setShowComprarModal(true);
  };

  const productosFiltrados = productos.filter((p) => {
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
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cacao to-transparent"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 drop-shadow-lg tracking-tight">
            Catálogo Orgánico <span className="text-oro">Premium</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-200 max-w-3xl mx-auto font-light leading-relaxed mb-10">
            Descubre el cacao boliviano más fino. Cada grano de nuestro catálogo está respaldado por
            tecnología de trazabilidad satelital y certificación orgánica. Conoce el origen exacto de tu chocolate.
          </p>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-16 relative z-10 w-full">
        {/* Barra de búsqueda y filtros */}
        <div className="bg-white/85 backdrop-blur-xl p-6 md:p-8 rounded-3xl shadow-xl border border-white/50 mb-12">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            {/* Buscador por QR */}
            <form onSubmit={handleBuscarQR} className="w-full lg:w-1/2">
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
                    className="w-full pl-12 pr-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all font-mono"
                    value={busquedaQR}
                    onChange={(e) => setBusquedaQR(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="bg-cacao text-white px-8 py-3 rounded-xl hover:bg-opacity-95 font-semibold shadow-md shadow-cacao/20 transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer text-sm"
                >
                  Buscar Lote <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Filtros */}
            <div className="w-full lg:w-auto flex flex-wrap items-center gap-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={soloOrganico}
                  onChange={(e) => setSoloOrganico(e.target.checked)}
                  className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
                />
                <div className="flex items-center gap-1.5 text-gray-700 group-hover:text-green-700 font-medium transition-colors text-sm">
                  <Leaf className="w-5 h-5 text-green-500" /> Orgánico Certificado
                </div>
              </label>

              <div className="w-px h-8 bg-gray-200 hidden sm:block"></div>

              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={soloTrazable}
                  onChange={(e) => setSoloTrazable(e.target.checked)}
                  className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <div className="flex items-center gap-1.5 text-gray-700 group-hover:text-blue-700 font-medium transition-colors text-sm">
                  <ShieldCheck className="w-5 h-5 text-blue-500" /> Trazabilidad Completa
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Grid de productos */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-oro"></div>
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
            <p className="text-gray-500 font-medium text-lg">No se encontraron productos con los filtros seleccionados.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {productosFiltrados.map((producto) => (
              <ProductoCardPublico
                key={producto.id}
                producto={producto}
                onAuditoria={handleOpenTrazabilidad}
                onComprar={handleOpenComprar}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal de Trazabilidad */}
      <TrazabilidadModal
        isOpen={showTrazabilidadModal}
        onClose={() => setShowTrazabilidadModal(false)}
        isLoading={isLoadingTrazabilidad}
        error={errorTrazabilidad}
        data={trazabilidadData}
      />

      {/* Modal de Compra */}
      <ComprarModalSimple
        isOpen={showComprarModal}
        onClose={() => setShowComprarModal(false)}
        producto={selectedProducto}
        user={user}
        onPurchaseSuccess={fetchProductos}
      />
    </div>
  );
};

export default Productos;
