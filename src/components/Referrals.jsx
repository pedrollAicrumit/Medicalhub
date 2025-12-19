const Referrals = () => {
  const steps = [
    {
      number: '01',
      title: 'Obtén tu código',
      description: 'Al registrarte recibirás un código único de referido personalizado.',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
      ),
    },
    {
      number: '02',
      title: 'Comparte con amigos',
      description: 'Envía tu código a compañeros que estén preparando oposiciones sanitarias.',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
        </svg>
      ),
    },
    {
      number: '03',
      title: '3 amigos = 1 mes gratis',
      description: 'Cuando 3 personas se registren con tu código, obtienes un mes Premium gratis.',
      icon: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
        </svg>
      ),
    },
  ];

  const rewards = [
    { referrals: 3, reward: '1 mes gratis', icon: '🎁' },
    { referrals: 6, reward: '2 meses gratis', icon: '🎉' },
    { referrals: 10, reward: '3 meses gratis + Badge exclusivo', icon: '🏆' },
    { referrals: 20, reward: '6 meses gratis + Acceso VIP', icon: '👑' },
  ];

  return (
    <section id="referidos" className="relative py-32 bg-slate-950 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh opacity-30"></div>
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-secondary-500/20 rounded-full blur-[150px]"></div>
      <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-accent-500/20 rounded-full blur-[150px]"></div>
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
            <svg className="w-5 h-5 text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>
            <span className="text-sm font-medium text-gray-300">Programa de referidos</span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6">
            Invita amigos,{' '}
            <span className="text-gradient">gana meses gratis</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            Comparte MedicalHub con tus compañeros de oposición y ambos salís ganando.
            ¡3 referidos = 1 mes Premium completamente gratis!
          </p>
        </div>

        {/* How it Works */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {steps.map((step, index) => (
            <div key={index} className="relative group">
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-full w-full h-0.5 bg-gradient-to-r from-white/20 to-transparent z-0"></div>
              )}

              <div className="relative p-8 rounded-3xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-500 group-hover:-translate-y-2">
                {/* Step Number */}
                <div className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-black text-sm shadow-lg">
                  {step.number}
                </div>

                {/* Icon */}
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-secondary-400/20 to-accent-400/20 flex items-center justify-center text-secondary-400 mb-6 group-hover:scale-110 transition-transform duration-300">
                  {step.icon}
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                <p className="text-gray-400 leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Rewards Table */}
        <div className="relative max-w-4xl mx-auto">
          <div className="absolute -inset-4 bg-gradient-to-r from-secondary-500/20 via-accent-500/20 to-primary-500/20 rounded-3xl blur-2xl"></div>
          <div className="relative p-8 md:p-12 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/10">
            <div className="text-center mb-10">
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
                Tabla de recompensas
              </h3>
              <p className="text-gray-400">Cuantos más amigos invites, más meses gratis consigues</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {rewards.map((reward, index) => (
                <div
                  key={index}
                  className="group relative p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-secondary-500/50 transition-all duration-300 hover:-translate-y-2 text-center"
                >
                  <div className="text-4xl mb-4">{reward.icon}</div>
                  <div className="text-3xl font-black text-white mb-2">{reward.referrals}</div>
                  <div className="text-gray-500 text-sm mb-3">referidos</div>
                  <div className="text-secondary-400 font-semibold">{reward.reward}</div>
                </div>
              ))}
            </div>

            {/* Demo Referral Code */}
            <div className="mt-10 p-6 rounded-2xl bg-gradient-to-r from-primary-500/10 via-secondary-500/10 to-accent-500/10 border border-white/10">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-center md:text-left">
                  <p className="text-gray-400 text-sm mb-1">Tu código de referido:</p>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl md:text-3xl font-mono font-bold text-white tracking-wider">
                      MEDICAL-XXXX
                    </span>
                    <button className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-primary-400">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                  </div>
                </div>
                <button className="px-8 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-secondary-500 to-accent-500 hover:from-secondary-400 hover:to-accent-400 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-secondary-500/25 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  Compartir código
                </button>
              </div>
            </div>

            {/* Note */}
            <p className="text-center text-gray-500 text-sm mt-6">
              * Obtendrás tu código único al crear tu cuenta gratuita
            </p>
          </div>
        </div>

        {/* Social Proof */}
        <div className="mt-20 text-center">
          <p className="text-gray-400 mb-8">Miles de opositores ya están ahorrando con sus referidos</p>
          <div className="flex flex-wrap justify-center gap-8">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-3xl font-black text-gradient mb-2">+2,500</div>
              <div className="text-gray-400 text-sm">Códigos compartidos este mes</div>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-3xl font-black text-gradient mb-2">+850</div>
              <div className="text-gray-400 text-sm">Meses gratis regalados</div>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
              <div className="text-3xl font-black text-gradient mb-2">4.2k€</div>
              <div className="text-gray-400 text-sm">Ahorrado por la comunidad</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Referrals;
