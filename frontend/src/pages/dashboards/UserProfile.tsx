import { API_BASE_URL } from '../../utils/api';
import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  User as UserIcon, Phone, KeyRound, Save, Camera, Mail, Shield, 
  AlertCircle, CheckCircle2, Loader2, CreditCard
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';

const UserProfile = () => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [nombre, setNombre] = useState(user?.nombre || '');
  const [email, setEmail] = useState(user?.email || '');
  const [ci, setCi] = useState(user?.ci || '');
  const [telefono, setTelefono] = useState(user?.telefono || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Profile picture states
  const [profileImage, setProfileImage] = useState<string>(user?.foto_perfil || '');
  const [previewImage, setPreviewImage] = useState<string>(user?.foto_perfil || '');

  // UI States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (limit to 2MB for base64 storage)
      if (file.size > 2 * 1024 * 1024) {
        setErrorMsg('La imagen debe pesar menos de 2MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPreviewImage(base64String);
        setProfileImage(base64String);
        setErrorMsg(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    // Basic password validation
    if (password) {
      if (password !== confirmPassword) {
        setErrorMsg('Las contraseñas no coinciden');
        setIsSubmitting(false);
        return;
      }
      if (password.length < 6) {
        setErrorMsg('La contraseña debe tener al menos 6 caracteres');
        setIsSubmitting(false);
        return;
      }
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/auth/perfil`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nombre,
          email,
          ci,
          telefono,
          password: password || undefined,
          foto_perfil: profileImage
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Ocurrió un error al actualizar el perfil');
      }

      // Update local AuthContext and localStorage
      updateUser(data.token, data.user);
      setSuccessMsg('¡Perfil actualizado correctamente!');
      setPassword('');
      setConfirmPassword('');
      
      // Auto-dismiss success message
      setTimeout(() => {
        setSuccessMsg(null);
      }, 5000);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error de conexión con el servidor');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Mi Perfil">
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Header local */}
        <div className="mb-4">
          <h2 className="text-3xl font-display font-bold text-gray-900">Configuración de Perfil</h2>
          <p className="text-gray-600 mt-1">Gestiona tu foto de perfil, datos personales y seguridad.</p>
        </div>

        {/* Alertas */}
        {errorMsg && (
          <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl animate-shake">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{errorMsg}</p>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 text-green-700 rounded-2xl animate-fade-in">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{successMsg}</p>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-8">
          
          {/* Columna Izquierda: Foto de Perfil */}
          <div className="md:col-span-1 flex flex-col items-center">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 w-full flex flex-col items-center text-center">
              
              {/* Contenedor de la Foto */}
              <div 
                onClick={handleImageClick}
                className="relative w-32 h-32 rounded-full cursor-pointer group mb-4 border-4 border-white shadow-md bg-primary-50 flex items-center justify-center overflow-hidden transition-all hover:scale-105"
              >
                {previewImage ? (
                  <img 
                    src={previewImage} 
                    alt="Vista previa de perfil" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-cacao">
                    <UserIcon className="w-12 h-12 opacity-40" />
                  </div>
                )}
                
                {/* Overlay al hacer Hover */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity duration-200">
                  <Camera className="w-6 h-6 mb-1" />
                  <span className="text-[10px] font-bold tracking-wider uppercase">Cambiar</span>
                </div>
              </div>

              {/* Botón para cambiar foto */}
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleImageChange}
                accept="image/*"
                className="hidden"
              />
              
              <button 
                type="button" 
                onClick={handleImageClick}
                className="text-xs font-bold text-cacao hover:text-oro transition-colors bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-full border border-gray-100"
              >
                Subir Imagen
              </button>

              <h3 className="text-xl font-bold text-gray-900 mt-4 leading-tight">{nombre || 'Usuario'}</h3>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-oro/10 text-oro text-xs font-bold mt-2">
                <Shield className="w-3.5 h-3.5" />
                {user?.rol}
              </div>
              <p className="text-xs text-gray-400 mt-2">ID de Cuenta: #{user?.id}</p>
            </div>
          </div>

          {/* Columna Derecha: Formulario de Datos */}
          <div className="md:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
              
              <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-oro" /> Información Personal
              </h3>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Nombre Completo</label>
                  <input 
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Tu nombre completo"
                    className="w-full px-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:border-oro focus:ring-2 focus:ring-oro/10 outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Correo Electrónico</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input 
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:border-oro focus:ring-2 focus:ring-oro/10 outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Cédula de Identidad (CI)</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input 
                      type="text"
                      value={ci}
                      onChange={(e) => setCi(e.target.value)}
                      placeholder="Ej. 1234567 LP"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:border-oro focus:ring-2 focus:ring-oro/10 outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Teléfono / WhatsApp</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input 
                      type="text"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="Ej. 71234567"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:border-oro focus:ring-2 focus:ring-oro/10 outline-none transition-all text-sm"
                    />
                  </div>
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pt-4 pb-3 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-oro" /> Cambiar Contraseña
              </h3>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Nueva Contraseña</label>
                  <input 
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full px-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:border-oro focus:ring-2 focus:ring-oro/10 outline-none transition-all text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Confirmar Contraseña</label>
                  <input 
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repite la contraseña"
                    className="w-full px-4 py-2.5 bg-gray-50/50 border border-gray-200 rounded-xl focus:border-oro focus:ring-2 focus:ring-oro/10 outline-none transition-all text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 bg-oro text-white px-8 py-3 rounded-xl font-bold hover:bg-yellow-600 transition-colors shadow-lg shadow-oro/20 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      Guardar Cambios
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default UserProfile;
