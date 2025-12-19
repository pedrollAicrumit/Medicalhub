import { useState } from 'react';

const Pricing = () => {
  const [isAnnual, setIsAnnual] = useState(false);

  const plans = [
    {
      name: 'Free',
      description: 'Perfecto para empezar',
      price: '0',
      priceAnnual: '0',
      period: 'gratis para siempre',
      featured: false,
      features: [
        { text: 'Tests de 4 respuestas', included: true },
        { text: 'Banco de preguntas básico', included: true },
        { text: 'Resultados al final del test', included: true },
        { text: 'Acceso desde cualquier dispositivo', included: true },
        { text: 'Tests de 5-8 respuestas', included: false },
        { text: 'Dashboard de progreso', included: false },
        { text: 'Historial de exámenes', included: false },
        { text: 'Tests ilimitados', included: false },
        { text: 'Análisis de errores', included: false },
      ],
      cta: 'Empezar Gratis',
      gradient: 'from-slate-500 to-slate-600',
    },
    {
      name: 'Premium',
      description: 'Para los que van en serio',
      price: '4,95',
      priceAnnual: '3,95',
      period: '/mes',
      featured: true,
      badge: 'Más Popular',
      features: [
        { text: 'Tests de 4 a 8 respuestas', included: true },
        { text: 'Banco de preguntas completo (+50K)', included: true },
        { text: 'Modo "Aprobado" exclusivo', included: true },
        { text: 'Dashboard completo de progreso', included: true },
        { text: 'Historial ilimitado de exámenes', included: true },
        { text: 'Tests de generación automática', included: true },
        { text: 'Análisis detallado de errores', included: true },
        { text: 'Estadísticas avanzadas', included: true },
        { text: 'Soporte prioritario', included: true },
      ],
      cta: 'Comenzar Ahora',
      gradient: 'from-primary-500 via-secondary-500 to-accent-500',
    },
  ];

  return (
    <section id="planes" className="relative py-32 bg-slate-950 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-500/10 rounded-full blur-[150px]"></div>
      </div>
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
            <svg className="w-5 h-5 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-medium text-gray-300">Planes y precios</span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6">
            Invierte en tu <span className="text-gradient">futuro</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-10">
            Menos de lo que cuesta un café al día para asegurar tu plaza.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-4 p-2 rounded-full bg-white/5 border border-white/10">
            <button
              onClick={() => setIsAnnual(false)}
              className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                !isAnnual
                  ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Mensual
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className={`px-6 py-2 rounded-full font-medium transition-all duration-300 flex items-center gap-2 ${
                isAnnual
                  ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Anual
              <span className="px-2 py-0.5 bg-secondary-500 rounded-full text-xs font-bold">
                -20%
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`relative group ${plan.featured ? 'md:-mt-8 md:mb-8' : ''}`}
            >
              {/* Glow Effect for Featured */}
              {plan.featured && (
                <div className="absolute -inset-1 bg-gradient-to-r from-primary-500 via-secondary-500 to-accent-500 rounded-3xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-500 animate-pulse-slow"></div>
              )}

              {/* Card */}
              <div className={`relative h-full p-8 md:p-10 rounded-3xl backdrop-blur-xl border transition-all duration-500 ${
                plan.featured
                  ? 'bg-slate-900/90 border-white/20'
                  : 'bg-white/5 border-white/10 hover:border-white/20'
              }`}>
                {/* Badge */}
                {plan.badge && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-2 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full text-sm font-bold text-white shadow-lg">
                      {plan.badge}
                    </span>
                  </div>
                )}

                {/* Plan Name */}
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-gray-400">{plan.description}</p>
                </div>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl md:text-6xl font-black text-white">
                      {isAnnual ? plan.priceAnnual : plan.price}€
                    </span>
                    <span className="text-gray-400">{plan.period}</span>
                  </div>
                  {isAnnual && plan.price !== '0' && (
                    <p className="text-secondary-400 text-sm mt-2">
                      Facturado anualmente ({parseFloat(plan.priceAnnual.replace(',', '.')) * 12}€/año)
                    </p>
                  )}
                </div>

                {/* Features */}
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      {feature.included ? (
                        <svg className="w-5 h-5 text-secondary-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-gray-600 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      )}
                      <span className={feature.included ? 'text-gray-300' : 'text-gray-600'}>
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <button className={`w-full py-4 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 ${
                  plan.featured
                    ? 'bg-gradient-to-r from-primary-500 via-secondary-500 to-accent-500 text-white hover:shadow-lg hover:shadow-primary-500/25'
                    : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'
                }`}>
                  {plan.cta}
                </button>

                {/* Money Back Guarantee */}
                {plan.featured && (
                  <p className="text-center text-gray-500 text-sm mt-4 flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    Garantía de devolución 14 días
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-16 text-center">
          <p className="text-gray-400 mb-6">
            ¿Tienes dudas? Escríbenos a{' '}
            <a href="mailto:info@medicalhub.es" className="text-primary-400 hover:text-primary-300 transition-colors">
              info@medicalhub.es
            </a>
          </p>
          <div className="flex flex-wrap justify-center gap-8">
            <div className="flex items-center gap-2 text-gray-400">
              <svg className="w-5 h-5 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Cancela cuando quieras</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <svg className="w-5 h-5 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Pago 100% seguro</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400">
              <svg className="w-5 h-5 text-secondary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <span>Visa, Mastercard, PayPal</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
