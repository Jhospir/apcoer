import React, { useState, useEffect } from 'react';
import { PackagePlus, Scale, AlertCircle, CheckCircle2, QrCode, Printer, Map } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';
import { useNavigate } from 'react-router-dom';

interface Socio {
  id: number;
  socio_id: number;
  nombre: string;
}

interface Parcela {
  id: number;
  socio_id: number;
  codigo: string;
  hectareas: string;
  estado_organico: boolean;
}

const RegistrarEntrega = () => {
  const navigate = useNavigate();
  const [socios, setSocios] = useState<Socio[]>([]);
  const [parcelas, setParcelas] = useState<Parcela[]>([]);
  const [parcelasFiltradas, setParcelasFiltradas] = useState<Parcela[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  // Estado de éxito y QR
  const [successData, setSuccessData] = useState<{
    qr_url: string;
    codigo_qr: string;
    peso_kg: string;
    calidad: string;
    socio_nombre: string;
    tipo_cacao: string;
    precio_compra: string;
    total_pago: number;
  } | null>(null);

  const [formData, setFormData] = useState({
    socio_id: '',
    parcela_id: '',
    peso_kg: '',
    calidad: 'Primera',
    tipo_cacao: 'Grano',
    precio_compra: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const [usersRes, parcelasRes] = await Promise.all([
          fetch('http://localhost:5000/api/usuarios', { headers }),
          fetch('http://localhost:5000/api/acopio/parcelas', { headers })
        ]);

        if (usersRes.ok && parcelasRes.ok) {
          const allUsers = await usersRes.json();
          const allParcelas = await parcelasRes.json();
          
          setSocios(allUsers.filter((u: any) => u.rol === 'Socio' && u.socio_id));
          setParcelas(allParcelas);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Error de conexión al cargar datos.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filtrar parcelas automáticamente cuando se selecciona un socio
  useEffect(() => {
    if (formData.socio_id) {
      const filtradas = parcelas.filter(p => p.socio_id.toString() === formData.socio_id);
      setParcelasFiltradas(filtradas);
      // Resetear la parcela seleccionada
      setFormData(prev => ({ ...prev, parcela_id: '' }));
    } else {
      setParcelasFiltradas([]);
    }
  }, [formData.socio_id, parcelas]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const totalPago = (parseFloat(formData.peso_kg) || 0) * (parseFloat(formData.precio_compra) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/acopio/entregas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          socio_id: parseInt(formData.socio_id),
          parcela_id: parseInt(formData.parcela_id),
          peso_kg: parseFloat(formData.peso_kg),
          calidad: formData.calidad,
          tipo_cacao: formData.tipo_cacao,
          precio_compra: parseFloat(formData.precio_compra) || 0,
          total_pago: totalPago
        })
      });

      const data = await response.json();

      if (response.ok) {
        // Encontrar el nombre del socio para el recibo
        const socio = socios.find(s => s.socio_id.toString() === formData.socio_id);
        
        setSuccessData({
          qr_url: data.qr_url,
          codigo_qr: data.entrega.codigo_qr,
          peso_kg: formData.peso_kg,
          calidad: formData.calidad,
          socio_nombre: socio?.nombre || 'Socio Desconocido',
          tipo_cacao: formData.tipo_cacao,
          precio_compra: formData.precio_compra,
          total_pago: totalPago
        });
      } else {
        setError(data.error || 'Error al registrar la entrega.');
      }
    } catch (err) {
      console.error(err);
      setError('Error de conexión con el servidor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ socio_id: '', parcela_id: '', peso_kg: '', calidad: 'Primera', tipo_cacao: 'Grano', precio_compra: '' });
    setSuccessData(null);
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Registrar Entrega">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cacao"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Registrar Entrega de Cacao">
      <div className="max-w-4xl mx-auto p-4 md:p-8">
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-cacao flex items-center gap-3">
            <PackagePlus className="w-8 h-8 text-oro" />
            Nueva Recepción de Cacao
          </h1>
          <p className="text-gray-500 mt-2">Registre el peso y genere el código QR de trazabilidad para el lote.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* MODO ÉXITO / RECIBO QR */}
        {successData ? (
          <div className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200/50 border border-green-100 text-center animate-in fade-in slide-in-from-bottom-4">
            <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Recepción Exitosa!</h2>
            <p className="text-gray-500 mb-8">El lote ha sido ingresado al sistema con trazabilidad garantizada.</p>

            <div className="max-w-sm mx-auto bg-gray-50 p-6 rounded-3xl border border-gray-200 mb-8 shadow-inner">
              <div className="bg-white p-4 rounded-2xl shadow-sm mb-6 flex justify-center">
                <img src={successData.qr_url} alt="Código QR" className="w-48 h-48" />
              </div>
              
              <div className="space-y-3 text-sm text-left">
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-500">Productor:</span>
                  <span className="font-bold text-cacao">{successData.socio_nombre}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-500">Código Lote:</span>
                  <span className="font-mono font-bold text-blue-600">{successData.codigo_qr}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-500">Tipo de Cacao:</span>
                  <span className="font-bold text-cacao">{successData.tipo_cacao}</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-500">Precio de Compra:</span>
                  <span className="font-bold text-gray-800">{successData.precio_compra} BOB/kg</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-500">Peso Neto:</span>
                  <span className="font-black text-green-600 text-base">{successData.peso_kg} kg</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 pb-2">
                  <span className="text-gray-500">Calidad:</span>
                  <span className="font-bold text-orange-600 uppercase">{successData.calidad}</span>
                </div>
                <div className="flex justify-between pb-1 bg-yellow-50 p-2 rounded-xl">
                  <span className="text-gray-700 font-bold">Total a Pagar:</span>
                  <span className="font-black text-oro text-base">{successData.total_pago.toFixed(2)} BOB</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => window.print()} 
                className="bg-gray-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
              >
                <Printer className="w-5 h-5" /> Imprimir Recibo
              </button>
              <button 
                onClick={resetForm} 
                className="bg-oro text-white px-8 py-3 rounded-xl font-bold hover:bg-yellow-600 transition-colors shadow-lg shadow-oro/30"
              >
                Registrar Otra Entrega
              </button>
            </div>
          </div>
        ) : (
          
          /* MODO FORMULARIO */
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 md:p-8 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Scale className="w-5 h-5 text-cacao" />
                Datos de la Báscula
              </h3>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* SOCIO */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Socio Productor *</label>
                  <select 
                    name="socio_id" 
                    required 
                    value={formData.socio_id} 
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all"
                  >
                    <option value="">Seleccione un productor...</option>
                    {socios.map(s => (
                      <option key={s.id} value={s.socio_id}>{s.nombre}</option>
                    ))}
                  </select>
                </div>

                {/* PARCELA (Dependiente) */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Parcela de Origen *</label>
                  <select 
                    name="parcela_id" 
                    required 
                    disabled={!formData.socio_id || parcelasFiltradas.length === 0}
                    value={formData.parcela_id} 
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all disabled:opacity-60"
                  >
                    <option value="">
                      {!formData.socio_id 
                        ? 'Primero seleccione un productor' 
                        : parcelasFiltradas.length === 0 
                          ? 'El socio no tiene parcelas registradas' 
                          : 'Seleccione una parcela...'}
                    </option>
                    {parcelasFiltradas.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.codigo} ({p.hectareas} ha) - {p.estado_organico ? '🌿 Orgánico' : '❌ No Orgánico'}
                      </option>
                    ))}
                  </select>
                  {parcelasFiltradas.length > 0 && (
                    <p className="text-xs text-green-600 mt-2 flex items-center gap-1 font-medium">
                      <Map className="w-3 h-3" /> Parcelas disponibles: {parcelasFiltradas.length}
                    </p>
                  )}
                </div>

                {/* PESO */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Peso Neto Acopiado (kg) *</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      name="peso_kg" 
                      step="0.01"
                      min="0.1"
                      required 
                      value={formData.peso_kg} 
                      onChange={handleChange}
                      placeholder="Ej. 150.5"
                      className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-cacao focus:border-cacao transition-all text-lg font-bold text-gray-900"
                    />
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <span className="text-gray-500 font-bold">kg</span>
                    </div>
                  </div>
                </div>

                {/* CALIDAD */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Calidad del Grano *</label>
                  <select 
                    name="calidad" 
                    required 
                    value={formData.calidad} 
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all"
                  >
                    <option value="Extra">Extra (Premium)</option>
                    <option value="Primera">Primera</option>
                    <option value="Segunda">Segunda</option>
                  </select>
                </div>

                {/* TIPO DE CACAO */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Tipo de Cacao *</label>
                  <select 
                    name="tipo_cacao" 
                    required 
                    value={formData.tipo_cacao} 
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all"
                  >
                    <option value="Grano">Cacao en Grano</option>
                    <option value="Baba">Cacao en Baba</option>
                    <option value="Mazorca">Mazorca de Cacao</option>
                  </select>
                </div>

                {/* PRECIO COMPRA */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Precio de Compra (BOB/kg) *</label>
                  <input 
                    type="number" 
                    name="precio_compra" 
                    step="0.01"
                    min="0.01"
                    required 
                    value={formData.precio_compra} 
                    onChange={handleChange}
                    placeholder="Ej. 18.50"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all text-gray-900 font-bold"
                  />
                </div>

                {/* TOTAL A PAGAR (Calculado) */}
                <div className="md:col-span-2 bg-yellow-50/50 p-5 rounded-2xl border border-yellow-100 flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-cacao uppercase tracking-wider">Total Calculado a Pagar</h4>
                    <p className="text-xs text-gray-500 mt-1">Multiplicación de Peso Neto × Precio de Compra</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-oro">{totalPago.toFixed(2)} BOB</span>
                  </div>
                </div>

              </div>

              <div className="pt-6 border-t border-gray-100 flex justify-end gap-4">
                <button 
                  type="button" 
                  onClick={() => navigate(-1)}
                  className="px-6 py-3 text-gray-600 font-bold hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting || !formData.parcela_id}
                  className="bg-cacao text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-cacao/30 hover:bg-opacity-90 transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  ) : (
                    <QrCode className="w-5 h-5" />
                  )}
                  {isSubmitting ? 'Generando QR...' : 'Registrar y Generar QR'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default RegistrarEntrega;
