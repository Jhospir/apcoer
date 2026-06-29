import { Package, Map as MapIcon, ShieldCheck, TrendingUp } from 'lucide-react';

interface SocioInicioProps {
  onTabChange: (tab: string) => void;
}

const SocioInicio = ({ onTabChange }: SocioInicioProps) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Entregas Resumen */}
        <div 
          onClick={() => onTabChange('entregas')}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-oro/10 rounded-xl group-hover:bg-oro/20 transition-colors">
              <Package className="w-6 h-6 text-cacao" />
            </div>
            <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">+2 este mes</span>
          </div>
          <p className="text-sm text-gray-500 font-medium">Entregas Totales</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">12 Sacos</h3>
          <p className="text-xs text-gray-400 mt-2">Haz clic para ver detalles</p>
        </div>

        {/* Parcelas Resumen */}
        <div 
          onClick={() => onTabChange('parcelas')}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-50 rounded-xl group-hover:bg-green-100 transition-colors">
              <MapIcon className="w-6 h-6 text-green-700" />
            </div>
            <span className="text-xs font-bold text-cacao bg-primary-50 px-2 py-1 rounded-full">Activas</span>
          </div>
          <p className="text-sm text-gray-500 font-medium">Mis Parcelas</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">5.5 Hectáreas</h3>
          <p className="text-xs text-gray-400 mt-2">2 parcelas registradas</p>
        </div>

        {/* Certificación Resumen */}
        <div 
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-50 rounded-xl">
              <ShieldCheck className="w-6 h-6 text-blue-700" />
            </div>
            <span className="text-xs font-bold text-green-600">SENASAG</span>
          </div>
          <p className="text-sm text-gray-500 font-medium">Estado Orgánico</p>
          <h3 className="text-2xl font-bold text-green-700 mt-1">Vigente</h3>
          <p className="text-xs text-gray-400 mt-2">Vence: Dic 2026</p>
        </div>

        {/* Ingresos Resumen */}
        <div 
          onClick={() => onTabChange('reportes')}
          className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-cacao/5 rounded-xl group-hover:bg-cacao/10 transition-colors">
              <TrendingUp className="w-6 h-6 text-cacao" />
            </div>
          </div>
          <p className="text-sm text-gray-500 font-medium">Ingresos Anuales</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">16,200 BOB</h3>
          <p className="text-xs text-gray-400 mt-2">Ver reporte completo</p>
        </div>
      </div>

      <div className="mt-8 bg-primary-900 text-white rounded-2xl p-8 relative overflow-hidden shadow-lg">
        <div className="relative z-10 max-w-2xl">
          <h3 className="text-2xl font-bold mb-2">Bienvenido a tu nueva oficina virtual</h3>
          <p className="text-primary-100 mb-6 text-lg">
            Desde aquí podrás gestionar todas tus entregas, verificar la trazabilidad de tu cacao y mantener tus certificaciones al día de manera sencilla.
          </p>
          <button 
            onClick={() => onTabChange('trazabilidad')}
            className="bg-oro text-cacao font-bold px-6 py-3 rounded-xl hover:bg-yellow-600 transition-colors"
          >
            Buscar Trazabilidad con QR
          </button>
        </div>
        <div className="absolute right-0 bottom-0 opacity-20 pointer-events-none w-64 h-64 translate-x-1/4 translate-y-1/4">
          <Package className="w-full h-full" />
        </div>
      </div>
    </div>
  );
};

export default SocioInicio;
