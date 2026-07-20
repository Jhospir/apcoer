import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import {
  Shield, Plus, Search, Calendar, Award,
  AlertTriangle, CheckCircle, XCircle, X, Loader2, History, Copy
} from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';

interface TrazabilidadLot {
  trazabilidad_id: number;
  estado_organico: boolean;
  certificacion_id: string | null;
  entrega_id: number;
  peso_kg: string | number;
  calidad: string;
  fecha_entrega: string;
  tipo_cacao: string;
  codigo_qr: string;
  parcela_id: number;
  parcela_codigo: string;
  variedad: string;
  anio_plantacion: number;
  etapa: string;
  socio_nombre: string;
}

interface Insumo {
  id: number;
  nombre: string;
  fecha_aplicacion: string;
  tecnico_nombre: string;
}

const PROHIBITED_CHEMICALS = ['glifosato', 'paraquat', 'clorpirifos', 'cipermetrina'];

const GestionInspecciones = () => {
  const { user } = useAuth();
  const token = localStorage.getItem('token');

  // Lotes & Insumos States
  const [lotes, setLotes] = useState<TrazabilidadLot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  // Selected Lot Details (History drawer/modal)
  const [selectedLot, setSelectedLot] = useState<TrazabilidadLot | null>(null);
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [isLoadingInsumos, setIsLoadingInsumos] = useState(false);

  // New Inspection Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeLot, setActiveLot] = useState<TrazabilidadLot | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    nombre_insumo: '',
    fecha_aplicacion: new Date().toISOString().split('T')[0],
    cantidad: '1'
  });

  const fetchLotes = async () => {
    try {
      setIsLoading(true);
      setError('');
      const response = await fetch(`${API_BASE_URL}/trazabilidad`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLotes(data);
      } else {
        setError('Error al obtener la lista de lotes de trazabilidad.');
      }
    } catch (err) {
      console.error(err);
      setError('Error de conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchInsumos = async (trazId: number) => {
    try {
      setIsLoadingInsumos(true);
      const response = await fetch(`http://localhost:5000/api/trazabilidad/${trazId}/insumos`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setInsumos(data);
      } else {
        console.error('Error al obtener insumos');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingInsumos(false);
    }
  };

  useEffect(() => {
    fetchLotes();
  }, []);

  const handleOpenInspecciones = (lot: TrazabilidadLot) => {
    setSelectedLot(lot);
    fetchInsumos(lot.trazabilidad_id);
  };

  const handleOpenModal = (lot: TrazabilidadLot) => {
    setActiveLot(lot);
    setForm({
      nombre_insumo: '',
      fecha_aplicacion: new Date().toISOString().split('T')[0],
      cantidad: '1'
    });
    setIsModalOpen(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLot) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/trazabilidad/insumos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          trazabilidad_id: activeLot.trazabilidad_id,
          nombre_insumo: form.nombre_insumo,
          fecha_aplicacion: form.fecha_aplicacion,
          cantidad: parseFloat(form.cantidad) || 1
        })
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message);
        setIsModalOpen(false);
        fetchLotes(); // Reload to see organic status updates
        if (selectedLot && selectedLot.trazabilidad_id === activeLot.trazabilidad_id) {
          fetchInsumos(activeLot.trazabilidad_id);
        }
      } else {
        alert(data.error || 'Error al registrar insumo');
      }
    } catch (err) {
      console.error(err);
      alert('Error de red al intentar registrar el insumo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered lots
  const filteredLotes = lotes.filter(l =>
    l.codigo_qr.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.socio_nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.parcela_codigo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Stats calculation
  const totalLotes = lotes.length;
  const lotesOrganicos = lotes.filter(l => l.estado_organico).length;
  const lotesRevocados = totalLotes - lotesOrganicos;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Código de lote copiado al portapapeles!');
  };

  const isChemicalProhibited = (name: string) => {
    const norm = name.toLowerCase();
    return PROHIBITED_CHEMICALS.some(q => norm.includes(q));
  };

  return (
    <DashboardLayout title="Auditoría e Inspecciones SPG">
      <div className="space-y-8 max-w-7xl mx-auto">

        {/* Encabezado */}
        <div>
          <p className="text-sm font-semibold text-hoja uppercase tracking-wider">Supervisión y Control de Calidad</p>
          <h1 className="text-3xl font-bold text-gray-900 mt-1">Auditoría de Insumos Orgánicos</h1>
          <p className="text-gray-500 mt-2">
            Inspecciona lotes de cacao recolectados y registra insumos aplicados en la parcela. Si se detecta un agroquímico prohibido, el estatus orgánico del lote y de la parcela se revocará de inmediato.
          </p>
        </div>

        {/* Tarjetas Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary-50 text-cacao flex items-center justify-center shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Lotes Registrados</p>
              <h3 className="text-2xl font-black text-gray-900 mt-1">{totalLotes}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Lotes Orgánicos Certificados</p>
              <h3 className="text-2xl font-black text-green-600 mt-1">{lotesOrganicos}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Certificaciones Revocadas</p>
              <h3 className="text-2xl font-black text-red-600 mt-1">{lotesRevocados}</h3>
            </div>
          </div>
        </div>

        {/* Listado de Lotes */}
        <div className="card">
          <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full max-w-md group">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-hoja transition-colors" />
              <input
                type="text"
                placeholder="Buscar por lote QR, socio o código parcela..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-hoja/20 focus:border-hoja outline-none transition-all"
              />
            </div>
            <button
              onClick={fetchLotes}
              className="text-xs text-hoja font-bold hover:underline"
            >
              Actualizar Lista
            </button>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="animate-spin text-hoja w-12 h-12" />
            </div>
          ) : error && lotes.length === 0 ? (
            <div className="p-6 text-center text-red-600 font-bold">{error}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-150 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    <th className="px-6 py-4">Lote QR</th>
                    <th className="px-6 py-4">Socio Productor</th>
                    <th className="px-6 py-4">Cultivo Parcela</th>
                    <th className="px-6 py-4">Rendimiento (kg)</th>
                    <th className="px-6 py-4">Certificación</th>
                    <th className="px-6 py-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredLotes.map(l => (
                    <tr key={l.trazabilidad_id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 font-mono font-bold text-blue-600">
                          <span>{l.codigo_qr.substring(0, 15)}...</span>
                          <button
                            onClick={() => copyToClipboard(l.codigo_qr)}
                            className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600"
                            title="Copiar Lote completo"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-800">{l.socio_nombre}</td>
                      <td className="px-6 py-4">
                        <div className="text-gray-800 font-medium">Parcela: <span className="font-bold">{l.parcela_codigo}</span></div>
                        <div className="text-xs text-gray-400 mt-0.5">{l.variedad} ({l.etapa})</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{parseFloat(l.peso_kg.toString()).toFixed(1)} kg</div>
                        <div className="text-xs text-gray-500">Calidad: {l.calidad}</div>
                      </td>
                      <td className="px-6 py-4">
                        {l.estado_organico ? (
                          <span className="bg-green-50 text-green-700 text-xs px-2.5 py-1 rounded-full border border-green-150 font-bold inline-flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Orgánico SPG
                          </span>
                        ) : (
                          <span className="bg-red-50 text-red-700 text-xs px-2.5 py-1 rounded-full border border-red-150 font-bold inline-flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> Revocado (Químicos)
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenInspecciones(l)}
                            className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1"
                            title="Ver Insumos Aplicados"
                          >
                            <History className="w-3.5 h-3.5" /> Historial
                          </button>
                          <button
                            onClick={() => handleOpenModal(l)}
                            disabled={!l.estado_organico}
                            className="bg-hoja text-white py-1.5 px-3 rounded-xl font-bold hover:bg-opacity-90 transition-all text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            + Insumo
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredLotes.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-gray-500">No se encontraron lotes de trazabilidad.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Panel de Historial de Insumos */}
        {selectedLot && (
          <div className="card p-6 border-hoja/20 bg-hoja/5/5">
            <div className="flex justify-between items-center pb-4 border-b border-gray-150 mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-hoja" /> Historial de Insumos: Lote {selectedLot.codigo_qr.substring(0, 15)}...
                </h3>
                <p className="text-xs text-gray-500 mt-1">Parcela de producción: {selectedLot.parcela_codigo} ({selectedLot.variedad})</p>
              </div>
              <button
                onClick={() => setSelectedLot(null)}
                className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isLoadingInsumos ? (
              <div className="flex justify-center py-6">
                <Loader2 className="animate-spin text-hoja w-6 h-6" />
              </div>
            ) : insumos.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4">No se han registrado aplicaciones de insumos en este lote aún.</p>
            ) : (
              <div className="space-y-3">
                {insumos.map(ins => {
                  const prohibido = isChemicalProhibited(ins.nombre);
                  return (
                    <div
                      key={ins.id}
                      className={`p-3 rounded-xl border flex justify-between items-center ${prohibido ? 'bg-red-50/50 border-red-200 text-red-900' : 'bg-white border-gray-100 text-gray-800'
                        }`}
                    >
                      <div>
                        <p className="font-bold text-sm flex items-center gap-1.5">
                          {ins.nombre}
                          {prohibido && (
                            <span className="text-[10px] bg-red-600 text-white font-black px-1.5 py-0.5 rounded">
                              PROHIBIDO / QUÍMICO
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">Técnico Auditor: {ins.tecnico_nombre}</p>
                      </div>
                      <div className="text-xs font-semibold text-gray-500">
                        {new Date(ins.fecha_aplicacion).toLocaleDateString('es-BO')}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Modal de Registro de Insumo */}
        {isModalOpen && activeLot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900">Auditar Insumo de Producción</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-3 bg-primary-50 rounded-2xl border border-primary-100 text-xs text-cacao leading-relaxed">
                  <strong>Detalles del Lote a Auditar:</strong>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div>Socio: <strong className="font-bold">{activeLot.socio_nombre}</strong></div>
                    <div>Parcela: <strong className="font-bold">{activeLot.parcela_codigo}</strong></div>
                    <div>Variedad: <strong className="font-bold">{activeLot.variedad}</strong></div>
                    <div>Año: <strong className="font-bold">{activeLot.anio_plantacion}</strong></div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Nombre del Insumo / Producto *
                  </label>
                  <input
                    type="text"
                    name="nombre_insumo"
                    required
                    value={form.nombre_insumo}
                    onChange={handleInputChange}
                    placeholder="Ej. Compost Orgánico, Glifosato, Humus..."
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-hoja focus:border-hoja bg-white text-gray-900"
                  />

                  {form.nombre_insumo && isChemicalProhibited(form.nombre_insumo) && (
                    <div className="mt-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-start gap-1.5 font-bold animate-pulse">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                      <span>ATENCIÓN: El insumo ingresado contiene un químico prohibido ({PROHIBITED_CHEMICALS.join(', ')}). Al registrarlo se revocará la certificación orgánica.</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                      Fecha Aplicación *
                    </label>
                    <input
                      type="date"
                      name="fecha_aplicacion"
                      required
                      value={form.fecha_aplicacion}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-hoja focus:border-hoja bg-white text-gray-900 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                      Cantidad
                    </label>
                    <input
                      type="number"
                      name="cantidad"
                      value={form.cantidad}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-hoja focus:border-hoja bg-white text-gray-900 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-gray-500 font-bold hover:bg-gray-150 rounded-xl transition-all text-sm"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-hoja text-white px-6 py-2 rounded-xl font-bold hover:bg-opacity-90 shadow-md shadow-hoja/10 flex items-center gap-2 transition-all text-sm disabled:opacity-50"
                  >
                    {isSubmitting ? 'Registrando...' : 'Registrar Auditoría'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default GestionInspecciones;
