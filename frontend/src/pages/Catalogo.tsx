import { API_BASE_URL } from '../utils/api';
import React, { useState, useEffect } from 'react';
import { Leaf, Loader2 } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import ProductoCard from '../components/catalogo/ProductoCard';
import type { Producto } from '../components/catalogo/ProductoCard';
import TrazabilidadModal, { type TrazabilidadData } from '../components/catalogo/TrazabilidadModal';
import ComprarModal, { type ConfiguracionPago } from '../components/catalogo/ComprarModal';

const Catalogo = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedProducto, setSelectedProducto] = useState<Producto | null>(null);

  // Filtros de búsqueda
  const [soloOrganico, setSoloOrganico] = useState(false);
  const [soloTrazable, setSoloTrazable] = useState(false);

  // Modal de Trazabilidad / Auditoría
  const [showTrazabilidadModal, setShowTrazabilidadModal] = useState(false);
  const [trazabilidadData, setTrazabilidadData] = useState<TrazabilidadData | null>(null);
  const [isLoadingTrazabilidad, setIsLoadingTrazabilidad] = useState(false);
  const [errorTrazabilidad, setErrorTrazabilidad] = useState('');

  // Modal de Compra de Lote
  const [showComprarModal, setShowComprarModal] = useState(false);
  const [configPago, setConfigPago] = useState<ConfiguracionPago | null>(null);

  // Carga inicial del catálogo y configuración de pagos
  const fetchProductosAndConfig = async () => {
    try {
      setIsLoading(true);
      const resProd = await fetch(`${API_BASE_URL}/productos`);
      if (resProd.ok) {
        const dataProd = await resProd.json();
        setProductos(dataProd);
      }

      const resConfig = await fetch(`${API_BASE_URL}/productos/configuracion-pago`);
      if (resConfig.ok) {
        const dataConfig = await resConfig.json();
        setConfigPago(dataConfig);
      }
    } catch (error) {
      console.error('Error al cargar catálogo y configuraciones:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductosAndConfig();
  }, []);

  // Apertura de modales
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

  const handleOpenComprar = (producto: Producto) => {
    setSelectedProducto(producto);
    setShowComprarModal(true);
  };

  // Filtrado de productos en memoria
  const productosFiltrados = productos.filter((p) => {
    if (soloOrganico && !p.organico) return false;
    if (soloTrazable && !p.trazable) return false;
    return true;
  });

  return (
    <DashboardLayout title="Catálogo de Productos">
      {/* Filtros superiores */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 bg-white p-5 rounded-3xl border border-primary-100/50">
        <div className="flex items-center gap-2">
          <Leaf className="w-5 h-5 text-hoja" />
          <h3 className="font-bold text-gray-800 text-sm">Filtros de Catálogo</h3>
        </div>
        <div className="flex flex-wrap gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors text-xs font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={soloOrganico}
              onChange={(e) => setSoloOrganico(e.target.checked)}
              className="rounded text-hoja focus:ring-hoja w-4 h-4"
            />
            <span>100% Orgánico</span>
          </label>
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors text-xs font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={soloTrazable}
              onChange={(e) => setSoloTrazable(e.target.checked)}
              className="rounded text-hoja focus:ring-hoja w-4 h-4"
            />
            <span>Trazabilidad Disponible</span>
          </label>
        </div>
      </div>

      {/* Grid de Productos */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-primary-100/50 shadow-sm">
          <Loader2 className="animate-spin text-oro w-10 h-10 mb-3" />
          <p className="text-gray-500 font-medium">Cargando catálogo de productos...</p>
        </div>
      ) : productosFiltrados.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-primary-100/50 p-8 shadow-sm">
          <p className="text-gray-500 font-medium text-base">No se encontraron productos disponibles en el catálogo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {productosFiltrados.map((producto) => (
            <ProductoCard
              key={producto.id}
              producto={producto}
              onAuditoria={handleOpenTrazabilidad}
              onComprar={handleOpenComprar}
            />
          ))}
        </div>
      )}

      {/* Modal de Trazabilidad (Auditoría) */}
      <TrazabilidadModal
        isOpen={showTrazabilidadModal}
        onClose={() => setShowTrazabilidadModal(false)}
        isLoading={isLoadingTrazabilidad}
        error={errorTrazabilidad}
        data={trazabilidadData}
      />

      {/* Modal de Compra de Lote */}
      <ComprarModal
        isOpen={showComprarModal}
        onClose={() => setShowComprarModal(false)}
        producto={selectedProducto}
        configPago={configPago}
        onPurchaseSuccess={fetchProductosAndConfig}
      />
    </DashboardLayout>
  );
};

export default Catalogo;
