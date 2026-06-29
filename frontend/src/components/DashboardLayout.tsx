import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Menu, X, LogOut, Home, 
  Users, Shield, Map,
  BarChart3, Bell, Package
} from 'lucide-react';
import logo from '../assets/logo.png';

const DashboardLayout = ({ children, title = 'Dashboard' }: { children: React.ReactNode, title?: string }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    const getDashboardPath = () => {
      if (user?.rol === 'Administrador') return '/dashboard/admin';
      return `/dashboard/${user?.rol?.toLowerCase()}`;
    };

    const baseLinks = [
      { name: 'Inicio', path: getDashboardPath(), icon: Home },
    ];
    
    if (user?.rol === 'Acopiador') {
      baseLinks.push(
        { name: 'Entregas', path: '/dashboard/acopio/entregas', icon: Package }
      );
    }
    
    // Links dinámicos según el rol
    if (user?.rol === 'Administrador' || user?.rol === 'Tecnico') {
      baseLinks.push(
        { name: 'Parcelas', path: '/dashboard/admin/parcelas', icon: Map }
      );
    }

    if (user?.rol === 'Administrador') {
      baseLinks.push(
        { name: 'Entregas', path: '/dashboard/acopio/entregas', icon: Package },
        { name: 'Socios', path: '/dashboard/admin/socios', icon: Users },
        { name: 'Usuarios y Permisos', path: '/dashboard/admin/usuarios', icon: Shield },
        { name: 'Estadísticas', path: '/dashboard/admin/estadisticas', icon: BarChart3 }
      );
    }
    // ... añadir otros roles luego
    
    return baseLinks;
  };

  return (
    <div className="min-h-screen bg-primary-50/50 flex">
      {/* Sidebar para Escritorio */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-primary-100 shadow-sm transition-all duration-300 z-20">
        <div className="h-20 flex items-center px-6 border-b border-primary-100/50">
          <div className="flex items-center">
            <img src={logo} alt="APCOER Logo" className="h-10 w-auto object-contain" />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {getNavLinks().map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'bg-primary-50 text-cacao shadow-sm border border-primary-100/50' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-cacao' : 'text-gray-400'}`} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
        
        <div className="p-4 border-t border-primary-100/50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Menú Móvil superpuesto */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}></div>
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-2xl flex flex-col animate-in slide-in-from-left">
            <div className="h-20 flex items-center justify-between px-6 border-b border-primary-100">
              <img src={logo} alt="APCOER Logo" className="h-8 w-auto object-contain" />
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-500 hover:text-gray-700">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
              {getNavLinks().map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      navigate(item.path);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-3 px-3 py-3 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <Icon className="h-5 w-5 text-gray-400" />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Contenido Principal */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Navbar superior */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-primary-100 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-10 sticky top-0">
          <div className="flex items-center">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden text-gray-500 hover:text-gray-700 mr-4 focus:outline-none"
            >
              <Menu className="h-6 w-6" />
            </button>
            <h1 className="text-2xl font-display font-semibold text-gray-900">{title}</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-gray-400 hover:text-gray-500 transition-colors">
              <Bell className="h-6 w-6" />
              <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
            </button>
            
            <div className="h-8 w-px bg-gray-200 mx-2"></div>
            
            <div className="relative">
              <button 
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center space-x-3 focus:outline-none cursor-pointer hover:opacity-80 transition-opacity"
              >
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-gray-900 leading-tight">{user?.nombre}</p>
                  <p className="text-[11px] text-cacao font-bold">{user?.rol}</p>
                </div>
                <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
                  {user?.foto_perfil ? (
                    <img src={user.foto_perfil} alt="Foto de perfil" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-cacao font-semibold">{user?.nombre?.charAt(0) || 'U'}</span>
                  )}
                </div>
              </button>

              {/* Menú Dropdown Estilo Facebook/Premium */}
              {isProfileMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsProfileMenuOpen(false)}></div>
                  <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Tarjeta de usuario */}
                    <div className="flex items-center space-x-3 p-2 bg-gray-50/50 rounded-xl border border-gray-100 mb-3">
                      <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden shrink-0">
                        {user?.foto_perfil ? (
                          <img src={user.foto_perfil} alt="Perfil" className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-cacao font-semibold text-lg">{user?.nombre?.charAt(0) || 'U'}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-gray-900 truncate">{user?.nombre}</p>
                        <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <button
                        onClick={() => {
                          navigate('/dashboard/perfil');
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <span className="text-base shrink-0">⚙️</span>
                        <span>Configuración de Perfil</span>
                      </button>
                      
                      <button
                        onClick={() => {
                          handleLogout();
                          setIsProfileMenuOpen(false);
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
                      >
                        <span className="text-base shrink-0">🚪</span>
                        <span>Cerrar Sesión</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Área de contenido scrollable */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
