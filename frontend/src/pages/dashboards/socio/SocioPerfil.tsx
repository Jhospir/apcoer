import { User, Phone, MapPin, KeyRound, Building, Calendar, Save } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

const SocioPerfil = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-cacao">Mi Perfil</h2>
          <p className="text-gray-500">Actualiza tus datos de contacto y credenciales</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Información Estática */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
             <div className="w-24 h-24 bg-primary-100 rounded-full mx-auto flex items-center justify-center border-4 border-white shadow-md mb-4">
                <User className="w-12 h-12 text-cacao" />
             </div>
             <h3 className="text-xl font-bold text-gray-900">{user?.nombre || 'Emiliano Choque'}</h3>
             <p className="text-sm font-medium text-oro mt-1">Socio Productor</p>
             <p className="text-xs text-gray-400 mt-1">ID de Sistema: #{user?.id || 47}</p>

             <div className="mt-8 space-y-4 text-left">
                <div className="flex items-center gap-3 text-sm">
                  <Building className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-gray-500 text-xs">Sindicato</p>
                    <p className="font-medium text-gray-900">Sindicato Agrario Los Pacayales</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-gray-500 text-xs">Miembro desde</p>
                    <p className="font-medium text-gray-900">15 de Enero, 2023</p>
                  </div>
                </div>
             </div>
          </div>
        </div>

        {/* Formulario de Edición */}
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h3 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Datos de Contacto</h3>
              <div className="grid sm:grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono / WhatsApp</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input 
                      type="text" 
                      defaultValue="71234567"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:border-oro focus:ring-2 focus:ring-oro/20 outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Dirección de Notificación</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input 
                      type="text" 
                      defaultValue="Comunidad Entre Ríos, Calle Principal"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:border-oro focus:ring-2 focus:ring-oro/20 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Seguridad</h3>
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nueva Contraseña</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input 
                      type="password" 
                      placeholder="Dejar en blanco para mantener actual"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:border-oro focus:ring-2 focus:ring-oro/20 outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Confirmar Contraseña</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input 
                      type="password" 
                      placeholder="Confirmar nueva contraseña"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:border-oro focus:ring-2 focus:ring-oro/20 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-10 flex justify-end">
                <button className="flex items-center gap-2 bg-oro text-white px-8 py-3 rounded-xl font-bold hover:bg-yellow-600 transition-colors shadow-lg shadow-oro/20">
                  <Save className="w-5 h-5" />
                  Guardar Cambios
                </button>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default SocioPerfil;
