import { API_BASE_URL } from '../../../utils/api';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, CreditCard, Building, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import DashboardLayout from '../../../components/DashboardLayout';

const SocioRegistration = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  
  const [formData, setFormData] = useState({
    nombre: '',
    ci: '',
    telefono: '',
    email: '',
    password: '',
    sindicato: ''
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch(`${API_BASE_URL}/usuarios/socios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Ocurrió un error al registrar el socio');
      }

      setSuccess(true);
      // Limpiar el formulario
      setFormData({
        nombre: '', ci: '', telefono: '', email: '', password: '', sindicato: ''
      });
      
      // Redirigir al dashboard después de 2 segundos
      setTimeout(() => {
        navigate('/dashboard/admin');
      }, 2000);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout title="Registrar Nuevo Socio">
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={() => navigate('/dashboard/admin')}
          className="flex items-center text-gray-500 hover:text-cacao mb-6 transition-colors font-medium text-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Volver al Panel
        </button>

        <div className="card border-t-4 border-t-oro shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-oro/5 rounded-bl-full -mr-20 -mt-20 pointer-events-none"></div>
          
          <div className="mb-8 relative z-10">
            <h2 className="text-2xl font-display font-bold text-gray-900">Formulario de Registro (RF-01)</h2>
            <p className="text-gray-500 text-sm mt-1">Ingrese los datos personales y de acceso del nuevo socio productor.</p>
          </div>

          {success && (
            <div className="mb-6 bg-green-50/90 border border-green-200 rounded-xl p-4 flex items-start shadow-sm animate-in fade-in slide-in-from-top-4">
              <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 mr-3 shrink-0" />
              <div>
                <h4 className="text-green-800 font-semibold text-sm">Registro Exitoso</h4>
                <p className="text-green-700 text-sm mt-1">El socio ha sido registrado correctamente en la base de datos.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-50/90 border border-red-200 rounded-xl p-4 flex items-start shadow-sm animate-in fade-in slide-in-from-top-4">
              <div className="w-5 h-5 text-red-500 mt-0.5 mr-3 shrink-0 font-bold flex justify-center items-center rounded-full border-2 border-red-500 text-xs">!</div>
              <div>
                <h4 className="text-red-800 font-semibold text-sm">Error de Registro</h4>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Nombres y Apellidos */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Nombre Completo *</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao transition-colors">
                    <User className="h-5 w-5" />
                  </div>
                  <input
                    type="text"
                    name="nombre"
                    required
                    value={formData.nombre}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-cacao/20 focus:border-cacao outline-none transition-all placeholder:text-gray-400"
                    placeholder="Ej. Juan Pérez"
                  />
                </div>
              </div>

              {/* CI */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Cédula de Identidad</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao transition-colors">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <input
                    type="text"
                    name="ci"
                    value={formData.ci}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-cacao/20 focus:border-cacao outline-none transition-all placeholder:text-gray-400"
                    placeholder="Ej. 1234567"
                  />
                </div>
              </div>

              {/* Teléfono */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Teléfono Celular</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao transition-colors">
                    <Phone className="h-5 w-5" />
                  </div>
                  <input
                    type="tel"
                    name="telefono"
                    value={formData.telefono}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-cacao/20 focus:border-cacao outline-none transition-all placeholder:text-gray-400"
                    placeholder="Ej. 71234567"
                  />
                </div>
              </div>

              {/* Sindicato */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Sindicato / Comunidad *</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao transition-colors">
                    <Building className="h-5 w-5" />
                  </div>
                  <input
                    type="text"
                    name="sindicato"
                    required
                    value={formData.sindicato}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-cacao/20 focus:border-cacao outline-none transition-all placeholder:text-gray-400"
                    placeholder="Ej. Sindicato Agrario San José"
                  />
                </div>
              </div>

              {/* Correo Electrónico */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Correo Electrónico *</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao transition-colors">
                    <Mail className="h-5 w-5" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-cacao/20 focus:border-cacao outline-none transition-all placeholder:text-gray-400"
                    placeholder="juan.perez@email.com"
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Contraseña Temporal *</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao transition-colors">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    type="password"
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-cacao/20 focus:border-cacao outline-none transition-all placeholder:text-gray-400"
                    placeholder="••••••••"
                  />
                </div>
              </div>

            </div>

            <div className="pt-4 flex items-center justify-end border-t border-gray-100 mt-8">
              <button
                type="button"
                onClick={() => navigate('/dashboard/admin')}
                className="px-6 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors mr-4"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center px-6 py-2.5 bg-cacao text-white rounded-xl font-medium shadow-md hover:bg-primary-900 hover:shadow-lg transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {isLoading ? 'Guardando...' : 'Registrar Socio'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SocioRegistration;
