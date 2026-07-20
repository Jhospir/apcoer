import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { QrCode, Download, ExternalLink } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';

interface Entrega {
  id: number;
  peso_kg: string | number;
  calidad: string;
  codigo_qr: string;
  fecha_entrega: string;
  tipo_cacao: string;
  precio_compra: string | number;
  total_pago: string | number;
  parcela_codigo: string;
  acopiador_nombre: string;
}

const SocioEntregas = () => {
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEntregas = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE_URL}/acopio/mis-entregas`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setEntregas(data);
        } else {
          setError('No se pudo cargar la lista de entregas.');
        }
      } catch (err) {
        console.error(err);
        setError('Error al conectar con el servidor.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchEntregas();
  }, []);

  return (
    <DashboardLayout title="Mis Entregas">
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-cacao"></div>
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm font-medium">
          {error}
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-cacao">Mis Entregas</h2>
              <p className="text-gray-500 font-medium">Historial de cacao entregado al centro de acopio de la asociación</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {entregas.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No tienes registros de entregas de cacao en el sistema.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-gray-50/50 border-b border-gray-100 text-gray-600 font-semibold">
                    <tr>
                      <th className="px-6 py-4">Fecha</th>
                      <th className="px-6 py-4">Código QR</th>
                      <th className="px-6 py-4">Detalle (Kg / Calidad / Tipo)</th>
                      <th className="px-6 py-4">Pago Generado</th>
                      <th className="px-6 py-4">Recepción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {entregas.map((entrega) => (
                      <tr key={entrega.id} className="hover:bg-primary-50/30 transition-colors">
                        <td className="px-6 py-4 font-medium text-gray-900">
                          {new Date(entrega.fecha_entrega).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center text-blue-600 font-mono text-xs bg-blue-50 w-fit px-3 py-1 rounded-lg border border-blue-100">
                            <QrCode className="w-3.5 h-3.5 mr-2" />
                            {entrega.codigo_qr}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <span className="font-bold text-gray-900">{entrega.peso_kg} kg</span>
                            <span className="text-gray-400 mx-2">•</span>
                            <span className="inline-flex bg-orange-150 text-orange-850 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                              {entrega.calidad}
                            </span>
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Procedencia: Parcela {entrega.parcela_codigo} • Tipo: {entrega.tipo_cacao || 'Grano'}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-black text-oro text-base">{parseFloat(entrega.total_pago?.toString() || '0').toFixed(2)} BOB</div>
                          <div className="text-xs text-gray-500 mt-0.5">a {parseFloat(entrega.precio_compra?.toString() || '0').toFixed(2)} BOB/kg</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-xs text-gray-600 font-medium">Acopiador:</div>
                          <div className="text-sm font-semibold text-gray-900 mt-0.5">{entrega.acopiador_nombre || 'No asignado'}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default SocioEntregas;
