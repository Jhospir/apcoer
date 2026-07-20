import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Map, Plus, X, Edit2, Trash2, CheckCircle2, XCircle, Search } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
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
  socio_id: number;
  codigo: string;
  hectareas: string;
  estado_organico: boolean;
  lat: number;
  lng: number;
  socio_nombre: string;
  variedad?: string;
  anio_plantacion?: number;
  etapa?: string;
}

interface Socio {
  id: number; // ID del usuario que es socio
  socio_id?: number; // ID real en la tabla socio
  nombre: string;
}

// Component to handle map clicks and place marker
const MapClickHandler = ({ onLocationSelect, position }: { onLocationSelect: (lat: number, lng: number) => void, position: [number, number] | null }) => {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return position ? <Marker position={position} /> : null;
};

const GestionParcelas = () => {
  const { user } = useAuth();
  const [parcelas, setParcelas] = useState<Parcela[]>([]);
  const [socios, setSocios] = useState<Socio[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    id: 0,
    socio_id: '',
    codigo: '',
    hectareas: '',
    estado_organico: true,
    variedad: 'Cacao Criollo',
    anio_plantacion: new Date().getFullYear(),
    etapa: 'Desarrollo vegetativo'
  });
  const [position, setPosition] = useState<[number, number] | null>(null);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // Fetch parcelas and socios
      const [parcelasRes, usersRes] = await Promise.all([
        fetch(`${API_BASE_URL}/acopio/parcelas`, { headers }),
        fetch(`${API_BASE_URL}/usuarios`, { headers })
      ]);

      if (parcelasRes.ok) setParcelas(await parcelasRes.json());
      if (usersRes.ok) {
        const allUsers = await usersRes.json();
        setSocios(allUsers.filter((u: any) => u.rol === 'Socio'));
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'checkbox' 
      ? (e.target as HTMLInputElement).checked 
      : name === 'anio_plantacion' 
        ? parseInt(value) || new Date().getFullYear() 
        : value;
    setFormData({ ...formData, [name]: finalValue });
  };

  const resetForm = () => {
    setFormData({ 
      id: 0, 
      socio_id: '', 
      codigo: '', 
      hectareas: '', 
      estado_organico: true,
      variedad: 'Cacao Criollo',
      anio_plantacion: new Date().getFullYear(),
      etapa: 'Desarrollo vegetativo'
    });
    setPosition(null);
    setError('');
    setIsEditing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!position && !isEditing) {
      setError('Debes seleccionar la ubicación en el mapa.');
      setIsLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };

      const payload = {
        ...formData,
        lat: position ? position[0] : undefined,
        lng: position ? position[1] : undefined
      };

      let url = `${API_BASE_URL}/acopio/parcelas`;
      let method = 'POST';

      if (isEditing) {
        url = `http://localhost:5000/api/acopio/parcelas/${formData.id}`;
        method = 'PUT';
      }

      const response = await fetch(url, { method, headers, body: JSON.stringify(payload) });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error || 'Error al guardar parcela');

      setIsModalOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Estás seguro de eliminar esta parcela?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/acopio/parcelas/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Error al eliminar');
      }
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const openEditModal = (p: Parcela) => {
    setFormData({
      id: p.id,
      socio_id: p.socio_id.toString(),
      codigo: p.codigo,
      hectareas: p.hectareas,
      estado_organico: p.estado_organico,
      variedad: p.variedad || 'Cacao Criollo',
      anio_plantacion: p.anio_plantacion || 2024,
      etapa: p.etapa || 'Desarrollo vegetativo'
    });
    setPosition([p.lat, p.lng]);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const filteredParcelas = parcelas.filter(p => 
    p.codigo.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.socio_nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Centro de Bolivia aprox
  const defaultCenter: [number, number] = [-16.2902, -63.5887];

  return (
    <DashboardLayout title="Gestión de Parcelas">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Directorio de Parcelas</h2>
          <p className="text-gray-600">Administra las tierras productivas de los socios y su estado orgánico.</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Buscar por código o socio..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao"
            />
          </div>
          <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="btn-primary whitespace-nowrap flex items-center gap-2">
            <Plus className="w-5 h-5" /> Nueva Parcela
          </button>
        </div>
      </div>

      {/* Tabla de Parcelas */}
      <div className="card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 text-gray-500 text-sm uppercase tracking-wider">
              <th className="pb-4 font-semibold">Código</th>
              <th className="pb-4 font-semibold">Socio Propietario</th>
              <th className="pb-4 font-semibold">Hectáreas</th>
              <th className="pb-4 font-semibold">Variedad</th>
              <th className="pb-4 font-semibold">Año / Etapa</th>
              <th className="pb-4 font-semibold">Ubicación (Lat, Lng)</th>
              <th className="pb-4 font-semibold">Estado</th>
              <th className="pb-4 font-semibold text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredParcelas.map(p => (
              <tr key={p.id} className="hover:bg-primary-50 transition-colors">
                <td className="py-4 font-bold text-cacao">{p.codigo}</td>
                <td className="py-4 text-gray-800">{p.socio_nombre}</td>
                <td className="py-4 text-gray-600">{p.hectareas} ha</td>
                <td className="py-4 font-medium text-gray-700">{p.variedad || 'Cacao Criollo'}</td>
                <td className="py-4 text-gray-500 text-xs">
                  <div>Año: {p.anio_plantacion || 2024}</div>
                  <div className="text-[10px] bg-hoja/10 text-hoja font-bold px-1.5 py-0.5 rounded border border-hoja/20 w-fit mt-1">{p.etapa || 'Desarrollo vegetativo'}</div>
                </td>
                <td className="py-4 text-gray-500 text-xs font-mono">
                  {p.lat?.toFixed(5)}, {p.lng?.toFixed(5)}
                </td>
                <td className="py-4">
                  {p.estado_organico ? (
                    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 bg-green-100 text-green-800 rounded-full w-max">
                      <CheckCircle2 className="w-3 h-3" /> Orgánico
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 bg-red-100 text-red-800 rounded-full w-max">
                      <XCircle className="w-3 h-3" /> Transición/Inactivo
                    </span>
                  )}
                </td>
                <td className="py-4 flex justify-end gap-2">
                  <button onClick={() => openEditModal(p)} className="text-blue-600 hover:text-blue-800 bg-blue-50 p-2 rounded-lg hover:bg-blue-100" title="Editar Parcela">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-800 bg-red-50 p-2 rounded-lg hover:bg-red-100" title="Eliminar Parcela">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filteredParcelas.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">No se encontraron parcelas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de Creación/Edición */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative flex flex-col md:flex-row">
            
            {/* Sección Formulario */}
            <div className="w-full md:w-1/2 p-6 border-r border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-cacao flex items-center gap-2">
                  <Map className="w-6 h-6 text-oro" /> {isEditing ? 'Editar Parcela' : 'Nueva Parcela'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="md:hidden text-gray-400 hover:text-cacao p-2 rounded-full hover:bg-gray-100">
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-200">{error}</div>}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Socio Propietario *</label>
                  <select name="socio_id" required value={formData.socio_id} onChange={handleChange} disabled={isEditing} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao bg-white disabled:bg-gray-100">
                    <option value="">Seleccione un socio...</option>
                    {socios.map(s => <option key={s.id} value={s.socio_id || s.id}>{s.nombre}</option>)}
                  </select>
                </div>

                 <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Código (Ej. P-001) *</label>
                    <input type="text" name="codigo" required value={formData.codigo} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hectáreas *</label>
                    <input type="number" step="0.01" name="hectareas" required value={formData.hectareas} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Variedad de Cacao</label>
                    <select name="variedad" value={formData.variedad} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao bg-white">
                      <option value="Cacao Criollo">Cacao Criollo</option>
                      <option value="Cacao Forastero">Cacao Forastero</option>
                      <option value="Cacao Trinitario">Cacao Trinitario</option>
                      <option value="Cacao Híbrido">Cacao Híbrido</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Año de Plantación</label>
                    <input type="number" min="1990" max="2030" name="anio_plantacion" value={formData.anio_plantacion} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Etapa de la Producción</label>
                  <select name="etapa" value={formData.etapa} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao bg-white">
                    <option value="Desarrollo vegetativo">Desarrollo vegetativo</option>
                    <option value="Floración y fructificación">Floración y fructificación</option>
                    <option value="Cosecha">Cosecha</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 mt-4 p-4 bg-primary-50 rounded-xl border border-primary-100">
                  <input type="checkbox" name="estado_organico" id="estado_organico" checked={formData.estado_organico} onChange={handleChange} className="w-5 h-5 text-cacao rounded focus:ring-cacao" />
                  <label htmlFor="estado_organico" className="font-medium text-cacao">Certificación Orgánica Activa</label>
                </div>

                <div className="pt-6 border-t border-gray-100 flex justify-end gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary px-6 py-2 hidden md:block">Cancelar</button>
                  <button type="submit" disabled={isLoading} className="btn-primary px-8 py-2 w-full md:w-auto">{isLoading ? 'Guardando...' : 'Guardar Parcela'}</button>
                </div>
              </form>
            </div>

            {/* Sección Mapa */}
            <div className="w-full md:w-1/2 bg-gray-50 p-6 relative">
              <button onClick={() => setIsModalOpen(false)} className="hidden md:block absolute top-4 right-4 z-[400] text-gray-400 hover:text-cacao p-2 rounded-full hover:bg-white bg-white/50 backdrop-blur shadow-sm">
                <X className="w-5 h-5" />
              </button>
              
              <div className="mb-4">
                <h3 className="font-bold text-gray-900">Ubicación Geográfica</h3>
                <p className="text-sm text-gray-500">Haz clic en el mapa para marcar la parcela.</p>
              </div>

              <div className="w-full h-64 md:h-[calc(100%-80px)] rounded-xl overflow-hidden border border-gray-200 shadow-inner z-0 relative">
                <MapContainer center={position || defaultCenter} zoom={position ? 15 : 6} style={{ height: '100%', width: '100%' }}>
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <MapClickHandler onLocationSelect={(lat, lng) => setPosition([lat, lng])} position={position} />
                </MapContainer>
              </div>
              
              {position && (
                <div className="mt-4 text-xs text-gray-500 bg-white p-2 rounded border border-gray-100">
                  <span className="font-semibold text-cacao">Coordenadas:</span> {position[0].toFixed(6)}, {position[1].toFixed(6)}
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default GestionParcelas;
