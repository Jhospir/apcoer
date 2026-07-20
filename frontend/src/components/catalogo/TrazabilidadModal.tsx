import React from 'react';
import { X, Loader2, Leaf, ShieldCheck, MapPin } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in react-leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

export interface TrazabilidadData {
  producto: {
    id: number;
    nombre: string;
    qr_lote: string;
    organico: boolean;
    trazable: boolean;
    stock_kg: string;
  };
  parcelas: Array<{
    id: number;
    codigo: string;
    hectareas: string;
    estado_organico: boolean;
    lat: number | null;
    lng: number | null;
    socio_nombre: string;
    sindicato: string;
  }>;
  insumos: Array<{
    nombre: string;
    fecha_aplicacion: string;
    tecnico_nombre: string;
  }>;
}

interface TrazabilidadModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  error: string;
  data: TrazabilidadData | null;
}

const TrazabilidadModal: React.FC<TrazabilidadModalProps> = ({
  isOpen,
  onClose,
  isLoading,
  error,
  data
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md">
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-5xl w-full overflow-hidden flex flex-col md:flex-row h-[85vh] animate-in zoom-in-95 duration-200">
        {/* Botón Cerrar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full z-10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12">
            <Loader2 className="w-12 h-12 text-oro animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Cargando reporte de trazabilidad satelital...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <div className="bg-red-50 text-red-500 p-4 rounded-full mb-4">
              <X className="w-8 h-8" />
            </div>
            <p className="text-gray-700 font-semibold text-lg mb-2">{error}</p>
            <button
              onClick={onClose}
              className="bg-cacao text-white px-6 py-2 rounded-xl"
            >
              Entendido
            </button>
          </div>
        ) : data ? (
          <>
            {/* LADO IZQUIERDO: MAPA DE AUDITORÍA */}
            <div className="w-full md:w-1/2 h-64 md:h-full bg-gray-100 relative z-0">
              {data.parcelas.some(p => p.lat !== null && p.lng !== null) ? (
                <MapContainer
                  center={[
                    data.parcelas.find(p => p.lat !== null)?.lat || -17.3,
                    data.parcelas.find(p => p.lng !== null)?.lng || -63.4
                  ]}
                  zoom={11}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  {data.parcelas.filter(p => p.lat !== null && p.lng !== null).map(parcela => (
                    <Marker key={parcela.id} position={[parcela.lat!, parcela.lng!]}>
                      <Popup>
                        <div className="text-xs p-1">
                          <h5 className="font-bold text-cacao mb-1">Parcela #{parcela.codigo}</h5>
                          <p className="text-[10px] text-gray-500"><strong>Productor:</strong> {parcela.socio_nombre}</p>
                          <p className="text-[10px] text-gray-500"><strong>Sindicato:</strong> {parcela.sindicato}</p>
                          <p className="text-[10px] text-gray-500"><strong>Hectáreas:</strong> {parseFloat(parcela.hectareas).toFixed(2)} ha</p>
                          <span className="inline-block mt-1 px-1.5 py-0.5 text-[8px] bg-green-100 text-green-800 rounded font-bold">100% Orgánico</span>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-gray-500">
                  <MapPin className="w-12 h-12 mb-2 text-gray-300" />
                  <p className="text-sm">Coordenadas geográficas no disponibles para este lote.</p>
                </div>
              )}
            </div>

            {/* LADO DERECHO: DATOS TÉCNICOS */}
            <div className="w-full md:w-1/2 h-full overflow-y-auto p-6 md:p-8 flex flex-col">
              <div className="mb-6 pb-4 border-b border-primary-50">
                <span className="text-[9px] font-bold text-oro tracking-widest uppercase block mb-1">AUDITORÍA SATELITAL</span>
                <h3 className="text-2xl font-black text-cacao leading-tight mb-2">Reporte de Trazabilidad</h3>
                <p className="text-xs text-gray-500">Origen verificado de granos de cacao fino de aroma.</p>
              </div>

              {/* Detalles Lote */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-primary-50/50 rounded-2xl border border-primary-100/30">
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block mb-0.5">Lote Nro</span>
                  <span className="font-mono text-sm font-bold text-cacao">{data.producto.qr_lote}</span>
                </div>
                <div className="p-3 bg-primary-50/50 rounded-2xl border border-primary-100/30">
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider block mb-0.5">Certificado</span>
                  <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-100">100% Orgánico</span>
                </div>
              </div>

              {/* Timeline del Lote */}
              <div className="space-y-6 flex-1">
                {/* Paso 1 */}
                <div className="relative pl-6 pb-6 border-l-2 border-green-100">
                  <div className="absolute left-[-9px] top-1.5 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                    <Leaf className="w-2 h-2 text-white" />
                  </div>
                  <h5 className="font-bold text-gray-900 text-sm">Cosecha en Parcelas</h5>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Cosechado manualmente por {data.parcelas.length} socios productores en parcelas agroforestales certificadas.
                  </p>
                  <div className="mt-2 bg-gray-50 p-2.5 rounded-xl border border-primary-50 text-[10px]">
                    <span className="font-bold text-gray-700">Parcelas Participantes:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {data.parcelas.map(p => (
                        <span key={p.id} className="bg-white border px-1.5 py-0.5 rounded font-mono text-[9px]">#{p.codigo}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Paso 2 */}
                <div className="relative pl-6 pb-6 border-l-2 border-green-100">
                  <div className="absolute left-[-9px] top-1.5 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                    <ShieldCheck className="w-2.5 h-2.5 text-white" />
                  </div>
                  <h5 className="font-bold text-gray-900 text-sm">Control de Insumos (Auditoría)</h5>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    El técnico agrónomo verificó la aplicación de abonos e insumos orgánicos.
                  </p>
                  {data.insumos.length > 0 ? (
                    <div className="space-y-2 mt-2">
                      {data.insumos.map((insumo, index) => (
                        <div key={index} className="bg-green-50/50 border border-green-100 p-2 rounded-lg text-[10px]">
                          <span className="font-bold text-green-800">✅ {insumo.nombre}</span>
                          <span className="text-gray-400 mx-1.5">•</span>
                          <span className="text-gray-500">Por: {insumo.tecnico_nombre}</span>
                          <div className="text-[9px] text-gray-400 mt-0.5">Aplicado: {new Date(insumo.fecha_aplicacion).toLocaleDateString()}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-green-700 font-bold bg-green-50 px-2 py-1 rounded border border-green-100/50 mt-1.5 w-fit">
                      ✨ 100% Libre de Agroquímicos regulados. Sin pesticidas registrados.
                    </p>
                  )}
                </div>

                {/* Paso 3 */}
                <div className="relative pl-6">
                  <div className="absolute left-[-9px] top-1.5 w-4 h-4 bg-oro rounded-full"></div>
                  <h5 className="font-bold text-gray-900 text-sm">Empacado & Disponibilidad</h5>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Secado, seleccionado y empacado en sacos herméticos de exportación en la central APCOER. Listo para despacho mayorista.
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default TrazabilidadModal;
