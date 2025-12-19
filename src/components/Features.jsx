const Features = () => {
  const features = [
    {
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
      title: 'Tests Adaptativos',
      description: 'Desde 4 hasta 8 respuestas por pregunta. Aumenta la dificultad gradualmente hasta dominar el temario completo.',
      gradient: 'from-primary-400 to-primary-600',
      shadowColor: 'shadow-primary-500/20',
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      title: 'Banco de Exámenes',
      description: 'Accede a preguntas reales de convocatorias anteriores. Miles de preguntas actualizadas cada año.',
      gradient: 'from-secondary-400 to-secondary-600',
      shadowColor: 'shadow-secondary-500/20',
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      title: 'Dashboard Inteligente',
      description: 'Visualiza tu progreso, identifica áreas débiles y optimiza tu estudio con estadísticas detalladas.',
      gradient: 'from-accent-400 to-accent-600',
      shadowColor: 'shadow-accent-500/20',
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
      title: 'Tests Infinitos',
      description: 'Generación automática de exámenes únicos. Nunca repetirás el mismo test dos veces.',
      gradient: 'from-amber-400 to-orange-600',
      shadowColor: 'shadow-amber-500/20',
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      title: 'Todas las Especialidades',
      description: 'MIR, EIR, FIR, BIR, PIR, QIR y más. Prepárate para cualquier oposición sanitaria.',
      gradient: 'from-rose-400 to-pink-600',
      shadowColor: 'shadow-rose-500/20',
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: 'Historial Completo',
      description: 'Revisa tus exámenes anteriores, analiza errores y aprende de tus fallos para mejorar.',
      gradient: 'from-cyan-400 to-teal-600',
      shadowColor: 'shadow-cyan-500/20',
    },
  ];

  const difficultyLevels = [
    { level: 4, label: 'Básico', description: 'Ideal para comenzar', color: 'bg-green-500' },
    { level: 5, label: 'Intermedio', description: 'Refuerza conceptos', color: 'bg-yellow-500' },
    { level: 6, label: 'Avanzado', description: 'Prepárate a fondo', color: 'bg-orange-500' },
    { level: 7, label: 'Experto', description: 'Domina el temario', color: 'bg-red-500' },
    { level: 8, label: 'Aprobado', description: 'Modo definitivo', color: 'bg-purple-500' },
  ];

  return (
    <section id="caracteristicas" className="relative py-32 bg-slate-950 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh opacity-50"></div>
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
            <svg className="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="text-sm font-medium text-gray-300">Potencia tu preparación</span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6">
            Todo lo que necesitas para{' '}
            <span className="text-gradient">aprobar</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Herramientas diseñadas específicamente para opositores sanitarios.
            Maximiza tu rendimiento con tecnología de vanguardia.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-24">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative"
            >
              {/* Glow Effect */}
              <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} rounded-3xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500`}></div>

              {/* Card */}
              <div className="relative h-full p-8 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/10 group-hover:border-white/20 transition-all duration-500 group-hover:-translate-y-2">
                {/* Icon */}
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform duration-300 ${feature.shadowColor} shadow-lg`}>
                  {feature.icon}
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.description}</p>

                {/* Arrow */}
                <div className="mt-6 flex items-center gap-2 text-primary-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span>Saber más</span>
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Difficulty Levels */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 via-secondary-500/10 to-accent-500/10 rounded-3xl blur-3xl"></div>
          <div className="relative p-8 md:p-12 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10">
            <div className="text-center mb-12">
              <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Sistema de dificultad <span className="text-gradient">progresiva</span>
              </h3>
              <p className="text-gray-400 max-w-2xl mx-auto">
                Nuestro exclusivo modo "Aprobado" incluye respuestas casi idénticas que
                te obligan a dominar cada detalle del temario.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-4 md:gap-6">
              {difficultyLevels.map((item, index) => (
                <div
                  key={index}
                  className="group relative"
                >
                  <div className="relative flex flex-col items-center p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-white/30 transition-all duration-300 hover:-translate-y-2 min-w-[140px]">
                    {/* Level Number */}
                    <div className={`w-16 h-16 rounded-2xl ${item.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <span className="text-2xl font-black text-white">{item.level}</span>
                    </div>
                    <span className="text-white font-bold mb-1">{item.label}</span>
                    <span className="text-gray-500 text-sm text-center">{item.description}</span>

                    {item.level === 8 && (
                      <span className="absolute -top-2 -right-2 px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-xs font-bold text-white">
                        PRO
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Visual Example */}
            <div className="mt-12 p-6 rounded-2xl bg-slate-900/50 border border-white/5">
              <p className="text-gray-400 text-sm mb-4 text-center">Ejemplo en Modo Aprobado (8 respuestas):</p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-secondary-500/10 border border-secondary-500/30">
                  <p className="text-secondary-400 font-medium text-sm mb-2">✓ Respuesta correcta:</p>
                  <p className="text-white text-sm">IECA como tratamiento de primera línea en HTA + diabetes</p>
                </div>
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                  <p className="text-red-400 font-medium text-sm mb-2">✗ Respuesta trampa:</p>
                  <p className="text-white text-sm">IECA como tratamiento de <span className="text-red-400 underline">segunda</span> línea en HTA + diabetes</p>
                </div>
              </div>
              <p className="text-center text-gray-500 text-sm mt-4">
                Solo cambia una palabra, pero marca la diferencia entre aprobar o suspender.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
