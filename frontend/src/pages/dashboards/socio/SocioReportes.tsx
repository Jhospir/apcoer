import { TrendingUp, BarChart3, AlertCircle, Calendar } from 'lucide-react';

const SocioReportes = () => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-cacao">Mis Reportes Anuales</h2>
          <p className="text-gray-500">Resumen de desempeño y alertas de la temporada 2026</p>
        </div>
      </div>

      {/* Alertas */}
      <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 flex items-start gap-4 mb-8">
        <AlertCircle className="w-6 h-6 text-orange-500 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-orange-800">Alerta de Certificación</h4>
          <p className="text-orange-700 text-sm mt-1">
            La certificación orgánica de tus parcelas (SENASAG) vence el 30/12/2026. Recuerda coordinar con el técnico para la inspección anual.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-oro/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <p className="text-sm font-medium text-gray-500 mb-1">Total Entregado (2026)</p>
            <h3 className="text-3xl font-bold text-gray-900">200 kg</h3>
            <p className="text-xs text-green-600 font-medium flex items-center mt-2">
              <TrendingUp className="w-3 h-3 mr-1" /> +15% vs 2025
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-green-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <p className="text-sm font-medium text-gray-500 mb-1">Ingresos Generados</p>
            <h3 className="text-3xl font-bold text-gray-900">16,200 BOB</h3>
            <p className="text-xs text-gray-400 font-medium flex items-center mt-2">
              <Calendar className="w-3 h-3 mr-1" /> Acumulado hasta Mayo
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="relative z-10">
            <p className="text-sm font-medium text-gray-500 mb-1">Promedio de Calidad</p>
            <h3 className="text-3xl font-bold text-gray-900">Tipo A <span className="text-lg text-gray-400 font-normal">(60%)</span></h3>
            <p className="text-xs text-blue-600 font-medium flex items-center mt-2">
              <BarChart3 className="w-3 h-3 mr-1" /> Excelente rendimiento
            </p>
          </div>
        </div>
      </div>

      {/* Gráfico Simulado */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
         <h3 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Entregas Mensuales (Kg)</h3>
         <div className="h-64 flex items-end gap-2 sm:gap-4 justify-between pt-8 pb-2">
            {/* Barras de mock */}
            {[
              { mes: 'Ene', val: 0 },
              { mes: 'Feb', val: 0 },
              { mes: 'Mar', val: 120, active: true },
              { mes: 'Abr', val: 0 },
              { mes: 'May', val: 80, active: true },
              { mes: 'Jun', val: 0 },
              { mes: 'Jul', val: 0 },
              { mes: 'Ago', val: 0 },
              { mes: 'Sep', val: 0 },
              { mes: 'Oct', val: 0 },
              { mes: 'Nov', val: 0 },
              { mes: 'Dic', val: 0 },
            ].map((item) => (
              <div key={item.mes} className="flex-1 flex flex-col items-center group">
                 <div className="relative w-full flex justify-center">
                    <span className="absolute -top-6 text-xs font-bold text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.val}
                    </span>
                    <div 
                      className={`w-full max-w-[40px] rounded-t-lg transition-all duration-500 ${item.active ? 'bg-oro group-hover:bg-yellow-600' : 'bg-gray-100'}`}
                      style={{ height: `${Math.max(item.val, 5)}px` }}
                    ></div>
                 </div>
                 <span className="text-xs text-gray-400 mt-2">{item.mes}</span>
              </div>
            ))}
         </div>
      </div>

    </div>
  );
};

export default SocioReportes;
