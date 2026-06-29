import { useState } from 'react';
import { Search, MapPin, Truck, Factory, PackageCheck, Award } from 'lucide-react';

const SocioTrazabilidad = () => {
  const [searchQr, setSearchQr] = useState('APCOER-1203-001');

  // Simulación de búsqueda para el ejemplo
  const timeline = [
    {
      id: 1,
      icon: MapPin,
      title: 'Cosecha en Parcela',
      description: 'Parcela APCOER-047-P01 (100% Orgánico)',
      date: '10/03/2026',
      status: 'completado'
    },
    {
      id: 2,
      icon: Truck,
      title: 'Entrega en Centro de Acopio',
      description: '120 kg registrados. Calidad A.',
      date: '15/03/2026',
      status: 'completado'
    },
    {
      id: 3,
      icon: Factory,
      title: 'Fermentación y Secado',
      description: 'Proceso en cajones centralizados finalizado.',
      date: '25/03/2026',
      status: 'completado'
    },
    {
      id: 4,
      icon: PackageCheck,
      title: 'Empaquetado y Certificación',
      description: 'Lote certificado exportable orgánico.',
      date: '30/03/2026',
      status: 'completado'
    },
    {
      id: 5,
      icon: Award,
      title: 'Venta a Cliente Final',
      description: 'Vendido a "Chocolates El Ceibo" a precio premium internacional.',
      date: '15/04/2026',
      status: 'completado',
      highlight: true
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-cacao">Trazabilidad de Entregas</h2>
          <p className="text-gray-500">Haz seguimiento al camino de tu cacao orgánico</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        {/* Buscador */}
        <div className="max-w-2xl mx-auto mb-12 text-center">
          <div className="relative">
            <input 
              type="text" 
              value={searchQr}
              onChange={(e) => setSearchQr(e.target.value)}
              placeholder="Ingresa tu código QR de entrega (Ej: APCOER-1203-001)"
              className="w-full px-6 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-lg font-mono focus:border-oro focus:ring-4 focus:ring-oro/20 transition-all outline-none"
            />
            <button className="absolute right-3 top-3 bottom-3 px-6 bg-cacao text-white font-bold rounded-xl hover:bg-primary-900 transition-colors">
              <Search className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm text-gray-400 mt-3">Ingresa el código que está en tu recibo de entrega física.</p>
        </div>

        {/* Timeline */}
        {searchQr === 'APCOER-1203-001' && (
          <div className="max-w-3xl mx-auto mt-8 relative">
            <div className="absolute left-[39px] top-0 bottom-0 w-0.5 bg-gray-100"></div>
            
            <div className="space-y-8">
              {timeline.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.id} className="relative flex gap-6 items-start group">
                    <div className={`relative z-10 w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-105 ${
                      step.highlight ? 'bg-gradient-to-br from-oro to-yellow-600 text-white shadow-oro/30' : 'bg-white border-2 border-primary-100 text-cacao'
                    }`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <div className={`flex-1 pt-3 ${index !== timeline.length -1 ? 'pb-8' : ''}`}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-1">
                        <h4 className={`text-xl font-bold ${step.highlight ? 'text-oro' : 'text-gray-900'}`}>
                          {step.title}
                        </h4>
                        <span className="text-sm font-semibold text-gray-400 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                          {step.date}
                        </span>
                      </div>
                      <p className="text-gray-600">{step.description}</p>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-12 bg-primary-50 rounded-2xl p-6 border border-primary-100 flex flex-col sm:flex-row justify-between items-center gap-4">
               <div>
                 <h4 className="font-bold text-cacao">Certificado de Origen</h4>
                 <p className="text-sm text-gray-600">Documento que avala la procedencia de la parcela P01.</p>
               </div>
               <button className="px-6 py-2 bg-white text-cacao font-bold rounded-xl border border-primary-200 shadow-sm hover:border-oro hover:text-oro transition-colors">
                 Descargar PDF
               </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SocioTrazabilidad;
