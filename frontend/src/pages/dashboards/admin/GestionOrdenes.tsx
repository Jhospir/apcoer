import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { ShoppingCart, Landmark, FileText, RefreshCw } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';
import OrdenDetallePanel, { type Orden } from '../../../components/admin/OrdenDetallePanel';
import ConfiguracionPagosForm from '../../../components/admin/ConfiguracionPagosForm';
import type { ConfiguracionPago } from '../../../components/catalogo/ComprarModal';

const ESTADOS = [
  { value: 'PENDIENTE', label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { value: 'APROBADO', label: 'Aprobado', color: 'bg-green-100 text-green-800 border-green-200' },
  { value: 'ENVIADO', label: 'Enviado', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'ENTREGADO', label: 'Entregado', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { value: 'CANCELADO', label: 'Cancelado', color: 'bg-red-100 text-red-800 border-red-200' }
];

const GestionOrdenes = () => {
  const [activeTab, setActiveTab] = useState<'ORDENES' | 'PAGOS'>('ORDENES');
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [filter, setFilter] = useState<string>('TODOS');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [selectedOrden, setSelectedOrden] = useState<Orden | null>(null);
  const [isUpdating, setIsUpdating] = useState<number | null>(null);

  // Estado de configuración de pagos
  const [configPago, setConfigPago] = useState<ConfiguracionPago | null>(null);

  const fetchOrdenes = async () => {
    try {
      setIsLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/productos/ordenes`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setOrdenes(data);
        if (selectedOrden) {
          const updated = data.find((o: Orden) => o.id === selectedOrden.id);
          if (updated) {
            setSelectedOrden(updated);
          }
        }
      } else {
        setError('Error al obtener la lista de órdenes.');
      }
    } catch (err) {
      console.error(err);
      setError('Error de conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchConfigPago = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/productos/configuracion-pago`);
      if (response.ok) {
        const data = await response.json();
        setConfigPago(data);
      }
    } catch (err) {
      console.error('Error al cargar configuración de pagos:', err);
    }
  };

  useEffect(() => {
    fetchOrdenes();
    fetchConfigPago();
  }, []);

  const handleUpdateStatus = async (ordenId: number, nuevoEstado: string) => {
    setIsUpdating(ordenId);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/productos/ordenes/${ordenId}/estado`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ estado: nuevoEstado })
      });

      if (response.ok) {
        setOrdenes((prev) => prev.map((o) => (o.id === ordenId ? { ...o, estado: nuevoEstado } : o)));
        if (selectedOrden?.id === ordenId) {
          setSelectedOrden((prev) => (prev ? { ...prev, estado: nuevoEstado } : null));
        }
      } else {
        alert('Error al actualizar el estado de la orden.');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión al actualizar el estado.');
    } finally {
      setIsUpdating(null);
    }
  };

  const getEstadoBadge = (estado: string) => {
    const matched = ESTADOS.find((e) => e.value === estado) || { label: estado, color: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${matched.color}`}>
        {matched.label}
      </span>
    );
  };

  const filteredOrdenes = filter === 'TODOS' ? ordenes : ordenes.filter((o) => o.estado === filter);

  const countByEstado = (estado: string) => ordenes.filter((o) => o.estado === estado).length;

  return (
    <DashboardLayout title="Gestión de Órdenes">
      {/* Selector de Pestañas */}
      <div className="flex border-b border-primary-100/50 mb-8 gap-4">
        <button
          onClick={() => setActiveTab('ORDENES')}
          className={`py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'ORDENES'
              ? 'border-cacao text-cacao'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Gestión de Pedidos</span>
        </button>
        <button
          onClick={() => setActiveTab('PAGOS')}
          className={`py-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'PAGOS'
              ? 'border-cacao text-cacao'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>Configuración de Pagos</span>
        </button>
      </div>

      {activeTab === 'ORDENES' ? (
        <>
          {/* Grilla de Contadores */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            <button
              onClick={() => setFilter('TODOS')}
              className={`p-4 rounded-2xl border text-left transition-all hover:shadow-md cursor-pointer ${
                filter === 'TODOS'
                  ? 'bg-cacao text-white border-cacao shadow-md'
                  : 'bg-white text-gray-700 border-gray-100 hover:border-cacao/30'
              }`}
            >
              <div className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">Todas</div>
              <div className="text-2xl font-bold">{ordenes.length}</div>
            </button>
            {ESTADOS.map((est) => (
              <button
                key={est.value}
                onClick={() => setFilter(est.value)}
                className={`p-4 rounded-2xl border text-left transition-all hover:shadow-md cursor-pointer ${
                  filter === est.value
                    ? 'bg-cacao text-white border-cacao shadow-md'
                    : 'bg-white text-gray-700 border-gray-100 hover:border-cacao/30'
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">{est.label}</div>
                <div className="text-2xl font-bold">{countByEstado(est.value)}</div>
              </button>
            ))}
          </div>

          {/* Contenido Principal de Pedidos */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm border border-primary-100/50">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-cacao border-t-transparent mb-4"></div>
              <p className="text-gray-500 font-medium">Cargando órdenes de compra...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center bg-red-50 border border-red-100 rounded-3xl">
              <p className="text-red-600 font-medium">{error}</p>
              <button onClick={fetchOrdenes} className="mt-4 btn-primary text-sm py-2 px-4 cursor-pointer">
                Intentar de nuevo
              </button>
            </div>
          ) : filteredOrdenes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm border border-primary-100/50 text-center px-4">
              <ShoppingCart className="w-16 h-16 text-gray-300 mb-4" />
              <h4 className="text-lg font-bold text-gray-800 mb-1">Sin órdenes encontradas</h4>
              <p className="text-gray-500 max-w-md">No hay ninguna orden en el estado seleccionado.</p>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Tabla de Órdenes */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-primary-100/50 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-primary-50/50 border-b border-primary-100/50 text-gray-500 text-xs font-bold uppercase tracking-wider">
                          <th className="py-4 px-6">ID</th>
                          <th className="py-4 px-6">Cliente</th>
                          <th className="py-4 px-6">Producto</th>
                          <th className="py-4 px-6">Total</th>
                          <th className="py-4 px-6">Estado</th>
                          <th className="py-4 px-6 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-primary-100/30 text-sm">
                        {filteredOrdenes.map((orden) => (
                          <tr
                            key={orden.id}
                            className={`hover:bg-primary-50/30 transition-colors cursor-pointer ${
                              selectedOrden?.id === orden.id ? 'bg-primary-50/50 font-medium' : ''
                            }`}
                            onClick={() => setSelectedOrden(orden)}
                          >
                            <td className="py-4 px-6 font-mono text-xs font-semibold text-gray-500">#{orden.id}</td>
                            <td className="py-4 px-6">
                              <div className="font-semibold text-gray-900">{orden.cliente_nombre}</div>
                              <div className="text-xs text-gray-500 truncate max-w-[150px]">{orden.cliente_email}</div>
                            </td>
                            <td className="py-4 px-6">
                              <div className="text-gray-900">{orden.producto_nombre || 'Producto desconocido'}</div>
                              <div className="text-xs text-gray-500">{orden.cantidad_kg} kg</div>
                            </td>
                            <td className="py-4 px-6 font-bold text-gray-900">
                              Bs. {parseFloat(orden.total.toString()).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="py-4 px-6">
                              <div className="flex flex-col gap-1 items-start">
                                {orden.comprobante_url && (
                                  <span className="text-[9px] bg-green-50 text-green-700 px-1.5 py-0.5 rounded border border-green-150 font-semibold mb-1">
                                    Pago Enviado
                                  </span>
                                )}
                                {getEstadoBadge(orden.estado)}
                              </div>
                            </td>
                            <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                              <select
                                value={orden.estado}
                                disabled={isUpdating === orden.id}
                                onChange={(e) => handleUpdateStatus(orden.id, e.target.value)}
                                className="bg-gray-50 border border-gray-200 text-gray-700 text-xs rounded-lg focus:ring-cacao focus:border-cacao p-1.5 cursor-pointer disabled:opacity-50"
                              >
                                {ESTADOS.map((est) => (
                                  <option key={est.value} value={est.value}>
                                    {est.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Panel Lateral de Detalle */}
              <div className="lg:col-span-1">
                <OrdenDetallePanel
                  orden={selectedOrden}
                  onUpdateStatus={handleUpdateStatus}
                  isUpdating={isUpdating === selectedOrden?.id}
                />
              </div>
            </div>
          )}
        </>
      ) : (
        /* Pestaña: Configuración de Pagos */
        <ConfiguracionPagosForm
          configPago={configPago}
          onSaveSuccess={(updated) => setConfigPago(updated)}
        />
      )}
    </DashboardLayout>
  );
};

export default GestionOrdenes;
