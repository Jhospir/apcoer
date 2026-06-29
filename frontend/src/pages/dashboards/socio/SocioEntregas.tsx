import { QrCode, Download, ExternalLink } from 'lucide-react';

const SocioEntregas = () => {
  // Datos simulados de Emiliano Choque
  const entregas = [
    {
      id: 1,
      fecha: '2026-05-20',
      peso: 80,
      calidad: 'B',
      precio: 75,
      total: 6000,
      qr: 'APCOER-1204-002',
      estado: 'Recibido'
    },
    {
      id: 2,
      fecha: '2026-03-15',
      peso: 120,
      calidad: 'A',
      precio: 85,
      total: 10200,
      qr: 'APCOER-1203-001',
      estado: 'Fermentando'
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-cacao">Mis Entregas</h2>
          <p className="text-gray-500">Historial de cacao entregado al centro de acopio</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-100 text-gray-600 font-semibold">
              <tr>
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4">Código QR</th>
                <th className="px-6 py-4">Detalle (Kg / Calidad)</th>
                <th className="px-6 py-4">Pago Generado</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {entregas.map((entrega) => (
                <tr key={entrega.id} className="hover:bg-primary-50/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {new Date(entrega.fecha).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center text-oro font-medium bg-oro/10 w-fit px-3 py-1 rounded-lg border border-oro/20">
                      <QrCode className="w-4 h-4 mr-2" />
                      {entrega.qr}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <span className="font-bold text-gray-900">{entrega.peso} kg</span>
                      <span className="text-gray-400 mx-2">•</span>
                      <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                        entrega.calidad === 'A' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        Calidad {entrega.calidad}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Estado: {entrega.estado}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-cacao">{entrega.total.toLocaleString()} BOB</div>
                    <div className="text-xs text-gray-500">a {entrega.precio} BOB/kg</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button className="p-2 text-gray-400 hover:text-oro hover:bg-oro/10 rounded-lg transition-colors" title="Ver detalle trazabilidad">
                        <ExternalLink className="w-5 h-5" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-cacao hover:bg-primary-100 rounded-lg transition-colors" title="Descargar Recibo PDF">
                        <Download className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SocioEntregas;
