/**
 * ============================================================================
 * EASY SHOPPING TRADE CO. (CF) — CONFIGURACIÓN CENTRAL
 * ============================================================================
 * Edita únicamente este archivo para conectar Webhooks, WhatsApp, tasas de
 * cambio multi-moneda, parámetros internos DDP marítimo y videos.
 */

window.EST_CONFIG = {
  brand: {
    name: 'Easy Shopping Trade Co.',
    shortName: 'CF',
    legacyName: 'Compra Fácil en China',
    communitySize: '+5.000',
    yearsActive: '5+',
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

  // 3. PARÁMETROS INTERNOS DE CÁLCULO (NO SE EXPONEN COMO TARIFA UNITARIA)
  pricing: {
    ddpRatePerCbmCop: 4000000, // Base interna oculta Ruta Marítima DDP (COP / CBM)
    mlCommissionRate: 0.20,    // 20% comisión estimada Mercado Libre
    cnyToCop: 590,             // Referencia 1 CNY -> COP
    usdToCop: 4250,            // Referencia 1 USD -> COP
  },

  // 4. MULTI-MONEDA PARA LA CALCULADORA 1688 (LATAM + ESPAÑA + USD)
  // copPerUnit: cuántos COP equivale 1 unidad de esta moneda (para convertir
  // automáticamente tanto los Yuanes como el flete marítimo DDP base en COP).
  currencies: {
    COP: {
      code: 'COP',
      label: 'Colombia (COP)',
      locale: 'es-CO',
      copPerUnit: 1,
      decimals: 0,
    },
    MXN: {
      code: 'MXN',
      label: 'México (MXN)',
      locale: 'es-MX',
      copPerUnit: 215,
      decimals: 2,
    },
    CLP: {
      code: 'CLP',
      label: 'Chile (CLP)',
      locale: 'es-CL',
      copPerUnit: 4.45,
      decimals: 0,
    },
    PEN: {
      code: 'PEN',
      label: 'Perú (PEN · Soles)',
      locale: 'es-PE',
      copPerUnit: 1135,
      decimals: 2,
    },
    ARS: {
      code: 'ARS',
      label: 'Argentina (ARS)',
      locale: 'es-AR',
      copPerUnit: 4.1,
      decimals: 0,
    },
    USD: {
      code: 'USD',
      label: 'Dólar (USD)',
      locale: 'en-US',
      copPerUnit: 4250,
      decimals: 2,
    },
    EUR: {
      code: 'EUR',
      label: 'España / Europa (EUR)',
      locale: 'es-ES',
      copPerUnit: 4600,
      decimals: 2,
    },
  },

  // 5. ARCHIVOS MULTIMEDIA (MP4/WebM 720p, < 3MB)
  media: {
    heroVideo: 'assets/media/hero-robot.mp4',
    heroPoster: 'assets/media/hero-robot-poster.jpg',
    unlockModalVideo: 'assets/media/desbloqueo-modal.mp4',
  },

  // 6. CHAT / ASESORÍA EN VIVO (Equipo Easy Shopping CF — listo para conectar API de chatbot)
  liveAvatar: {
    enabled: true,
    provider: 'demo', // Cambiar a 'api' al conectar tu endpoint de chatbot en Railway o Make
    chatEndpoint: '', // Ej: '/api/chat' o URL de webhook de Make/n8n
    avatarName: 'Equipo Easy Shopping (CF)',
    avatarRole: 'Asesoría 1688 & Logística Marítima',
    greeting:
      'Hola, bienvenido a Easy Shopping Trade Co. (CF). Te ayudamos a cotizar productos de 1688 en tu moneda local con ruta marítima DDP hacia Latinoamérica y España, o a validar fábricas en China. ¿Qué producto quieres analizar?',
    quickPrompts: [
      {
        label: '¿Cuánto tarda una operación completa?',
        reply:
          'Compra y envío marítimo puerta a puerta: 45 a 60 días. Venta del inventario: ~1 mes. En unos 3 meses completas toda la operación con tu ganancia.',
      },
      {
        label: '¿Puede importar una persona natural?',
        reply:
          'Sí, cualquier persona natural puede importar sin necesidad de empresa registrada. Consolidamos tu carga en contenedores semanales de 40 pies y entregamos puerta a puerta.',
      },
      {
        label: '¿Cómo protegen mi dinero en China?',
        reply:
          'Verificamos la fábrica real, hacemos inspección con foto y video en nuestra bodega y pedimos tu aceptación antes de embarcar. Si hay fallas, devolvemos directo al fabricante en China.',
      },
    ],
  },

  // 7. ACOMPAÑAMIENTO Y COMPRA DIRECTA (TAB 2 DEL MÓDULO HÍBRIDO)
  consultingServices: [
    {
      code: 'SVC.01',
      title: 'Auditoría y Validación de Fábricas 1688',
      tag: 'Cero Revendedores',
      description:
        'Verificamos licencias comerciales chinas, capacidad real de producción y trazabilidad de fabricantes en Shenzhen, Dongguan, Guangzhou y Yiwu antes de que gires capital.',
      specs: ['Verificación real de licencia y planta en China', 'Evidencia fotográfica y video en planta', 'Comparativa directa con fabricantes'],
    },
    {
      code: 'SVC.02',
      title: 'Inspección con Foto y Video en China',
      tag: 'Aprobación Antes de Embarcar',
      description:
        'Revisamos encendido, funcionamiento, calidad y empaque en nuestra bodega en China. Recibes foto y video para tu aprobación antes de embarcar; si hay fallas, lo devolvemos directo al fabricante.',
      specs: ['Inspección con foto y video en nuestra bodega', 'Tu aceptación obligatoria antes de embarcar', 'Devolución directa al proveedor si hay fallas'],
    },
    {
      code: 'SVC.03',
      title: 'Productos con tu Marca o Sin Marca',
      tag: 'Tu Marca o Sin Marca',
      description:
        'Pasa de competir por precio a importar tu propia línea tecnológica desde 1688 y fábricas directas: puedes traer productos listos sin marca o personalizados con tu logotipo, empaque propio y manuales en español.',
      specs: ['Productos listos sin marca o con tu logotipo y empaque', 'Negociación de cantidades mínimas reducidas', 'Protección de especificaciones'],
    },
    {
      code: 'SVC.04',
      title: 'Logística Marítima Consolidada DDP',
      tag: 'China → LATAM & España',
      description:
        'Reunimos pedidos de múltiples proveedores de 1688 en una sola carga marítima optimizada y entregamos puerta a puerta con nacionalización incluida.',
      specs: ['Compra y envío puerta a puerta en 45 a 60 días', 'Cualquier persona natural puede importar', 'Consolidación multi-proveedor y costo cerrado'],
    },
  ],

  // 8. MÓDULOS DE VIDEO — EL SISTEMA 1688 (HeyGen / YouTube / MP4)
  academyModules: [
    {
      id: 'mod-1',
      number: '01',
      duration: '01:00',
      tag: 'Despertar',
      title: '1688 ya acepta tarjeta, pero ahí pierden dinero los novatos',
      summary:
        'Por qué pagarle a una fábrica en 1688 es solo el 10% del trabajo y cómo evitar perder tu inversión en calidad o fletes aéreos costosos.',
      takeaways: [
        'Diferencia real de precios entre Alibaba (extranjeros) y 1688 (fábricas internas).',
        'Por qué el proveedor en 1688 NO exporta ni nacionaliza en tu país.',
        'Cómo la ruta marítima consolidada DDP dispara tu margen neto.',
      ],
      videoSrc: 'assets/media/sistema-1688-mod1.mp4',
      youtubeEmbedUrl: '',
    },
    {
      id: 'mod-2',
      number: '02',
      duration: '01:15',
      tag: 'Búsqueda',
      title: 'Cómo encontrar fábricas en 1688 por foto (sin hablar chino)',
      summary:
        'Toma cualquier producto ganador de Mercado Libre o Amazon y ubica a su fabricante directo en 1688 en menos de 30 segundos.',
      takeaways: [
        'Configuración rápida de la app de 1688 en español.',
        'Uso estratégico de búsqueda por imagen para saltar intermediarios.',
        'Cómo comparar rangos de precio por volumen (cantidad mínima) y variables.',
      ],
      videoSrc: 'assets/media/sistema-1688-mod2.mp4',
      youtubeEmbedUrl: '',
    },
    {
      id: 'mod-3',
      number: '03',
      duration: '01:20',
      tag: 'Validación',
      title: 'Fábrica real vs. revendedor: el filtro técnico en tecnología',
      summary:
        'Las señales clave dentro del perfil de 1688 y qué verificaciones físicas exigimos antes de liberar un lote tecnológico.',
      takeaways: [
        'Lectura de antigüedad, sello de fábrica verificada y tasa de recompra.',
        'Por qué en electrónica y baterías las fotos del catálogo no son garantía.',
        'Inspección con foto y video, tu aprobación previa y devolución al fabricante si hay fallas.',
      ],
      videoSrc: 'assets/media/sistema-1688-mod3.mp4',
      youtubeEmbedUrl: '',
    },
    {
      id: 'mod-4',
      number: '04',
      duration: '01:10',
      tag: 'Finanzas',
      title: 'La trampa del novato: calcular tu costo real puesto en destino',
      summary:
        'Convierte yuanes (CNY) a tu moneda local, suma la ruta marítima DDP según medidas exactas y calcula tu margen de ganancia real antes de comprar.',
      takeaways: [
        'Cómo influye el volumen del empaque en tu ganancia real al importar por mar.',
        'Uso de nuestra Calculadora 1688 multi-moneda (COP, MXN, CLP, PEN, ARS, USD, EUR).',
        'Cómo encontrar productos donde duplicas o triplicas tu inversión.',
      ],
      videoSrc: 'assets/media/sistema-1688-mod4.mp4',
      youtubeEmbedUrl: '',
    },
    {
      id: 'mod-5',
      number: '05',
      duration: '01:15',
      tag: 'Ejecución',
      title: 'Consolidación marítima en bodega y entrega puerta a puerta (DDP)',
      summary:
        'Reúne pedidos de varias fábricas de 1688 en un solo embarque marítimo asegurado hacia Latinoamérica o España.',
      takeaways: [
        'Recepción en bodega de China y consolidación multi-proveedor.',
        'Empaque reforzado para tecnología y gestión segura de baterías.',
        'Entrega puerta a puerta sin trámites aduaneros complejos.',
      ],
      videoSrc: 'assets/media/sistema-1688-mod5.mp4',
      youtubeEmbedUrl: '',
    },
  ],

  // 9. PRUEBA SOCIAL (Videos reales con Mute/Unmute)
  testimonials: [
    {
      id: 'case-1',
      category: 'Tecnología · Carga Rápida',
      clientName: 'Andrés M. — Bogotá',
      headline: 'De comprar en distribuidores locales a importar por mar directo de 1688 con 2.4x de retorno',
      metric: '+140% de ganancia real',
      quote: '“Cambiar de aéreo a ruta marítima DDP nos disparó el margen por unidad y nos quitó el miedo a la aduana.”',
      videoSrc: 'assets/media/testimonio-tech-1.mp4',
    },
    {
      id: 'case-2',
      category: 'Audio y Accesorios Tech',
      clientName: 'Camila R. — Medellín',
      headline: 'Primera importación consolidada desde 4 proveedores distintos de 1688',
      metric: '0 unidades defectuosas',
      quote: '“La inspección previa en China nos salvó un lote completo con empaques dañados antes de embarcar.”',
      videoSrc: 'assets/media/testimonio-tech-2.mp4',
    },
    {
      id: 'case-3',
      category: 'Juguetería & Escala Comercial',
      clientName: 'Carlos V. — Cali / Madrid',
      headline: 'De pedidos pequeños con Compra Fácil a cargas marítimas recurrentes',
      metric: '5 años importando',
      quote: '“Pasamos de mover mercancía de remates a escalar líneas rentables con respaldo real en China.”',
      videoSrc: 'assets/media/testimonio-jugueteria.mp4',
    },
  ],

  // --------------------------------------------------------------------------
  // 8. Proveedores Verificados Gratis (videos de empresa y enlaces 1688)
  // --------------------------------------------------------------------------
  verifiedSuppliers: [
    {
      id: 'sup-1',
      code: 'PROV-01',
      city: 'Hengshui, Hebei · Sede Tíbet',
      sector: 'Oxigenación & Cámaras Hiperbáricas',
      name: 'Ali Owei Technology Group (亚欧威科)',
      summary:
        'Fabricante directo en China (16 años en 1688, 100% valoraciones positivas) especializado en generadores de oxígeno para zonas de altitud, equipos difusos de 10 a 150 L, oxigenadores domésticos y cámaras hiperbáricas.',
      highlights: [
        '16 años en 1688 · Fabricación propia y 100% valoraciones positivas',
        'Equipos innovadores: generadores PSA, oxigenadores (10–150 L) y cámaras hiperbáricas',
        'Planta en Hengshui (Hebei) · 23% tasa de recompra y presencia en +40 países',
      ],
      videoSrc: 'assets/media/proveedor-1.mp4',
      hasVideo: true,
      youtubeEmbedUrl: '',
      supplierUrl: 'https://jxowgs.1688.com/',
      productUrl: 'https://detail.1688.com/offer/1102479567109.html',
    },
    {
      id: 'sup-2',
      code: 'PROV-02',
      city: 'Zhongshan, Guangdong',
      sector: 'Accesorios Móvil & Soportes MagSafe',
      name: 'Zhongshan Feiyu Tech · YOUFO (幽浮)',
      summary:
        'Fábrica real verificada (13 años en 1688, planta de 5.063 m²) especializada en soportes magnéticos MagSafe para carro, soportes plegables con patente de diseño, brazos para transmisiones en vivo y cargadores inalámbricos.',
      highlights: [
        '13 años en 1688 · 54% tasa de recompra y 96% entrega puntual',
        'Verificación profunda SGS, 64 patentes/registros y 133 productos (15–99 CNY)',
        'Pedido desde 1 pieza sin marca o personalización con tu marca propia',
      ],
      videoSrc: 'assets/media/proveedor-2.mp4',
      hasVideo: true,
      youtubeEmbedUrl: '',
      supplierUrl: 'https://iyoufo.1688.com/',
    },
    {
      id: 'sup-3',
      code: 'PROV-03',
      city: 'Yiwu, Zhejiang',
      sector: 'Cuidado Personal & Estética',
      name: 'Yiwu Kemei Appliances · KEMEI (科美)',
      summary:
        'Fábrica real verificada (21 años en 1688, planta de 7.400 m², n.º 1 en su categoría) especializada en cortapelos profesionales digitales y sin escobillas, afeitadoras, planchas, secadores y línea de estética para mascotas.',
      highlights: [
        '21 años en 1688 · 100% entrega puntual, 64% recompra y verificación SGS',
        '557 productos (certificación CE y +60 patentes) exportados a +100 países',
        'Pedido desde 5 piezas en destacados o línea personalizada con tu marca',
      ],
      videoSrc: 'assets/media/proveedor-3.mp4',
      hasVideo: true,
      youtubeEmbedUrl: '',
      supplierUrl: 'https://kmtxd.1688.com/',
    },
  ],
};
