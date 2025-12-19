import { useState } from 'react';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: '¿Qué diferencia hay entre el plan Free y Premium?',
      answer: 'El plan Free te permite hacer tests con 4 respuestas por pregunta y ver tu puntuación al final, pero no guarda tu historial ni progreso. El plan Premium (4,95€/mes) incluye tests de 4 a 8 respuestas, el exclusivo modo "Aprobado", dashboard completo de progreso, historial ilimitado, análisis de errores y tests de generación automática infinitos.',
    },
    {
      question: '¿Qué es el "Modo Aprobado" con 8 respuestas?',
      answer: 'Es nuestro sistema exclusivo de dificultad máxima. En lugar de 4 opciones, cada pregunta tiene 8 respuestas posibles, donde 3-4 de ellas son casi idénticas a la correcta con pequeñas variaciones que la hacen incorrecta. Esto te obliga a dominar cada detalle del temario. Cuando llegues al examen real con solo 4 opciones, te parecerá mucho más fácil.',
    },
    {
      question: '¿De dónde salen las preguntas?',
      answer: 'Nuestro banco de preguntas incluye más de 50,000 preguntas reales de convocatorias anteriores (MIR, EIR, FIR, PIR, BIR, QIR...) además de preguntas elaboradas por profesionales sanitarios. Actualizamos el banco cada año con las nuevas convocatorias.',
    },
    {
      question: '¿Cómo funciona el sistema de referidos?',
      answer: 'Al registrarte obtienes un código único de referido. Cuando 3 personas se registren usando tu código, recibes automáticamente 1 mes Premium gratis. Cuantas más personas invites, más meses gratis acumulas: 6 referidos = 2 meses, 10 referidos = 3 meses + badge exclusivo, 20 referidos = 6 meses + acceso VIP.',
    },
    {
      question: '¿Puedo cancelar mi suscripción cuando quiera?',
      answer: 'Sí, puedes cancelar tu suscripción Premium en cualquier momento desde tu perfil. Seguirás teniendo acceso Premium hasta el final del período facturado. No hay permanencia ni penalizaciones por cancelar.',
    },
    {
      question: '¿Los tests son siempre iguales?',
      answer: 'No, nunca. Nuestro sistema de generación automática crea tests únicos cada vez que practicas. Selecciona preguntas de forma aleatoria ponderada según tu nivel y áreas de mejora, por lo que cada test está personalizado para maximizar tu aprendizaje.',
    },
    {
      question: '¿Funciona en móvil y tablet?',
      answer: 'Sí, MedicalHub está totalmente optimizado para cualquier dispositivo. Puedes estudiar desde tu ordenador, tablet o móvil sin perder ninguna funcionalidad. Tu progreso se sincroniza automáticamente entre todos tus dispositivos.',
    },
    {
      question: '¿Ofrecéis garantía de devolución?',
      answer: 'Sí, ofrecemos garantía de devolución de 14 días sin preguntas. Si no estás satisfecho con el plan Premium, contacta con nosotros y te devolvemos el dinero íntegramente.',
    },
  ];

  return (
    <section id="faq" className="relative py-32 bg-slate-950 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh opacity-20"></div>
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
            <svg className="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-medium text-gray-300">Preguntas frecuentes</span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6">
            ¿Tienes <span className="text-gradient">dudas</span>?
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Aquí encontrarás respuestas a las preguntas más comunes sobre MedicalHub.
          </p>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="group"
            >
              <div
                className={`p-6 rounded-2xl border transition-all duration-300 cursor-pointer ${
                  openIndex === index
                    ? 'bg-white/10 border-white/20'
                    : 'bg-white/5 border-white/10 hover:bg-white/[0.07] hover:border-white/15'
                }`}
                onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
              >
                {/* Question */}
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-lg font-semibold text-white pr-4">{faq.question}</h3>
                  <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                    openIndex === index
                      ? 'bg-primary-500 rotate-180'
                      : 'bg-white/10'
                  }`}>
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {/* Answer */}
                <div className={`overflow-hidden transition-all duration-300 ${
                  openIndex === index ? 'max-h-96 mt-4' : 'max-h-0'
                }`}>
                  <p className="text-gray-400 leading-relaxed">{faq.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-12 text-center">
          <p className="text-gray-400 mb-4">¿No encuentras lo que buscas?</p>
          <a
            href="mailto:info@medicalhub.es"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-medium hover:bg-white/15 hover:border-white/30 transition-all duration-300"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Contáctanos
          </a>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
