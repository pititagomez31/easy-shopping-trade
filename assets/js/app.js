/**
 * ============================================================================
 * COMPRA FÁCIL EN CHINA — MOTOR INTERACTIVO
 * - Calculadora autorrellenable multi-fila (sin registro ni contacto obligatorio)
 * - Ejemplos de margen visibles (sin correo ni WhatsApp)
 * - Formulario final corto y opcional
 * - Linda Wang, asistente virtual
 * - Modal legal (Privacidad y Términos)
 * ============================================================================
 */

(function () {
  'use strict';

  const CONFIG = window.EST_CONFIG;
  const PRODUCTS = window.EST_PRODUCTS || [];

  const ICONS = {
    mic: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>',
  };

  function buildWhatsAppLink(message) {
    const num = (CONFIG.contact.whatsappNumber || '').replace(/\D/g, '');
    return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
  }

  function formatMoney(amount, currency, locale, decimals) {
    try {
      return new Intl.NumberFormat(locale || 'es-ES', {
        style: 'currency',
        currency: currency || 'USD',
        minimumFractionDigits: decimals ?? 2,
        maximumFractionDigits: decimals ?? 2,
      }).format(amount || 0);
    } catch {
      return `${(amount || 0).toFixed(decimals ?? 2)} ${currency || 'USD'}`;
    }
  }

  function formatUsd(amount) {
    return formatMoney(amount, 'USD', 'en-US', 2);
  }

  function formatCop(amount) {
    return formatMoney(amount, 'COP', 'es-CO', 0);
  }

  function getServiceTier(goodsUsd) {
    const tiers = CONFIG.pricing.tiers;
    for (const t of tiers) {
      if (goodsUsd <= t.maxUsd) return t;
    }
    return tiers[tiers.length - 1];
  }

  // ==========================================================================
  // 1. ENLACES OFICIALES Y REVEAL SUAVE
  // ==========================================================================

  function initLinks() {
    document.querySelectorAll('[data-link="facebook"]').forEach((el) => {
      el.href = CONFIG.contact.facebookGroupUrl;
    });
    document.querySelectorAll('[data-link="youtube"]').forEach((el) => {
      el.href = CONFIG.contact.youtubeUrl;
    });
    document.querySelectorAll('[data-link="whatsapp-general"]').forEach((el) => {
      el.href = buildWhatsAppLink(
        'Hola, quiero traer mi compra de 1688. País: ___. Valor aproximado de mi mercancía: ___ USD.'
      );
    });
  }

  function initScrollReveals() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || !els.length) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => obs.observe(el));
  }

  // ==========================================================================
  // 2. CALCULADORA AUTORRELLENABLE MULTI-FILA (PIEZA CENTRAL)
  // ==========================================================================

  let calcRows = [
    {
      id: 1,
      name: 'Micrófono corbatero K9 Pro',
      url: 'https://detail.1688.com/offer/1073544561058.html',
      qty: 100,
      priceUsd: 2.36,
      l: 13,
      w: 9,
      h: 4,
      kg: 0.15,
    },
  ];
  let nextRowId = 2;
  let activeCountryId = 'CO';

  function getCountryCfg(id) {
    return CONFIG.countries.find((c) => c.id === id) || CONFIG.countries[0];
  }

  function estimateRowShippingUsd(row, country) {
    const qty = Math.max(0, Number(row.qty) || 0);
    const l = Math.max(0, Number(row.l) || 0);
    const w = Math.max(0, Number(row.w) || 0);
    const h = Math.max(0, Number(row.h) || 0);
    const kg = Math.max(0, Number(row.kg) || 0);
    const hasDims = l > 0 && w > 0 && h > 0;

    if (qty <= 0) {
      return { shipUsd: 0, cbm: 0, billableKg: 0, hasDims };
    }

    const cbm = hasDims ? ((l * w * h) / 1_000_000) * qty : 0;

    if (country.mode === 'kg_volumetric') {
      const volKgPerUnit = hasDims ? (l * w * h) / CONFIG.pricing.spainVolumetricDivisor : 0;
      const billableKgPerUnit = Math.max(kg, volKgPerUnit);
      const totalKg = billableKgPerUnit * qty;
      const shipEur = totalKg * CONFIG.pricing.spainRatePerKgEur;
      const shipUsd = shipEur * CONFIG.pricing.eurToUsd;
      return { shipUsd, cbm, billableKg: totalKg, hasDims: hasDims || kg > 0 };
    }

    const shipCop = cbm * CONFIG.pricing.latamRatePerCbmCop;
    const shipUsd = shipCop / CONFIG.pricing.usdToCop;
    return { shipUsd, cbm, billableKg: kg * qty, hasDims };
  }

  function renderCalcRows() {
    const wrap = document.getElementById('calc-rows');
    if (!wrap) return;

    wrap.innerHTML = calcRows
      .map(
        (r, idx) => `
          <div class="mcalc-row" data-row-id="${r.id}">
            <div class="mcalc-row-head">
              <span class="mono mcalc-row-num">Producto ${idx + 1}</span>
              ${
                calcRows.length > 1
                  ? `<button type="button" class="mcalc-remove-btn" data-remove-row="${r.id}" aria-label="Quitar producto">${ICONS.trash} Quitar</button>`
                  : ''
              }
            </div>

            <div class="mcalc-fields-grid">
              <div class="mcalc-field mcalc-span-2">
                <label class="field-label" for="r-name-${r.id}">Nombre del producto</label>
                <input id="r-name-${r.id}" class="input" type="text" data-field="name" data-id="${r.id}" value="${escapeAttr(r.name)}" placeholder="Ej: Auriculares Bluetooth">
              </div>

              <div class="mcalc-field mcalc-span-2">
                <label class="field-label" for="r-url-${r.id}">Enlace de 1688 (opcional)</label>
                <input id="r-url-${r.id}" class="input mono" type="url" data-field="url" data-id="${r.id}" value="${escapeAttr(r.url)}" placeholder="https://detail.1688.com/...">
              </div>

              <div class="mcalc-field">
                <label class="field-label" for="r-qty-${r.id}">Cantidad</label>
                <input id="r-qty-${r.id}" class="input mono" type="number" min="1" step="1" data-field="qty" data-id="${r.id}" value="${r.qty}">
              </div>

              <div class="mcalc-field">
                <label class="field-label" for="r-price-${r.id}">Precio por unidad (USD)</label>
                <input id="r-price-${r.id}" class="input mono" type="number" min="0" step="0.01" data-field="priceUsd" data-id="${r.id}" value="${r.priceUsd}">
              </div>

              <div class="mcalc-field">
                <label class="field-label" for="r-l-${r.id}">Largo caja (cm)</label>
                <input id="r-l-${r.id}" class="input mono" type="number" min="0" step="0.5" data-field="l" data-id="${r.id}" value="${r.l || ''}" placeholder="0">
              </div>

              <div class="mcalc-field">
                <label class="field-label" for="r-w-${r.id}">Ancho caja (cm)</label>
                <input id="r-w-${r.id}" class="input mono" type="number" min="0" step="0.5" data-field="w" data-id="${r.id}" value="${r.w || ''}" placeholder="0">
              </div>

              <div class="mcalc-field">
                <label class="field-label" for="r-h-${r.id}">Alto caja (cm)</label>
                <input id="r-h-${r.id}" class="input mono" type="number" min="0" step="0.5" data-field="h" data-id="${r.id}" value="${r.h || ''}" placeholder="0">
              </div>

              <div class="mcalc-field">
                <label class="field-label" for="r-kg-${r.id}">Peso por unidad (kg, opc.)</label>
                <input id="r-kg-${r.id}" class="input mono" type="number" min="0" step="0.01" data-field="kg" data-id="${r.id}" value="${r.kg || ''}" placeholder="0.2">
              </div>
            </div>

            <div class="mcalc-row-alert" data-row-alert="${r.id}" style="display:none;"></div>
          </div>
        `
      )
      .join('');

    wrap.querySelectorAll('[data-field]').forEach((input) => {
      input.addEventListener('input', () => {
        const id = Number(input.getAttribute('data-id'));
        const field = input.getAttribute('data-field');
        const row = calcRows.find((item) => item.id === id);
        if (!row) return;
        row[field] =
          field === 'name' || field === 'url' ? input.value : parseFloat(input.value) || 0;
        recalculateAll();
      });
    });

    wrap.querySelectorAll('[data-remove-row]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-remove-row'));
        if (calcRows.length <= 1) return;
        calcRows = calcRows.filter((item) => item.id !== id);
        renderCalcRows();
        recalculateAll();
      });
    });
  }

  function escapeAttr(val) {
    return String(val || '')
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function recalculateAll() {
    const country = getCountryCfg(activeCountryId);
    const isSpain = country.mode === 'kg_volumetric';

    let subtotalUsd = 0;
    let totalShipUsd = 0;
    let totalCbm = 0;
    let totalBillableKg = 0;
    let missingDimsCount = 0;
    let bulkyCount = 0;

    calcRows.forEach((row) => {
      const qty = Math.max(0, Number(row.qty) || 0);
      const priceUsd = Math.max(0, Number(row.priceUsd) || 0);
      const rowGoodsUsd = qty * priceUsd;
      subtotalUsd += rowGoodsUsd;

      const est = estimateRowShippingUsd(row, country);
      totalShipUsd += est.shipUsd;
      totalCbm += est.cbm;
      totalBillableKg += est.billableKg;

      if (!est.hasDims && qty > 0) missingDimsCount += 1;

      const rowAlertEl = document.querySelector(`[data-row-alert="${row.id}"]`);
      const isBulky = est.hasDims && rowGoodsUsd > 0 && est.shipUsd >= rowGoodsUsd * 0.85;
      if (isBulky) bulkyCount += 1;

      if (rowAlertEl) {
        if (isBulky) {
          rowAlertEl.style.display = 'block';
          rowAlertEl.textContent =
            'Ojo: este producto ocupa mucho para lo que vale, el transporte se comerá tu ganancia (como el ejemplo del coche teledirigido de 10 ¥ y caja 30×25×20 cm).';
        } else {
          rowAlertEl.style.display = 'none';
          rowAlertEl.textContent = '';
        }
      }
    });

    const tier = getServiceTier(subtotalUsd);
    const serviceUsd = subtotalUsd * tier.rate;
    const totalUsd = subtotalUsd + serviceUsd + totalShipUsd;

    const goodsEl = document.getElementById('mcalc-goods-usd');
    const tierLabelEl = document.getElementById('mcalc-tier-label');
    const serviceEl = document.getElementById('mcalc-service-usd');
    const spaceLabelEl = document.getElementById('mcalc-space-label');
    const spaceEl = document.getElementById('mcalc-space-val');
    const shipEl = document.getElementById('mcalc-ship-usd');
    const totalUsdEl = document.getElementById('mcalc-total-usd');
    const totalLocalEl = document.getElementById('mcalc-total-local');
    const warningsEl = document.getElementById('mcalc-warnings');
    const waBtn = document.getElementById('mcalc-wa-btn');

    if (goodsEl) goodsEl.textContent = formatUsd(subtotalUsd);
    if (tierLabelEl) tierLabelEl.textContent = `Nuestro servicio (${tier.label})`;
    if (serviceEl) serviceEl.textContent = formatUsd(serviceUsd);
    if (spaceLabelEl) {
      spaceLabelEl.textContent = isSpain
        ? 'Peso facturable (13 €/kg)'
        : 'Espacio total estimado';
    }
    if (spaceEl) {
      spaceEl.textContent = isSpain
        ? `${totalBillableKg.toFixed(2)} kg`
        : `${totalCbm.toFixed(4)} m³`;
    }
    if (shipEl) shipEl.textContent = formatUsd(totalShipUsd);
    if (totalUsdEl) totalUsdEl.textContent = formatUsd(totalUsd);

    if (totalLocalEl) {
      if (country.currency === 'USD') {
        totalLocalEl.textContent = '';
      } else {
        const totalCop = totalUsd * CONFIG.pricing.usdToCop;
        const totalLocal = totalCop / country.copPerUnit;
        totalLocalEl.textContent = `≈ ${formatMoney(totalLocal, country.currency, country.locale, country.decimals)} (${country.label})`;
      }
    }

    if (warningsEl) {
      const notes = [];
      if (subtotalUsd < CONFIG.pricing.minOrderUsd) {
        const missing = Math.max(0, CONFIG.pricing.minOrderUsd - subtotalUsd);
        notes.push(
          `Nuestro mínimo es 1.000 USD; añade productos hasta llegar (te faltan ${formatUsd(missing)}).`
        );
      }
      if (missingDimsCount > 0) {
        notes.push(
          'Sin medidas el transporte es una estimación. Añade largo × ancho × alto en cm (o peso en España) para afinar el cálculo.'
        );
      }
      if (bulkyCount > 0) {
        notes.push(
          'Uno o más productos ocupan mucho espacio para lo que valen. Evalúa cambiarlos por artículos más compactos.'
        );
      }

      if (notes.length) {
        warningsEl.style.display = 'grid';
        warningsEl.innerHTML = notes.map((n) => `<div class="mcalc-warning-item">${n}</div>`).join('');
      } else {
        warningsEl.style.display = 'none';
        warningsEl.innerHTML = '';
      }
    }

    if (waBtn) {
      const lines = calcRows
        .map(
          (r, idx) =>
            `${idx + 1}. ${r.name || 'Producto'} × ${r.qty} unds ($${r.priceUsd}/und${r.l && r.w && r.h ? `, caja ${r.l}×${r.w}×${r.h} cm` : ''})`
        )
        .join('\n');

      const msg = [
        'Hola, quiero traer mi compra de 1688.',
        `País: ${country.label}.`,
        `Valor aproximado de mi mercancía: ${subtotalUsd.toFixed(2)} USD.`,
        `Nuestro servicio (${tier.label}): ${serviceUsd.toFixed(2)} USD.`,
        `Transporte estimado: ${totalShipUsd.toFixed(2)} USD (${isSpain ? `${totalBillableKg.toFixed(2)} kg facturables` : `${totalCbm.toFixed(4)} m³`}).`,
        `Total estimado en mi puerta: ${totalUsd.toFixed(2)} USD.`,
        '',
        'Productos:',
        lines,
      ].join('\n');

      waBtn.href = buildWhatsAppLink(msg);
    }
  }

  function initCalculator() {
    const countrySelect = document.getElementById('mcalc-country');
    const addBtn = document.getElementById('mcalc-add-row');

    if (countrySelect) {
      countrySelect.innerHTML = CONFIG.countries
        .map((c) => `<option value="${c.id}">${c.label}</option>`)
        .join('');
      countrySelect.value = activeCountryId;
      countrySelect.addEventListener('change', () => {
        activeCountryId = countrySelect.value;
        recalculateAll();
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        calcRows.push({
          id: nextRowId++,
          name: '',
          url: '',
          qty: 1,
          priceUsd: 0,
          l: 0,
          w: 0,
          h: 0,
          kg: 0,
        });
        renderCalcRows();
        recalculateAll();
      });
    }

    renderCalcRows();
    recalculateAll();
  }

  function addProductToCalculator(product) {
    const priceUsd =
      product.currency === 'USD'
        ? product.cost1688
        : Number(((product.cost1688 * CONFIG.pricing.cnyToCop) / CONFIG.pricing.usdToCop).toFixed(2));

    calcRows.push({
      id: nextRowId++,
      name: product.name,
      url: product.url1688 || '',
      qty: 50,
      priceUsd,
      l: product.dimensionsCm?.l || 0,
      w: product.dimensionsCm?.w || 0,
      h: product.dimensionsCm?.h || 0,
      kg: 0,
    });
    renderCalcRows();
    recalculateAll();
    document.getElementById('calculadora')?.scrollIntoView({ behavior: 'smooth' });
  }

  // ==========================================================================
  // 3. EJEMPLOS DE MARGEN ABIERTOS (SIN PEDIR CORREO NI WHATSAPP)
  // ==========================================================================

  function renderExamples() {
    const grid = document.getElementById('examples-grid');
    if (!grid) return;

    const items = PRODUCTS.filter((p) => Boolean(p.imageUrl));
    const { cnyToCop, usdToCop, mlCommissionRate } = CONFIG.pricing;

    grid.innerHTML = items
      .map((p) => {
        const rate = p.currency === 'USD' ? usdToCop : cnyToCop;
        const costCop = p.cost1688 * rate;
        const serviceCop = costCop * 0.07; // Tramo inicial 7%
        const shipCop = p.ddpCopOverride ?? 0;
        const mlFeeCop = p.marketPriceCop * mlCommissionRate;
        const profitCop = p.marketPriceCop - mlFeeCop - costCop - serviceCop - shipCop;
        const dims = p.dimensionsCm
          ? `${p.dimensionsCm.l}×${p.dimensionsCm.w}×${p.dimensionsCm.h} cm`
          : '';
        const priceUsd = (costCop / usdToCop).toFixed(2);

        return `
          <article class="glass-card product-card">
            <div class="product-media-box">
              <img src="${p.imageUrl}" alt="${escapeAttr(p.name)}" class="product-photo" loading="lazy">
              <div class="product-media-badges">
                <span class="chip chip-solid-1688">${p.badge}</span>
                <span class="chip mono">${dims}</span>
              </div>
            </div>

            <div>
              <h3 class="product-name">${p.name}</h3>
              <p class="product-specs">${p.specs}</p>
            </div>

            <div class="product-market-box">
              <div>
                <span class="market-label">Precio ref. Mercado Libre CO</span>
                ${
                  p.urlMl
                    ? `<a href="${p.urlMl}" target="_blank" rel="noopener" class="market-link">Ver publicación ↗</a>`
                    : ''
                }
              </div>
              <span class="market-value mono">${formatCop(p.marketPriceCop)}</span>
            </div>

            <div class="margin-panel is-unlocked">
              <div class="margin-rows">
                <div class="margin-row">
                  <span>Tu compra en 1688 (${p.cost1688} ${p.currency} ≈ ${priceUsd} USD)</span>
                  <strong class="mono">${formatCop(costCop)}</strong>
                </div>
                <div class="margin-row">
                  <span>Nuestro servicio (7%)</span>
                  <strong class="mono">${formatCop(serviceCop)}</strong>
                </div>
                <div class="margin-row">
                  <span>Transporte estimado (impuestos incl.)</span>
                  <strong class="mono">${formatCop(shipCop)}</strong>
                </div>
                <div class="margin-row">
                  <span>Comisión Mercado Libre (20% aprox.)</span>
                  <strong class="mono">-${formatCop(mlFeeCop)}</strong>
                </div>
                <div class="profit-callout">
                  <div class="profit-callout-top">
                    <span>GANANCIA ESTIMADA POR UNIDAD</span>
                    <span class="profit-callout-badge mono">Sin registro</span>
                  </div>
                  <div class="profit-callout-amount mono">${formatCop(profitCop)}</div>
                </div>
              </div>
            </div>

            <div class="product-footer">
              <div class="unlocked-actions">
                <button type="button" class="btn btn-primary btn-sm" data-add-calc="${p.id}">
                  + Añadir a calculadora
                </button>
                ${
                  p.url1688
                    ? `<a href="${p.url1688}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Ver en 1688 ↗</a>`
                    : ''
                }
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-add-calc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = items.find((item) => String(item.id) === btn.getAttribute('data-add-calc'));
        if (prod) addProductToCalculator(prod);
      });
    });
  }

  // ==========================================================================
  // 4. FORMULARIO FINAL CORTO Y OPCIONAL
  // ==========================================================================

  function initShortForm() {
    const form = document.getElementById('quote-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const feedback = document.getElementById('quote-feedback');

      const name = form.querySelector('#q-name').value.trim();
      const whatsapp = form.querySelector('#q-whatsapp').value.trim();
      const details = form.querySelector('#q-details').value.trim();

      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando...';

      const payload = {
        tipo_formulario: 'acompanamiento_1688',
        nombre: name,
        whatsapp,
        detalle: details,
        fecha: new Date().toISOString(),
        pagina: window.location.href,
      };

      try {
        await fetch(CONFIG.webhooks.quoteUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const waUrl = buildWhatsAppLink(
          `Hola, quiero traer mi compra de 1688. Nombre: ${name}. Qué quiero traer: ${details}. País: ___. Valor aproximado de mi mercancía: ___ USD.`
        );
        feedback.className = 'form-feedback is-success';
        feedback.innerHTML = `✓ Recibido. También puedes escribirnos por WhatsApp: <br><a href="${waUrl}" target="_blank" rel="noopener" style="text-decoration:underline;color:#fff;">Abrir WhatsApp con mi mensaje →</a>`;
        form.reset();
      } catch {
        feedback.className = 'form-feedback is-error';
        feedback.textContent = 'No pudimos enviar el formulario. Escríbenos directo por WhatsApp.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Quiero que lo traigáis';
      }
    });
  }

  // ==========================================================================
  // 5. LINDA WANG — ASISTENTE VIRTUAL (NO PERSONA REAL)
  // ==========================================================================

  function initVirtualAssistant() {
    const cfg = CONFIG.liveAvatar;
    if (!cfg || !cfg.enabled) return;

    const pill = document.getElementById('avatar-pill-btn');
    const drawer = document.getElementById('avatar-drawer');
    const closeBtn = document.getElementById('avatar-close-btn');
    const transcriptEl = document.getElementById('avatar-transcript');
    const quickWrap = document.getElementById('avatar-quick-prompts');
    const inputForm = document.getElementById('avatar-text-form');
    const textInput = document.getElementById('avatar-text-input');
    const micBtn = document.getElementById('avatar-mic-btn');
    const statusLabel = document.getElementById('avatar-status-label');

    if (!pill || !drawer) return;

    function appendMsg(role, text, waText) {
      if (!transcriptEl) return;
      const bubble = document.createElement('div');
      bubble.className = `chat-bubble ${role}`;
      bubble.textContent = text;
      if (waText) {
        bubble.appendChild(document.createElement('br'));
        const a = document.createElement('a');
        a.href = buildWhatsAppLink(waText);
        a.target = '_blank';
        a.rel = 'noopener';
        a.className = 'chat-wa-cta';
        a.textContent = 'Enviar por WhatsApp →';
        bubble.appendChild(a);
      }
      transcriptEl.appendChild(bubble);
      transcriptEl.scrollTop = transcriptEl.scrollHeight;
    }

    function respond(userText, presetReply) {
      appendMsg('user', userText);
      const reply =
        presetReply ||
        'Soy Linda Wang, tu asistente virtual. Usa la calculadora de la página para obtener tu total en tu puerta sin registrarte, o envía tu duda por WhatsApp.';
      setTimeout(() => {
        appendMsg(
          'ai',
          reply,
          presetReply ? '' : `Hola, quiero traer mi compra de 1688. Consulta: ${userText}. País: ___. Valor aproximado de mi mercancía: ___ USD.`
        );
      }, 280);
    }

    appendMsg('ai', cfg.greeting);

    if (quickWrap) {
      quickWrap.innerHTML = cfg.quickPrompts
        .map((q, i) => `<button type="button" class="quick-chip" data-q-idx="${i}">${q.label}</button>`)
        .join('');
      quickWrap.querySelectorAll('[data-q-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = cfg.quickPrompts[Number(btn.getAttribute('data-q-idx'))];
          if (item) respond(item.label, item.reply);
        });
      });
    }

    pill.addEventListener('click', () => {
      drawer.classList.add('is-open');
      pill.style.display = 'none';
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        pill.style.display = 'inline-flex';
      });
    }

    if (micBtn) {
      micBtn.innerHTML = ICONS.mic;
      micBtn.addEventListener('click', () => {
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
          textInput?.focus();
          return;
        }
        try {
          const rec = new SpeechRec();
          rec.lang = 'es-ES';
          rec.interimResults = false;
          if (statusLabel) statusLabel.textContent = 'ESCUCHANDO...';
          rec.onresult = (evt) => {
            const spoken = evt.results?.[0]?.[0]?.transcript;
            if (spoken) respond(spoken);
          };
          rec.onend = () => {
            if (statusLabel) statusLabel.textContent = 'ASISTENTE VIRTUAL · 1688';
          };
          rec.start();
        } catch {
          textInput?.focus();
        }
      });
    }

    if (inputForm && textInput) {
      inputForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = textInput.value.trim();
        if (!val) return;
        textInput.value = '';
        respond(val);
      });
    }
  }

  // ==========================================================================
  // 6. MODAL LEGAL (PRIVACIDAD Y TÉRMINOS)
  // ==========================================================================

  function initLegalModal() {
    const backdrop = document.getElementById('legal-modal');
    const closeBtn = document.getElementById('legal-modal-close');
    const titleEl = document.getElementById('legal-modal-title');
    const bodyEl = document.getElementById('legal-modal-body');
    if (!backdrop || !titleEl || !bodyEl) return;

    const DOCS = {
      privacy: {
        title: 'Política de Privacidad',
        html: `
          <p style="margin:0 0 0.75rem;">
            En <strong style="color:#fff;">Compra Fácil en China</strong> usamos tus datos del formulario opcional (nombre, WhatsApp y qué quieres traer) únicamente para responder sobre el envío de tu compra de 1688.
          </p>
          <p style="margin:0;">
            No vendemos ni cedemos tus datos a terceros. Puedes pedir su eliminación en <a href="mailto:info@comprafacilenchina.com" style="color:var(--accent-light);text-decoration:underline;">info@comprafacilenchina.com</a>.
          </p>
        `,
      },
      terms: {
        title: 'Términos de Uso',
        html: `
          <ul class="takeaways-list" style="margin:0 0 0.9rem;">
            <li>Tú buscas y compras directamente al proveedor en 1688.com.</li>
            <li>Nuestro servicio: recibir en China, revisar con fotos y vídeo, empacar, juntar todas tus compras en un solo envío y entregar en tu puerta con impuestos incluidos.</li>
            <li>Tarifa: 7% (1.000–3.000 USD), 6% (3.000–10.000 USD) y 5% (más de 10.000 USD). Transporte aparte según país, peso y el espacio que ocupa.</li>
            <li>Los resultados de la calculadora son estimaciones referenciales; el total exacto se entrega por escrito antes de pagar nuestro servicio.</li>
          </ul>
          <p style="margin:0;">
            Contacto: <a href="mailto:info@comprafacilenchina.com" style="color:var(--accent-light);text-decoration:underline;">info@comprafacilenchina.com</a> · WhatsApp <strong style="color:#fff;">+86 153 0928 4441</strong>.
          </p>
        `,
      },
    };

    const closeLegal = () => backdrop.classList.remove('is-open');

    document.querySelectorAll('[data-legal-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const doc = DOCS[btn.getAttribute('data-legal-open')];
        if (!doc) return;
        titleEl.textContent = doc.title;
        bodyEl.innerHTML = doc.html;
        backdrop.classList.add('is-open');
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLegal);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeLegal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) closeLegal();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLinks();
    initScrollReveals();
    initCalculator();
    renderExamples();
    initShortForm();
    initVirtualAssistant();
    initLegalModal();
  });
})();
