import { ShieldCheck, Leaf, Globe2, Award, FileCheck2, CheckCircle2 } from 'lucide-react';

const Certificaciones = () => {
  const certificaciones = [
    {
      id: 1,
      nombre: 'Sello Orgánico Bolivia',
      institucion: 'SENASAG',
      icono: <Leaf className="w-8 h-8 text-green-500" />,
      descripcion: 'Garantiza que nuestro cacao es cultivado sin el uso de pesticidas ni fertilizantes químicos, respetando la Madre Tierra y cumpliendo la normativa nacional de producción ecológica.',
      ventajas: ['0% Agroquímicos', 'Protección del suelo', 'Inocuidad alimentaria']
    },
    {
      id: 2,
      nombre: 'Comercio Justo (Fairtrade)',
      institucion: 'FLO International',
      icono: <Globe2 className="w-8 h-8 text-blue-500" />,
      descripcion: 'Asegura condiciones de trabajo dignas, precios justos para nuestras familias productoras y una prima adicional invertida en el desarrollo comunitario de Entre Ríos.',
      ventajas: ['Precio justo garantizado', 'Desarrollo social', 'Empoderamiento rural']
    },
    {
      id: 3,
      nombre: 'Sistema Participativo de Garantía',
      institucion: 'SPG Cochabamba',
      icono: <ShieldCheck className="w-8 h-8 text-oro" />,
      descripcion: 'Certificación local basada en la confianza y el control social. Los propios socios y técnicos de APCOER auditamos mutuamente nuestras parcelas para asegurar la calidad orgánica.',
      ventajas: ['Control comunitario', 'Transparencia', 'Trazabilidad directa']
    }
  ];

  return (
    <div className="min-h-screen font-sans bg-white">
      
      {/* HEADER SECTION */}
      <div className="py-20 bg-primary-50 lg:py-28">
        <div className="px-4 mx-auto text-center max-w-7xl sm:px-6 lg:px-8">
          <div className="inline-flex items-center justify-center p-3 mb-6 bg-green-100 rounded-full">
            <Award className="w-8 h-8 text-green-700" />
          </div>
          <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-5xl text-cacao">
            Nuestras Certificaciones
          </h1>
          <p className="max-w-2xl mx-auto text-lg leading-relaxed text-gray-600">
            La calidad de nuestro cacao no es solo una promesa; está respaldada por 
            rigurosos estándares nacionales e internacionales. Conoce los sellos que 
            garantizan nuestro compromiso orgánico y ético.
          </p>
        </div>
      </div>

      {/* CERTIFICACIONES GRID */}
      <div className="px-4 py-20 mx-auto -mt-10 max-w-7xl sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {certificaciones.map((cert) => (
            <div key={cert.id} className="p-8 transition-transform duration-300 bg-white border border-gray-100 shadow-xl rounded-3xl shadow-gray-200/40 hover:-translate-y-2">
              <div className="flex items-center justify-center w-16 h-16 mb-6 bg-gray-50 rounded-2xl">
                {cert.icono}
              </div>
              
              <h3 className="mb-2 text-2xl font-bold text-gray-900">{cert.nombre}</h3>
              <p className="mb-4 text-sm font-bold tracking-wider uppercase text-oro">Otorgado por: {cert.institucion}</p>
              
              <p className="mb-6 leading-relaxed text-gray-600">
                {cert.descripcion}
              </p>

              <div className="pt-6 space-y-3 border-t border-gray-100">
                {cert.ventajas.map((ventaja, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle2 className="flex-shrink-0 w-5 h-5 text-green-500" />
                    <span className="text-sm font-medium text-gray-700">{ventaja}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BLOQUE DE TRAZABILIDAD (Call to Action) */}
      <div className="py-20 text-white bg-cacao">
        
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          
          <div className="flex flex-col items-center gap-12 lg:flex-row">
            
            <div className="lg:w-1/2">
            
              <h2 className="mb-6 text-3xl font-bold md:text-4xl">
                Trazabilidad Transparente
              </h2>
              <p className="mb-8 text-lg leading-relaxed text-gray-300">
                Cada grano de nuestro cacao está meticulosamente registrado. Gracias a nuestro 
                software de trazabilidad, puedes verificar el estado de certificación orgánica 
                de la parcela de origen utilizando simplemente el código QR de tu lote.
              </p>
              <ul className="mb-8 space-y-4">
                <li className="flex items-center gap-3">
                  <FileCheck2 className="w-6 h-6 text-oro" />
                  <span>Auditorías de parcelas registradas digitalmente</span>
                </li>
                <li className="flex items-center gap-3">
                  <FileCheck2 className="w-6 h-6 text-oro" />
                  <span>Historial de entregas inmutable</span>
                </li>
              </ul>
              <a href="/productos" className="inline-block px-8 py-3 font-bold text-white transition-colors shadow-lg bg-oro rounded-xl shadow-oro/20 hover:bg-yellow-600">
                Verificar un Lote Ahora
              </a>
            </div>
            
            <div className="relative lg:w-1/2">
              <div className="overflow-hidden bg-gray-800 shadow-2xl aspect-square md:aspect-video lg:aspect-square rounded-3xl">
                <img 
                  src="https://images.unsplash.com/photo-1596547609652-9cb5d8d769f1?auto=format&fit=crop&q=80" 
                  alt="Agricultor en parcela certificada" 
                  className="object-cover w-full h-full opacity-80"
                />
              </div>
              
              {/* Badge Flotante */}
              <div className="absolute p-6 bg-white shadow-xl -bottom-6 -left-6 rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-100 rounded-full">
                    <ShieldCheck className="w-8 h-8 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-500 uppercase">Auditoría 2026</p>
                    <p className="text-xl font-black text-cacao">100% Aprobado</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Certificaciones;
