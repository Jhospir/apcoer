import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserCircle, LogIn, Menu, X } from 'lucide-react';
import { useState } from 'react';
import logo from '../assets/logo.png';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const getDashboardLink = () => {
    if (!user) return '/login';
    switch (user.rol) {
      case 'Administrador': return '/dashboard/admin';
      case 'Socio': return '/dashboard/socio';
      case 'Tecnico': return '/dashboard/tecnico';
      case 'Acopiador': return '/dashboard/acopiador';
      case 'Cliente': return '/dashboard/cliente';
      default: return '/login';
    }
  };

  const navLinks = [
    { name: 'Inicio', path: '/' },
    { name: 'Nosotros', path: '/nosotros' },
    { name: 'Productos', path: '/productos' },
    { name: 'Certificaciones', path: '/certificaciones' },
    { name: 'Contacto', path: '/contacto' },
  ];

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex items-center group">
              <img src={logo} alt="APCOER Logo" className="h-10 w-auto object-contain transition-transform group-hover:scale-105" />
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path} 
                className="text-gray-600 hover:text-cacao font-medium transition-colors"
              >
                {link.name}
              </Link>
            ))}

            <div className="pl-4 border-l border-gray-200">
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <Link to={getDashboardLink()} className="flex items-center gap-2 text-cacao hover:text-primary-900 font-medium">
                    <UserCircle className="w-5 h-5" />
                    <span>Mi Panel</span>
                  </Link>
                  <button onClick={logout} className="text-sm text-gray-500 hover:text-red-600">
                    Salir
                  </button>
                </div>
              ) : (
                <Link to="/login" className="btn-primary flex items-center gap-2 text-sm px-5 py-2.5">
                  <LogIn className="w-4 h-4" />
                  <span>Acceder</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-600 hover:text-cacao focus:outline-none"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-cacao hover:bg-primary-50"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <div className="mt-4 pt-4 border-t border-gray-200">
              {isAuthenticated ? (
                <div className="flex flex-col gap-2 px-3">
                   <Link 
                     to={getDashboardLink()} 
                     className="text-cacao font-medium py-2"
                     onClick={() => setIsMenuOpen(false)}
                   >
                     Mi Panel ({user?.rol})
                   </Link>
                   <button 
                     onClick={() => { logout(); setIsMenuOpen(false); }}
                     className="text-left text-red-600 font-medium py-2"
                   >
                     Cerrar Sesión
                   </button>
                </div>
              ) : (
                <Link 
                  to="/login" 
                  className="block px-3 py-2 text-base font-medium text-cacao"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Acceder al Sistema
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
