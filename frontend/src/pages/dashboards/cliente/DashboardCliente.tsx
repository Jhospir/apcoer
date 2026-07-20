import { API_BASE_URL } from '../../../utils/api';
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

const DashboardCliente = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [misOrdenesCount, setMisOrdenesCount] = useState<number>(0);
  const [monthlyData, setMonthlyData] = useState<{ mes: string; total_kg: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fallback Mock Data
  const defaultMonthly = [
    { mes: 'Enero', total_kg: 1200 },
    { mes: 'Febrero', total_kg: 980 },
    { mes: 'Marzo', total_kg: 1450 },
    { mes: 'Abril', total_kg: 1600 },
    { mes: 'Mayo', total_kg: 2100 },
    { mes: 'Junio', total_kg: 1850 }
  ];

  const renderBarChart = () => {
    const data = monthlyData.length > 0 ? monthlyData : defaultMonthly;
    const maxVal = Math.max(...data.map(d => d.total_kg), 100);
    const chartHeight = 200;
    const chartWidth = 500;
    const padding = 40;
    const barWidth = 40;
    const gap = (chartWidth - padding * 2 - barWidth * data.length) / (data.length - 1);

    return (
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight + padding}`} className="w-full h-full">
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = padding + (1 - ratio) * (chartHeight - padding);
          const val = Math.round(ratio * maxVal);
          return (
            <g key={i}>
              <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="#f3f4f6" strokeWidth="1" />
              <text x={padding - 10} y={y + 4} textAnchor="end" className="text-[10px] fill-gray-400 font-mono font-bold">
                {val}kg
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const x = padding + i * (barWidth + gap);
          const barHeight = (d.total_kg / maxVal) * (chartHeight - padding);
          const y = chartHeight - barHeight;
          return (
            <g key={i} className="group">
              <rect x={x - 10} y={y - 25} width={barWidth + 20} height={20} rx={4} className="fill-cacao opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
              <text x={x + barWidth / 2} y={y - 12} textAnchor="middle" className="text-[9px] font-bold fill-white opacity-0 group-hover:opacity-100 transition-opacity duration-200">{d.total_kg} kg</text>
              <rect x={x} y={y} width={barWidth} height={barHeight} rx={6} className="fill-cacao hover:fill-oro transition-colors duration-300 shadow-sm cursor-pointer" />
              <text x={x + barWidth / 2} y={chartHeight + 18} textAnchor="middle" className="text-[10px] font-bold fill-gray-500">{d.mes}</text>
            </g>
          );
        })}
      </svg>
    );
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        // Fetch admin stats (for production/socio counts)
        const responseStats = await fetch(`${API_BASE_URL}/dashboard/admin/stats`, { headers });
        if (responseStats.ok) {
          const dataStats = await responseStats.json();
          setStats(dataStats);
        }

        // Fetch client orders count
        const responseOrders = await fetch(`${API_BASE_URL}/productos/mis-ordenes`, { headers });
        if (responseOrders.ok) {
          const dataOrders = await responseOrders.json();
          setMisOrdenesCount(dataOrders.length);
        }

        // Fetch graphics stats
        const responseGraphics = await fetch(`${API_BASE_URL}/dashboard/stats/graficos`, { headers });
        if (responseGraphics.ok) {
          const graphicsJson = await responseGraphics.json();
          if (graphicsJson.acopioPorMes && graphicsJson.acopioPorMes.length > 0) {
            setMonthlyData(graphicsJson.acopioPorMes);
          } else {
            setMonthlyData(defaultMonthly);
          }
        } else {
          setMonthlyData(defaultMonthly);
        }
      } catch (error) {
        console.error("Error cargando estadísticas", error);
        setMonthlyData(defaultMonthly);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <DashboardLayout title="Portal de Clientes">
      <div className="mb-8">
        <h2 className="text-3xl font-display font-bold text-gray-900">Hola, {user?.nombre?.split(' ')[0] || 'Cliente'} 👋</h2>
        <p className="mt-2 text-gray-600">Bienvenido a tu portal mayorista de productos y trazabilidad.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <div 
          onClick={() => navigate('/dashboard/cliente/pedidos')}
          className="card relative overflow-hidden group cursor-pointer hover:shadow-lg transition-all border border-transparent hover:border-oro/30"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-oro/5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Mis Pedidos</p>
              <h3 className="text-3xl font-bold text-gray-900">
                {isLoading ? <Loader2 className="animate-spin text-oro" /> : misOrdenesCount}
              </h3>
              <p className="text-xs text-green-600 font-medium flex items-center mt-2 group-hover:text-oro transition-colors">
                <TrendingUp className="w-3 h-3 mr-1" /> Ver historial →
              </p>
            </div>
            <div className="p-3 bg-oro/10 rounded-2xl text-oro group-hover:bg-oro group-hover:text-white transition-colors">
              <ShoppingCart className="w-7 h-7" />
            </div>
          </div>
        </div>

        <div className="card relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-hoja/5 rounded-bl-full -mr-10 -mt-10 transition-transform group-hover:scale-110"></div>
          <div className="flex items-start justify-between relative z-10">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Trazabilidad</p>
              <h3 className="text-3xl font-bold text-gray-900">
                100%
              </h3>
              <p className="text-xs text-green-600 font-medium flex items-center mt-2">
                <TrendingUp className="w-3 h-3 mr-1" /> Garantía de Origen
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
              <p className="text-sm font-medium text-gray-500 mb-1">Producción Global</p>
              <h3 className="text-3xl font-bold text-gray-900 flex items-center">
                {isLoading ? <Loader2 className="animate-spin text-cacao" /> : stats?.acopioMensualTN}
                {!isLoading && <span className="text-lg text-gray-500 ml-1">TN</span>}
              </h3>
              <p className="text-xs text-green-600 font-medium flex items-center mt-2">
                <TrendingUp className="w-3 h-3 mr-1" /> Stock mensual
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
              <p className="text-sm font-medium text-gray-500 mb-1">Familias Apoyadas</p>
              <h3 className="text-3xl font-bold text-gray-900">
                {isLoading ? <Loader2 className="animate-spin text-blue-600" /> : stats?.totalSocios}
              </h3>
              <p className="text-xs text-gray-500 font-medium mt-2">
                En Comercio Justo
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
              <Users className="w-7 h-7" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Historial de Compras</h3>
              <select className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-lg focus:ring-cacao focus:border-cacao block p-2">
                <option>Este Año</option>
                <option>Últimos 6 meses</option>
              </select>
            </div>
            <div className="h-64 flex items-center justify-center bg-gray-50/20 p-4 rounded-xl border border-gray-100">
               {renderBarChart()}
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
                onClick={() => navigate('/productos')}
                className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-100 hover:border-oro hover:shadow-md rounded-xl transition-all font-medium text-gray-700 group"
              >
                <span>Catálogo de Productos</span>
                <span className="w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-oro/10 group-hover:text-oro transition-colors">→</span>
              </button>
              <button 
                onClick={() => navigate('/dashboard/cliente/pedidos')}
                className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-100 hover:border-cacao hover:shadow-md rounded-xl transition-all font-medium text-gray-700 group"
              >
                <span>Rastrear mi Lote (QR)</span>
                <span className="w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-cacao/10 group-hover:text-cacao transition-colors">→</span>
              </button>
              <button 
                onClick={() => navigate('/dashboard/cliente/pedidos')}
                className="w-full flex items-center justify-between px-4 py-3 bg-white border border-gray-100 hover:border-hoja hover:shadow-md rounded-xl transition-all font-medium text-gray-700 group"
              >
                <span>Mi Historial de Pedidos</span>
                <span className="w-6 h-6 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-hoja/10 group-hover:text-hoja transition-colors">→</span>
              </button>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Notificaciones</h3>
              <a href="#" className="text-sm text-cacao font-medium hover:underline">Ver todo</a>
            </div>
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                 <div className="flex items-center justify-center w-6 h-6 rounded-full border border-white bg-green-100 text-green-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                   <Users className="w-3 h-3" />
                 </div>
                 <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.25rem)] p-3 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="flex items-center justify-between mb-1">
                       <span className="font-bold text-gray-900 text-sm">¡Bienvenido!</span>
                       <span className="text-xs text-gray-500">Hoy</span>
                    </div>
                    <p className="text-xs text-gray-600">Gracias por unirte a APCOER.</p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardCliente;
