/**
 * ============================================================================
 * COMPRA FÁCIL EN CHINA — CONFIGURACIÓN CENTRAL
 * ============================================================================
 * Edita únicamente este archivo para conectar Webhooks, WhatsApp, tasas de
 * cambio multi-moneda, parámetros de comisión/DDP marítimo y videos.
 */

window.EST_CONFIG = {
  brand: {
    name: 'Compra Fácil en China',
    shortName: 'CF',
    communitySize: '+5.000',
    yearsActive: '8+',
  },

  // 1. WEBHOOKS (Make.com -> Google Sheets / Email / CRM)
  webhooks: {
    leadUnlockUrl: 'https://hook.eu1.make.com/csfagv398ryaq4ji3et6gwcfty29hpkl',
    b2bQuoteUrl: 'https://hook.eu1.make.com/csfagv398ryaq4ji3et6gwcfty29hpkl',
  },

  // 2. CONTACTO Y COMUNIDAD
  contact: {
    whatsappNumber: '8615309284441',
    facebookGroupUrl: 'https://www.facebook.com/share/g/1FaqsCt2W1/',
    youtubeUrl: 'https://www.youtube.com/@comprafacilen1688ychina',
    email: 'info@comprafacilenchina.com',
  },

  // 3. PARÁMETROS DE CÁLCULO
  pricing: {
    ddpRatePerCbmCop: 4000000, // Referencia estimada LATAM (COP / CBM)
    minOrderUsd: 1000,         // Pedido mínimo consolidado
    commissionLowRate: 0.07,   // 7% hasta 10.000 USD
    commissionHighRate: 0.06,  // 6% superior a 10.000 USD
    commissionThresholdUsd: 10000,
    mlCommissionRate: 0.20,    // 20% comisión estimada Mercado Libre CO
    cnyToCop: 590,             // Referencia 1 CNY -> COP
    usdToCop: 4250,            // Referencia 1 USD -> COP
  },

  // 4. MULTI-MONEDA PARA LA CALCULADORA 1688 (LATAM + ESPAÑA + USD)
  // Nota: España (EUR) tiene ddpPending: true porque la tarifa DDP real está por confirmar.
  currencies: {
    COP: {
      code: 'COP',
      label: 'Colombia (COP)',
      country: 'Colombia',
      locale: 'es-CO',
      copPerUnit: 1,
      decimals: 0,
      ddpPending: false,
    },
    MXN: {
      code: 'MXN',
      label: 'México (MXN)',
      country: 'México',
      locale: 'es-MX',
      copPerUnit: 215,
      decimals: 2,
      ddpPending: false,
    },
    CLP: {
      code: 'CLP',
      label: 'Chile (CLP)',
      country: 'Chile',
      locale: 'es-CL',
      copPerUnit: 4.45,
      decimals: 0,
      ddpPending: false,
    },
    PEN: {
      code: 'PEN',
      label: 'Perú (PEN · Soles)',
      country: 'Perú',
      locale: 'es-PE',
      copPerUnit: 1135,
      decimals: 2,
      ddpPending: false,
    },
    ARS: {
      code: 'ARS',
      label: 'Argentina (ARS)',
      country: 'Argentina',
      locale: 'es-AR',
      copPerUnit: 4.1,
      decimals: 0,
      ddpPending: false,
    },
    USD: {
      code: 'USD',
      label: 'Dólar / Otros LATAM (USD)',
      country: 'Latinoamérica',
      locale: 'en-US',
      copPerUnit: 4250,
      decimals: 2,
      ddpPending: false,
    },
    EUR: {
      code: 'EUR',
      label: 'España (EUR · flete por confirmar)',
      country: 'España',
      locale: 'es-ES',
      copPerUnit: 4600,
      decimals: 2,
      ddpPending: true,
    },
  },

  // 5. ARCHIVOS MULTIMEDIA
  media: {
    heroVideo: 'assets/media/hero-robot.mp4',
    heroPoster: 'assets/media/hero-robot-poster.jpg',
  },

  // 6. ASISTENTE VIRTUAL (Linda Wang — avatar/asistente virtual, NO persona real)
  liveAvatar: {
    enabled: true,
    provider: 'demo',
    chatEndpoint: '',
    avatarName: 'Linda Wang',
    avatarRole: 'Asistente virtual · Compra Fácil en China',
    greeting:
      'Hola, soy Linda Wang, tu asistente virtual de Compra Fácil en China. Puedo resolver tus dudas sobre el pedido mínimo de 1.000 USD consolidado, nuestra comisión (7% o 6%), búsqueda en 1688 y envío marítimo DDP (45–60 días). ¿Qué necesitas consultar?',
    quickPrompts: [
      {
        label: '¿Cuánto cobran de comisión?',
        reply:
          'Cobramos 7% del valor de la mercancía en pedidos de hasta 10.000 USD, y 6% en pedidos superiores a 10.000 USD. El flete marítimo DDP se cotiza aparte según país, peso y volumen, y te enviamos el total por escrito antes de pagar.',
      },
      {
        label: '¿Cuál es el pedido mínimo?',
        reply:
          'El pedido mínimo es de 1.000 USD en total, consolidando todos los productos que quieras en un solo envío. No hay cantidad mínima por producto: en 1688 puedes comprar incluso 1 unidad de cada modelo.',
      },
      {
        label: '¿Cuánto tarda el envío DDP?',
        reply:
          'El envío marítimo DDP (impuestos incluidos) tarda típicamente de 45 a 60 días hasta tu ciudad en Latinoamérica o España. Antes de embarcar te enviamos fotos y vídeo de inspección.',
      },
    ],
  },

  // 7. FASES DEL SERVICIO (CÓMO FUNCIONA)
  consultingServices: [
    {
      code: 'PASO 01',
      title: 'Búsqueda y verificación en 1688',
      tag: 'En chino directo',
      description:
        'Buscamos tu producto en 1688.com, filtramos intermediarios y negociamos en chino directamente con el proveedor antes de comprar.',
      specs: ['Búsqueda por foto o enlace de 1688', 'Verificación del proveedor antes del pago', 'Sin cantidad mínima por producto'],
    },
    {
      code: 'PASO 02',
      title: 'Inspección con fotos y vídeo antes de embarcar',
      tag: 'Evidencia previa',
      description:
        'Recibimos toda tu mercancía en bodega en China, revisamos estado y empaque y te enviamos fotos y vídeo para tu revisión antes de embarcar.',
      specs: ['Fotos y vídeo reales antes del envío', 'Consolidación de todos tus modelos en un solo bulto', 'Gestión de devolución en origen si se detecta un fallo'],
    },
    {
      code: 'PASO 03',
      title: 'Cotización cerrada por escrito',
      tag: 'Total transparente',
      description:
        'Ves exactamente cuánto cuesta la mercancía, nuestra comisión (7% o 6%) y el flete marítimo DDP según tu país, peso y volumen antes de pagar.',
      specs: ['7% hasta 10.000 USD · 6% sobre 10.000 USD', 'Pedido mínimo 1.000 USD consolidado', 'Total puesto en tu ciudad por escrito'],
    },
    {
      code: 'PASO 04',
      title: 'Envío marítimo DDP con seguimiento',
      tag: '45–60 días',
      description:
        'Consolidamos tu pedido en un único envío marítimo DDP (impuestos incluidos) hacia Latinoamérica o España con seguimiento hasta la entrega.',
      specs: ['Impuestos incluidos (DDP)', 'Tiempo típico: 45–60 días', 'Atención para Latinoamérica y España'],
    },
  ],

  // 8. GUÍAS PRÁCTICAS — EL SISTEMA 1688
  academyModules: [
    {
      id: 'mod-1',
      number: '01',
      duration: '01:00',
      tag: 'Inicio',
      title: 'Por qué pagar en 1688 no es suficiente para importar bien',
      summary:
        'Qué implica realmente comprar en 1688.com: verificación del proveedor, consolidación y envío marítimo DDP.',
      takeaways: [
        'Diferencia de precios entre Alibaba y el mercado interno 1688.',
        'Por qué un proveedor en 1688 no gestiona tu envío ni impuestos hasta tu ciudad.',
        'Cómo consolidar todo desde 1.000 USD sin cantidades mínimas por producto.',
      ],
      videoSrc: 'assets/media/sistema-1688-mod1.mp4',
      youtubeEmbedUrl: '',
    },
    {
      id: 'mod-2',
      number: '02',
      duration: '01:15',
      tag: 'Búsqueda',
      title: 'Cómo encontrar proveedores en 1688 por foto (sin hablar chino)',
      summary:
        'Ubica modelos en 1688 y evalúa si son adecuados para importar según su precio y dimensiones.',
      takeaways: [
        'Uso práctico de búsqueda por imagen en 1688.',
        'Comparar precios y medidas del empaque antes de decidir.',
        'Comprar desde 1 unidad de cada modelo al consolidar tu pedido.',
      ],
      videoSrc: 'assets/media/sistema-1688-mod2.mp4',
      youtubeEmbedUrl: '',
    },
    {
      id: 'mod-3',
      number: '03',
      duration: '01:20',
      tag: 'Inspección',
      title: 'Qué revisamos antes de embarcar tu mercancía',
      summary:
        'Cómo verificamos al proveedor y documentamos tu pedido con fotos y vídeo antes del envío marítimo.',
      takeaways: [
        'Verificación básica de trayectoria y reputación del proveedor en 1688.',
        'Fotos y vídeo de inspección en China antes de embarcar.',
        'Qué ocurre si un artículo llega con defectos a bodega antes del zarpe.',
      ],
      videoSrc: 'assets/media/sistema-1688-mod3.mp4',
      youtubeEmbedUrl: '',
    },
    {
      id: 'mod-4',
      number: '04',
      duration: '01:10',
      tag: 'Volumen',
      title: 'Producto pequeño, ganancia grande: cómo evitar el error del volumen',
      summary:
        'Por qué un producto barato y voluminoso pierde margen en el flete, y cómo elegir artículos compactos.',
      takeaways: [
        'Ejemplo real: coche teledirigido de 10 ¥ con caja 30×25×20 cm y transporte de 60.',
        'Por qué auriculares, micrófonos o relojes dejan más margen por unidad.',
        'Uso de nuestra Calculadora 1688 para estimar costos antes de comprar.',
      ],
      videoSrc: 'assets/media/sistema-1688-mod4.mp4',
      youtubeEmbedUrl: '',
    },
    {
      id: 'mod-5',
      number: '05',
      duration: '01:15',
      tag: 'Envío DDP',
      title: 'Consolidación en un solo envío marítimo DDP (45–60 días)',
      summary:
        'Cómo reunimos tus compras de distintos proveedores de 1688 en un único envío con seguimiento.',
      takeaways: [
        'Consolidación multi-proveedor desde 1.000 USD en total.',
        'Comisión clara: 7% hasta 10.000 USD y 6% en pedidos mayores.',
        'Envío marítimo DDP con impuestos incluidos y seguimiento.',
      ],
      videoSrc: 'assets/media/sistema-1688-mod5.mp4',
      youtubeEmbedUrl: '',
    },
  ],

  // 9. FÁBRICAS EN CHINA CON VIDEO (sin prometer testimonios no verificados)
  verifiedSuppliers: [
    {
      id: 'sup-1',
      code: 'FÁBRICA 01',
      city: 'Hengshui, Hebei · Sede Tíbet',
      sector: 'Oxigenación & Cámaras Hiperbáricas',
      name: 'Ali Owei Technology Group (亚欧威科)',
      summary:
        'Fabricante en China (16 años en 1688, 100% valoraciones positivas en su ficha) especializado en generadores de oxígeno, equipos difusos de 10 a 150 L, oxigenadores domésticos y cámaras hiperbáricas.',
      highlights: [
        '16 años en 1688 · Fabricación propia y 100% valoraciones positivas',
        'Equipos: generadores PSA, oxigenadores (10–150 L) y cámaras hiperbáricas',
        'Planta en Hengshui (Hebei) · 23% tasa de recompra',
      ],
      videoSrc: 'assets/media/proveedor-1.mp4',
      hasVideo: true,
      youtubeEmbedUrl: '',
      supplierUrl: 'https://jxowgs.1688.com/',
      productUrl: 'https://detail.1688.com/offer/1102479567109.html',
    },
    {
      id: 'sup-2',
      code: 'FÁBRICA 02',
      city: 'Zhongshan, Guangdong',
      sector: 'Accesorios Móvil & Soportes MagSafe',
      name: 'Zhongshan Feiyu Tech · YOUFO (幽浮)',
      summary:
        'Fábrica en 1688 (13 años, planta de 5.063 m²) especializada en soportes magnéticos MagSafe para coche, soportes plegables, brazos para transmisiones y cargadores inalámbricos.',
      highlights: [
        '13 años en 1688 · 54% tasa de recompra y 96% entrega puntual',
        'Verificación SGS, 64 registros de propiedad intelectual y 133 productos',
        'Compra desde 1 pieza sin marca o personalización con tu marca',
      ],
      videoSrc: 'assets/media/proveedor-2.mp4',
      hasVideo: true,
      youtubeEmbedUrl: '',
      supplierUrl: 'https://iyoufo.1688.com/',
    },
    {
      id: 'sup-3',
      code: 'FÁBRICA 03',
      city: 'Yiwu, Zhejiang',
      sector: 'Cuidado Personal & Estética',
      name: 'Yiwu Kemei Appliances · KEMEI (科美)',
      summary:
        'Fábrica en 1688 (21 años, planta de 7.400 m²) especializada en cortapelos profesionales digitales y sin escobillas, afeitadoras, planchas, secadores y estética para mascotas.',
      highlights: [
        '21 años en 1688 · 100% entrega puntual, 64% recompra y verificación SGS',
        '557 productos (CE y +60 patentes) exportados a +100 países',
        'Desde 5 piezas en destacados o línea personalizada con tu marca',
      ],
      videoSrc: 'assets/media/proveedor-3.mp4',
      hasVideo: true,
      youtubeEmbedUrl: '',
      supplierUrl: 'https://kmtxd.1688.com/',
    },
  ],
};
