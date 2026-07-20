import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { PackagePlus, Scale, AlertCircle, CheckCircle2, QrCode, Printer, Map } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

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
  const { user } = useAuth();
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

  const [productos, setProductos] = useState<{ id: number; nombre: string }[]>([]);
  const [formData, setFormData] = useState({
    socio_id: '',
    parcela_id: '',
    peso_kg: '',
    calidad: 'Primera',
    tipo_cacao: '',
    producto_id: '',
    precio_compra: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const [usersRes, parcelasRes, prodRes] = await Promise.all([
          fetch(`${API_BASE_URL}/usuarios`, { headers }),
          fetch(`${API_BASE_URL}/acopio/parcelas`, { headers }),
          fetch(`${API_BASE_URL}/productos`)
        ]);

        if (usersRes.ok && parcelasRes.ok && prodRes.ok) {
          const allUsers = await usersRes.json();
          const allParcelas = await parcelasRes.json();
          const allProducts = await prodRes.json();
          
          setSocios(allUsers.filter((u: any) => u.rol === 'Socio' && u.socio_id));
          setParcelas(allParcelas);
          setProductos(allProducts);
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
    const { name, value } = e.target;
    console.log(`Input change - Name: ${name}, Value: ${value}`);
    if (name === 'producto_id') {
      const selectedProd = productos.find(p => p.id.toString() === value);
      setFormData(prev => ({ 
        ...prev, 
        producto_id: value, 
        tipo_cacao: selectedProd ? selectedProd.nombre : '' 
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const totalPago = (parseFloat(formData.peso_kg) || 0) * (parseFloat(formData.precio_compra) || 0);
  console.log(`Calculating totalPago: ${formData.peso_kg} * ${formData.precio_compra} = ${totalPago}`);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/acopio/entregas`, {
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
          total_pago: totalPago,
          producto_id: formData.producto_id ? parseInt(formData.producto_id) : null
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
    setFormData({ socio_id: '', parcela_id: '', peso_kg: '', calidad: 'Primera', tipo_cacao: '', producto_id: '', precio_compra: '' });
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
            {/* CSS inyectado para ocultar todo lo que no sea el ticket al imprimir */}
            <style>{`
              @media print {
                /* Ocultar toda la página */
                body * {
                  visibility: hidden;
                }
                /* Mostrar únicamente el contenedor del ticket */
                #printable-ticket, #printable-ticket * {
                  visibility: visible;
                }
                #printable-ticket {
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 75mm;
                  padding: 5mm;
                  background: white;
                  color: black;
                  font-family: 'Courier New', Courier, monospace;
                  font-size: 12px;
                }
                /* Ajustes de impresión */
                @page {
                  size: auto;
                  margin: 0mm;
                }
              }
            `}</style>

            {/* Elemento oculto para impresión en papel térmico de 75mm */}
            <div id="printable-ticket" className="hidden print:block text-center font-mono text-gray-900 text-xs">
              <div className="font-bold text-base mb-1">APCOER</div>
              <div className="text-[10px] text-gray-500 uppercase mb-2">Asociación de Productores de Cacao Entre Ríos</div>
              <div className="border-b border-dashed border-gray-400 my-2"></div>
              
              <div className="text-left space-y-1 my-3">
                <div><span className="font-bold">Fecha:</span> {new Date().toLocaleString()}</div>
                <div><span className="font-bold">Lote QR:</span> {successData.codigo_qr}</div>
                <div><span className="font-bold">Productor:</span> {successData.socio_nombre}</div>
                <div><span className="font-bold">Tipo Cacao:</span> {successData.tipo_cacao || 'Grano'}</div>
                <div><span className="font-bold">Precio Compra:</span> {parseFloat(successData.precio_compra || '0').toFixed(2)} BOB/kg</div>
                <div><span className="font-bold">Peso Neto:</span> {successData.peso_kg} kg</div>
                <div><span className="font-bold">Calidad:</span> {successData.calidad.toUpperCase()}</div>
                <div><span className="font-bold">Recibido por:</span> {user?.nombre || 'Acopiador'}</div>
                <div className="border-t border-dashed border-gray-400 pt-1 mt-1 font-bold text-sm flex justify-between">
                  <span>Total Pago:</span>
                  <span>{successData.total_pago.toFixed(2)} BOB</span>
                </div>
              </div>

              <div className="border-b border-dashed border-gray-400 my-2"></div>

              <div className="my-4 flex flex-col items-center">
                {successData.qr_url && <img src={successData.qr_url} alt="Código QR" className="w-32 h-32 border border-gray-100 p-1 bg-white rounded-lg" />}
                <span className="text-[9px] text-gray-500 mt-2 tracking-widest">{successData.codigo_qr}</span>
              </div>

              <div className="border-b border-dashed border-gray-400 my-2"></div>
              <div className="text-[9px] text-gray-500 mt-2">¡Gracias por entregar un producto de calidad orgánica!</div>
            </div>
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

                {/* PRODUCTO DE DESTINO (STOCK) */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Producto de Destino *</label>
                  <select 
                    name="producto_id" 
                    required 
                    value={formData.producto_id} 
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all font-semibold"
                  >
                    <option value="">Seleccione un producto...</option>
                    {productos.map(p => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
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
