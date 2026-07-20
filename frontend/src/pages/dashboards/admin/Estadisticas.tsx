import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { BarChart3, Calendar, Download, Loader2, Package, Scale, TrendingUp, Users } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';

interface MonthlyAcopio {
  mes: string;
  total_kg: number;
}

interface VariedadAcopio {
  variedad: string;
  total_kg: number;
}

interface StatsData {
  totalSocios: number;
  totalParcelas: number;
  acopioMensualTN: number;
  ordenesActivas: number;
}

const Estadisticas = () => {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyAcopio[]>([]);
  const [variedadData, setVariedadData] = useState<VariedadAcopio[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fallback Mock Data in case database is empty/fresh
  const defaultMonthly: MonthlyAcopio[] = [
    { mes: 'Enero', total_kg: 1200 },
    { mes: 'Febrero', total_kg: 980 },
    { mes: 'Marzo', total_kg: 1450 },
    { mes: 'Abril', total_kg: 1600 },
    { mes: 'Mayo', total_kg: 2100 },
    { mes: 'Junio', total_kg: 1850 }
  ];

  const defaultVariedad: VariedadAcopio[] = [
    { variedad: 'Cacao Criollo', total_kg: 3800 },
    { variedad: 'Cacao Forastero', total_kg: 2100 },
    { variedad: 'Cacao Trinitario', total_kg: 1300 }
  ];

  useEffect(() => {
    const fetchStatsAndGraphics = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const [statsRes, graphicsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/dashboard/admin/stats`, { headers }),
          fetch(`${API_BASE_URL}/dashboard/stats/graficos`, { headers })
        ]);

        if (statsRes.ok) {
          const statsJson = await statsRes.json();
          setStats(statsJson);
        }

        if (graphicsRes.ok) {
          const graphicsJson = await graphicsRes.json();
          if (graphicsJson.acopioPorMes && graphicsJson.acopioPorMes.length > 0) {
            setMonthlyData(graphicsJson.acopioPorMes);
          } else {
            setMonthlyData(defaultMonthly);
          }

          if (graphicsJson.acopioPorVariedad && graphicsJson.acopioPorVariedad.length > 0) {
            setVariedadData(graphicsJson.acopioPorVariedad);
          } else {
            setVariedadData(defaultVariedad);
          }
        }
      } catch (err) {
        console.error('Error fetching statistics:', err);
        setMonthlyData(defaultMonthly);
        setVariedadData(defaultVariedad);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatsAndGraphics();
  }, []);

  // SVG Bar Chart helper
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
        {/* Gridlines */}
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

        {/* Bars */}
        {data.map((d, i) => {
          const x = padding + i * (barWidth + gap);
          const barHeight = (d.total_kg / maxVal) * (chartHeight - padding);
          const y = chartHeight - barHeight;

          return (
            <g key={i} className="group">
              {/* Tooltip background & text on hover */}
              <rect
                x={x - 10}
                y={y - 25}
                width={barWidth + 20}
                height={20}
                rx={4}
                className="fill-cacao opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              />
              <text
                x={x + barWidth / 2}
                y={y - 12}
                textAnchor="middle"
                className="text-[9px] font-bold fill-white opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              >
                {d.total_kg} kg
              </text>

              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={6}
                className="fill-cacao hover:fill-oro transition-colors duration-300 shadow-sm cursor-pointer"
              />

              {/* X Label */}
              <text
                x={x + barWidth / 2}
                y={chartHeight + 18}
                textAnchor="middle"
                className="text-[10px] font-bold fill-gray-500"
              >
                {d.mes}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  // SVG Donut Chart helper
  const renderDonutChart = () => {
    const data = variedadData.length > 0 ? variedadData : defaultVariedad;
    const total = data.reduce((sum, d) => sum + d.total_kg, 0);
    let accumulatedPercent = 0;
    const colors = ['#6d4c41', '#e5a93b', '#4caf50', '#2196f3'];

    return (
      <div className="flex flex-col sm:flex-row items-center gap-8 justify-center">
        {/* SVG Donut */}
        <div className="relative w-44 h-44 shrink-0">
          <svg viewBox="0 0 36 36" className="w-full h-full">
            <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f3f4f6" strokeWidth="3" />
            {data.map((d, i) => {
              const percent = (d.total_kg / total) * 100;
              const strokeDasharray = `${percent} ${100 - percent}`;
              const strokeDashoffset = 100 - accumulatedPercent + 25; // 25 is rotation offset to start from top
              accumulatedPercent += percent;

              return (
                <circle
                  key={i}
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke={colors[i % colors.length]}
                  strokeWidth="3.2"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-1000 ease-out"
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Total</span>
            <span className="text-lg font-black text-cacao">{(total / 1000).toFixed(1)} TN</span>
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-3 w-full">
          {data.map((d, i) => {
            const percent = total > 0 ? ((d.total_kg / total) * 100).toFixed(1) : '0';
            return (
              <div key={i} className="flex items-center justify-between p-2.5 hover:bg-gray-50 rounded-xl transition-all border border-transparent hover:border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: colors[i % colors.length] }}></span>
                  <span className="text-xs font-bold text-gray-700">{d.variedad || 'Desconocida'}</span>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-gray-900">{d.total_kg} kg</div>
                  <div className="text-[10px] text-gray-400 font-semibold">{percent}%</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout title="Métricas y Estadísticas del Sistema">
      <div className="space-y-8 max-w-7xl mx-auto">
        
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="text-sm font-semibold text-cacao uppercase tracking-wider">Análisis y Auditorías</p>
            <h1 className="text-3xl font-bold text-gray-900 mt-1">Reporte Estadístico APCOER</h1>
          </div>
          <button className="flex items-center gap-2 bg-cacao text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-opacity-90 shadow-md shadow-cacao/10 transition-all">
            <Download className="w-4 h-4" /> Exportar Informe PDF
          </button>
        </div>

        {/* Tarjetas de Resumen */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="animate-spin text-cacao w-12 h-12" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 animate-pulse">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Socios Productores</p>
                  <h3 className="text-2xl font-black text-cacao mt-1">{stats?.totalSocios}</h3>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                  <Scale className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Parcelas Totales</p>
                  <h3 className="text-2xl font-black text-green-600 mt-1">{stats?.totalParcelas}</h3>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-50 text-oro flex items-center justify-center shrink-0">
                  <Package className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Acopio Mensual</p>
                  <h3 className="text-2xl font-black text-oro mt-1">{stats?.acopioMensualTN?.toFixed(2)} TN</h3>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pedidos Pendientes</p>
                  <h3 className="text-2xl font-black text-blue-600 mt-1">{stats?.ordenesActivas}</h3>
                </div>
              </div>
            </div>

            {/* Gráficos Principales */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Gráfico de Acopio Mensual */}
              <div className="card p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-cacao" /> Rendimiento Mensual de Cacao
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">Kilogramos de cacao acopiados en los últimos 6 meses</p>
                  </div>
                  <Calendar className="w-5 h-5 text-gray-300" />
                </div>
                <div className="h-64 flex items-center justify-center bg-gray-50/20 p-4 rounded-2xl border border-gray-100">
                  {renderBarChart()}
                </div>
              </div>

              {/* Distribución por Variedad */}
              <div className="card p-6">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <Scale className="w-5 h-5 text-oro" /> Distribución por Variedad de Cacao
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">Porcentaje y peso de cacao según su variedad de cultivo</p>
                  </div>
                  <Calendar className="w-5 h-5 text-gray-300" />
                </div>
                <div className="h-64 flex items-center justify-center bg-gray-50/20 p-4 rounded-2xl border border-gray-100">
                  {renderDonutChart()}
                </div>
              </div>
            </div>
          </>
        )}

      </div>
    </DashboardLayout>
  );
};

export default Estadisticas;
