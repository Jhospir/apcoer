import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, Phone, FileText, Leaf, Loader2 } from 'lucide-react';
import { apiFetch } from '../utils/api';

const Register = () => {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ci, setCi] = useState('');
  const [telefono, setTelefono] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!nombre.trim() || !email.trim() || !password.trim()) {
      setError('Por favor, completa los campos obligatorios (*).');
      setIsLoading(false);
      return;
    }

    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: { nombre, email, password, ci, telefono },
      });

      login(data.token, data.user);
      navigate('/dashboard/cliente');
    } catch (err: any) {
      setError(err.message || 'Error de conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-primary-50 bg-login-pattern relative overflow-hidden">
      {/* Elementos decorativos */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-hoja/10 rounded-full blur-3xl animate-float"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-oro/10 rounded-full blur-3xl animate-float-delayed"></div>
      
      <div className="max-w-md w-full space-y-8 glass-panel p-10 relative z-10 my-8">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-oro via-hoja to-cacao rounded-t-3xl"></div>
        
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-cacao to-primary-900 rounded-2xl flex items-center justify-center shadow-lg rotate-3 hover:rotate-0 transition-transform duration-300">
             <Leaf className="h-8 w-8 text-oro" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-display font-extrabold text-gray-900 tracking-tight">
            Crear Cuenta
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 font-medium">
            Regístrate como Cliente Mayorista en APCOER
          </p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleRegister}>
          {error && (
            <div className="bg-red-50/90 border-l-4 border-red-500 p-4 rounded-xl shadow-sm">
              <p className="text-sm text-red-700 font-medium">{error}</p>
            </div>
          )}
          
          <div className="space-y-4">
            {/* Nombre completo */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao">
                <User className="h-5 w-5 transition-colors" />
              </div>
              <input
                type="text"
                required
                className="appearance-none rounded-xl relative block w-full px-4 py-3 pl-12 border border-gray-200 bg-white/70 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cacao focus:border-transparent focus:bg-white transition-all sm:text-sm shadow-sm"
                placeholder="Nombre Completo *"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
            </div>

            {/* Email */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao">
                <Mail className="h-5 w-5 transition-colors" />
              </div>
              <input
                type="email"
                required
                className="appearance-none rounded-xl relative block w-full px-4 py-3 pl-12 border border-gray-200 bg-white/70 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cacao focus:border-transparent focus:bg-white transition-all sm:text-sm shadow-sm"
                placeholder="Correo Electrónico *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Password */}
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao">
                <Lock className="h-5 w-5 transition-colors" />
              </div>
              <input
                type="password"
                required
                className="appearance-none rounded-xl relative block w-full px-4 py-3 pl-12 border border-gray-200 bg-white/70 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cacao focus:border-transparent focus:bg-white transition-all sm:text-sm shadow-sm"
                placeholder="Contraseña *"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Celular / Telefono */}
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao">
                  <Phone className="h-4 w-4 transition-colors" />
                </div>
                <input
                  type="text"
                  className="appearance-none rounded-xl relative block w-full px-4 py-3 pl-10 border border-gray-200 bg-white/70 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cacao focus:border-transparent focus:bg-white transition-all sm:text-sm shadow-sm"
                  placeholder="Teléfono / Celular"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                />
              </div>

              {/* CI / NIT */}
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-cacao">
                  <FileText className="h-4 w-4 transition-colors" />
                </div>
                <input
                  type="text"
                  className="appearance-none rounded-xl relative block w-full px-4 py-3 pl-10 border border-gray-200 bg-white/70 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cacao focus:border-transparent focus:bg-white transition-all sm:text-sm shadow-sm"
                  placeholder="CI / NIT"
                  value={ci}
                  onChange={(e) => setCi(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-cacao to-primary-800 hover:from-primary-900 hover:to-cacao focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cacao transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Registrando...
                </span>
              ) : 'Registrarse y Comenzar'}
            </button>
          </div>

          <div className="text-center text-sm text-gray-600 mt-4">
            ¿Ya tienes una cuenta?{' '}
            <Link to="/login" className="font-bold text-cacao hover:text-primary-700 transition-colors">
              Inicia Sesión
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
