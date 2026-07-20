import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { Package, Plus, Edit, Trash2, ShieldCheck, Leaf, DollarSign, Scale, Award, X, Image as ImageIcon, QrCode, Loader2 } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';

interface Producto {
  id: number;
  nombre: string;
  precio_unitario: string | number;
  stock_kg: string | number;
  trazable: boolean;
  imagen: string;
  descripcion: string;
  organico: boolean;
  certificaciones: string[];
  qr_lote: string;
  socios_count: number;
  parcelas_count: number;
}

const resolveImageUrl = (url: string | null) => {
  if (!url) return '';
  if (url.startsWith('/uploads')) {
    return `http://localhost:5000${url}`;
  }
  return url;
};

const GestionStock = () => {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modales
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProducto, setEditingProducto] = useState<Producto | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Formulario
  const [form, setForm] = useState({
    nombre: '',
    precio_unitario: '',
    stock_kg: '0',
    trazable: true,
    imagen: '',
    descripcion: '',
    organico: true,
    certificaciones: [] as string[],
    qr_lote: '',
    socios_count: '0',
    parcelas_count: '0'
  });

  const availableCertificaciones = ['SENASAG', 'FLO', 'SPG', 'USDA ORGANIC', 'FAIRTRADE'];

  const fetchProductos = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE_URL}/productos`);
      if (response.ok) {
        const data = await response.json();
        setProductos(data);
      } else {
        setError('Error al cargar la lista de productos.');
      }
    } catch (err) {
      console.error(err);
      setError('Error de conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  const openAddModal = () => {
    setEditingProducto(null);
    setForm({
      nombre: '',
      precio_unitario: '',
      stock_kg: '0',
      trazable: true,
      imagen: '',
      descripcion: '',
      organico: true,
      certificaciones: ['SENASAG'],
      qr_lote: `APCOER-${new Date().getFullYear()}-L${Math.floor(Math.random() * 90) + 10}`,
      socios_count: '10',
      parcelas_count: '12'
    });
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (p: Producto) => {
    setEditingProducto(p);
    setForm({
      nombre: p.nombre,
      precio_unitario: p.precio_unitario.toString(),
      stock_kg: p.stock_kg.toString(),
      trazable: p.trazable,
      imagen: p.imagen || '',
      descripcion: p.descripcion,
      organico: p.organico,
      certificaciones: Array.isArray(p.certificaciones) ? p.certificaciones : [],
      qr_lote: p.qr_lote || '',
      socios_count: (p.socios_count || 0).toString(),
      parcelas_count: (p.parcelas_count || 0).toString()
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (name: 'trazable' | 'organico', checked: boolean) => {
    setForm(prev => ({ ...prev, [name]: checked }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const base64 = canvas.toDataURL('image/jpeg', 0.8);

          // Subir al servidor
          try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/productos/upload`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                file_name: file.name,
                file_data: base64
              })
            });
            const data = await res.json();
            if (res.ok) {
              setForm(prev => ({ ...prev, imagen: data.url }));
            } else {
              alert(data.error || 'Error al subir la imagen.');
            }
          } catch (err) {
            console.error('Error al subir imagen:', err);
            alert('Error de red al subir la imagen.');
          } finally {
            setIsUploadingImage(false);
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };


  const handleCertificacionToggle = (cert: string) => {
    setForm(prev => {
      const current = [...prev.certificaciones];
      if (current.includes(cert)) {
        return { ...prev, certificaciones: current.filter(c => c !== cert) };
      } else {
        return { ...prev, certificaciones: [...current, cert] };
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    const payload = {
      nombre: form.nombre,
      precio_unitario: parseFloat(form.precio_unitario),
      stock_kg: parseFloat(form.stock_kg) || 0,
      trazable: form.trazable,
      imagen: form.imagen,
      descripcion: form.descripcion,
      organico: form.organico,
      certificaciones: form.certificaciones,
      qr_lote: form.qr_lote,
      socios_count: parseInt(form.socios_count) || 0,
      parcelas_count: parseInt(form.parcelas_count) || 0
    };

    try {
      const url = editingProducto 
        ? `http://localhost:5000/api/productos/${editingProducto.id}`
        : `${API_BASE_URL}/productos`;
      
      const method = editingProducto ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok) {
        setIsModalOpen(false);
        fetchProductos();
      } else {
        setError(data.error || 'Error al guardar el producto.');
      }
    } catch (err) {
      console.error(err);
      setError('Error al conectarse con el servidor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto del catálogo?')) return;
    
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`http://localhost:5000/api/productos/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        fetchProductos();
      } else {
        const data = await response.json();
        alert(data.error || 'Error al eliminar producto.');
      }
    } catch (err) {
      console.error(err);
      alert('Error de red al intentar eliminar el producto.');
    }
  };

  // Calcular estadísticas resumidas
  const totalVariedades = productos.length;
  const stockTotal = productos.reduce((sum, p) => sum + (parseFloat(p.stock_kg as string) || 0), 0);
  const valorInventario = productos.reduce((sum, p) => sum + ((parseFloat(p.stock_kg as string) || 0) * (parseFloat(p.precio_unitario as string) || 0)), 0);

  return (
    <DashboardLayout title="Inventario y Stock de Cacao">
      <div className="space-y-8 max-w-7xl mx-auto">
        
        {/* ENCABEZADO */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="text-sm font-semibold text-cacao uppercase tracking-wider">Módulo de Administración</p>
            <h1 className="text-3xl font-bold text-gray-900 mt-1">Control de Stock e Inventario</h1>
          </div>
          <button 
            onClick={openAddModal}
            className="bg-cacao text-white px-5 py-2.5 rounded-xl font-bold hover:bg-opacity-90 shadow-md shadow-cacao/20 flex items-center gap-2 transition-all"
          >
            <Plus className="w-5 h-5" /> Añadir Producto
          </button>
        </div>

        {/* CONTENEDOR ESTADÍSTICO (GLASSMORPHISM) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Variedades en Catálogo</p>
              <h3 className="text-2xl font-black text-cacao mt-1">{totalVariedades}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Stock Total Disponible</p>
              <h3 className="text-2xl font-black text-green-600 mt-1">{stockTotal.toFixed(2)} kg</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-yellow-50 text-oro flex items-center justify-center shrink-0">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Valor de Inventario</p>
              <h3 className="text-2xl font-black text-oro mt-1">{valorInventario.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} BOB</h3>
            </div>
          </div>
        </div>

        {/* TABLA DE PRODUCTOS */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cacao"></div>
          </div>
        ) : error && productos.length === 0 ? (
          <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-200">
            <p className="font-semibold">{error}</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/70 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    <th className="px-6 py-4">Producto</th>
                    <th className="px-6 py-4">Lote QR / Trazable</th>
                    <th className="px-6 py-4">Precio Venta (Mayorista)</th>
                    <th className="px-6 py-4">Stock Disponible</th>
                    <th className="px-6 py-4">Certificaciones</th>
                    <th className="px-6 py-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {productos.map((producto) => (
                    <tr key={producto.id} className="hover:bg-gray-50/50 transition-colors">
                      
                      {/* Producto */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <img 
                            src={resolveImageUrl(producto.imagen)} 
                            alt={producto.nombre} 
                            className="w-12 h-12 rounded-xl object-cover border border-gray-100 shrink-0" 
                          />
                          <div>
                            <p className="font-bold text-gray-900 flex items-center gap-1.5">
                              {producto.nombre}
                              {producto.organico && (
                                <span className="bg-green-50 text-green-700 text-[10px] px-1.5 py-0.5 rounded font-bold flex items-center gap-0.5 border border-green-100">
                                  <Leaf className="w-2.5 h-2.5" /> Orgánico
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">{producto.descripcion}</p>
                          </div>
                        </div>
                      </td>

                      {/* Lote / Trazabilidad */}
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <p className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded inline-block">
                            {producto.qr_lote || 'Sin Lote'}
                          </p>
                          <div className="flex items-center gap-1 text-xs">
                            {producto.trazable ? (
                              <span className="text-green-600 flex items-center gap-1 font-semibold">
                                <ShieldCheck className="w-3.5 h-3.5" /> Trazabilidad Activa
                              </span>
                            ) : (
                              <span className="text-gray-400">Sin trazabilidad</span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Precio de venta */}
                      <td className="px-6 py-4">
                        <span className="text-base font-bold text-gray-800">
                          {parseFloat(producto.precio_unitario as string).toFixed(2)} BOB/kg
                        </span>
                      </td>

                      {/* Stock disponible (acumula entregas) */}
                      <td className="px-6 py-4">
                        <div className="space-y-0.5">
                          <span className="text-base font-black text-green-600">
                            {parseFloat(producto.stock_kg as string).toLocaleString('es-BO', { minimumFractionDigits: 2 })} kg
                          </span>
                          <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                            {producto.socios_count} Socios · {producto.parcelas_count} Parcelas
                          </p>
                        </div>
                      </td>

                      {/* Certificaciones */}
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {producto.certificaciones.map(cert => (
                            <span key={cert} className="bg-orange-50 text-orange-700 border border-orange-100 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase">
                              {cert}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Acciones */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => openEditModal(producto)}
                            className="p-2 text-gray-500 hover:text-oro hover:bg-yellow-50 rounded-xl transition-all"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(producto.id)}
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MODAL DE CREAR / EDITAR */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
              
              {/* Header */}
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h3 className="text-xl font-bold text-gray-900">
                  {editingProducto ? 'Editar Producto / Lote' : 'Añadir Nuevo Producto al Catálogo'}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Formulario */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                
                {error && (
                  <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium text-sm">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Nombre */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Nombre del Producto *</label>
                    <input 
                      type="text" 
                      name="nombre"
                      required
                      value={form.nombre}
                      onChange={handleInputChange}
                      placeholder="Ej. Cacao Criollo Orgánico Premium"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all font-bold text-gray-900"
                    />
                  </div>

                  {/* Precio Venta */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Precio de Venta (BOB/kg) *</label>
                    <input 
                      type="number" 
                      name="precio_unitario"
                      step="0.01"
                      required
                      value={form.precio_unitario}
                      onChange={handleInputChange}
                      placeholder="Ej. 85.00"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all font-bold text-gray-900"
                    />
                  </div>

                  {/* Stock Inicial */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Stock Inicial (kg)</label>
                    <input 
                      type="number" 
                      name="stock_kg"
                      step="0.01"
                      value={form.stock_kg}
                      onChange={handleInputChange}
                      placeholder="Ej. 0.0"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all font-bold text-gray-900"
                    />
                  </div>

                  {/* Código Lote QR */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Código Lote QR *</label>
                    <input 
                      type="text" 
                      name="qr_lote"
                      required
                      value={form.qr_lote}
                      onChange={handleInputChange}
                      placeholder="Ej. APCOER-2026-L35"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all font-mono font-bold text-blue-600"
                    />
                  </div>

                  {/* Orgánico & Trazable */}
                  <div className="flex flex-col justify-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-150">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={form.organico}
                        onChange={(e) => handleCheckboxChange('organico', e.target.checked)}
                        className="w-5 h-5 text-green-600 focus:ring-green-500 border-gray-300 rounded cursor-pointer"
                      />
                      <span className="text-sm font-bold text-gray-700 flex items-center gap-1">
                        <Leaf className="w-4 h-4 text-green-500" /> Orgánico Certificado
                      </span>
                    </label>

                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={form.trazable}
                        onChange={(e) => handleCheckboxChange('trazable', e.target.checked)}
                        className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                      />
                      <span className="text-sm font-bold text-gray-700 flex items-center gap-1">
                        <ShieldCheck className="w-4 h-4 text-blue-500" /> Lote Trazable (QR)
                      </span>
                    </label>
                  </div>

                  {/* Socios Count */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Socios Productores</label>
                    <input 
                      type="number" 
                      name="socios_count"
                      value={form.socios_count}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all font-bold text-gray-900"
                    />
                  </div>

                  {/* Parcelas Count */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Parcelas Auditadas</label>
                    <input 
                      type="number" 
                      name="parcelas_count"
                      value={form.parcelas_count}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all font-bold text-gray-900"
                    />
                  </div>

                  {/* Imagen del Producto */}
                  <div className="md:col-span-2 space-y-3">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Imagen del Producto *</label>
                    
                    {isUploadingImage ? (
                      <div className="flex flex-col items-center justify-center p-8 bg-gray-50 border border-dashed border-gray-200 rounded-2xl">
                        <Loader2 className="animate-spin text-cacao w-8 h-8 mb-2" />
                        <span className="text-xs text-gray-500 font-medium">Subiendo y optimizando imagen...</span>
                      </div>
                    ) : form.imagen ? (
                      <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-gray-50 border border-gray-200 rounded-2xl">
                        <img 
                          src={resolveImageUrl(form.imagen)} 
                          alt="Vista previa" 
                          className="w-24 h-24 object-cover rounded-xl border bg-white shadow-sm shrink-0" 
                        />
                        <div className="flex-1 w-full text-center sm:text-left space-y-2">
                          <p className="text-xs text-green-700 bg-green-50 px-2.5 py-1 rounded-lg border border-green-150 w-fit mx-auto sm:mx-0 font-bold">
                            ✓ Imagen cargada en el servidor
                          </p>
                          <button
                            type="button"
                            onClick={() => setForm(prev => ({ ...prev, imagen: '' }))}
                            className="text-xs text-red-600 hover:text-red-700 font-bold underline cursor-pointer"
                          >
                            Eliminar y cambiar foto
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label className="w-full flex flex-col items-center justify-center py-8 bg-white border-2 border-dashed border-gray-200 rounded-3xl cursor-pointer hover:border-cacao hover:bg-primary-50/10 transition-all text-center">
                        <ImageIcon className="text-gray-400 w-10 h-10 mb-2" />
                        <span className="text-xs text-gray-700 font-bold">Subir Foto del Producto</span>
                        <span className="text-[10px] text-gray-400 mt-1">Formatos permitidos: PNG, JPG, JPEG</span>
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={handleImageUpload} 
                          className="hidden" 
                        />
                      </label>
                    )}
                  </div>

                  {/* Descripción */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Descripción del Producto</label>
                    <textarea 
                      name="descripcion"
                      rows={3}
                      value={form.descripcion}
                      onChange={handleInputChange}
                      placeholder="Describa el origen, tipo de fermentado, secado u otras características relevantes del lote de cacao..."
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro transition-all text-sm text-gray-800"
                    />
                  </div>

                  {/* Certificaciones (Multi-select pill badges) */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Certificaciones / Sellos del Lote</label>
                    <div className="flex flex-wrap gap-2">
                      {availableCertificaciones.map((cert) => {
                        const isSelected = form.certificaciones.includes(cert);
                        return (
                          <button
                            key={cert}
                            type="button"
                            onClick={() => handleCertificacionToggle(cert)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                              isSelected 
                                ? 'bg-orange-50 text-orange-700 border-orange-200 shadow-sm' 
                                : 'bg-white text-gray-500 border-gray-250 hover:bg-gray-50'
                            }`}
                          >
                            <Award className="w-3.5 h-3.5" />
                            {cert}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                </div>

                {/* Footer del Modal */}
                <div className="pt-6 border-t border-gray-100 flex justify-end gap-3 sticky bottom-0 bg-white">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 text-gray-500 font-bold hover:bg-gray-100 rounded-xl transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-cacao text-white px-8 py-2.5 rounded-xl font-bold hover:bg-opacity-90 shadow-lg shadow-cacao/20 flex items-center gap-2 transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Guardando...' : editingProducto ? 'Guardar Cambios' : 'Crear Producto'}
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

export default GestionStock;
