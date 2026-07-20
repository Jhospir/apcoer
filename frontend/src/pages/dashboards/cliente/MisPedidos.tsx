import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, CheckCircle, XCircle, Clock, Truck, Package, RefreshCw, Calendar, ArrowLeft, ArrowRight, Eye, UploadCloud, Loader2 } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';

const resolveImageUrl = (url: string | null) => {
  if (!url) return '';
  if (url.startsWith('/uploads')) {
    return `http://localhost:5000${url}`;
  }
  return url;
};

interface Orden {
  id: number;
  producto_id: number | null;
  producto_nombre: string | null;
  producto_imagen: string | null;
  cantidad_kg: number;
  fecha_orden: string;
  estado: string;
  total: string | number;
  direccion_entrega: string;
  forma_pago: string;
  comprobante_url: string;
}

const ESTADOS = [
  { value: 'PENDIENTE', label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { value: 'APROBADO', label: 'Aprobado', color: 'bg-green-100 text-green-800 border-green-200' },
  { value: 'ENVIADO', label: 'Enviado', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'ENTREGADO', label: 'Entregado', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { value: 'CANCELADO', label: 'Cancelado', color: 'bg-red-100 text-red-800 border-red-200' }
];

const MisPedidos = () => {
  const navigate = useNavigate();
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [filter, setFilter] = useState<string>('TODOS');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [selectedOrden, setSelectedOrden] = useState<Orden | null>(null);

  // Estados de subida de archivo
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string>('');
  const [uploadSuccess, setUploadSuccess] = useState<string>('');

  const fetchMisOrdenes = async () => {
    try {
      setIsLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/productos/mis-ordenes`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setOrdenes(data);
        // Si hay una orden seleccionada previamente, actualizar sus datos
        if (selectedOrden) {
          const updated = data.find((o: Orden) => o.id === selectedOrden.id);
          if (updated) {
            setSelectedOrden(updated);
          }
        }
      } else {
        setError('Error al obtener tu historial de pedidos.');
      }
    } catch (err) {
      console.error(err);
      setError('Error de conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMisOrdenes();
  }, []);

  const handleUploadReceipt = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedOrden || !e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setIsUploading(true);
    setUploadError('');
    setUploadSuccess('');

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const token = localStorage.getItem('token');
        const base64Content = reader.result as string;

        // 1. Subir imagen
        const responseUpload = await fetch(`${API_BASE_URL}/productos/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            file_name: file.name,
            file_data: base64Content
          })
        });

        const uploadData = await responseUpload.json();
        if (!responseUpload.ok) {
          throw new Error(uploadData.error || 'Error al subir comprobante');
        }

        // 2. Asociar a la orden
        const responseComprobante = await fetch(`http://localhost:5000/api/productos/ordenes/${selectedOrden.id}/comprobante`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            comprobante_url: uploadData.url
          })
         });

         const comprobanteData = await responseComprobante.json();
         if (responseComprobante.ok) {
           setUploadSuccess('¡Comprobante adjuntado con éxito!');
           
           // Actualizar orden seleccionada y lista
           const updatedOrden = { ...selectedOrden, comprobante_url: uploadData.url };
           setSelectedOrden(updatedOrden);
           
           setOrdenes(prev => prev.map(o => o.id === selectedOrden.id ? updatedOrden : o));
         } else {
           throw new Error(comprobanteData.error || 'Error al asociar comprobante a la orden');
         }
      } catch (err: any) {
        console.error(err);
        setUploadError(err.message || 'Error al procesar el comprobante.');
      } finally {
        setIsUploading(false);
      }
    };
    reader.onerror = () => {
      setUploadError('Error al leer el archivo.');
      setIsUploading(false);
    };
  };

  const getEstadoBadge = (estado: string) => {
    const matched = ESTADOS.find(e => e.value === estado) || { label: estado, color: 'bg-gray-100 text-gray-800' };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${matched.color}`}>
        {matched.label}
      </span>
    );
  };

  const getTimelineSteps = (estado: string) => {
    const steps = [
      { key: 'PENDIENTE', label: 'Recibido', desc: 'Esperando validación de pago', icon: Clock },
      { key: 'APROBADO', label: 'Aprobado', desc: 'Orden aceptada y lista para despacho', icon: CheckCircle },
      { key: 'ENVIADO', label: 'Enviado', desc: 'En tránsito a destino', icon: Truck },
      { key: 'ENTREGADO', label: 'Completado', desc: 'Entregado con éxito', icon: Package }
    ];

    if (estado === 'CANCELADO') {
      return [
        { key: 'PENDIENTE', label: 'Recibido', desc: 'Esperando validación', icon: Clock, completed: true },
        { key: 'CANCELADO', label: 'Cancelado', desc: 'Pedido anulado', icon: XCircle, completed: true, active: true }
      ];
    }

    const currentIndex = steps.findIndex(s => s.key === estado);

    return steps.map((step, idx) => ({
      ...step,
      completed: idx <= currentIndex,
      active: idx === currentIndex
    }));
  };

  const filteredOrdenes = filter === 'TODOS'
    ? ordenes
    : ordenes.filter(o => o.estado === filter);
  return (
    <DashboardLayout title="Mis Pedidos">
      {/* Contenido de Pedidos */}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm border border-primary-100/50">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-cacao border-t-transparent mb-4"></div>
          <p className="text-gray-500 font-medium">Cargando tus pedidos...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-red-50 border border-red-100 rounded-3xl">
          <p className="text-red-600 font-medium">{error}</p>
          <button onClick={fetchMisOrdenes} className="mt-4 btn-primary text-sm py-2 px-4">Intentar de nuevo</button>
        </div>
      ) : ordenes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm border border-primary-100/50 text-center px-4">
          <ShoppingCart className="w-16 h-16 text-gray-300 mb-4 animate-bounce" />
          <h4 className="text-xl font-bold text-gray-800 mb-2">Aún no tienes pedidos registrados</h4>
          <p className="text-gray-500 max-w-md mb-6">Visita nuestro catálogo de productos 100% orgánicos y realiza tu primer pedido.</p>
          <button
            onClick={() => navigate('/dashboard/cliente/catalogo')}
            className="btn-primary flex items-center gap-2 py-3 px-6 text-sm"
          >
            <span>Ver Catálogo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Listado de Pedidos (Columna Izquierda 2/3) */}
          <div className="lg:col-span-2 space-y-4">
            {/* Filtros */}
            <div className="flex flex-wrap gap-2 mb-4">
              {['TODOS', 'PENDIENTE', 'APROBADO', 'ENVIADO', 'ENTREGADO', 'CANCELADO'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setFilter(tab)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    filter === tab
                      ? 'bg-cacao text-white border-cacao shadow-sm'
                      : 'bg-white text-gray-600 border-gray-100 hover:border-cacao/30'
                  }`}
                >
                  {tab === 'TODOS' ? 'Todos' : tab.charAt(0) + tab.slice(1).toLowerCase()}
                </button>
              ))}
            </div>

            {filteredOrdenes.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 border border-primary-100/50 text-center text-gray-400">
                No hay pedidos en el estado seleccionado.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrdenes.map(orden => (
                  <div
                    key={orden.id}
                    onClick={() => {
                      setSelectedOrden(orden);
                      setUploadError('');
                      setUploadSuccess('');
                    }}
                    className={`card relative overflow-hidden group cursor-pointer p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border transition-all ${
                      selectedOrden?.id === orden.id
                        ? 'border-cacao shadow-md bg-primary-50/20'
                        : 'border-primary-100/50 hover:border-cacao/30 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {orden.producto_imagen ? (
                        <img
                          src={resolveImageUrl(orden.producto_imagen)}
                          alt={orden.producto_nombre || 'Producto'}
                          className="w-14 h-14 rounded-2xl object-cover border border-primary-100/40 shadow-sm shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-primary-100/30 flex items-center justify-center text-cacao shrink-0">
                          <ShoppingCart className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-gray-400">#{orden.id}</span>
                          <h4 className="font-bold text-gray-900">{orden.producto_nombre || 'Lote de Cacao'}</h4>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mt-1">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(orden.fecha_orden).toLocaleDateString('es-BO')}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-gray-300 hidden sm:inline"></span>
                          <span>Cantidad: <strong className="font-semibold text-gray-800">{orden.cantidad_kg} kg</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-start sm:items-end justify-between sm:justify-center gap-2 pt-4 sm:pt-0 border-t border-gray-50 sm:border-t-0 shrink-0">
                      <div className="font-bold text-lg text-gray-900">
                        Bs. {parseFloat(orden.total.toString()).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div className="flex items-center gap-2">
                        {orden.comprobante_url && (
                          <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-md border border-green-200">
                            Pago Adjunto
                          </span>
                        )}
                        {getEstadoBadge(orden.estado)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Panel Lateral de Detalle y Seguimiento (Columna Derecha 1/3) */}
          <div className="lg:col-span-1">
            {selectedOrden ? (
              <div className="card sticky top-24 animate-in fade-in duration-300 space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-primary-100/50">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    Detalle del Pedido
                  </h3>
                  <span className="font-mono text-sm font-bold text-gray-500">#{selectedOrden.id}</span>
                </div>

                {/* Producto y Datos */}
                <div className="flex items-center gap-3">
                  {selectedOrden.producto_imagen && (
                    <img
                      src={resolveImageUrl(selectedOrden.producto_imagen)}
                      alt="Producto"
                      className="w-12 h-12 rounded-xl object-cover border border-primary-100/20 shadow-sm"
                    />
                  )}
                  <div>
                    <p className="font-bold text-gray-800 text-sm">{selectedOrden.producto_nombre || 'Producto'}</p>
                    <p className="text-xs text-gray-500">Cantidad: {selectedOrden.cantidad_kg} kg</p>
                  </div>
                </div>

                {/* Facturación y Datos de Entrega */}
                <div className="space-y-3 p-4 bg-primary-50 rounded-2xl border border-primary-100/30 text-xs">
                  <div className="flex justify-between items-center pb-2 border-b border-primary-100/40">
                    <span className="text-gray-500 font-medium">Total Facturado:</span>
                    <span className="font-bold text-sm text-cacao">Bs. {parseFloat(selectedOrden.total.toString()).toLocaleString('es-BO', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Forma de Pago:</span>
                    <span className="font-bold text-gray-700 text-right">{selectedOrden.forma_pago || 'No especificada'}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-gray-400">Dirección de Entrega:</span>
                    <span className="font-medium text-gray-800 leading-relaxed bg-white/60 p-2 rounded-lg border border-primary-100/20">{selectedOrden.direccion_entrega || 'No especificada'}</span>
                  </div>
                </div>

                {/* Zona de Comprobante */}
                <div className="pt-4 border-t border-primary-50">
                  {selectedOrden.comprobante_url ? (
                    <div className="space-y-2">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Comprobante de Pago Adjuntado</span>
                      <div className="relative group/img rounded-2xl overflow-hidden border border-gray-100 bg-gray-50 aspect-video flex items-center justify-center p-2">
                        <img
                          src={`http://localhost:5000${selectedOrden.comprobante_url}`}
                          alt="Comprobante de Pago"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <p className="text-[11px] text-green-700 font-bold text-center bg-green-50 p-2 border border-green-200 rounded-lg">
                        ✓ Pago Realizado (En Verificación)
                      </p>
                    </div>
                  ) : selectedOrden.estado === 'PENDIENTE' ? (
                    <div className="space-y-3">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Confirmar Pago Realizado</span>
                      <p className="text-[11px] text-gray-500 leading-relaxed">Sube una fotografía legible del comprobante de transferencia, QR o USDT para activar la verificación del pago.</p>
                      
                      {uploadError && (
                        <div className="p-2.5 bg-red-50 border border-red-100 rounded-xl text-[11px] text-red-600 font-medium">
                          {uploadError}
                        </div>
                      )}
                      {uploadSuccess && (
                        <div className="p-2.5 bg-green-50 border border-green-100 rounded-xl text-[11px] text-green-600 font-medium">
                          {uploadSuccess}
                        </div>
                      )}

                      <label className="w-full flex flex-col items-center justify-center py-5 bg-white border border-gray-200 border-dashed rounded-2xl cursor-pointer hover:border-cacao hover:bg-primary-50/10 transition-all text-center">
                        {isUploading ? (
                          <>
                            <Loader2 className="animate-spin text-cacao w-6 h-6 mb-2" />
                            <span className="text-xs text-gray-500 font-medium">Subiendo comprobante...</span>
                          </>
                        ) : (
                          <>
                            <UploadCloud className="text-gray-400 w-8 h-8 mb-2 group-hover:scale-110 transition-transform" />
                            <span className="text-xs text-gray-700 font-bold">Subir Comprobante</span>
                            <span className="text-[10px] text-gray-400 mt-1">Imágenes en formato PNG o JPG</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadReceipt}
                          disabled={isUploading}
                          className="hidden"
                        />
                      </label>
                    </div>
                  ) : null}
                </div>

                {/* Línea de Tiempo del Estado */}
                <div className="pt-4 border-t border-primary-50">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Estado del Envío</h4>
                  <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                    {getTimelineSteps(selectedOrden.estado).map((step, idx) => {
                      const StepIcon = step.icon;
                      return (
                        <div key={idx} className="relative flex gap-3 text-left">
                          <span className={`absolute -left-6 top-0 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center transition-colors duration-300 ${
                            step.completed
                              ? step.key === 'CANCELADO'
                                ? 'bg-red-500 border-red-500 text-white'
                                : 'bg-cacao border-cacao text-white'
                              : 'bg-white border-gray-200 text-gray-300'
                          }`}>
                            <StepIcon className="w-2.5 h-2.5" />
                          </span>
                          <div className="pl-2">
                            <h5 className={`text-xs font-bold ${step.completed ? 'text-gray-900' : 'text-gray-400'}`}>
                              {step.label}
                            </h5>
                            <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{step.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            ) : (
              <div className="card flex flex-col items-center justify-center py-16 text-center text-gray-400">
                <ShoppingCart className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-sm font-medium">Selecciona un pedido de la lista para ver el estado de su envío y subir su comprobante de pago.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default MisPedidos;
