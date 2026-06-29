import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { Users, LayoutDashboard, Map, Package, ShoppingCart, TrendingUp, Loader2 } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';

interface DashboardStats {
  totalSocios: number;
  totalParcelas: number;
  acopioMensualTN: number;
  ordenesActivas: number;
}

const DashboardAcopiador = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/dashboard/admin/stats');
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error("Error cargando estadísticas", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Fetch recent deliveries
  const [entregas, setEntregas] = useState<any[]>([]);
  useEffect(() => {
    const fetchEntregas = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/acopio/entregas', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setEntregas(data.slice(0, 5)); // show latest 5
        }
      } catch (e) {
        console.error('Error fetching entregas', e);
      }
    };
    fetchEntregas();
  }, []);

  return (
    <DashboardLayout title="Panel de Acopiador">
      <div className="mb-8">
        <h2 className="text-3xl font-display font-bold text-gray-900">Hola, {user?.nombre?.split(' ')[0] || 'Acopiador'} 👋</h2>
        <p className="mt-2 text-gray-600">Aquí tienes el resumen del centro de acopio del día de hoy.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <div className="card relative overflow-hidden group hover:shadow-lg transition-all border border-transparent hover:border-oro/30">
          <div className="absolute top-0 right-0 w-32 h-32 bg-oro/5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Socios Activos</p>
              <h3 className="text-3xl font-bold text-gray-900">
                {isLoading ? <Loader2 className="animate-spin text-oro" /> : stats?.totalSocios}
              </h3>
              <p className="text-xs text-green-600 font-medium flex items-center mt-2 group-hover:text-oro transition-colors">
                <TrendingUp className="w-3 h-3 mr-1" /> Socios productores
              </p>
            </div>
            <div className="p-3 bg-oro/10 rounded-2xl text-oro group-hover:bg-oro group-hover:text-white transition-colors">
              <Users className="w-7 h-7" />
            </div>
          </div>
        </div>

        <div className="card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-hoja/5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Parcelas</p>
              <h3 className="text-3xl font-bold text-gray-900">
                {isLoading ? <Loader2 className="animate-spin text-hoja" /> : stats?.totalParcelas}
              </h3>
              <p className="text-xs text-green-600 font-medium flex items-center mt-2">
                <TrendingUp className="w-3 h-3 mr-1" /> Georreferenciadas
              </p>
            </div>
            <div className="p-3 bg-hoja/10 rounded-2xl text-hoja">
              <Map className="w-7 h-7" />
            </div>
          </div>
        </div>

        <div className="card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cacao/5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Acopio Mensual</p>
              <h3 className="text-3xl font-bold text-gray-900 flex items-center">
                {isLoading ? <Loader2 className="animate-spin text-cacao" /> : stats?.acopioMensualTN}
                {!isLoading && <span className="text-lg text-gray-500 ml-1">TN</span>}
              </h3>
              <p className="text-xs text-green-600 font-medium flex items-center mt-2">
                <TrendingUp className="w-3 h-3 mr-1" /> +2.3% vs anterior
              </p>
            </div>
            <div className="p-3 bg-cacao/10 rounded-2xl text-cacao">
              <Package className="w-7 h-7" />
            </div>
          </div>
        </div>

        <div className="card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Órdenes Activas</p>
              <h3 className="text-3xl font-bold text-gray-900">
                {isLoading ? <Loader2 className="animate-spin text-blue-600" /> : stats?.ordenesActivas}
              </h3>
              <p className="text-xs text-gray-500 font-medium mt-2">
                Pendientes de envío
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
              <ShoppingCart className="w-7 h-7" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Gráfico de Acopio</h3>
              <select className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-cacao focus:border-cacao block p-2">
                <option>Este Año</option>
                <option>Últimos 6 meses</option>
              </select>
            </div>
            <div className="h-64 flex items-center justify-center bg-gray-50/50 rounded-xl border border-gray-100 border-dashed">
               <p className="text-gray-400 font-medium">Gráfico en construcción (Recharts)</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <LayoutDashboard className="w-5 h-5 text-oro" /> Acciones Rápidas
            </h3>
            <div className="space-y-3">
              <button 
                onClick={() => navigate('/dashboard/acopio/registrar')}
                className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-100 hover:border-oro hover:shadow-md rounded-xl transition-all font-medium text-gray-700 group"
              >
                <span>Registrar Nueva Entrega</span>
                <span className="w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-oro/10 group-hover:text-oro transition-colors">+</span>
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-100 hover:border-cacao hover:shadow-md rounded-xl transition-all font-medium text-gray-700 group">
                <span>Ver Lotes y Trazabilidad</span>
                <span className="w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-cacao/10 group-hover:text-cacao transition-colors">→</span>
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-100 hover:border-hoja hover:shadow-md rounded-xl transition-all font-medium text-gray-700 group">
                <span>Imprimir Recibos QR</span>
                <span className="w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-hoja/10 group-hover:text-hoja transition-colors">→</span>
              </button>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Actividad Reciente</h3>
              <a href="#" className="text-sm text-cacao font-medium hover:underline">Ver todo</a>
            </div>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
{entregas.map((e, idx) => (
  <div key={e.id || idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
    <div className="flex items-center justify-center w-6 h-6 rounded-full border border-white bg-green-100 text-green-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
      <Package className="w-3 h-3" />
    </div>
    <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.25rem)] p-3 rounded-xl bg-gray-50 border border-gray-100">
      <div className="flex items-center justify-between mb-1">
        <span className="font-bold text-gray-900 text-sm">Entrega #{e.codigo_qr}</span>
        <span className="text-xs text-gray-500">{new Date(e.fecha_registro).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
      </div>
      <p className="text-xs text-gray-600">{e.peso_kg} kg - Parcela {e.parcela_codigo}</p>
    </div>
  </div>
))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardAcopiador;
