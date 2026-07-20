import { API_BASE_URL } from '../../utils/api';
import React from 'react';
import { FileText, User, Package, Eye, CheckCircle, Truck, XCircle } from 'lucide-react';

export interface Orden {
  id: number;
  cliente_id: number;
  cliente_nombre: string;
  cliente_email: string;
  producto_id: number | null;
  producto_nombre: string | null;
  cantidad_kg: number;
  fecha_orden: string;
  estado: string;
  total: string | number;
  direccion_entrega: string;
  forma_pago: string;
  comprobante_url: string;
}

interface OrdenDetallePanelProps {
  orden: Orden | null;
  onUpdateStatus: (ordenId: number, nuevoEstado: string) => Promise<void>;
  isUpdating: boolean;
}

const OrdenDetallePanel: React.FC<OrdenDetallePanelProps> = ({
  orden,
  onUpdateStatus,
  isUpdating
}) => {
  if (!orden) {
    return (
      <div className="card flex flex-col items-center justify-center py-16 text-center text-gray-400">
        <FileText className="w-12 h-12 mb-3 opacity-50" />
        <p className="text-sm font-medium">
          Selecciona una orden de la lista para ver su detalle y gestionar su estado.
        </p>
      </div>
    );
  }

  const parseTotal = (t: string | number): number => {
    const val = typeof t === 'string' ? parseFloat(t) : t;
    return isNaN(val) ? 0 : val;
  };

  return (
    <div className="card sticky top-24 animate-in fade-in duration-300 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-primary-100/50">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <FileText className="w-5 h-5 text-cacao" /> Detalle de Orden
        </h3>
        <span className="font-mono text-sm font-bold text-gray-500">#{orden.id}</span>
      </div>

      {/* Datos del Cliente */}
      <div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <User className="w-3.5 h-3.5" /> Cliente
        </h4>
        <p className="text-sm font-bold text-gray-800">{orden.cliente_nombre}</p>
        <p className="text-xs text-gray-500">{orden.cliente_email}</p>
      </div>

      {/* Datos del Producto */}
      <div>
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Package className="w-3.5 h-3.5" /> Detalle de Compra
        </h4>
        <p className="text-sm font-bold text-gray-800">{orden.producto_nombre || 'Producto desconocido'}</p>
        <div className="flex items-center justify-between mt-1 text-xs text-gray-600">
          <span>Cantidad:</span>
          <span className="font-semibold">{orden.cantidad_kg} kg</span>
        </div>
        <div className="flex items-center justify-between mt-1 text-xs text-gray-600">
          <span>Fecha:</span>
          <span className="font-semibold">
            {new Date(orden.fecha_orden).toLocaleDateString('es-BO', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
      </div>

      {/* Facturación y Datos de Entrega */}
      <div className="space-y-3.5 p-4 bg-primary-50 rounded-2xl border border-primary-100/30 text-xs">
        <div className="flex justify-between items-center pb-2 border-b border-primary-100/40">
          <span className="text-gray-500 font-medium">Total Facturado:</span>
          <span className="font-bold text-sm text-cacao">
            Bs. {parseTotal(orden.total).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400 font-medium">Forma de Pago:</span>
          <span className="font-bold text-gray-800">{orden.forma_pago || 'No especificada'}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-gray-400 font-medium">Dirección de Entrega:</span>
          <span className="font-semibold text-gray-800 leading-relaxed bg-white/60 p-2.5 rounded-lg border border-primary-100/20">
            {orden.direccion_entrega || 'No especificada'}
          </span>
        </div>
      </div>

      {/* Comprobante de Pago Subido */}
      <div className="pt-4 border-t border-primary-50">
        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-2">
          Comprobante de Pago
        </span>
        {orden.comprobante_url ? (
          <div className="space-y-2">
            <div className="relative group/img rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 aspect-video flex items-center justify-center p-2">
              <img
                src={`${API_BASE_URL}${orden.comprobante_url}`}
                alt="Comprobante"
                className="w-full h-full object-contain cursor-zoom-in"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => window.open(`${API_BASE_URL}${orden.comprobante_url}`, '_blank')}
                  className="p-2 bg-white text-cacao rounded-xl shadow-lg hover:scale-105 transition-transform flex items-center gap-1.5 text-xs font-bold"
                >
                  <Eye className="w-4 h-4" /> Ver en Grande
                </button>
              </div>
            </div>
            <p className="text-[10px] text-green-700 bg-green-50 p-2 border border-green-150 rounded-lg text-center font-bold">
              ✓ Comprobante adjuntado por el cliente
            </p>
          </div>
        ) : (
          <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl text-center text-xs text-gray-400">
            El cliente aún no ha subido su comprobante de pago.
          </div>
        )}
      </div>

      {/* Acciones Rápidas */}
      <div className="pt-6 border-t border-primary-100/50 space-y-2">
        {orden.estado === 'PENDIENTE' && (
          <button
            onClick={() => onUpdateStatus(orden.id, 'APROBADO')}
            disabled={isUpdating}
            className="w-full btn-primary bg-green-600 hover:bg-green-700 flex items-center justify-center gap-2 text-sm py-2.5 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle className="w-4 h-4" /> Aprobar Compra
          </button>
        )}
        {orden.estado === 'APROBADO' && (
          <button
            onClick={() => onUpdateStatus(orden.id, 'ENVIADO')}
            disabled={isUpdating}
            className="w-full btn-primary bg-blue-600 hover:bg-blue-700 flex items-center justify-center gap-2 text-sm py-2.5 cursor-pointer disabled:opacity-50"
          >
            <Truck className="w-4 h-4" /> Marcar como Enviado
          </button>
        )}
        {orden.estado === 'ENVIADO' && (
          <button
            onClick={() => onUpdateStatus(orden.id, 'ENTREGADO')}
            disabled={isUpdating}
            className="w-full btn-primary bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center gap-2 text-sm py-2.5 cursor-pointer disabled:opacity-50"
          >
            <Package className="w-4 h-4" /> Marcar como Entregado
          </button>
        )}
        {['PENDIENTE', 'APROBADO'].includes(orden.estado) && (
          <button
            onClick={() => onUpdateStatus(orden.id, 'CANCELADO')}
            disabled={isUpdating}
            className="w-full btn-secondary border-red-600 text-red-600 hover:bg-red-50 flex items-center justify-center gap-2 text-sm py-2.5 cursor-pointer disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" /> Cancelar Orden
          </button>
        )}
      </div>
    </div>
  );
};

export default OrdenDetallePanel;
