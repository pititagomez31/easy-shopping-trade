/**
 * ============================================================================
 * COMPRA FÁCIL EN CHINA — MOTOR INTERACTIVO (HOJA DE PROYECTO)
 * - Hoja de proyecto con guardado automático en navegador (sin registro)
 * - Duplicar lista para comparar escenarios
 * - Enlace compartible (#hoja=...) con la lista guardada
 * - Barra de progreso hacia 1.000 USD + estimación de ganancia si hay precio de venta
 * - 3 botones separados: Guardarlo en mi WhatsApp / Enviar PDF por correo / Revisión gratuita
 * - Linda Wang, asistente virtual
 * ============================================================================
 */

(function () {
  'use strict';

  const CONFIG = window.EST_CONFIG;
  const PRODUCTS = window.EST_PRODUCTS || [];
  const STORAGE_KEY = 'cfc_project_sheets_v1';

  const ICONS = {
    mic: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>',
  };

  function buildWhatsAppLink(message, includePhone = true) {
    const num = includePhone ? (CONFIG.contact.whatsappNumber || '').replace(/\D/g, '') : '';
    return num
      ? `https://wa.me/${num}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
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

  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getServiceTier(goodsUsd) {
    const tiers = CONFIG.pricing.tiers;
    for (const t of tiers) {
      if (goodsUsd <= t.maxUsd) return t;
    }
    return tiers[tiers.length - 1];
  }

  function getCountryCfg(id) {
    return CONFIG.countries.find((c) => c.id === id) || CONFIG.countries[0];
  }

  function createDefaultSheet() {
    return {
      id: 'proj-1',
      name: 'Mi tienda de tecnología',
      countryId: 'CO',
      rows: [
        {
          id: 1,
          name: 'Micrófono corbatero K9 Pro',
          url: 'https://detail.1688.com/offer/1073544561058.html',
          qty: 80,
          priceUsd: 2.36,
          l: 12,
          w: 8,
          h: 3.5,
          kg: 0.07,
          salePriceUsd: 16.11,
        },
        {
          id: 2,
          name: 'Adaptador universal viajero',
          url: 'https://detail.1688.com/offer/785902692034.html',
          qty: 120,
          priceUsd: 0.63,
          l: 7,
          w: 4.5,
          h: 3.5,
          kg: 0.03,
          salePriceUsd: 4.24,
        },
        {
          id: 3,
          name: 'Cable USB-C pantalla LED 100W',
          url: 'https://detail.1688.com/offer/965361234518.html',
          qty: 120,
          priceUsd: 0.97,
          l: 12,
          w: 9,
          h: 2.5,
          kg: 0.04,
          salePriceUsd: 10.31,
        },
        {
          id: 4,
          name: 'Cargador UGREEN 30W GanRobot',
          url: 'https://detail.1688.com/offer/859672553517.html',
          qty: 45,
          priceUsd: 9.72,
          l: 12,
          w: 12,
          h: 5,
          kg: 0.18,
          salePriceUsd: 21.04,
        },
        {
          id: 5,
          name: 'Mini cámara retro con pantalla abatible',
          url: 'https://qr.1688.com/s/kk1tnhs1',
          qty: 30,
          priceUsd: 8.3,
          l: 5.3,
          w: 3.6,
          h: 3,
          kg: 0,
          salePriceUsd: 0,
        },
      ],
    };
  }

  let projectState = {
    activeId: 'proj-1',
    sheets: [createDefaultSheet()],
  };

  function encodeSheetToHash(sheet) {
    try {
      const compact = {
        n: sheet.name,
        c: sheet.countryId,
        r: sheet.rows.map((r) => [
          r.name || '',
          r.url || '',
          Number(r.qty) || 0,
          Number(r.priceUsd) || 0,
          Number(r.l) || 0,
          Number(r.w) || 0,
          Number(r.h) || 0,
          Number(r.kg) || 0,
          Number(r.salePriceUsd) || 0,
        ]),
      };
      const json = JSON.stringify(compact);
      const b64 = btoa(unescape(encodeURIComponent(json)));
      return `${window.location.origin}${window.location.pathname}#hoja=${encodeURIComponent(b64)}`;
    } catch {
      return `${window.location.origin}${window.location.pathname}#calculadora`;
    }
  }

  function tryLoadSheetFromHash() {
    try {
      const hash = window.location.hash || '';
      if (!hash.startsWith('#hoja=')) return null;
      const raw = decodeURIComponent(hash.slice(6));
      const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
      if (!parsed || !Array.isArray(parsed.r) || !parsed.r.length) return null;
      return {
        id: `proj-shared-${Date.now()}`,
        name: String(parsed.n || 'Hoja compartida').slice(0, 80),
        countryId: parsed.c || 'CO',
        rows: parsed.r.map((arr, idx) => ({
          id: idx + 1,
          name: String(arr[0] || ''),
          url: String(arr[1] || ''),
          qty: Number(arr[2]) || 0,
          priceUsd: Number(arr[3]) || 0,
          l: Number(arr[4]) || 0,
          w: Number(arr[5]) || 0,
          h: Number(arr[6]) || 0,
          kg: Number(arr[7]) || 0,
          salePriceUsd: Number(arr[8]) || 0,
        })),
      };
    } catch {
      return null;
    }
  }

  function loadProjectState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.sheets) && parsed.sheets.length) {
          projectState = parsed;
        }
      }
    } catch {
      // ignora si localStorage está bloqueado
    }

    const shared = tryLoadSheetFromHash();
    if (shared) {
      projectState.sheets.unshift(shared);
      projectState.activeId = shared.id;
      saveProjectState();
    }
  }

  function saveProjectState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projectState));
    } catch {
      // ignora si localStorage está lleno o deshabilitado
    }
  }

  function getActiveSheet() {
    return (
      projectState.sheets.find((s) => s.id === projectState.activeId) ||
      projectState.sheets[0]
    );
  }

  function getNextRowId(sheet) {
    return sheet.rows.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;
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
  // 2. CÁLCULO Y RENDER DE LA HOJA DE PROYECTO
  // ==========================================================================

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

  function computeSheetTotals(sheet) {
    const country = getCountryCfg(sheet.countryId);
    const isSpain = country.mode === 'kg_volumetric';

    let subtotalUsd = 0;
    let totalShipUsd = 0;
    let totalCbm = 0;
    let totalBillableKg = 0;
    let missingDimsCount = 0;
    let bulkyCount = 0;
    let hasSalePrices = false;
    let projectedRevenueUsd = 0;

    const rowDetails = sheet.rows.map((row) => {
      const qty = Math.max(0, Number(row.qty) || 0);
      const priceUsd = Math.max(0, Number(row.priceUsd) || 0);
      const saleUsd = Math.max(0, Number(row.salePriceUsd) || 0);
      const rowGoodsUsd = qty * priceUsd;
      subtotalUsd += rowGoodsUsd;

      if (saleUsd > 0 && qty > 0) {
        hasSalePrices = true;
        projectedRevenueUsd += qty * saleUsd;
      }

      const est = estimateRowShippingUsd(row, country);
      totalShipUsd += est.shipUsd;
      totalCbm += est.cbm;
      totalBillableKg += est.billableKg;

      if (!est.hasDims && qty > 0) missingDimsCount += 1;
      const isBulky = est.hasDims && rowGoodsUsd > 0 && est.shipUsd >= rowGoodsUsd * 0.85;
      if (isBulky) bulkyCount += 1;

      return { row, rowGoodsUsd, est, isBulky };
    });

    const tier = getServiceTier(subtotalUsd);
    const serviceUsd = subtotalUsd * tier.rate;
    const totalUsd = subtotalUsd + serviceUsd + totalShipUsd;
    const estimatedProfitUsd = projectedRevenueUsd - totalUsd;
    const eurRate = CONFIG.pricing.eurToUsd || 1.08;
    const subtotalEur = subtotalUsd / eurRate;
    const serviceEur = serviceUsd / eurRate;
    const totalShipEur = totalShipUsd / eurRate;
    const totalEur = totalUsd / eurRate;
    const projectedRevenueEur = projectedRevenueUsd / eurRate;
    const estimatedProfitEur = estimatedProfitUsd / eurRate;

    return {
      country,
      isSpain,
      subtotalUsd,
      subtotalEur,
      tier,
      serviceUsd,
      serviceEur,
      totalShipUsd,
      totalShipEur,
      totalCbm,
      totalBillableKg,
      totalUsd,
      totalEur,
      missingDimsCount,
      bulkyCount,
      hasSalePrices,
      projectedRevenueUsd,
      projectedRevenueEur,
      estimatedProfitUsd,
      estimatedProfitEur,
      rowDetails,
    };
  }

  function buildSummaryText(sheet, t, includeLinks = true) {
    const shareUrl = encodeSheetToHash(sheet);
    const productLines = sheet.rows
      .filter((r) => (r.name || '').trim() || Number(r.qty) > 0)
      .map((r, i) => {
        const dims = r.l && r.w && r.h ? ` · caja ${r.l}×${r.w}×${r.h} cm` : '';
        const link = includeLinks && r.url ? ` · ${r.url}` : '';
        return `${i + 1}. ${r.name || 'Producto'} × ${r.qty} unds ($${Number(r.priceUsd || 0).toFixed(2)}/und${dims})${link}`;
      })
      .join('\n');

    const lines = [
      `Hoja de proyecto: ${sheet.name}`,
      `País destino: ${t.country.label}`,
      '',
      t.isSpain
        ? `Tu compra en 1688: ${formatMoney(t.subtotalEur, 'EUR', 'es-ES', 2)} (≈ ${t.subtotalUsd.toFixed(2)} USD)`
        : `Tu compra en 1688: ${t.subtotalUsd.toFixed(2)} USD`,
      t.isSpain
        ? `Nuestro servicio (${t.tier.label}): ${formatMoney(t.serviceEur, 'EUR', 'es-ES', 2)} (≈ ${t.serviceUsd.toFixed(2)} USD)`
        : `Nuestro servicio (${t.tier.label}): ${t.serviceUsd.toFixed(2)} USD`,
      t.isSpain
        ? `Transporte estimado (${t.totalBillableKg.toFixed(2)} kg fact.): ${formatMoney(t.totalShipEur, 'EUR', 'es-ES', 2)} (≈ ${t.totalShipUsd.toFixed(2)} USD)`
        : `Transporte estimado (${t.totalCbm.toFixed(4)} m³): ${t.totalShipUsd.toFixed(2)} USD`,
      t.isSpain
        ? `TOTAL ESTIMADO EN TU PUERTA: ${formatMoney(t.totalEur, 'EUR', 'es-ES', 2)} (≈ ${t.totalUsd.toFixed(2)} USD)`
        : `TOTAL ESTIMADO EN TU PUERTA: ${t.totalUsd.toFixed(2)} USD`,
    ];

    if (t.isSpain) {
      lines.push('Transporte España: 13 €/kg. Total convertido a USD con la tasa de la hoja.');
    }

    if (t.hasSalePrices) {
      lines.push(
        t.isSpain
          ? `Si vendes todo (est.): ${formatMoney(t.projectedRevenueEur, 'EUR', 'es-ES', 2)} · Ganancia est.: ${formatMoney(t.estimatedProfitEur, 'EUR', 'es-ES', 2)}`
          : `Si vendes todo (est.): ${t.projectedRevenueUsd.toFixed(2)} USD · Ganancia est.: ${t.estimatedProfitUsd.toFixed(2)} USD`
      );
    }

    lines.push('', 'Productos:', productLines);
    if (includeLinks) {
      lines.push('', `Ver / editar esta hoja: ${shareUrl}`);
    }
    return lines.join('\n');
  }

  function renderProjectSwitcher() {
    const sel = document.getElementById('proj-switcher');
    const delBtn = document.getElementById('proj-delete-btn');
    const nameInput = document.getElementById('proj-name');
    const countrySelect = document.getElementById('mcalc-country');
    const sheet = getActiveSheet();

    if (sel) {
      sel.innerHTML = projectState.sheets
        .map(
          (s) =>
            `<option value="${escapeHtml(s.id)}" ${s.id === sheet.id ? 'selected' : ''}>${escapeHtml(s.name)}</option>`
        )
        .join('');
    }
    if (delBtn) {
      delBtn.style.display = projectState.sheets.length > 1 ? 'inline-flex' : 'none';
    }
    if (nameInput && nameInput.value !== sheet.name) {
      nameInput.value = sheet.name;
    }
    if (countrySelect) {
      countrySelect.value = sheet.countryId;
    }
  }

  function renderCalcRows() {
    const wrap = document.getElementById('calc-rows');
    if (!wrap) return;
    const sheet = getActiveSheet();

    wrap.innerHTML = sheet.rows
      .map(
        (r, idx) => `
          <div class="mcalc-row" data-row-id="${r.id}">
            <div class="mcalc-row-head">
              <span class="mono mcalc-row-num">Producto ${idx + 1}</span>
              ${
                sheet.rows.length > 1
                  ? `<button type="button" class="mcalc-remove-btn" data-remove-row="${r.id}" aria-label="Quitar producto">${ICONS.trash} Quitar</button>`
                  : ''
              }
            </div>

            <div class="mcalc-fields-grid">
              <div class="mcalc-field mcalc-span-2">
                <label class="field-label" for="r-name-${r.id}">Nombre del producto</label>
                <input id="r-name-${r.id}" class="input" type="text" data-field="name" data-id="${r.id}" value="${escapeHtml(r.name)}" placeholder="Ej: Auriculares Bluetooth">
              </div>

              <div class="mcalc-field mcalc-span-2">
                <label class="field-label" for="r-url-${r.id}">Enlace de 1688 (opcional)</label>
                <input id="r-url-${r.id}" class="input mono" type="url" data-field="url" data-id="${r.id}" value="${escapeHtml(r.url)}" placeholder="https://detail.1688.com/...">
              </div>

              <div class="mcalc-field">
                <label class="field-label" for="r-qty-${r.id}">Cantidad</label>
                <input id="r-qty-${r.id}" class="input mono" type="number" min="1" step="1" data-field="qty" data-id="${r.id}" value="${r.qty}">
              </div>

              <div class="mcalc-field">
                <label class="field-label" for="r-price-${r.id}">Precio / und (USD)</label>
                <input id="r-price-${r.id}" class="input mono" type="number" min="0" step="0.01" data-field="priceUsd" data-id="${r.id}" value="${r.priceUsd}">
              </div>

              <div class="mcalc-field mcalc-span-2">
                <label class="field-label" for="r-sale-${r.id}">Precio venta en tu país (USD, opc.) <span class="sale-eur-hint" data-sale-eur="${r.id}"></span></label>
                <input id="r-sale-${r.id}" class="input mono" type="number" min="0" step="0.01" data-field="salePriceUsd" data-id="${r.id}" value="${r.salePriceUsd || ''}" placeholder="Ej: 15.00">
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
                <label class="field-label" for="r-kg-${r.id}">Peso / und (kg, opc.)</label>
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
        const row = sheet.rows.find((item) => item.id === id);
        if (!row) return;
        row[field] =
          field === 'name' || field === 'url' ? input.value : parseFloat(input.value) || 0;
        saveProjectState();
        recalculateAll();
      });
    });

    wrap.querySelectorAll('[data-remove-row]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-remove-row'));
        if (sheet.rows.length <= 1) return;
        sheet.rows = sheet.rows.filter((item) => item.id !== id);
        saveProjectState();
        renderCalcRows();
        recalculateAll();
      });
    });
  }

  function recalculateAll() {
    const sheet = getActiveSheet();
    const t = computeSheetTotals(sheet);

    t.rowDetails.forEach(({ row, isBulky }) => {
      const eurHint = document.querySelector(`[data-sale-eur="${row.id}"]`);
      if (eurHint) {
        const saleUsd = Math.max(0, Number(row.salePriceUsd) || 0);
        if (t.isSpain && saleUsd > 0) {
          const saleEur = saleUsd / (CONFIG.pricing.eurToUsd || 1.08);
          eurHint.textContent = `≈ ${formatMoney(saleEur, 'EUR', 'es-ES', 2)}`;
        } else {
          eurHint.textContent = '';
        }
      }

      const alertEl = document.querySelector(`[data-row-alert="${row.id}"]`);
      if (!alertEl) return;
      if (isBulky) {
        alertEl.style.display = 'block';
        alertEl.textContent =
          'Ojo: este producto ocupa mucho, el transporte se comerá tu ganancia.';
      } else {
        alertEl.style.display = 'none';
        alertEl.textContent = '';
      }
    });

    // Barra de progreso hacia 1.000 USD
    const pct = Math.min(100, Math.round((t.subtotalUsd / CONFIG.pricing.minOrderUsd) * 100));
    const fillEl = document.getElementById('sheet-progress-fill');
    const textEl = document.getElementById('sheet-progress-text');
    const barWrap = document.getElementById('sheet-progress-wrap');
    const readyHook = document.getElementById('sheet-ready-hook');

    if (fillEl) fillEl.style.width = `${pct}%`;
    if (barWrap) barWrap.classList.toggle('is-ready', t.subtotalUsd >= CONFIG.pricing.minOrderUsd);
    if (textEl) {
      if (t.subtotalUsd >= CONFIG.pricing.minOrderUsd) {
        textEl.textContent = `Tu proyecto está listo para revisar (${formatUsd(t.subtotalUsd)} en mercancía).`;
      } else {
        const missing = Math.max(0, CONFIG.pricing.minOrderUsd - t.subtotalUsd);
        textEl.textContent = `Vas en ${formatUsd(t.subtotalUsd)}, te faltan ${formatUsd(missing)} para empezar, añade otro producto.`;
      }
    }
    if (readyHook) {
      readyHook.classList.toggle('is-ready', t.subtotalUsd >= CONFIG.pricing.minOrderUsd);
    }

    // Totales en resumen
    const goodsEl = document.getElementById('mcalc-goods-usd');
    const tierLabelEl = document.getElementById('mcalc-tier-label');
    const serviceEl = document.getElementById('mcalc-service-usd');
    const spaceLabelEl = document.getElementById('mcalc-space-label');
    const spaceEl = document.getElementById('mcalc-space-val');
    const shipEl = document.getElementById('mcalc-ship-usd');
    const totalUsdEl = document.getElementById('mcalc-total-usd');
    const totalLocalEl = document.getElementById('mcalc-total-local');
    const profitBox = document.getElementById('mcalc-profit-box');
    const profitText = document.getElementById('mcalc-profit-text');
    const warningsEl = document.getElementById('mcalc-warnings');

    const spainNoteEl = document.getElementById('mcalc-spain-note');
    const formatEurWithUsd = (eurVal, usdVal) =>
      `${formatMoney(eurVal, 'EUR', 'es-ES', 2)} <span class="mcalc-usd-sub">(${formatUsd(usdVal)})</span>`;

    if (goodsEl) {
      if (t.isSpain) goodsEl.innerHTML = formatEurWithUsd(t.subtotalEur, t.subtotalUsd);
      else goodsEl.textContent = formatUsd(t.subtotalUsd);
    }
    if (tierLabelEl) tierLabelEl.textContent = `Nuestro servicio (${t.tier.label})`;
    if (serviceEl) {
      if (t.isSpain) serviceEl.innerHTML = formatEurWithUsd(t.serviceEur, t.serviceUsd);
      else serviceEl.textContent = formatUsd(t.serviceUsd);
    }
    if (spaceLabelEl) {
      spaceLabelEl.textContent = t.isSpain
        ? 'Peso facturable (13 €/kg)'
        : 'Espacio total estimado';
    }
    if (spaceEl) {
      spaceEl.textContent = t.isSpain
        ? `${t.totalBillableKg.toFixed(2)} kg`
        : `${t.totalCbm.toFixed(4)} m³`;
    }
    if (shipEl) {
      if (t.isSpain) shipEl.innerHTML = formatEurWithUsd(t.totalShipEur, t.totalShipUsd);
      else shipEl.textContent = formatUsd(t.totalShipUsd);
    }
    if (totalUsdEl) {
      totalUsdEl.textContent = t.isSpain
        ? formatMoney(t.totalEur, 'EUR', 'es-ES', 2)
        : formatUsd(t.totalUsd);
    }

    if (totalLocalEl) {
      if (t.isSpain) {
        totalLocalEl.textContent = `≈ ${formatUsd(t.totalUsd)} USD`;
      } else if (t.country.currency === 'USD') {
        totalLocalEl.textContent = '';
      } else {
        const totalLocal = (t.totalUsd * CONFIG.pricing.usdToCop) / t.country.copPerUnit;
        totalLocalEl.textContent = `≈ ${formatMoney(totalLocal, t.country.currency, t.country.locale, t.country.decimals)} (${t.country.label})`;
      }
    }

    if (spainNoteEl) {
      if (t.isSpain) {
        spainNoteEl.style.display = 'block';
        spainNoteEl.textContent = 'Transporte España: 13 €/kg. Total convertido a USD con la tasa de la hoja.';
      } else {
        spainNoteEl.style.display = 'none';
        spainNoteEl.textContent = '';
      }
    }

    if (profitBox && profitText) {
      if (t.hasSalePrices) {
        profitBox.style.display = 'block';
        if (t.isSpain) {
          profitText.innerHTML = `Si vendes todo: <strong>${formatMoney(t.projectedRevenueEur, 'EUR', 'es-ES', 2)}</strong>. Ganancia estimada: <strong style="color:${t.estimatedProfitEur >= 0 ? 'var(--emerald-400)' : '#fca5a5'};">${formatMoney(t.estimatedProfitEur, 'EUR', 'es-ES', 2)}</strong>.`;
        } else {
          profitText.innerHTML = `Si vendes todo: <strong>${formatUsd(t.projectedRevenueUsd)}</strong>. Ganancia estimada: <strong style="color:${t.estimatedProfitUsd >= 0 ? 'var(--emerald-400)' : '#fca5a5'};">${formatUsd(t.estimatedProfitUsd)}</strong>.`;
        }
      } else {
        profitBox.style.display = 'none';
      }
    }

    if (warningsEl) {
      const notes = [];
      if (t.missingDimsCount > 0) {
        notes.push('Sin medidas el transporte es una estimación.');
      }
      if (t.bulkyCount > 0) {
        notes.push('Ojo: algún producto ocupa mucho, el transporte se comerá tu ganancia.');
      }
      if (notes.length) {
        warningsEl.style.display = 'grid';
        warningsEl.innerHTML = notes.map((n) => `<div class="mcalc-warning-item">${n}</div>`).join('');
      } else {
        warningsEl.style.display = 'none';
        warningsEl.innerHTML = '';
      }
    }

    // 1. BOTÓN "Guardarlo en mi WhatsApp" (SIN número de la empresa -> usuario elige su propio chat o conocido)
    const saveWaBtn = document.getElementById('btn-save-my-wa');
    if (saveWaBtn) {
      const msg = `📌 MI HOJA DE PROYECTO\n${buildSummaryText(sheet, t, true)}`;
      saveWaBtn.href = buildWhatsAppLink(msg, false);
    }

    // 3. BOTÓN "Enviar mi lista para revisión gratuita" (WhatsApp de la empresa)
    const reviewWaBtn = document.getElementById('btn-send-review-wa');
    if (reviewWaBtn) {
      const msg = `Hola, quiero una revisión gratuita de mi hoja de proyecto antes de comprar en 1688:\n\n${buildSummaryText(sheet, t, true)}`;
      reviewWaBtn.href = buildWhatsAppLink(msg, true);
    }
  }

  // Generar vista imprimible / PDF limpia de la hoja de proyecto
  function triggerProjectPdf(email) {
    const sheet = getActiveSheet();
    const t = computeSheetTotals(sheet);
    const printEl = document.getElementById('print-sheet');
    if (!printEl) return;

    const rowsHtml = sheet.rows
      .map(
        (r, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${escapeHtml(r.name || 'Producto')}${r.url ? `<br><small>${escapeHtml(r.url)}</small>` : ''}</td>
            <td>${r.qty}</td>
            <td>${formatUsd(r.priceUsd)}</td>
            <td>${r.l && r.w && r.h ? `${r.l}×${r.w}×${r.h} cm` : 'Sin medidas'}</td>
            <td>${formatUsd((Number(r.qty) || 0) * (Number(r.priceUsd) || 0))}</td>
          </tr>
        `
      )
      .join('');

    printEl.innerHTML = `
      <div class="ps-header">
        <h1>Compra Fácil en China — Hoja de proyecto</h1>
        <p><strong>Proyecto:</strong> ${escapeHtml(sheet.name)} · <strong>País:</strong> ${escapeHtml(t.country.label)} · <strong>Correo:</strong> ${escapeHtml(email)}</p>
        <p><strong>Fecha:</strong> ${new Date().toLocaleDateString('es-ES')}</p>
      </div>
      <table class="ps-table">
        <thead>
          <tr><th>#</th><th>Producto</th><th>Cant.</th><th>Precio/und</th><th>Caja</th><th>Subtotal</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="ps-totals">
        <p>Tu compra en 1688: <strong>${t.isSpain ? `${formatMoney(t.subtotalEur, 'EUR', 'es-ES', 2)} (${formatUsd(t.subtotalUsd)})` : formatUsd(t.subtotalUsd)}</strong></p>
        <p>Nuestro servicio (${t.tier.label}): <strong>${t.isSpain ? `${formatMoney(t.serviceEur, 'EUR', 'es-ES', 2)} (${formatUsd(t.serviceUsd)})` : formatUsd(t.serviceUsd)}</strong></p>
        <p>Transporte estimado (impuestos incluidos): <strong>${t.isSpain ? `${formatMoney(t.totalShipEur, 'EUR', 'es-ES', 2)} (${formatUsd(t.totalShipUsd)})` : formatUsd(t.totalShipUsd)}</strong></p>
        <h2>Total estimado en tu puerta: ${t.isSpain ? `${formatMoney(t.totalEur, 'EUR', 'es-ES', 2)} (≈ ${formatUsd(t.totalUsd)} USD)` : formatUsd(t.totalUsd)}</h2>
        ${t.isSpain ? '<p><small>Transporte España: 13 €/kg. Total convertido a USD con la tasa de la hoja.</small></p>' : ''}
        ${t.hasSalePrices ? `<p>Si vendes todo: <strong>${t.isSpain ? formatMoney(t.projectedRevenueEur, 'EUR', 'es-ES', 2) : formatUsd(t.projectedRevenueUsd)}</strong> · Ganancia estimada: <strong>${t.isSpain ? formatMoney(t.estimatedProfitEur, 'EUR', 'es-ES', 2) : formatUsd(t.estimatedProfitUsd)}</strong> (estimación, no promesa).</p>` : ''}
      </div>
      <div class="ps-next">
        <h3>Siguientes pasos</h3>
        <ol>
          <li>Revisa con calma tu lista. Si quieres, envíanosla por WhatsApp (+86 153 0928 4441) para una revisión gratuita antes de comprar.</li>
          <li>Compras tú directamente en 1688.com a los proveedores que elijas.</li>
          <li>Envías tu mercancía a nuestro almacén en China: la revisamos con fotos y vídeo, empacamos, juntamos todo y te la entregamos en tu puerta (45–60 días típicos).</li>
        </ol>
        <p><small>Estimación orientativa. Revisamos tu lista; no buscamos, cotizamos ni compramos productos por ti.</small></p>
      </div>
    `;

    window.print();
  }

  function initProjectSheet() {
    loadProjectState();

    const countrySelect = document.getElementById('mcalc-country');
    const nameInput = document.getElementById('proj-name');
    const switcher = document.getElementById('proj-switcher');
    const dupBtn = document.getElementById('proj-duplicate-btn');
    const delBtn = document.getElementById('proj-delete-btn');
    const addBtn = document.getElementById('mcalc-add-row');

    if (countrySelect) {
      countrySelect.innerHTML = CONFIG.countries
        .map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`)
        .join('');
      countrySelect.addEventListener('change', () => {
        const sheet = getActiveSheet();
        sheet.countryId = countrySelect.value;
        saveProjectState();
        recalculateAll();
      });
    }

    if (nameInput) {
      nameInput.addEventListener('input', () => {
        const sheet = getActiveSheet();
        sheet.name = nameInput.value.trim() || 'Mi hoja de proyecto';
        saveProjectState();
        renderProjectSwitcher();
        recalculateAll();
      });
    }

    if (switcher) {
      switcher.addEventListener('change', () => {
        projectState.activeId = switcher.value;
        saveProjectState();
        renderProjectSwitcher();
        renderCalcRows();
        recalculateAll();
      });
    }

    if (dupBtn) {
      dupBtn.addEventListener('click', () => {
        const current = getActiveSheet();
        const copy = {
          id: `proj-${Date.now()}`,
          name: `${current.name} (copia)`,
          countryId: current.countryId,
          rows: current.rows.map((r, i) => ({ ...r, id: i + 1 })),
        };
        projectState.sheets.push(copy);
        projectState.activeId = copy.id;
        saveProjectState();
        renderProjectSwitcher();
        renderCalcRows();
        recalculateAll();
      });
    }

    if (delBtn) {
      delBtn.addEventListener('click', () => {
        if (projectState.sheets.length <= 1) return;
        projectState.sheets = projectState.sheets.filter((s) => s.id !== projectState.activeId);
        projectState.activeId = projectState.sheets[0].id;
        saveProjectState();
        renderProjectSwitcher();
        renderCalcRows();
        recalculateAll();
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const sheet = getActiveSheet();
        sheet.rows.push({
          id: getNextRowId(sheet),
          name: '',
          url: '',
          qty: 1,
          priceUsd: 0,
          l: 0,
          w: 0,
          h: 0,
          kg: 0,
          salePriceUsd: 0,
        });
        saveProjectState();
        renderCalcRows();
        recalculateAll();
      });
    }

    // 2. BOTÓN "Enviar mi hoja por correo" (modal + PDF + Make webhook)
    const emailModalBtn = document.getElementById('btn-open-email-sheet');
    const emailModal = document.getElementById('sheet-email-modal');
    const emailClose = document.getElementById('sheet-email-close');
    const emailForm = document.getElementById('sheet-email-form');
    const emailFeedback = document.getElementById('sheet-email-feedback');

    const closeEmailModal = () => emailModal?.classList.remove('is-open');

    if (emailModalBtn && emailModal) {
      emailModalBtn.addEventListener('click', () => {
        if (emailFeedback) {
          emailFeedback.textContent = '';
          emailFeedback.className = 'form-feedback';
        }
        emailModal.classList.add('is-open');
      });
    }
    if (emailClose) emailClose.addEventListener('click', closeEmailModal);
    if (emailModal) {
      emailModal.addEventListener('click', (e) => {
        if (e.target === emailModal) closeEmailModal();
      });
    }
    if (emailForm) {
      emailForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emailInput = document.getElementById('sheet-email-input');
        const submitBtn = emailForm.querySelector('button[type="submit"]');
        const email = emailInput ? emailInput.value.trim() : '';
        if (!email) return;

        const sheet = getActiveSheet();
        const t = computeSheetTotals(sheet);

        submitBtn.disabled = true;
        submitBtn.textContent = 'Generando PDF...';

        try {
          await fetch(CONFIG.webhooks.quoteUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tipo_formulario: 'hoja_de_proyecto_email',
              nombre: sheet.name,
              email,
              pais: t.country.label,
              valor_mercancia_usd: Number(t.subtotalUsd.toFixed(2)),
              servicio_tramo: t.tier.label,
              servicio_usd: Number(t.serviceUsd.toFixed(2)),
              transporte_estimado_usd: Number(t.totalShipUsd.toFixed(2)),
              total_puerta_usd: Number(t.totalUsd.toFixed(2)),
              detalle: buildSummaryText(sheet, t, true),
              fecha: new Date().toISOString(),
            }),
          });
        } catch {
          // Aunque falle el webhook, el usuario igual recibe su PDF en el navegador
        }

        if (emailFeedback) {
          emailFeedback.className = 'form-feedback is-success';
          emailFeedback.textContent =
            '✓ Listo: guardamos tu hoja y abrimos tu PDF para descargar o compartir.';
        }
        submitBtn.disabled = false;
        submitBtn.textContent = 'Recibir mi hoja en PDF';

        setTimeout(() => {
          closeEmailModal();
          triggerProjectPdf(email);
        }, 350);
      });
    }

    renderProjectSwitcher();
    renderCalcRows();
    recalculateAll();
  }

  const IDEAS_CATALOG = [
    {
      id: 'idea-cinturon',
      name: 'Cinturón de luz roja e infrarroja, 80 luces',
      pitch: 'Bienestar en casa: luz roja y calor para cintura, espalda y hombros.',
      priceUsd: 10.5,
      priceLabel: '10,50 USD',
      dimsLabel: '35 × 15,5 cm (alto por confirmar)',
      l: 35,
      w: 15.5,
      h: 0,
      qty: 50,
      totalLabel: '525 USD',
      url: 'https://qr.1688.com/s/u8hs8k6n',
      imageUrl: 'img/idea-cinturon-luz-roja.jpg',
    },
    {
      id: 'idea-torno',
      name: 'Torno pulidor de uñas profesional recargable',
      pitch: 'La herramienta de las manicuristas: torno recargable con cabezales.',
      priceUsd: 9.7,
      priceLabel: '9,70 USD',
      dimsLabel: 'Caja: 17 × 7 × 21 cm',
      l: 17,
      w: 7,
      h: 21,
      qty: 50,
      totalLabel: '485 USD',
      url: 'https://qr.1688.com/s/ZOVRizSk',
      imageUrl: 'img/idea-torno-unas.jpg',
    },
    {
      id: 'idea-cerradura',
      name: 'Cerradura inteligente con reconocimiento facial 3D y app Tuya',
      pitch: 'Abre tu puerta con la cara, la huella o el móvil. La que piden los alquileres turísticos. Revisa tu puerta antes de pedir: te lo confirmamos en la revisión gratuita.',
      priceUsd: 36,
      priceLabel: '36 USD',
      dimsLabel: 'Caja: 48 × 20 × 10 cm',
      l: 48,
      w: 20,
      h: 10,
      qty: 20,
      totalLabel: '720 USD',
      url: 'https://qr.1688.com/s/DB09bNZZ',
      imageUrl: 'img/idea-cerradura-facial.jpg',
    },
    {
      id: 'idea-flexometro',
      name: 'Flexómetro con medidor láser de 60 metros',
      pitch: 'Mide una casa sin dar un paso: distancia, área y volumen en la pantalla. Precisión declarada ±2 mm.',
      priceUsd: 15,
      priceLabel: '15 USD',
      dimsLabel: 'Caja: 15 × 13 × 7 cm',
      l: 15,
      w: 13,
      h: 7,
      qty: 40,
      totalLabel: '600 USD',
      url: 'https://qr.1688.com/s/iBtFs2BE',
      imageUrl: 'img/idea-flexometro-laser.jpg',
    },
    {
      id: 'idea-wekome',
      name: 'Cargador rápido 60W con pantalla Wekome',
      pitch: 'La pantalla muestra la velocidad de carga en tiempo real. Confirma el tipo de enchufe para tu país en la revisión gratuita.',
      priceUsd: 5.55,
      priceLabel: '5,55 USD',
      dimsLabel: 'Medidas de caja por confirmar',
      l: 0,
      w: 0,
      h: 0,
      qty: 100,
      totalLabel: '555 USD',
      url: 'https://qr.1688.com/s/kNaAF2Au',
      imageUrl: 'img/idea-cargador-wekome.jpg',
    },
    {
      id: 'idea-camara',
      name: 'Mini cámara retro con pantalla abatible',
      pitch: 'Te ves al grabarte: fotos retro, vídeo y filtros en el bolsillo.',
      priceUsd: 8.3,
      priceLabel: '8,30 USD',
      dimsLabel: 'Caja: 5,3 × 3,6 × 3 cm',
      l: 5.3,
      w: 3.6,
      h: 3,
      qty: 60,
      totalLabel: '498 USD',
      url: 'https://qr.1688.com/s/kk1tnhs1',
      imageUrl: 'img/idea-mini-camara-retro.jpg',
    },
  ];

  function addOrMergeRowToSheet(item) {
    const sheet = getActiveSheet();
    const normUrl = (item.url || '').trim().toLowerCase();
    const normName = (item.name || '').trim().toLowerCase();
    const existing = sheet.rows.find(
      (r) =>
        (normUrl && (r.url || '').trim().toLowerCase() === normUrl) ||
        (normName && (r.name || '').trim().toLowerCase() === normName)
    );

    if (existing) {
      existing.qty = (Number(existing.qty) || 0) + (Number(item.qty) || 0);
      if (!existing.url && item.url) existing.url = item.url;
      if (!existing.l && item.l) existing.l = item.l;
      if (!existing.w && item.w) existing.w = item.w;
      if (!existing.h && item.h) existing.h = item.h;
    } else {
      sheet.rows.push({
        id: getNextRowId(sheet),
        name: item.name,
        url: item.url || '',
        qty: item.qty || 1,
        priceUsd: item.priceUsd || 0,
        l: item.l || 0,
        w: item.w || 0,
        h: item.h || 0,
        kg: item.kg || 0,
        salePriceUsd: item.salePriceUsd || 0,
      });
    }

    saveProjectState();
    renderCalcRows();
    recalculateAll();
    document.getElementById('calculadora')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderIdeasCatalog() {
    const grid = document.getElementById('ideas-grid');
    if (!grid) return;

    grid.innerHTML = IDEAS_CATALOG.map(
      (item, idx) => `
        <article class="glass-card idea-card">
          <div class="idea-card-media">
            <img src="${item.imageUrl}" alt="${escapeHtml(item.name)}" loading="lazy">
          </div>
          <div class="idea-card-body">
            <h3 class="idea-card-title">${escapeHtml(item.name)}</h3>
            <p class="idea-card-pitch">${escapeHtml(item.pitch)}</p>
            <div class="idea-card-meta">
              <span>Precio: <strong class="mono">${escapeHtml(item.priceLabel)}</strong></span>
              <span class="idea-card-dims">${escapeHtml(item.dimsLabel)}</span>
            </div>
            <div class="idea-card-actions">
              <button type="button" class="btn btn-primary" data-add-idea="${idx}">
                Añadir ${item.qty} a mi hoja: ${escapeHtml(item.totalLabel)}
              </button>
              <a href="${item.url}" target="_blank" rel="noopener" class="idea-card-link">
                Ver en 1688 →
              </a>
            </div>
          </div>
        </article>
      `
    ).join('');

    grid.querySelectorAll('[data-add-idea]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = IDEAS_CATALOG[Number(btn.getAttribute('data-add-idea'))];
        if (item) addOrMergeRowToSheet(item);
      });
    });
  }

  function addProductToProjectSheet(product) {
    const priceUsd =
      product.currency === 'USD'
        ? product.cost1688
        : Number(((product.cost1688 * CONFIG.pricing.cnyToCop) / CONFIG.pricing.usdToCop).toFixed(2));
    const salePriceUsd = product.marketPriceCop
      ? Number((product.marketPriceCop / CONFIG.pricing.usdToCop).toFixed(2))
      : 0;

    addOrMergeRowToSheet({
      name: product.name,
      url: product.url1688 || '',
      qty: 50,
      priceUsd,
      l: product.dimensionsCm?.l || 0,
      w: product.dimensionsCm?.w || 0,
      h: product.dimensionsCm?.h || 0,
      kg: 0,
      salePriceUsd,
    });
  }

  // ==========================================================================
  // 3. EJEMPLOS DE MARGEN ABIERTOS (SIN REGISTRO)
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
        const serviceCop = costCop * 0.07;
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
              <img src="${p.imageUrl}" alt="${escapeHtml(p.name)}" class="product-photo" loading="lazy">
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
                    <span class="profit-callout-badge mono">Estimación</span>
                  </div>
                  <div class="profit-callout-amount mono">${formatCop(profitCop)}</div>
                </div>
              </div>
            </div>

            <div class="product-footer">
              <div class="unlocked-actions">
                <button type="button" class="btn btn-primary btn-sm" data-add-calc="${p.id}">
                  + Añadir a mi hoja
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
        if (prod) addProductToProjectSheet(prod);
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

      try {
        await fetch(CONFIG.webhooks.quoteUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tipo_formulario: 'acompanamiento_1688',
            nombre: name,
            whatsapp,
            detalle: details,
            fecha: new Date().toISOString(),
            pagina: window.location.href,
          }),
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

    // En móvil, aparta el botón flotante mientras el CTA del hero o los 3 botones de la hoja están en pantalla
    const widgetRoot = pill.closest('.avatar-widget-root');
    const guardedTargets = document.querySelectorAll('.hero-actions, .sheet-actions');
    if (widgetRoot && guardedTargets.length && 'IntersectionObserver' in window) {
      const visibleSet = new Set();
      const mobileTuckObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) visibleSet.add(e.target);
            else visibleSet.delete(e.target);
          });
          const isOpen = drawer.classList.contains('is-open');
          widgetRoot.classList.toggle('is-tucked', visibleSet.size > 0 && !isOpen);
        },
        { threshold: 0.1 }
      );
      guardedTargets.forEach((el) => mobileTuckObserver.observe(el));
    }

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
        'Soy Linda Wang, tu asistente virtual. Usa tu hoja de proyecto para ver tu total en puerta sin registrarte, o envía tu lista para revisión gratuita por WhatsApp.';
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
            En <strong style="color:#fff;">Compra Fácil en China</strong> usamos tus datos opcionales (correo de la hoja de proyecto o formulario) únicamente para enviarte tu hoja en PDF y responder sobre el envío de tu compra de 1688.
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
            <li>Revisamos tu lista; no buscamos, cotizamos ni compramos productos por ti.</li>
            <li>Nuestro servicio: recibir en China, revisar con fotos y vídeo, empacar, juntar todas tus compras en un solo envío y entregar en tu puerta con impuestos incluidos.</li>
            <li>Tarifa: 7% (1.000–3.000 USD), 6% (3.000–10.000 USD) y 5% (más de 10.000 USD). Transporte aparte según país, peso y el espacio que ocupa.</li>
            <li>Los cálculos y ganancias estimadas de la hoja son orientativos; el total exacto se entrega por escrito antes de pagar nuestro servicio.</li>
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
    initProjectSheet();
    renderIdeasCatalog();
    renderExamples();
    initShortForm();
    initVirtualAssistant();
    initLegalModal();
  });
})();
