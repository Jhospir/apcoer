import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in react-leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const Contacto = () => {
  const [isSent, setIsSent] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    asunto: '',
    mensaje: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aquí iría la lógica para enviar el correo (API)
    // Por ahora simulamos el envío exitoso
    setIsSent(true);
    setFormData({ nombre: '', email: '', asunto: '', mensaje: '' });

    setTimeout(() => {
      setIsSent(false);
    }, 5000);
  };

  // Coordenadas aproximadas de Entre Ríos, Cochabamba, Bolivia
  const position: [number, number] = [-17.215927, -64.538184];

  return (
    <div className="min-h-screen font-sans bg-gray-50">

      {/* HEADER SECTION */}
      <div className="relative py-20 overflow-hidden bg-cacao lg:py-28">

        <div className="absolute inset-0 opacity-50">
          <img
            src="https://i.postimg.cc/59gkxvcP/cacao-Premiun.png"
            alt="Cacao Background"
            className="w-full h-full object-cover opacity-50"
          />
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M0 40L40 0H20L0 20M40 40V20L20 40" stroke="currentColor" strokeWidth="1" fill="none" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-pattern)" />
          </svg>
        </div>
        <div className="relative px-4 mx-auto text-center text-white max-w-7xl sm:px-6 lg:px-8">
          <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-5xl">
            Estemos en <span className="text-oro">Contacto</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg leading-relaxed text-gray-300">
            ¿Interesado en nuestro cacao de alta calidad? ¿Quieres visitar nuestras
            instalaciones o saber más sobre nuestro proceso? Escríbenos, estaremos
            encantados de atenderte.
          </p>
        </div>
      </div>

      <div className="relative z-10 px-4 py-16 mx-auto -mt-12 max-w-7xl sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

          {/* COLUMNA DE INFORMACIÓN */}
          <div className="space-y-6 lg:col-span-1">

            {/* Tarjetas de Info */}
            <div className="flex flex-col gap-8 p-8 bg-white border border-gray-100 shadow-xl rounded-3xl shadow-gray-200/50">

              <div className="flex items-start gap-4">
                <div className="p-3 bg-orange-50 rounded-2xl">
                  <MapPin className="w-6 h-6 text-oro" />
                </div>
                <div>
                  <h3 className="mb-1 font-bold text-gray-900">Oficina Central</h3>
                  <p className="text-sm leading-relaxed text-gray-600">
                    Av. Principal S/N, Plaza Principal<br />
                    Municipio de Entre Ríos<br />
                    Cochabamba, Bolivia
                  </p>
                </div>
              </div>

              <div className="w-full h-px bg-gray-100"></div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-50 rounded-2xl">
                  <Phone className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="mb-1 font-bold text-gray-900">Teléfonos</h3>
                  <p className="text-sm leading-relaxed text-gray-600">
                    +591 70000000<br />
                    +591 4 4000000 (Fijo)
                  </p>
                </div>
              </div>

              <div className="w-full h-px bg-gray-100"></div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-green-50 rounded-2xl">
                  <Mail className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h3 className="mb-1 font-bold text-gray-900">Correos</h3>
                  <p className="text-sm leading-relaxed text-gray-600">
                    ventas@apcoer.com.bo<br />
                    info@apcoer.com.bo
                  </p>
                </div>
              </div>

              <div className="w-full h-px bg-gray-100"></div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-purple-50 rounded-2xl">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="mb-1 font-bold text-gray-900">Horario de Atención</h3>
                  <p className="text-sm leading-relaxed text-gray-600">
                    Lunes a Viernes: 08:00 - 17:00<br />
                    Sábados: 08:00 - 12:00
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* COLUMNA FORMULARIO Y MAPA */}
          <div className="space-y-8 lg:col-span-2">

            {/* Formulario */}
            <div className="p-8 bg-white border border-gray-100 shadow-xl md:p-10 rounded-3xl shadow-gray-200/50">
              <h2 className="mb-6 text-2xl font-bold text-cacao">Envíanos un Mensaje</h2>

              {isSent ? (
                <div className="flex flex-col items-center justify-center p-8 text-center border border-green-200 bg-green-50 rounded-2xl animate-pulse">
                  <CheckCircle2 className="w-16 h-16 mb-4 text-green-500" />
                  <h3 className="mb-2 text-xl font-bold text-green-800">¡Mensaje Enviado!</h3>
                  <p className="text-green-700">Gracias por contactarnos. Nuestro equipo te responderá a la brevedad posible.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label className="block mb-2 text-sm font-bold text-gray-700">Nombre Completo</label>
                      <input
                        type="text"
                        name="nombre"
                        required
                        value={formData.nombre}
                        onChange={handleChange}
                        className="w-full px-5 py-3 transition-all border border-gray-200 bg-gray-50 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro"
                        placeholder="Ej. Juan Pérez"
                      />
                    </div>
                    <div>
                      <label className="block mb-2 text-sm font-bold text-gray-700">Correo Electrónico</label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-5 py-3 transition-all border border-gray-200 bg-gray-50 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro"
                        placeholder="ejemplo@correo.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-2 text-sm font-bold text-gray-700">Asunto</label>
                    <input
                      type="text"
                      name="asunto"
                      required
                      value={formData.asunto}
                      onChange={handleChange}
                      className="w-full px-5 py-3 transition-all border border-gray-200 bg-gray-50 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro"
                      placeholder="Ej. Cotización de Cacao en Grano"
                    />
                  </div>

                  <div>
                    <label className="block mb-2 text-sm font-bold text-gray-700">Mensaje</label>
                    <textarea
                      rows={5}
                      name="mensaje"
                      required
                      value={formData.mensaje}
                      onChange={handleChange}
                      className="w-full px-5 py-3 transition-all border border-gray-200 resize-none bg-gray-50 rounded-xl focus:ring-2 focus:ring-oro focus:border-oro"
                      placeholder="Escribe tu mensaje aquí..."
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="flex items-center justify-center w-full gap-2 px-8 py-3 font-bold text-white transition-all shadow-lg sm:w-auto bg-oro rounded-xl shadow-oro/30 hover:bg-yellow-600"
                  >
                    <Send className="w-5 h-5" /> Enviar Mensaje
                  </button>
                </form>
              )}
            </div>

            {/* Mapa Leaflet */}
            <div className="p-2 overflow-hidden bg-white border border-gray-100 shadow-xl rounded-3xl shadow-gray-200/50">
              <div className="relative z-0 w-full overflow-hidden h-80 rounded-2xl">
                <MapContainer center={position} zoom={13} style={{ height: '100%', width: '100%' }}>
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  <Marker position={position}>
                    <Popup>
                      <div className="font-sans text-center">
                        <strong>APCOER</strong><br />
                        Sede Central<br />
                        Entre Ríos, Cochabamba
                      </div>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
};

export default Contacto;
