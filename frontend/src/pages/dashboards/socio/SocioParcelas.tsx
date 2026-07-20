import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { MapIcon, Leaf, ShieldCheck, Maximize2 } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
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

interface Parcela {
  id: number;
  codigo: string;
  hectareas: string | number;
  estado_organico: boolean;
  lat: number | null;
  lng: number | null;
}

const SocioParcelas = () => {
  const [parcelas, setParcelas] = useState<Parcela[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchParcelas = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/acopio/mis-parcelas`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setParcelas(data);
        } else {
          setError('No se pudo cargar la lista de parcelas.');
        }
      } catch (err) {
        console.error(err);
        setError('Error al conectar con el servidor.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchParcelas();
  }, []);

  return (
    <DashboardLayout title="Mis Parcelas">
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-cacao"></div>
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm font-medium">
          {error}
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-cacao">Mis Parcelas</h2>
              <p className="text-gray-500 font-medium">Gestión de tus áreas de cultivo georreferenciadas y certificaciones orgánicas</p>
            </div>
          </div>

          {parcelas.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center text-gray-500">
              No tienes parcelas registradas en el sistema.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {parcelas.map((parcela) => (
                <div key={parcela.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                  
                  {/* Mapa real interactivo */}
                  <div className="h-48 w-full relative z-0">
                    {parcela.lat !== null && parcela.lng !== null ? (
                      <MapContainer 
                        center={[parcela.lat, parcela.lng]} 
                        zoom={15} 
                        zoomControl={false}
                        dragging={false}
                        touchZoom={false}
                        scrollWheelZoom={false}
                        doubleClickZoom={false}
                        style={{ height: '100%', width: '100%' }}
                      >
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        <Marker position={[parcela.lat, parcela.lng]} />
                      </MapContainer>
                    ) : (
                      <div className="w-full h-full bg-gray-100 flex flex-col items-center justify-center text-gray-400">
                        <MapIcon className="w-8 h-8 mb-2" />
                        <span className="text-xs font-semibold">Ubicación no registrada</span>
                      </div>
                    )}
                    
                    {/* Badge flotante de coordenadas */}
                    <div className="absolute bottom-4 left-4 text-white z-[400]">
                      <div className="flex items-center gap-2 font-mono text-[10px] bg-black/55 backdrop-blur-sm px-2.5 py-1 rounded-lg">
                        <MapIcon className="w-3.5 h-3.5 text-oro" /> 
                        {parcela.lat !== null && parcela.lng !== null 
                          ? `${parcela.lat.toFixed(6)}, ${parcela.lng.toFixed(6)}` 
                          : 'Sin coordenadas GPS'}
                      </div>
                    </div>
                    
                    {/* Botón flotante para abrir en Google Maps */}
                    {parcela.lat !== null && parcela.lng !== null && (
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${parcela.lat},${parcela.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute top-4 right-4 p-2 bg-white/80 hover:bg-white text-cacao hover:text-oro rounded-lg shadow-sm z-[400] transition-colors"
                        title="Ver en Google Maps"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </a>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">Parcela {parcela.codigo}</h3>
                        <p className="text-gray-500 font-medium">{parseFloat(parcela.hectareas.toString()).toFixed(2)} Hectáreas</p>
                      </div>
                    </div>

                    <div className={`mt-auto rounded-xl p-4 border flex items-start gap-4 ${
                      parcela.estado_organico 
                        ? 'bg-green-50/50 border-green-100' 
                        : 'bg-orange-50/50 border-orange-100'
                    }`}>
                      <div className={`p-2 rounded-lg mt-1 ${
                        parcela.estado_organico ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {parcela.estado_organico ? <ShieldCheck className="w-6 h-6" /> : <Leaf className="w-6 h-6" />}
                      </div>
                      <div>
                        <h4 className={`font-bold flex items-center gap-2 ${
                          parcela.estado_organico ? 'text-green-800' : 'text-orange-800'
                        }`}>
                          Certificación Orgánica {parcela.estado_organico ? 'Activa' : 'En transición'}
                        </h4>
                        <p className={`text-sm mt-1 ${
                          parcela.estado_organico ? 'text-green-700' : 'text-orange-700'
                        }`}>
                          Estado: <span className="font-bold">{parcela.estado_organico ? 'Vigente (SENASAG)' : 'Transición / Pendiente'}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default SocioParcelas;
