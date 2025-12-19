const Testimonials = () => {
  const testimonials = [
    {
      name: 'María García',
      role: 'MIR 2024 - Puesto 156',
      avatar: 'MG',
      content: 'El modo de 8 respuestas me obligó a estudiar cada detalle. Cuando llegué al examen real con solo 4 opciones, me pareció pan comido. ¡Aprobé en mi primer intento!',
      rating: 5,
      gradient: 'from-pink-500 to-rose-500',
    },
    {
      name: 'Carlos Rodríguez',
      role: 'EIR 2024 - Puesto 89',
      avatar: 'CR',
      content: 'Las estadísticas del dashboard me ayudaron a identificar mis puntos débiles. Dediqué más tiempo a esas áreas y mejoré mi puntuación un 40% en 2 meses.',
      rating: 5,
      gradient: 'from-primary-500 to-cyan-500',
    },
    {
      name: 'Laura Martínez',
      role: 'FIR 2024 - Puesto 23',
      avatar: 'LM',
      content: 'Los tests de generación automática son geniales. Nunca me aburro y siempre estoy aprendiendo algo nuevo. La mejor inversión para mi oposición.',
      rating: 5,
      gradient: 'from-secondary-500 to-emerald-500',
    },
    {
      name: 'Alejandro López',
      role: 'PIR 2024 - Puesto 45',
      avatar: 'AL',
      content: 'Gracias al sistema de referidos conseguí 4 meses gratis invitando a mis compañeros de academia. ¡Todos aprobamos juntos!',
      rating: 5,
      gradient: 'from-accent-500 to-purple-500',
    },
    {
      name: 'Ana Fernández',
      role: 'MIR 2024 - Puesto 312',
      avatar: 'AF',
      content: 'Poder revisar mis errores de tests anteriores fue clave. Entendí mis fallos y no volví a cometerlos. El historial es una función imprescindible.',
      rating: 5,
      gradient: 'from-amber-500 to-orange-500',
    },
    {
      name: 'David Sánchez',
      role: 'BIR 2024 - Puesto 67',
      avatar: 'DS',
      content: 'A 4,95€/mes es una ganga. Estuve pagando 50€/mes en una academia y MedicalHub me preparó mucho mejor con sus tests adaptativos.',
      rating: 5,
      gradient: 'from-red-500 to-pink-500',
    },
  ];

  return (
    <section className="relative py-32 bg-slate-950 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh opacity-30"></div>
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
            <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="text-sm font-medium text-gray-300">Lo que dicen nuestros aprobados</span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6">
            Historias de <span className="text-gradient">éxito</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Miles de sanitarios han conseguido su plaza con MedicalHub.
            Estas son algunas de sus historias.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="group relative"
            >
              <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-500 group-hover:-translate-y-2 h-full">
                {/* Quote Icon */}
                <div className="absolute -top-4 -left-4 w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                  </svg>
                </div>

                {/* Rating */}
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>

                {/* Content */}
                <p className="text-gray-300 leading-relaxed mb-6">{testimonial.content}</p>

                {/* Author */}
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${testimonial.gradient} flex items-center justify-center text-white font-bold`}>
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="text-white font-semibold">{testimonial.name}</div>
                    <div className="text-secondary-400 text-sm font-medium">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Indicators */}
        <div className="mt-20 text-center">
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
            <div className="text-center">
              <div className="text-4xl font-black text-gradient mb-2">98%</div>
              <div className="text-gray-400 text-sm">Tasa de aprobados</div>
            </div>
            <div className="w-px h-12 bg-white/10 hidden md:block"></div>
            <div className="text-center">
              <div className="text-4xl font-black text-gradient mb-2">4.9/5</div>
              <div className="text-gray-400 text-sm">Valoración media</div>
            </div>
            <div className="w-px h-12 bg-white/10 hidden md:block"></div>
            <div className="text-center">
              <div className="text-4xl font-black text-gradient mb-2">+15K</div>
              <div className="text-gray-400 text-sm">Usuarios activos</div>
            </div>
            <div className="w-px h-12 bg-white/10 hidden md:block"></div>
            <div className="text-center">
              <div className="text-4xl font-black text-gradient mb-2">+50K</div>
              <div className="text-gray-400 text-sm">Preguntas disponibles</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
