import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../utils/api';
import { 
  Menu, X, LogOut, Home, 
  Users, Shield, Map,
  BarChart3, Bell, Package, Database, ShoppingCart,
  Globe, Info, Award, PhoneCall, ShoppingBag, ExternalLink, ChevronDown, CheckCheck
} from 'lucide-react';
import logo from '../assets/logo.png';

interface NotificacionItem {
  id: number;
  titulo: string;
  mensaje: string;
  tipo: string;
  leido: boolean;
  link: string;
  fecha_creacion: string;
}

const DashboardLayout = ({ children, title = 'Dashboard' }: { children: React.ReactNode, title?: string }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isPublicMenuOpen, setIsPublicMenuOpen] = useState(false);
  
  // Notificaciones
  const [notificaciones, setNotificaciones] = useState<NotificacionItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const fetchNotificaciones = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch(`${API_BASE_URL}/notificaciones`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotificaciones(data.notificaciones || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useEffect(() => {
    fetchNotificaciones();
    // Reconsultar cada 15 segundos
    const interval = setInterval(fetchNotificaciones, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id: number, link?: string) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE_URL}/notificaciones/${id}/leer`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchNotificaciones();
      if (link) {
        navigate(link);
      }
    } catch (error) {
      console.error('Error marking notification read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE_URL}/notificaciones/marcar-todas`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchNotificaciones();
    } catch (error) {
      console.error('Error marking all notifications read:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const publicLinks = [
    { name: 'Página Principal', path: '/', icon: Globe },
    { name: 'Nosotros', path: '/nosotros', icon: Info },
    { name: 'Productos', path: '/productos', icon: ShoppingBag },
    { name: 'Certificaciones', path: '/certificaciones', icon: Award },
    { name: 'Contacto', path: '/contacto', icon: PhoneCall },
  ];


  const getNavLinks = () => {
    const getDashboardPath = () => {
      if (user?.rol === 'Administrador') return '/dashboard/admin';
      return `/dashboard/${user?.rol?.toLowerCase()}`;
    };

    const baseLinks = [
      { name: 'Inicio Dashboard', path: getDashboardPath(), icon: Home },
    ];
    
    if (user?.rol === 'Acopiador') {
      baseLinks.push(
        { name: 'Entregas', path: '/dashboard/acopio/entregas', icon: Package }
      );
    }
    
    if (user?.rol === 'Administrador' || user?.rol === 'Acopiador') {
      baseLinks.push(
        { name: 'Stock e Inventario', path: '/dashboard/admin/stock', icon: Database }
      );
    }
    
    // Links dinámicos según el rol
    if (user?.rol === 'Administrador' || user?.rol === 'Tecnico') {
      baseLinks.push(
        { name: 'Parcelas', path: '/dashboard/admin/parcelas', icon: Map },
        { name: 'Inspecciones SPG', path: '/dashboard/tecnico/inspecciones', icon: Shield },
        { name: 'Socios', path: '/dashboard/admin/socios', icon: Users },
        { name: 'Estadísticas', path: '/dashboard/admin/estadisticas', icon: BarChart3 }
      );
    }

    if (user?.rol === 'Administrador') {
      baseLinks.push(
        { name: 'Entregas', path: '/dashboard/acopio/entregas', icon: Package },
        { name: 'Usuarios y Permisos', path: '/dashboard/admin/usuarios', icon: Shield },
        { name: 'Órdenes de Compra', path: '/dashboard/admin/ordenes', icon: ShoppingCart }
      );
    }
    if (user?.rol === 'Socio') {
      baseLinks.push(
        { name: 'Mis Entregas', path: '/dashboard/socio/entregas', icon: Package },
        { name: 'Mis Parcelas', path: '/dashboard/socio/parcelas', icon: Map }
      );
    }
    if (user?.rol === 'Cliente') {
      baseLinks.push(
        { name: 'Catálogo', path: '/dashboard/cliente/catalogo', icon: Package },
        { name: 'Mis Pedidos', path: '/dashboard/cliente/pedidos', icon: ShoppingCart }
      );
    }
    
    return baseLinks;
  };

  return (
    <div className="min-h-screen bg-primary-50/50 flex">
      {/* Sidebar para Escritorio */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-primary-100 shadow-sm transition-all duration-300 z-20">
        <div className="h-20 flex items-center px-6 border-b border-primary-100/50 cursor-pointer" onClick={() => navigate('/')}>
          <div className="flex items-center">
            <img src={logo} alt="APCOER Logo" className="h-10 w-auto object-contain" />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          <p className="px-4 mb-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Panel Privado</p>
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

          {/* SECCIÓN SITIO PÚBLICO */}
          <div className="pt-5 mt-5 border-t border-gray-100">
            <div className="px-4 mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Sitio Web Público</span>
              <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
            </div>
            {publicLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.name}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-50 text-cacao font-bold'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-cacao'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-cacao' : 'text-gray-400'}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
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
              <img src={logo} alt="APCOER Logo" className="h-8 w-auto object-contain cursor-pointer" onClick={() => navigate('/')} />
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-gray-500 hover:text-gray-700">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
              <p className="px-3 mb-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Panel Privado</p>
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

              {/* SECCIÓN SITIO PÚBLICO MÓVIL */}
              <div className="pt-4 mt-4 border-t border-gray-100 px-1">
                <p className="px-3 mb-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider">Sitio Web Público</p>
                {publicLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.name}
                      onClick={() => {
                        navigate(item.path);
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-primary-50 hover:text-cacao transition-colors"
                    >
                      <Icon className="h-4 w-4 text-gray-400" />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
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
          
          <div className="flex items-center space-x-3">
            {/* Menú Rápido Sitio Público */}
            <div className="relative">
              <button 
                onClick={() => setIsPublicMenuOpen(!isPublicMenuOpen)}
                className="flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 bg-gray-50 border border-gray-200 hover:bg-primary-50 hover:text-cacao hover:border-primary-200 transition-all cursor-pointer shadow-xs"
                title="Acceso al Sitio Web Público"
              >
                <Globe className="h-4 w-4 text-cacao" />
                <span className="hidden sm:inline">Sitio Público</span>
                <ChevronDown className="h-3 w-3 text-gray-400" />
              </button>

              {isPublicMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsPublicMenuOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                    <p className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Navegar Sitio Público</p>
                    {publicLinks.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.name}
                          onClick={() => {
                            navigate(item.path);
                            setIsPublicMenuOpen(false);
                          }}
                          className="w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-xs font-medium text-gray-700 hover:bg-primary-50 hover:text-cacao transition-colors text-left"
                        >
                          <Icon className="h-4 w-4 text-cacao" />
                          <span>{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Botón de Notificaciones con Badge e Interactividad */}
            <div className="relative">
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="relative p-2 text-gray-500 hover:text-cacao hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                title="Notificaciones"
              >
                <Bell className="h-6 w-6" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-600 rounded-full ring-2 ring-white animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {isNotificationsOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsNotificationsOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-gray-900">Notificaciones</span>
                        {unreadCount > 0 && (
                          <span className="px-2 py-0.5 text-xs font-semibold bg-red-50 text-red-600 rounded-full">
                            {unreadCount} nuevas
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button 
                          onClick={handleMarkAllAsRead}
                          className="text-xs text-cacao hover:underline font-medium flex items-center gap-1"
                        >
                          <CheckCheck className="w-3.5 h-3.5" /> Marcar todas leídas
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto space-y-2">
                      {notificaciones.length === 0 ? (
                        <div className="py-8 text-center text-gray-400 text-xs">
                          No tienes notificaciones por el momento
                        </div>
                      ) : (
                        notificaciones.map((item) => (
                          <div 
                            key={item.id}
                            onClick={() => {
                              handleMarkAsRead(item.id, item.link);
                              setIsNotificationsOpen(false);
                            }}
                            className={`p-3 rounded-xl cursor-pointer transition-all text-left border ${
                              !item.leido 
                                ? 'bg-primary-50/60 border-primary-100 shadow-xs' 
                                : 'bg-gray-50/50 border-gray-100 hover:bg-gray-100/60'
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <p className={`text-xs font-bold ${!item.leido ? 'text-cacao' : 'text-gray-800'}`}>
                                {item.titulo}
                              </p>
                              {!item.leido && (
                                <span className="h-2 w-2 rounded-full bg-cacao shrink-0 mt-1"></span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600 mt-1 line-clamp-2">{item.mensaje}</p>
                            <p className="text-[10px] text-gray-400 mt-1 text-right">
                              {new Date(item.fecha_creacion).toLocaleString('es-ES', {
                                day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                              })}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            
            <div className="h-8 w-px bg-gray-200 mx-1"></div>
            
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

