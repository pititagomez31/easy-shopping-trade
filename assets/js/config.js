/**
 * ============================================================================
 * COMPRA FÁCIL EN CHINA — CONFIGURACIÓN CENTRAL
 * ============================================================================
 * Modelo: el cliente busca y compra en 1688.com. Nosotros le enseñamos a
 * comprar bien y en China recibimos su mercancía, la revisamos con fotos y
 * vídeo, la empacamos, juntamos todo en un solo envío y se lo entregamos en
 * su puerta con impuestos incluidos (envío marítimo 45–60 días típicos).
 */

window.EST_CONFIG = {
  brand: {
    name: 'Compra Fácil en China',
    shortName: 'CF',
    yearsActive: '8+',
    communitySize: '+5.000',
  },

  webhooks: {
    quoteUrl: 'https://hook.eu1.make.com/csfagv398ryaq4ji3et6gwcfty29hpkl',
  },

  contact: {
    whatsappNumber: '8615309284441',
    facebookGroupUrl: 'https://www.facebook.com/share/g/1FaqsCt2W1/',
    youtubeUrl: 'https://www.youtube.com/@comprafacilen1688ychina',
    email: 'info@comprafacilenchina.com',
  },

  pricing: {
    minOrderUsd: 1000,
    // Tramos del servicio sobre el valor de la mercancía comprada por el cliente
    tiers: [
      { maxUsd: 3000, rate: 0.07, label: '7%' },
      { maxUsd: 10000, rate: 0.06, label: '6%' },
      { maxUsd: Infinity, rate: 0.05, label: '5%' },
    ],
    // Base estimada de transporte marítimo LATAM (COP por metro cúbico)
    latamRatePerCbmCop: 4000000,
    // España: 13 €/kg sobre el mayor entre peso real o (largo x ancho x alto / 6000)
    spainRatePerKgEur: 13,
    spainVolumetricDivisor: 6000,
    // Tasas referenciales de conversión
    cnyToCop: 590,
    usdToCop: 4250,
    eurToUsd: 1.08,
    mlCommissionRate: 0.20,
  },

  countries: [
    { id: 'CO', label: 'Colombia', currency: 'COP', locale: 'es-CO', copPerUnit: 1, decimals: 0, mode: 'cbm' },
    { id: 'MX', label: 'México', currency: 'MXN', locale: 'es-MX', copPerUnit: 215, decimals: 0, mode: 'cbm' },
    { id: 'CL', label: 'Chile', currency: 'CLP', locale: 'es-CL', copPerUnit: 4.45, decimals: 0, mode: 'cbm' },
    { id: 'PE', label: 'Perú', currency: 'PEN', locale: 'es-PE', copPerUnit: 1135, decimals: 2, mode: 'cbm' },
    { id: 'AR', label: 'Argentina', currency: 'ARS', locale: 'es-AR', copPerUnit: 4.1, decimals: 0, mode: 'cbm' },
    { id: 'LATAM', label: 'Otro país LATAM (USD)', currency: 'USD', locale: 'en-US', copPerUnit: 4250, decimals: 2, mode: 'cbm' },
    { id: 'ES', label: 'España (EUR · 13 €/kg)', currency: 'EUR', locale: 'es-ES', copPerUnit: 4600, decimals: 2, mode: 'kg_volumetric' },
  ],

  // Asistente virtual (avatar, NO persona real)
  liveAvatar: {
    enabled: true,
    avatarName: 'Linda Wang',
    greeting:
      'Hola, soy Linda Wang, tu asistente virtual. Puedo responder dudas rápidas sobre cómo funciona nuestro acompañamiento, precios (7%, 6% o 5%), mínimo de 1.000 USD o la calculadora.',
    quickPrompts: [
      {
        label: '¿Compráis vosotros por mí?',
        reply:
          'No. Tú buscas y compras directamente en 1688.com. Nosotros te enseñamos a elegir bien, recibimos tu compra en China, la revisamos con fotos y vídeo, juntamos todo en un solo envío y te lo entregamos en tu puerta con impuestos incluidos.',
      },
      {
        label: '¿Cuánto cobráis?',
        reply:
          '7% en pedidos de 1.000 a 3.000 USD, 6% de 3.000 a 10.000 USD y 5% por encima de 10.000 USD sobre el valor de tu compra. El transporte se calcula aparte según país, peso y el espacio que ocupa.',
      },
      {
        label: '¿Puedo comprar 1 unidad por modelo?',
        reply:
          'Sí, no hay cantidad mínima por producto. Puedes comprar incluso 1 unidad de cada modelo hasta sumar el mínimo de 1.000 USD en total.',
      },
    ],
  },
};
