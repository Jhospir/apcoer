import { ArrowRight, Leaf, ShieldCheck, HeartHandshake, QrCode, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import cacao1 from '../assets/cacao1.png';
import cacao2 from '../assets/cacao2.jpeg';
import cacao3 from '../assets/cacao3.jpg';

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slides = [cacao1, cacao2, cacao3];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="flex flex-col min-h-screen">

      {/* Hero Section */}
      <section className="relative min-h-[90vh] py-20 md:py-0 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          {slides.map((slide, index) => (
            <img
              key={index}
              src={slide}
              alt={`Cacao slide ${index + 1}`}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100' : 'opacity-0'
                }`}
            />
          ))}
          <div className="absolute inset-0 bg-cacao/70 mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-cacao/90 via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-4xl px-4 mx-auto mt-8 md:mt-2 text-center">
          <span className="inline-block px-3 py-1 mb-6 text-xs sm:text-sm font-semibold tracking-wide uppercase border rounded-full bg-oro/20 border-oro/50 text-oro">
            Desde el trópico de Entre Ríos a tu chocolate
          </span>
          <h1 className="mb-5 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white drop-shadow-lg">
            Bienvenidos a la Asociacion de Productores de Cacao Organico de Entre Rios
          </h1>
          <p className="max-w-3xl mx-auto mb-10 text-base sm:text-lg md:text-xl lg:text-2xl font-light leading-relaxed text-primary-100 drop-shadow-md">
            Cultivamos cacao fino de aroma 100% orgánico bajo sistemas agroforestales que protegen la provincia carrasco.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link to="/productos" className="flex items-center justify-center w-full gap-2 px-8 py-4 text-lg font-bold btn-primary bg-oro hover:bg-yellow-600 text-cacao sm:w-auto">
              Compra directo al productor
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/nosotros" className="w-full px-8 py-4 text-lg text-white border-white btn-secondary hover:bg-white hover:text-cacao sm:w-auto">
              Conoce nuestro cacao
            </Link>
          </div>
        </div>
      </section>

      {/* Franja de Datos Rápidos */}
      <section className="relative z-15 py-8 md:py-5 mx-4 -mt-6 text-white shadow-2xl bg-primary-800 md:mx-10 rounded-2xl">
        <div className="px-4 mx-auto max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-y-8 gap-x-4 md:gap-0 text-center md:divide-x md:divide-white/11">
            <div className="px-2 sm:px-4">
              <div className="mb-1 text-2xl sm:text-3xl font-bold text-oro">25</div>
              <div className="text-xs sm:text-sm font-medium">Familias asociadas</div>
            </div>
            <div className="px-2 sm:px-4">
              <div className="mb-1 text-2xl sm:text-3xl font-bold text-oro">40 Ha</div>
              <div className="text-xs sm:text-sm font-medium">Cacao orgánico</div>
            </div>
            <div className="px-2 sm:px-4">
              <div className="mt-2 mb-1 text-2xl sm:text-3xl font-bold tracking-widest uppercase text-oro">senasag</div>
              <div className="text-xs sm:text-sm font-medium">Certificación</div>
            </div>
            <div className="px-2 sm:px-4">
              <div className="mb-1 text-2xl sm:text-3xl font-bold text-oro">85%</div>
              <div className="text-xs sm:text-sm font-medium">Fermentación centralizada</div>
            </div>
            <div className="px-2 sm:px-4 col-span-2 md:col-span-1">
              <div className="mb-1 text-2xl sm:text-3xl font-bold text-oro">2015</div>
              <div className="text-xs sm:text-sm font-medium">Desde</div>
            </div>
          </div>
        </div>
      </section>

      {/* Franja de Confianza */}
      <section className="py-16 md:py-20 bg-primary-50">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            <div className="text-center group">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 transition-transform duration-300 bg-white rounded-full shadow-md group-hover:-translate-y-2">
                <Leaf className="w-8 h-8 text-hoja" />
              </div>
              <h3 className="mb-3 text-xl font-bold text-cacao">100% Orgánico</h3>
              <p className="text-gray-600">Sin agroquímicos, certificado por senasag.</p>
            </div>
            <div className="text-center group">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 transition-transform duration-300 bg-white rounded-full shadow-md group-hover:-translate-y-2">
                <HeartHandshake className="w-8 h-8 text-oro" />
              </div>
              <h3 className="mb-3 text-xl font-bold text-cacao">Comercio justo</h3>
              <p className="text-gray-600">El 70% del precio va directo al productor.</p>
            </div>
            <div className="text-center group">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 transition-transform duration-300 bg-white rounded-full shadow-md group-hover:-translate-y-2">
                <ShieldCheck className="w-8 h-8 text-cacao" />
              </div>
              <h3 className="mb-3 text-xl font-bold text-cacao">Fino de aroma</h3>
              <p className="text-gray-600">Variedades criollas nativas del Trópico.</p>
            </div>
            <div className="text-center group">
              <div className="flex items-center justify-center w-16 h-16 mx-auto mb-6 transition-transform duration-300 bg-white rounded-full shadow-md group-hover:-translate-y-2">
                <QrCode className="w-8 h-8 text-gray-800" />
              </div>
              <h3 className="mb-3 text-xl font-bold text-cacao">Trazabilidad</h3>
              <p className="text-gray-600">Del cacaotal a la barra, escanea el lote.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Cacao orgánico de Entre Ríos, con rostro y nombre */}
      <section className="py-16 md:py-24 bg-white">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="grid items-center grid-cols-1 gap-12 lg:grid-cols-2">
            <div className="relative">
              <div className="absolute inset-0 translate-x-4 translate-y-4 bg-oro/20 rounded-3xl"></div>
              <img
                src="https://i.postimg.cc/bvZgqqRg/calidad-Grano.jpg"
                alt="Cacao en manos"
                className="relative z-10 rounded-3xl shadow-xl object-cover h-[350px] sm:h-[450px] lg:h-[600px] w-full"
              />
            </div>

            <div>
              <h2 className="mb-8 text-4xl font-bold leading-tight md:text-5xl text-cacao">
                Cacao orgánico de Entre Ríos, con rostro y nombre
              </h2>
              <p className="mb-8 text-lg leading-relaxed text-gray-600">
                En APCOER, 25 familias productoras cultivamos cacao fino de aroma bajo sombra de árboles nativos. Fermentamos y secamos con técnica para lograr el perfil que buscan los mejores chocolateros del mundo.
              </p>

              <div className="flex flex-col gap-4 mb-12 sm:flex-row">
                <Link to="/productos" className="text-center btn-primary">Comprar granos de cacao</Link>
                <Link to="/nosotros" className="text-center btn-secondary">Conocer a los productores</Link>
              </div>

              <div className="pt-8 border-t border-gray-200">
                <div className="flex flex-wrap items-center gap-4 text-sm font-semibold tracking-wider text-gray-500 uppercase">
                  <span>25 Familias</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-oro"></span>
                  <span>40 Ha Orgánicas</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-oro"></span>
                  <span>Certificado SENASAG</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-oro"></span>
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> Entre Ríos, Cochabamba</span>
                </div>
              </div>

              {/* Technical Hidden Data - Displayed Elegantly */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6 mt-12 bg-primary-50 rounded-2xl">
                <div>
                  <h4 className="mb-1 text-sm font-bold tracking-wider uppercase text-cacao">Volumen/Año</h4>
                  <p className="text-gray-700">30 TN cacao seco</p>
                </div>
                <div>
                  <h4 className="mb-1 text-sm font-bold tracking-wider uppercase text-cacao">Perfil de Sabor</h4>
                  <p className="text-gray-700">Frutas rojas, nuez, panela</p>
                </div>
                <div>
                  <h4 className="mb-1 text-sm font-bold tracking-wider uppercase text-cacao">Procesos</h4>
                  <p className="text-gray-700">Cajones 6 días, secado solar</p>
                </div>
                <div>
                  <h4 className="mb-1 text-sm font-bold tracking-wider uppercase text-cacao">Certificaciones</h4>
                  <p className="text-gray-700">SENASAG, Orgánico, Comercio Justo</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Vive la Ruta del Cacao */}
      <section className="relative py-16 md:py-24 overflow-hidden text-white bg-cacao">
        <div className="absolute inset-0 z-0 opacity-20">
          <img
            src="https://i.postimg.cc/XNtpP4ZZ/cacaotal.jpg"
            alt="Cacaotal"
            className="object-cover w-full h-full"
          />
        </div>
        <div className="relative z-10 max-w-4xl px-4 mx-auto text-center">
          <img src="https://i.postimg.cc/Bbp54xXD/logocacao.png" alt="Cacaotal" className="object-cover w-12 h-12 md:w-16 md:h-16 mx-auto mb-6 text-oro" />
          <h2 className="mb-6 text-3xl sm:text-4xl md:text-5xl font-bold text-oro">Vive la Ruta del Cacao</h2>
          <p className="mb-10 text-base sm:text-lg md:text-xl leading-relaxed text-primary-100">
            Visita nuestros cacaotales, participa en la cosecha y haz tu propia barra.<br className="hidden sm:inline" />
            A 1 hora de Entre Ríos y a 6 horas de Cochabamba.
          </p>
          <button className="px-8 py-4 text-lg font-bold transition-colors rounded-full shadow-xl bg-oro text-cacao hover:bg-yellow-600">
            Reservar experiencia
          </button>
        </div>
      </section>

    </div>
  );
};

export default Home;
