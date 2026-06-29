import { CheckCircle2, ArrowRight } from 'lucide-react';

const Nosotros = () => {
  return (
    <div className="bg-primary-50 min-h-screen">

      {/* Hero Nosotros */}
      <section className="bg-cacao text-white py-24 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20">
          <img
            src="https://i.postimg.cc/XNtpP4ZZ/cacaotal.jpg"
            alt="Cacaotal"
            className="object-cover w-full h-full"
          />
        </div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 text-oro">Nuestra Historia</h1>
          <p className="text-xl md:text-2xl text-primary-100 font-light leading-relaxed">
            Somos 25 familias cacaoteras de Entre Ríos que desde 2020 trabajamos unidas para llevar el mejor cacao orgánico de Bolivia al mundo.
          </p>
        </div>
      </section>

      {/* Hitos Históricos */}
      <section className="py-20 max-w-5xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-cacao mb-12 text-center">Cómo llegamos hasta aquí</h2>
        <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-oro before:to-transparent">

          {/* Hito */}
          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-oro text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
              <span className="text-xs font-bold">2015</span>
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-gray-200 bg-white shadow-sm">
              <h3 className="font-bold text-lg text-cacao mb-1">18 familias se organizan tras caída de precios</h3>
              <p className="text-gray-600">Origen y necesidad real.</p>
            </div>
          </div>

          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-oro text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
              <span className="text-xs font-bold">2017</span>
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-gray-200 bg-white shadow-sm">
              <h3 className="font-bold text-lg text-cacao mb-1">Primera certificación orgánica</h3>
              <p className="text-gray-600">Salto a la calidad formal y estandarizada.</p>
            </div>
          </div>

          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-oro text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
              <span className="text-xs font-bold">2019</span>
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-gray-200 bg-white shadow-sm">
              <h3 className="font-bold text-lg text-cacao mb-1">Construimos centro de acopio y fermentación</h3>
              <p className="text-gray-600">Control de calidad garantizado = chocolate premium.</p>
            </div>
          </div>

          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-oro text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
              <span className="text-xs font-bold">2021</span>
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-gray-200 bg-white shadow-sm">
              <h3 className="font-bold text-lg text-cacao mb-1">Primera exportación directa: 5 TN a Perú</h3>
              <p className="text-gray-600">Validación de nuestro producto en el mercado internacional.</p>
            </div>
          </div>

          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-oro text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
              <span className="text-xs font-bold">2023</span>
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-gray-200 bg-white shadow-sm">
              <h3 className="font-bold text-lg text-cacao mb-1">Premio "Mejor Cacao del Trópico"</h3>
              <p className="text-gray-600">Salón del Chocolate La Paz. El reconocimiento a nuestro esfuerzo.</p>
            </div>
          </div>

          <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-oro text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
              <span className="text-xs font-bold">2025</span>
            </div>
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-gray-200 bg-white shadow-sm">
              <h3 className="font-bold text-lg text-cacao mb-1">Proyección: 120 familias y 350 Ha</h3>
              <p className="text-gray-600">Escala e impacto social creciente en la región.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Números con Contexto */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="p-6 bg-primary-50 rounded-2xl text-center">
              <div className="text-4xl font-bold text-oro mb-2">25</div>
              <h4 className="font-bold text-cacao mb-2">Familias socias</h4>
              <p className="text-sm text-gray-600">60% mujeres lideran sus parcelas</p>
            </div>
            <div className="p-6 bg-primary-50 rounded-2xl text-center">
              <div className="text-4xl font-bold text-oro mb-2">40 Ha</div>
              <h4 className="font-bold text-cacao mb-2">Hectáreas</h4>
              <p className="text-sm text-gray-600">100% bajo sistemas agroforestales</p>
            </div>
            <div className="p-6 bg-primary-50 rounded-2xl text-center">
              <div className="text-4xl font-bold text-oro mb-2">6</div>
              <h4 className="font-bold text-cacao mb-2">Comunidades</h4>
              <p className="text-sm text-gray-600">Entre Ríos, Bulo Bulo, Villa Tunari</p>
            </div>
            <div className="p-6 bg-primary-50 rounded-2xl text-center">
              <div className="text-4xl font-bold text-oro mb-2">30 TN</div>
              <h4 className="font-bold text-cacao mb-2">Al año</h4>
              <p className="text-sm text-gray-600">Capacidad actual con calidad exportación</p>
            </div>
            <div className="p-6 bg-primary-50 rounded-2xl text-center">
              <div className="text-4xl font-bold text-oro mb-2">8</div>
              <h4 className="font-bold text-cacao mb-2">Empleos directos</h4>
              <p className="text-sm text-gray-600">En centro de acopio: jóvenes de la zona</p>
            </div>
          </div>
        </div>
      </section>

      {/* Cómo Trabajamos */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-cacao mb-12 text-center">Transparencia en nuestro proceso</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="card">
              <h3 className="text-xl font-bold text-cacao mb-3 flex items-center gap-2"><CheckCircle2 className="text-oro" /> Cultivo</h3>
              <p className="text-gray-600">Cacao criollo e híbridos nativos bajo sombra de pacay, plátano y maderables. Cero agroquímicos.</p>
            </div>
            <div className="card">
              <h3 className="text-xl font-bold text-cacao mb-3 flex items-center gap-2"><CheckCircle2 className="text-oro" /> Cosecha</h3>
              <p className="text-gray-600">Selección solo de mazorcas maduras. 2 pasadas por mes para asegurar la máxima calidad de grano.</p>
            </div>
            <div className="card">
              <h3 className="text-xl font-bold text-cacao mb-3 flex items-center gap-2"><CheckCircle2 className="text-oro" /> Fermentación</h3>
              <p className="text-gray-600">Centralizada en cajones de madera. 6 días con volteos controlados rigurosamente.</p>
            </div>
            <div className="card">
              <h3 className="text-xl font-bold text-cacao mb-3 flex items-center gap-2"><CheckCircle2 className="text-oro" /> Secado</h3>
              <p className="text-gray-600">En marquesinas solares limpias y controladas hasta alcanzar una humedad final del 7%.</p>
            </div>
            <div className="card md:col-span-2 lg:col-span-2 bg-cacao text-white border-none">
              <h3 className="text-xl font-bold text-oro mb-3 flex items-center gap-2"><CheckCircle2 className="text-oro" /> Trazabilidad</h3>
              <p className="text-primary-100">Cada lote tiene código QR. Sabes exactamente qué familia lo produjo, cuándo se cosechó y bajo qué condiciones de fermentación.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Nuestro Equipo */}
      <section className="bg-white py-20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-cacao mb-12 text-center">Nuestro Equipo</h2>
          <div className="grid md:grid-cols-2 gap-12">
            <div className="flex gap-6 items-start">
              <div className="w-24 h-24 rounded-full bg-gray-200 shrink-0 overflow-hidden">
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop" alt="Julian Alaca" className="w-full h-full object-cover" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-cacao">Julian Alaca</h3>
                <p className="text-oro font-semibold mb-3">Presidente</p>
                <p className="text-sm text-gray-500 mb-2">Productor de 1ra generación. 5 años en cacao.</p>
                <p className="italic text-gray-700">"El cacao nos dio dignidad y educación para nuestros hijos"</p>
              </div>
            </div>
            <div className="flex gap-6 items-start">
              <div className="w-24 h-24 rounded-full bg-gray-200 shrink-0 overflow-hidden">
                <img src="https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=150&h=150&fit=crop" alt="Juan Quispe" className="w-full h-full object-cover" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-cacao">Juan Quispe</h3>
                <p className="text-oro font-semibold mb-3">Resp. Calidad</p>
                <p className="text-sm text-gray-500 mb-2">Técnico en fermentación.</p>
                <p className="italic text-gray-700">"Capacitado en Perú y Ecuador para lograr el perfil fino de aroma."</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Nuestro Impacto */}
      <section className="py-20 bg-cacao text-white">

        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center text-oro">Nuestro Impacto</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/5 p-8 rounded-2xl border border-white/10">
              <h3 className="text-2xl font-bold mb-4 text-white">Ambiental</h3>
              <ul className="space-y-3 text-primary-100">
                <li className="flex gap-2 items-center"><CheckCircle2 className="text-oro w-5 h-5 shrink-0" /> 50 Ha conservadas</li>
                <li className="flex gap-2 items-center"><CheckCircle2 className="text-oro w-5 h-5 shrink-0" /> +40,000 árboles nativos asociados</li>
                <li className="flex gap-2 items-center"><CheckCircle2 className="text-oro w-5 h-5 shrink-0" /> 0 deforestación</li>
              </ul>
            </div>
            <div className="bg-white/5 p-8 rounded-2xl border border-white/10">
              <h3 className="text-2xl font-bold mb-4 text-white">Social</h3>
              <ul className="space-y-3 text-primary-100">
                <li className="flex gap-2 items-center"><CheckCircle2 className="text-oro w-5 h-5 shrink-0" /> 25 familias con ingreso estable</li>
                <li className="flex gap-2 items-center"><CheckCircle2 className="text-oro w-5 h-5 shrink-0" /> 60% de socias son mujeres</li>
                <li className="flex gap-2 items-center"><CheckCircle2 className="text-oro w-5 h-5 shrink-0" /> 25 jóvenes capacitados/año</li>
              </ul>
            </div>
            <div className="bg-white/5 p-8 rounded-2xl border border-white/10">
              <h3 className="text-2xl font-bold mb-4 text-white">Económico</h3>
              <ul className="space-y-3 text-primary-100">
                <li className="flex gap-2 items-center"><CheckCircle2 className="text-oro w-5 h-5 shrink-0" /> Pagamos 25% sobre precio de bolsa</li>
                <li className="flex gap-2 items-center"><CheckCircle2 className="text-oro w-5 h-5 shrink-0" /> Fondo de salud y educación para socios</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA de Cierre */}
      <section className="py-20 text-center">

        <h2 className="text-3xl font-bold text-cacao mb-8">¿Quieres probar nuestro cacao o visitar Entre Ríos?</h2>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button className="btn-primary flex items-center justify-center gap-2 w-full sm:w-auto">
            Comprar muestra de 1kg
          </button>
          <button className="btn-secondary w-full sm:w-auto bg-white hover:bg-cacao hover:text-white">
            Agendar visita al cacaotal
          </button>
          <button className="text-cacao font-medium hover:underline flex items-center gap-1 mt-4 sm:mt-0 sm:ml-4">
            Descargar ficha técnica <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

    </div>
  );
};

export default Nosotros;
