import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Leaf, Eye, EyeOff } from 'lucide-react';
import { apiFetch } from '../utils/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email, password },
      });

      login(data.token, data.user);

      // Redirigir según el rol
      switch (data.user.rol) {
        case 'Administrador':
          navigate('/dashboard/admin');
          break;
        case 'Socio':
          navigate('/dashboard/socio');
          break;
        case 'Tecnico':
          navigate('/dashboard/tecnico');
          break;
        case 'Acopiador':
          navigate('/dashboard/acopiador');
          break;
        case 'Cliente':
          navigate('/dashboard/cliente');
          break;
        default:
          navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Error de conexión con el servidor. ¿Está el backend encendido?');
      // Fallback estático para la demostración si el backend no está corriendo, o mostrar error.
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-primary-50 bg-login-pattern relative overflow-hidden">

      {/* Elementos flotantes decorativos */}
      <div className="absolute top-20 left-20 w-64 h-64 bg-oro/10 rounded-full blur-3xl animate-float"></div>
      <div className="absolute bottom-20 right-20 w-72 h-72 bg-cacao/10 rounded-full blur-3xl animate-float-delayed"></div>

      <div className="max-w-md w-full space-y-8 glass-panel p-10 relative z-10">

        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-oro via-hoja to-cacao rounded-t-3xl"></div>

        <div className="animate-float">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-cacao to-primary-900 rounded-2xl flex items-center justify-center shadow-xl rotate-3 hover:rotate-0 transition-transform duration-300">
            <Leaf className="h-10 w-10 text-oro" />
          </div>
          <h2 className="mt-8 text-center text-4xl font-display font-extrabold text-gray-900 tracking-tight">
            APCOER
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 font-medium">
            Sistema Integrado de Gestión Orgánica
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          {error && (
            <div className="bg-red-50/90 border-l-4 border-red-500 p-4 rounded-xl shadow-sm animate-pulse">
              <p className="text-sm text-red-700 font-medium">{error}</p>
            </div>
          )}

          <div className="space-y-5">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-cacao">
                <Mail className="h-5 w-5 text-gray-400 group-focus-within:text-cacao transition-colors" />
              </div>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="appearance-none rounded-xl relative block w-full px-4 py-3.5 pl-12 border border-gray-200 bg-white/70 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cacao focus:border-transparent focus:bg-white transition-all sm:text-sm shadow-sm"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-gray-400 group-focus-within:text-cacao transition-colors" />
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                className="appearance-none rounded-xl relative block w-full px-4 py-3.5 pl-12 pr-10 border border-gray-200 bg-white/70 placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-cacao focus:border-transparent focus:bg-white transition-all sm:text-sm shadow-sm"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-cacao transition-colors"
                title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mt-6">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-cacao focus:ring-cacao border-gray-300 rounded cursor-pointer transition-colors"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 cursor-pointer select-none">
                Recordarme
              </label>
            </div>

            <div className="text-sm">
              <a href="#" className="font-medium text-cacao hover:text-primary-700 transition-colors">
                ¿Olvidaste tu contraseña?
              </a>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-cacao to-primary-800 hover:from-primary-900 hover:to-cacao focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cacao transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Conectando...
                </span>
              ) : 'Acceder al Sistema'}
            </button>
          </div>

          <div className="text-center text-sm text-gray-600 mt-4">
            ¿No tienes una cuenta?{' '}
            <Link to="/register" className="font-bold text-cacao hover:text-primary-700 transition-colors">
              Regístrate como Cliente
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
