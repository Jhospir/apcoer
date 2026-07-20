import { API_BASE_URL } from '../../../utils/api';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Users, Plus, X, Shield, Mail, Phone, Briefcase, Edit2, CheckSquare } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';

interface Rol {
  id: number;
  nombre: string;
}

interface Permiso {
  id: number;
  nombre: string;
  descripcion: string;
}

interface Usuario {
  id: number;
  nombre: string;
  ci: string;
  telefono: string;
  email: string;
  rol: string;
  sindicato?: string;
  fecha_ingreso?: string;
}

const GestionUsuarios = () => {
  const { user } = useAuth();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [roles, setRoles] = useState<Rol[]>([]);
  const [permisosDisponibles, setPermisosDisponibles] = useState<Permiso[]>([]);
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    id: 0,
    nombre: '',
    ci: '',
    telefono: '',
    email: '',
    password: '',
    rol_id: '',
    sindicato: '',
    fecha_ingreso: ''
  });

  const [selectedPermisos, setSelectedPermisos] = useState<number[]>([]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const [usersRes, rolesRes, permisosRes] = await Promise.all([
        fetch(`${API_BASE_URL}/usuarios`, { headers }),
        fetch(`${API_BASE_URL}/usuarios/roles`, { headers }),
        fetch(`${API_BASE_URL}/usuarios/permisos_lista`, { headers })
      ]);

      if (usersRes.ok) setUsuarios(await usersRes.json());
      if (rolesRes.ok) setRoles(await rolesRes.json());
      if (permisosRes.ok) setPermisosDisponibles(await permisosRes.json());
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePermisoToggle = (permisoId: number) => {
    setSelectedPermisos(prev => 
      prev.includes(permisoId) ? prev.filter(id => id !== permisoId) : [...prev, permisoId]
    );
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Error al crear usuario');

      setIsCreateModalOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const token = localStorage.getItem('token');
      const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };

      // 1. Update Role
      const roleResponse = await fetch(`http://localhost:5000/api/usuarios/${formData.id}/rol`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          rol_id: formData.rol_id,
          sindicato: formData.sindicato,
          fecha_ingreso: formData.fecha_ingreso
        })
      });
      if (!roleResponse.ok) {
        const errData = await roleResponse.json();
        throw new Error(errData.error || 'Error al actualizar el rol');
      }

      // 2. Update Permisos
      const permResponse = await fetch(`http://localhost:5000/api/usuarios/${formData.id}/permisos`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ permisos: selectedPermisos })
      });
      if (!permResponse.ok) {
        throw new Error('Error al asignar permisos');
      }

      setIsEditModalOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const openEditModal = async (u: Usuario) => {
    const rol = roles.find(r => r.nombre === u.rol);
    setFormData({
      id: u.id,
      nombre: u.nombre,
      email: u.email,
      ci: u.ci || '',
      telefono: u.telefono || '',
      password: '', // we don't edit password here
      rol_id: rol ? rol.id.toString() : '',
      sindicato: u.sindicato || '',
      fecha_ingreso: u.fecha_ingreso ? u.fecha_ingreso.split('T')[0] : ''
    });

    // Fetch user permissions
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/usuarios/${u.id}/permisos`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const userPerms = await res.json();
        setSelectedPermisos(userPerms);
      }
    } catch (e) {
      console.error(e);
    }

    setIsEditModalOpen(true);
  };

  const resetForm = () => {
    setFormData({
      id: 0, nombre: '', ci: '', telefono: '', email: '', password: '', rol_id: '', sindicato: '', fecha_ingreso: ''
    });
    setSelectedPermisos([]);
    setError('');
  };

  const isSocioSelected = () => {
    const selectedRol = roles.find(r => r.id.toString() === formData.rol_id);
    return selectedRol?.nombre === 'Socio';
  };

  return (
    <DashboardLayout title="Gestión de Usuarios">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Directorio de Usuarios</h2>
          <p className="text-gray-600">Administra los accesos, roles y permisos granulares del sistema.</p>
        </div>
        <button onClick={() => { resetForm(); setIsCreateModalOpen(true); }} className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" /> Nuevo Usuario
        </button>
      </div>

        {/* Tabla de Usuarios */}
        <div className="card overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 text-sm uppercase tracking-wider">
                <th className="pb-4 font-semibold">ID</th>
                <th className="pb-4 font-semibold">Nombre</th>
                <th className="pb-4 font-semibold">Contacto</th>
                <th className="pb-4 font-semibold">Rol</th>
                <th className="pb-4 font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {usuarios.map(u => (
                <tr key={u.id} className="hover:bg-primary-50 transition-colors">
                  <td className="py-4 text-gray-500">#{u.id}</td>
                  <td className="py-4">
                    <div className="font-medium text-cacao">{u.nombre}</div>
                    <div className="text-sm text-gray-500">CI: {u.ci || 'N/A'}</div>
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="w-4 h-4" /> {u.email}
                    </div>
                  </td>
                  <td className="py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      u.rol === 'Administrador' ? 'bg-red-100 text-red-700' :
                      u.rol === 'Socio' ? 'bg-green-100 text-green-700' :
                      u.rol === 'Tecnico' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {u.rol}
                    </span>
                  </td>
                  <td className="py-4">
                    <button 
                      onClick={() => openEditModal(u)}
                      className="text-blue-600 hover:text-blue-800 bg-blue-50 p-2 rounded-lg hover:bg-blue-100 transition-colors"
                      title="Editar Rol y Permisos"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {usuarios.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">No hay usuarios registrados...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      {/* Modal de Creación */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex justify-between items-center z-10">
              <h2 className="text-2xl font-bold text-cacao flex items-center gap-2">
                <Users className="w-6 h-6 text-oro" /> Crear Nuevo Usuario
              </h2>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-gray-400 hover:text-cacao p-2 rounded-full hover:bg-gray-100 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-6">
              {error && <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-200">{error}</div>}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Completo *</label>
                  <input type="text" name="nombre" required value={formData.nombre} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cédula de Identidad (C.I.)</label>
                  <input type="text" name="ci" value={formData.ci} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">N° de celular</label>
                  <input type="text" name="telefono" value={formData.telefono} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico *</label>
                  <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña *</label>
                  <input type="password" name="password" required value={formData.password} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1"><Shield className="w-4 h-4"/> Rol Inicial *</label>
                  <select name="rol_id" required value={formData.rol_id} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao bg-white">
                    <option value="">Seleccione un rol...</option>
                    {roles.map(r => (
                      <option key={r.id} value={r.id}>{r.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              {isSocioSelected() && (
                <div className="bg-primary-50 p-6 rounded-2xl border border-primary-200 mt-6 space-y-4">
                  <h3 className="font-bold text-cacao flex items-center gap-2 mb-4">
                    <Briefcase className="w-5 h-5 text-oro" /> Datos Adicionales de Socio
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Sindicato *</label>
                      <input type="text" name="sindicato" required value={formData.sindicato} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao" />
                    </div>
                  </div>
                </div>
              )}
              <div className="pt-6 border-t border-gray-100 flex justify-end gap-4">
                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="btn-secondary px-6 py-2">Cancelar</button>
                <button type="submit" disabled={isLoading} className="btn-primary px-8 py-2">{isLoading ? 'Guardando...' : 'Crear Usuario'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Edición (Rol y Permisos) */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex justify-between items-center z-10">
              <h2 className="text-2xl font-bold text-cacao flex items-center gap-2">
                <Edit2 className="w-6 h-6 text-oro" /> Editar Rol y Permisos
              </h2>
              <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-cacao p-2 rounded-full hover:bg-gray-100 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6 space-y-8">
              {error && <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm border border-red-200">{error}</div>}
              
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-cacao/10 flex items-center justify-center text-cacao font-bold text-xl">
                  {formData.nombre.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{formData.nombre}</h3>
                  <p className="text-sm text-gray-500">{formData.email}</p>
                </div>
              </div>

              {/* SECCIÓN 1: ROL */}
              <div>
                <h3 className="text-lg font-bold text-cacao flex items-center gap-2 mb-4 border-b pb-2">
                  <Shield className="w-5 h-5 text-oro" /> Asignar Nuevo Rol
                </h3>
                <div className="w-full md:w-1/2">
                  <select name="rol_id" required value={formData.rol_id} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao bg-white">
                    <option value="">Seleccione un rol...</option>
                    {roles.map(r => (
                      <option key={r.id} value={r.id}>{r.nombre}</option>
                    ))}
                  </select>
                </div>
                
                {isSocioSelected() && (
                  <div className="bg-primary-50 p-6 rounded-2xl border border-primary-200 mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sindicato *</label>
                    <input type="text" name="sindicato" required value={formData.sindicato} onChange={handleChange} className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-xl focus:ring-cacao focus:border-cacao" />
                  </div>
                )}
              </div>

              {/* SECCIÓN 2: PERMISOS */}
              <div>
                <h3 className="text-lg font-bold text-cacao flex items-center gap-2 mb-4 border-b pb-2">
                  <CheckSquare className="w-5 h-5 text-oro" /> Permisos Específicos
                </h3>
                <p className="text-sm text-gray-500 mb-4">Adicionalmente a su rol, puedes otorgarle o revocarle permisos granulares para controlar exactamente qué puede hacer en el sistema.</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {permisosDisponibles.map(p => (
                    <label key={p.id} className="flex items-start gap-3 p-3 border border-gray-100 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                      <div className="pt-1">
                        <input 
                          type="checkbox" 
                          checked={selectedPermisos.includes(p.id)}
                          onChange={() => handlePermisoToggle(p.id)}
                          className="w-5 h-5 text-cacao focus:ring-cacao border-gray-300 rounded"
                        />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{p.nombre.replace(/_/g, ' ').toUpperCase()}</div>
                        <div className="text-xs text-gray-500">{p.descripcion}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100 flex justify-end gap-4">
                <button type="button" onClick={() => setIsEditModalOpen(false)} className="btn-secondary px-6 py-2">Cancelar</button>
                <button type="submit" disabled={isLoading} className="btn-primary px-8 py-2">{isLoading ? 'Guardando...' : 'Guardar Cambios'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default GestionUsuarios;
