import { API_BASE_URL } from '../../../utils/api';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, Search, MapPin, Phone, Mail, Loader2 } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';

interface Socio {
  socio_id: number;
  usuario_id: number;
  nombre: string;
  ci: string;
  telefono: string;
  email: string;
  sindicato: string;
  fecha_ingreso: string;
}

const SociosList = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [socios, setSocios] = useState<Socio[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchSocios = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/usuarios/socios`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (response.ok) {
          setSocios(data);
        } else {
          console.error("Error al obtener socios", data);
        }
      } catch (error) {
        console.error("Error de red", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSocios();
  }, [token]);

  const filteredSocios = socios.filter(s => 
    s.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.sindicato.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.ci && s.ci.includes(searchTerm))
  );

  return (
    <DashboardLayout title="Listado de Socios">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-gray-900">Directorio de Socios Activos</h2>
          <p className="text-sm text-gray-500 mt-1">Gestione y visualice la información de los productores.</p>
        </div>
        
        <button
          onClick={() => navigate('/dashboard/admin/socios/nuevo')}
          className="flex items-center px-4 py-2.5 bg-oro text-white rounded-xl font-medium shadow-md shadow-oro/20 hover:bg-yellow-600 hover:shadow-lg transition-all"
        >
          <Plus className="w-5 h-5 mr-2" />
          Registrar Socio
        </button>
      </div>

      <div className="card overflow-hidden !p-0">
        <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
          <div className="relative w-full max-w-md group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-oro transition-colors">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Buscar por nombre, CI o sindicato..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-oro/20 focus:border-oro outline-none transition-all placeholder:text-gray-400"
            />
          </div>
          <div className="hidden md:flex items-center text-sm font-medium text-gray-500 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
            <Users className="w-4 h-4 mr-2 text-oro" />
            Total: {socios.length}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="text-xs uppercase bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
              <tr>
                <th scope="col" className="px-6 py-4">Productor</th>
                <th scope="col" className="px-6 py-4">Contacto</th>
                <th scope="col" className="px-6 py-4">Sindicato</th>
                <th scope="col" className="px-6 py-4">Fecha de Ingreso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-oro mx-auto mb-2" />
                    <p className="text-gray-500">Cargando directorio de socios...</p>
                  </td>
                </tr>
              ) : filteredSocios.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-gray-500">
                    No se encontraron socios que coincidan con la búsqueda.
                  </td>
                </tr>
              ) : (
                filteredSocios.map((socio) => (
                  <tr key={socio.socio_id} className="hover:bg-primary-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-oro/10 flex items-center justify-center text-oro font-bold mr-3 border border-oro/20 shrink-0">
                          {socio.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{socio.nombre}</div>
                          <div className="text-xs text-gray-500">CI: {socio.ci || 'No registrado'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 space-y-1">
                      <div className="flex items-center text-xs">
                        <Phone className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                        {socio.telefono || 'Sin teléfono'}
                      </div>
                      <div className="flex items-center text-xs">
                        <Mail className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                        {socio.email}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-100">
                        <MapPin className="w-3 h-3 mr-1" />
                        {socio.sindicato}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(socio.fecha_ingreso).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SociosList;
