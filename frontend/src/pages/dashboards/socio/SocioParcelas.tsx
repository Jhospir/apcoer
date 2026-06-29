import { MapIcon, Leaf, ShieldCheck, Maximize2 } from 'lucide-react';

const SocioParcelas = () => {
  const parcelas = [
    {
      id: 1,
      codigo: 'APCOER-047-P01',
      hectareas: 3.5,
      cultivo: 'Cacao Criollo',
      geo: '-17.389 -63.452',
      estado: 'Vigente',
      vencimiento: '30/12/2026'
    },
    {
      id: 2,
      codigo: 'APCOER-047-P02',
      hectareas: 2.0,
      cultivo: 'Cacao Criollo',
      geo: '-17.391 -63.449',
      estado: 'Vigente',
      vencimiento: '30/12/2026'
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-cacao">Mis Parcelas</h2>
          <p className="text-gray-500">Gestión de áreas de cultivo y certificaciones orgánicas</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {parcelas.map((parcela) => (
          <div key={parcela.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
            {/* Mapa simulado */}
            <div className="h-48 bg-primary-100 relative group overflow-hidden">
              <img 
                src={`https://images.unsplash.com/photo-1628186175051-7892eb5f7a1f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80`} 
                alt="Vista satelital de parcela"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-4 left-4 text-white">
                <div className="flex items-center gap-2 font-mono text-sm">
                  <MapIcon className="w-4 h-4" /> {parcela.geo}
                </div>
              </div>
              <button className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-md rounded-lg text-white hover:bg-white/40 transition-colors">
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{parcela.codigo}</h3>
                  <p className="text-gray-500 font-medium">{parcela.hectareas} Hectáreas • {parcela.cultivo}</p>
                </div>
              </div>

              <div className="mt-auto bg-green-50 rounded-xl p-4 border border-green-100 flex items-start gap-4">
                <div className="bg-green-100 p-2 rounded-lg text-green-700 mt-1">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-green-800 flex items-center gap-2">
                    Certificación Orgánica <Leaf className="w-4 h-4" />
                  </h4>
                  <p className="text-sm text-green-700 mt-1">
                    Estado: <span className="font-bold">{parcela.estado}</span> (SENASAG)
                  </p>
                  <p className="text-xs text-green-600 mt-1">Válido hasta: {parcela.vencimiento}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SocioParcelas;
