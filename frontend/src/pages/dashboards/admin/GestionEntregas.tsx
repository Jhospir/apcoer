import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { Package, Search, Trash2, QrCode, FileText, Edit, Printer, X, Scale, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../../components/DashboardLayout';
import { useAuth } from '../../../context/AuthContext';

interface Entrega {
  id: number;
  peso_kg: string;
  calidad: string;
  codigo_qr: string;
  fecha_entrega: string;
  socio_nombre: string;
  parcela_codigo: string;
  acopiador_nombre: string;
  socio_id?: number;
  parcela_id?: number;
  tipo_cacao?: string;
  precio_compra?: string;
  total_pago?: string | number;
  producto_id?: number | string;
}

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

const GestionEntregas = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Dropdown list data for editing
  const [socios, setSocios] = useState<Socio[]>([]);
  const [parcelas, setParcelas] = useState<Parcela[]>([]);
  const [parcelasFiltradas, setParcelasFiltradas] = useState<Parcela[]>([]);
  const [productos, setProductos] = useState<{ id: number; nombre: string }[]>([]);

  // Modals state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingEntrega, setEditingEntrega] = useState<Entrega | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  // Print Receipt state
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [receiptEntrega, setReceiptEntrega] = useState<Entrega | null>(null);
  const [receiptQrUrl, setReceiptQrUrl] = useState('');
  const [isFetchingQr, setIsFetchingQr] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState({
    socio_id: '',
    parcela_id: '',
    peso_kg: '',
    calidad: 'Primera',
    tipo_cacao: '',
    producto_id: '',
    precio_compra: ''
  });

  const fetchEntregas = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/acopio/entregas`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setEntregas(data);
      }
    } catch (error) {
      console.error('Error fetching entregas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSocioAndParcelaData = async () => {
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
      console.error('Error fetching socio, parcela, and product list for editing:', err);
    }
  };

  useEffect(() => {
    fetchEntregas();
    fetchSocioAndParcelaData();
  }, []);

  // Filter parcelas when socio changes in edit form
  useEffect(() => {
    if (editForm.socio_id) {
      const filtradas = parcelas.filter(p => p.socio_id.toString() === editForm.socio_id);
      setParcelasFiltradas(filtradas);
    } else {
      setParcelasFiltradas([]);
    }
  }, [editForm.socio_id, parcelas]);

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro de anular y eliminar esta entrega? Esta acción también eliminará la trazabilidad asociada.')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/acopio/entregas/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          fetchEntregas();
        } else {
          const err = await response.json();
          alert(`Error: ${err.error}`);
        }
      } catch (error) {
        console.error('Error deleting entrega:', error);
      }
    }
  };

  const handleEditClick = (entrega: Entrega) => {
    // Find the corresponding socio from the user list to get the dropdown socio_id.
    const matchedSocio = socios.find(s => s.nombre === entrega.socio_nombre);
    const matchedParcela = parcelas.find(p => p.codigo === entrega.parcela_codigo);

    setEditingEntrega(entrega);
    setEditForm({
      socio_id: matchedSocio ? matchedSocio.socio_id.toString() : '',
      parcela_id: matchedParcela ? matchedParcela.id.toString() : '',
      peso_kg: entrega.peso_kg,
      calidad: entrega.calidad,
      tipo_cacao: entrega.tipo_cacao || '',
      producto_id: entrega.producto_id ? entrega.producto_id.toString() : '',
      precio_compra: entrega.precio_compra || ''
    });
    setModalError('');
    setIsEditModalOpen(true);
  };

  const editTotalPago = (parseFloat(editForm.peso_kg) || 0) * (parseFloat(editForm.precio_compra) || 0);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntrega) return;
    setIsSubmitting(true);
    setModalError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/acopio/entregas/${editingEntrega.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          socio_id: parseInt(editForm.socio_id),
          parcela_id: parseInt(editForm.parcela_id),
          peso_kg: parseFloat(editForm.peso_kg),
          calidad: editForm.calidad,
          tipo_cacao: editForm.tipo_cacao,
          precio_compra: parseFloat(editForm.precio_compra) || 0,
          total_pago: editTotalPago,
          producto_id: editForm.producto_id ? parseInt(editForm.producto_id) : null
        })
      });

      const data = await response.json();

      if (response.ok) {
        setIsEditModalOpen(false);
        setEditingEntrega(null);
        fetchEntregas();
      } else {
        setModalError(data.error || 'Error al actualizar la entrega.');
      }
    } catch (err) {
      console.error(err);
      setModalError('Error de conexión con el servidor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintClick = async (entrega: Entrega) => {
    setReceiptEntrega(entrega);
    setIsReceiptModalOpen(true);
    setIsFetchingQr(true);
    setReceiptQrUrl('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/acopio/entregas/${entrega.id}/qr`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setReceiptQrUrl(data.qr_url);
      } else {
        // Fallback to QR server API if offline generation fails for some reason
        setReceiptQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(entrega.codigo_qr)}`);
      }
    } catch (error) {
      console.error('Error fetching QR:', error);
      // Fallback
      setReceiptQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(entrega.codigo_qr)}`);
    } finally {
      setIsFetchingQr(false);
    }
  };

  const triggerPrint = () => {
    window.print();
  };

  const filteredEntregas = entregas.filter(e => 
    (e.codigo_qr || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (e.socio_nombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (e.parcela_codigo || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout title="Gestión de Entregas">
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

      <div className="p-6 md:p-8 max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-cacao flex items-center gap-3">
              <Package className="w-8 h-8 text-oro" />
              Gestión de Entregas
            </h1>
            <p className="text-gray-500 mt-2">
              {user?.rol === 'Administrador' 
                ? 'Auditoría y edición de historial de acopio de cacao.' 
                : 'Consulta, edición e impresión de recibos de entregas.'}
            </p>
          </div>
          <button 
            onClick={() => navigate('/dashboard/acopio/registrar')}
            className="bg-cacao text-white px-5 py-2.5 rounded-xl font-bold shadow-md hover:bg-opacity-95 hover:shadow-lg transition-all text-sm flex items-center gap-2"
          >
            + Registrar Entrega
          </button>
        </div>

        {/* Búsqueda */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar por QR, Socio o Parcela..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            <span className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Total: {entregas.length} registros
            </span>
          </div>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center text-gray-500">Cargando historial...</div>
          ) : filteredEntregas.length === 0 ? (
            <div className="p-12 text-center text-gray-500">No se encontraron entregas.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100">
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha / QR</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Productor</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Detalles</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Liquidación</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Recepción</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredEntregas.map((entrega) => (
                    <tr key={entrega.id} className="hover:bg-orange-50/30 transition-colors">
                      <td className="p-4">
                        <div className="font-medium text-gray-900 mb-1">
                          {new Date(entrega.fecha_entrega).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded inline-flex">
                          <QrCode className="w-3 h-3" /> {entrega.codigo_qr}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-cacao">{entrega.socio_nombre}</div>
                        <div className="text-sm text-gray-500 mt-0.5">Parcela: {entrega.parcela_codigo}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-black text-green-600 text-base">{entrega.peso_kg} kg</div>
                        <div className="flex flex-col gap-1 items-start mt-1">
                          <span className="inline-flex bg-orange-100 text-orange-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                            {entrega.calidad}
                          </span>
                          <span className="inline-flex bg-cacao/10 text-cacao text-[10px] font-bold px-2 py-0.5 rounded">
                            {entrega.tipo_cacao || 'Grano'}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm font-medium text-gray-900">{parseFloat(entrega.precio_compra || '0').toFixed(2)} BOB/kg</div>
                        <div className="text-sm font-extrabold text-oro mt-0.5">{parseFloat(entrega.total_pago?.toString() || '0').toFixed(2)} BOB</div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-gray-600">Por: {entrega.acopiador_nombre}</div>
                      </td>
                      <td className="p-4 text-right flex justify-end items-center gap-2">
                        <button
                          onClick={() => handlePrintClick(entrega)}
                          className="p-2 text-hoja hover:bg-hoja/10 rounded-lg transition-colors"
                          title="Imprimir recibo"
                        >
                          <Printer className="w-5 h-5" />
                        </button>
                        
                        <button
                          onClick={() => handleEditClick(entrega)}
                          className="p-2 text-oro hover:bg-oro/10 rounded-lg transition-colors"
                          title="Editar entrega"
                        >
                          <Edit className="w-5 h-5" />
                        </button>

                        {user?.rol === 'Administrador' && (
                          <button
                            onClick={() => handleDelete(entrega.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Anular entrega"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* MODAL DE EDICIÓN */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-950 flex items-center gap-2">
                <Edit className="w-5 h-5 text-oro" /> Editar Registro de Entrega
              </h3>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 hover:bg-gray-200 rounded-full text-gray-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-2 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <p className="font-medium">{modalError}</p>
                </div>
              )}

              {/* SOCIO */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">Socio Productor</label>
                <select
                  required
                  value={editForm.socio_id}
                  onChange={(e) => setEditForm({ ...editForm, socio_id: e.target.value, parcela_id: '' })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all"
                >
                  <option value="">Seleccione un productor...</option>
                  {socios.map(s => (
                    <option key={s.id} value={s.socio_id}>{s.nombre}</option>
                  ))}
                </select>
              </div>

              {/* PARCELA */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">Parcela de Origen</label>
                <select
                  required
                  disabled={!editForm.socio_id || parcelasFiltradas.length === 0}
                  value={editForm.parcela_id}
                  onChange={(e) => setEditForm({ ...editForm, parcela_id: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all disabled:opacity-60"
                >
                  <option value="">
                    {!editForm.socio_id 
                      ? 'Primero seleccione un productor' 
                      : parcelasFiltradas.length === 0 
                        ? 'El socio no tiene parcelas' 
                        : 'Seleccione una parcela...'}
                  </option>
                  {parcelasFiltradas.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} ({p.hectareas} ha) - {p.estado_organico ? '🌿 Orgánico' : '❌ Convencional'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* PESO */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">Peso Neto (kg)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      required
                      value={editForm.peso_kg}
                      onChange={(e) => setEditForm({ ...editForm, peso_kg: e.target.value })}
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all font-bold text-gray-900"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500 font-bold text-sm">
                      kg
                    </div>
                  </div>
                </div>

                {/* CALIDAD */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">Calidad</label>
                  <select
                    required
                    value={editForm.calidad}
                    onChange={(e) => setEditForm({ ...editForm, calidad: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all"
                  >
                    <option value="Extra">Extra</option>
                    <option value="Primera">Primera</option>
                    <option value="Segunda">Segunda</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* PRODUCTO VINCULADO (STOCK) */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">Producto Destino</label>
                  <select
                    required
                    value={editForm.producto_id}
                    onChange={(e) => {
                      const selectedProd = productos.find(p => p.id.toString() === e.target.value);
                      setEditForm({ 
                        ...editForm, 
                        producto_id: e.target.value,
                        tipo_cacao: selectedProd ? selectedProd.nombre : ''
                      });
                    }}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all"
                  >
                    <option value="">Seleccione un producto...</option>
                    {productos.map(p => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                </div>

                {/* PRECIO COMPRA */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 uppercase tracking-wider">Precio Compra (BOB/kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={editForm.precio_compra}
                    onChange={(e) => setEditForm({ ...editForm, precio_compra: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all text-gray-900 font-bold"
                  />
                </div>
              </div>

              {/* TOTAL A PAGAR */}
              <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100 flex items-center justify-between">
                <span className="text-xs font-bold text-cacao uppercase tracking-wider">Total Liquidación:</span>
                <span className="text-lg font-black text-oro">{editTotalPago.toFixed(2)} BOB</span>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-5 py-2 text-gray-600 font-bold hover:bg-gray-100 rounded-xl transition-colors text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !editForm.parcela_id}
                  className="bg-cacao text-white px-6 py-2 rounded-xl font-bold shadow-md hover:bg-opacity-95 transition-all text-sm disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSubmitting && <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>}
                  {isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE RECIBO (IMPRESIÓN) */}
      {isReceiptModalOpen && receiptEntrega && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-950 flex items-center gap-2">
                <Printer className="w-5 h-5 text-hoja" /> Previsualizar Recibo
              </h3>
              <button 
                onClick={() => setIsReceiptModalOpen(false)}
                className="p-1 hover:bg-gray-200 rounded-full text-gray-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {/* Ticket visual en pantalla */}
              <div className="border border-gray-200 p-4 rounded-2xl bg-orange-50/10 shadow-inner mb-6">
                <div id="printable-ticket" className="text-center font-mono text-gray-900 text-xs">
                  <div className="font-bold text-base mb-1">APCOER</div>
                  <div className="text-[10px] text-gray-500 uppercase mb-2">Asociación de Productores de Cacao Entre Ríos</div>
                  <div className="border-b border-dashed border-gray-400 my-2"></div>
                  
                  <div className="text-left space-y-1 my-3">
                    <div><span className="font-bold">Fecha:</span> {new Date(receiptEntrega.fecha_entrega).toLocaleString()}</div>
                    <div><span className="font-bold">Lote QR:</span> {receiptEntrega.codigo_qr}</div>
                    <div><span className="font-bold">Productor:</span> {receiptEntrega.socio_nombre}</div>
                    <div><span className="font-bold">Parcela:</span> {receiptEntrega.parcela_codigo}</div>
                    <div><span className="font-bold">Tipo Cacao:</span> {receiptEntrega.tipo_cacao || 'Grano'}</div>
                    <div><span className="font-bold">Precio Compra:</span> {parseFloat(receiptEntrega.precio_compra || '0').toFixed(2)} BOB/kg</div>
                    <div><span className="font-bold">Peso Neto:</span> {receiptEntrega.peso_kg} kg</div>
                    <div><span className="font-bold">Calidad:</span> {receiptEntrega.calidad.toUpperCase()}</div>
                    <div><span className="font-bold">Recibido por:</span> {receiptEntrega.acopiador_nombre}</div>
                    <div className="border-t border-dashed border-gray-400 pt-1 mt-1 font-bold text-sm flex justify-between">
                      <span>Total Pago:</span>
                      <span>{parseFloat(receiptEntrega.total_pago?.toString() || '0').toFixed(2)} BOB</span>
                    </div>
                  </div>

                  <div className="border-b border-dashed border-gray-400 my-2"></div>

                  <div className="my-4 flex flex-col items-center">
                    {isFetchingQr ? (
                      <div className="w-32 h-32 flex items-center justify-center border border-gray-200 rounded-lg">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-cacao"></div>
                      </div>
                    ) : (
                      receiptQrUrl && <img src={receiptQrUrl} alt="Código QR" className="w-32 h-32 border border-gray-100 p-1 bg-white rounded-lg" />
                    )}
                    <span className="text-[9px] text-gray-500 mt-2 tracking-widest">{receiptEntrega.codigo_qr}</span>
                  </div>

                  <div className="border-b border-dashed border-gray-400 my-2"></div>
                  <div className="text-[9px] text-gray-500 mt-2">¡Gracias por entregar un producto de calidad orgánica!</div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setIsReceiptModalOpen(false)}
                  className="w-1/2 py-2.5 text-gray-600 font-bold hover:bg-gray-100 rounded-xl transition-colors text-sm"
                >
                  Cerrar
                </button>
                <button
                  onClick={triggerPrint}
                  disabled={isFetchingQr}
                  className="w-1/2 bg-gray-950 text-white py-2.5 rounded-xl font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-1.5 text-sm disabled:opacity-50"
                >
                  <Printer className="w-4 h-4" /> Imprimir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default GestionEntregas;
