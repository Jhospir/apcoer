import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Home from './pages/Home';
import Nosotros from './pages/Nosotros';
import Productos from './pages/Productos';
import Catalogo from './pages/Catalogo';
import Certificaciones from './pages/Certificaciones';
import Contacto from './pages/Contacto';
import Login from './pages/Login';
import Register from './pages/Register';

// Dashboards
import DashboardAdmin from './pages/dashboards/admin/DashboardAdmin';
import DashboardSocio from './pages/dashboards/socio/DashboardSocio';
import SocioParcelas from './pages/dashboards/socio/SocioParcelas';
import SocioEntregas from './pages/dashboards/socio/SocioEntregas';
import DashboardTecnico from './pages/dashboards/tecnico/DashboardTecnico';
import GestionInspecciones from './pages/dashboards/tecnico/GestionInspecciones';
import Estadisticas from './pages/dashboards/admin/Estadisticas';
import DashboardAcopiador from './pages/dashboards/acopiador/DashboardAcopiador';
import DashboardCliente from './pages/dashboards/cliente/DashboardCliente';
import UserProfile from './pages/dashboards/UserProfile';
import GestionUsuarios from './pages/dashboards/admin/GestionUsuarios';
import GestionParcelas from './pages/dashboards/admin/GestionParcelas';
import GestionEntregas from './pages/dashboards/admin/GestionEntregas';
import RegistrarEntrega from './pages/dashboards/acopiador/RegistrarEntrega';
import SocioRegistration from './pages/dashboards/admin/SocioRegistration';
import SociosList from './pages/dashboards/admin/SociosList';
import GestionStock from './pages/dashboards/admin/GestionStock';
import GestionOrdenes from './pages/dashboards/admin/GestionOrdenes';
import MisPedidos from './pages/dashboards/cliente/MisPedidos';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: string[] }) => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.rol)) {
    return <Navigate to="/" replace />; // Redirigir a home o página no autorizada
  }

  return children;
};

const Layout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-grow">
      {children}
    </main>
    <Footer />
  </div>
);

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Layout><Home /></Layout>} />
      <Route path="/nosotros" element={<Layout><Nosotros /></Layout>} />
      <Route path="/productos" element={<Layout><Productos /></Layout>} />
      <Route path="/certificaciones" element={<Layout><Certificaciones /></Layout>} />
      <Route path="/contacto" element={<Layout><Contacto /></Layout>} />
      
      <Route path="/login" element={<Layout><Login /></Layout>} />
      <Route path="/register" element={<Layout><Register /></Layout>} />

      {/* Protected Routes - Dashboards */}
      <Route path="/dashboard/admin" element={
        <ProtectedRoute allowedRoles={['Administrador']}>
          <DashboardAdmin />
        </ProtectedRoute>
      } />

      <Route path="/dashboard/admin/socios" element={
        <ProtectedRoute allowedRoles={['Administrador', 'Tecnico']}>
          <SociosList />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/admin/socios/nuevo" element={
        <ProtectedRoute allowedRoles={['Administrador']}>
          <SocioRegistration />
        </ProtectedRoute>
      } />

      <Route path="/dashboard/admin/usuarios" element={
        <ProtectedRoute allowedRoles={['Administrador']}>
          <GestionUsuarios />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/admin/parcelas" element={
        <ProtectedRoute allowedRoles={['Administrador', 'Tecnico']}>
          <GestionParcelas />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/admin/ordenes" element={
        <ProtectedRoute allowedRoles={['Administrador']}>
          <GestionOrdenes />
        </ProtectedRoute>
      } />
      <Route path="/dashboard/acopio/entregas" element={
        <ProtectedRoute allowedRoles={['Administrador', 'Acopiador']}>
          <GestionEntregas />
        </ProtectedRoute>
      } />
      <Route path="/dashboard/admin/stock" element={
        <ProtectedRoute allowedRoles={['Administrador', 'Acopiador']}>
          <GestionStock />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/admin/estadisticas" element={
        <ProtectedRoute allowedRoles={['Administrador', 'Tecnico']}>
          <Estadisticas />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/socio" element={
        <ProtectedRoute allowedRoles={['Socio']}>
          <DashboardSocio />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/socio/parcelas" element={
        <ProtectedRoute allowedRoles={['Socio']}>
          <SocioParcelas />
        </ProtectedRoute>
      } />

      <Route path="/dashboard/socio/entregas" element={
        <ProtectedRoute allowedRoles={['Socio']}>
          <SocioEntregas />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/tecnico" element={
        <ProtectedRoute allowedRoles={['Tecnico']}>
          <DashboardTecnico />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/tecnico/inspecciones" element={
        <ProtectedRoute allowedRoles={['Tecnico', 'Administrador']}>
          <GestionInspecciones />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/acopiador" element={
        <ProtectedRoute allowedRoles={['Acopiador']}>
          <DashboardAcopiador />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/acopio/registrar" element={
        <ProtectedRoute allowedRoles={['Acopiador', 'Administrador']}>
          <RegistrarEntrega />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/cliente" element={
        <ProtectedRoute allowedRoles={['Cliente']}>
          <DashboardCliente />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/cliente/pedidos" element={
        <ProtectedRoute allowedRoles={['Cliente']}>
          <MisPedidos />
        </ProtectedRoute>
      } />
      
      <Route path="/dashboard/cliente/catalogo" element={
        <ProtectedRoute allowedRoles={['Cliente', 'Administrador']}>
          <Catalogo />
        </ProtectedRoute>
      } />

      <Route path="/dashboard/perfil" element={
        <ProtectedRoute allowedRoles={['Administrador', 'Socio', 'Tecnico', 'Acopiador', 'Cliente']}>
          <UserProfile />
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
