
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

const Footer = () => {
  return (
    <footer className="pt-16 pb-8 text-white bg-cacao">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4 group">
                        
              <img src={logo} alt="APCOER Logo" className="object-contain w-auto h-10 transition-transform group-hover:scale-105" />
  
            </Link>
            <p className="text-sm leading-relaxed text-gray-300">
              Cacao orgánico boliviano, cultivado por familias que cuidan la tierra en Entre Ríos, Cochabamba.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-semibold font-display text-oro">Enlaces</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link to="/" className="transition-colors hover:text-white">Inicio</Link></li>
              <li><Link to="/nosotros" className="transition-colors hover:text-white">Nosotros</Link></li>
              <li><Link to="/catalogo" className="transition-colors hover:text-white">Catálogo</Link></li>
              <li><Link to="/productos" className="transition-colors hover:text-white">Productos</Link></li>
              <li><Link to="/certificaciones" className="transition-colors hover:text-white">Certificaciones</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-semibold font-display text-oro">Contacto</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>Entre Ríos, Cochabamba</li>
              <li>Bolivia</li>
              <li>info@apcoer.com.bo</li>
              <li>+591 70000000</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-semibold font-display text-oro">Sistema</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link to="/login" className="transition-colors hover:text-white">Acceso Productores</Link></li>
              <li><Link to="/login" className="transition-colors hover:text-white">Acceso Técnicos</Link></li>
              <li><Link to="/login" className="transition-colors hover:text-white">Portal Clientes</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-8 mt-12 text-xs text-gray-400 border-t border-white/10 md:flex-row">
          <p>© {new Date().getFullYear()} APCOER. Todos los derechos reservados.</p>
          <div className="flex gap-4">
            <a href="#" className="transition-colors hover:text-white">Términos de servicio</a>
            <a href="#" className="transition-colors hover:text-white">Política de privacidad</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
