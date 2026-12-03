// ==========================================================================
// R1 [Add]: Lógica principal — Express Aires del Sur · Tienda Navideña
// Regla estricta: cero strings HTML en JS. Todo DOM se clona desde <template>
// o tarjetas existentes en index.html.
// ==========================================================================

(() => {
  'use strict';

  // R1.5 [Add]: Constantes de tienda y WhatsApp oficial
  const WA_NUMBER = '51996006144';
  const STORAGE_CART_KEY = 'express_navidad_cart_v1';
  const STORAGE_PREFS_KEY = 'express_navidad_prefs_v1';
  const VALID_VIEWS = new Set(['inicio', 'ofertas', 'catalogo', 'nosotros', 'contactanos', 'ubicacion']);

  // R1.2 [Add]: Registro en memoria construido desde el DOM (#catalog-grid)
  const productRegistry = new Map();
  let cart = loadJSON(STORAGE_CART_KEY, []);
  let prefs = loadJSON(STORAGE_PREFS_KEY, { snow: true, sound: true });
  let currentDetailId = null;

  // R1.2 [Add]: Estado de filtros del catálogo
  const filterState = {
    category: 'all',
    query: '',
    onlyOffers: false,
    sort: 'featured'
  };

  const currencyFmt = new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  function formatPrice(amount) {
    return `S/ ${currencyFmt.format(Number(amount) || 0)}`;
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignora si el almacenamiento está bloqueado
    }
  }

  // R6 [Add]: Envío seguro de eventos a Google Analytics 4 (sin errores si bloquean scripts)
  function trackEvent(eventName, params = {}) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
  }

  // ==========================================================================
  // R1.2 [Add]: Lectura del catálogo desde tarjetas HTML (fuente de verdad)
  // ==========================================================================
  function buildProductRegistry() {
    const cards = document.querySelectorAll('#catalog-grid .product-card');
    cards.forEach((card, index) => {
      const ds = card.dataset;
      const price = Number(ds.price) || 0;
      const oldPrice = Number(ds.oldPrice) || 0;
      const discount = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

      const img = card.querySelector('.product-card__media img');
      const brand = card.querySelector('.product-card__brand')?.textContent.trim() || '';
      const name = card.querySelector('.product-card__name')?.textContent.trim() || '';
      const spec = card.querySelector('.product-card__spec')?.textContent.trim() || '';

      productRegistry.set(ds.id, {
        id: ds.id,
        order: index,
        category: ds.category,
        offer: ds.offer === 'true',
        price,
        oldPrice,
        discount,
        stock: Number(ds.stock) || 0,
        dimensions: ds.dimensions || 'Consultar medidas',
        colors: parseColors(ds.colors || ''),
        warranty: ds.warranty || 'Garantía de fábrica',
        features: (ds.features || '').split('|').map((s) => s.trim()).filter(Boolean),
        description: ds.description || '',
        brand,
        name,
        spec,
        imgSrc: img?.getAttribute('src') || '',
        imgAlt: img?.getAttribute('alt') || name,
        cardEl: card
      });
    });
  }

  // R5 [Update]: Soporta tercer parámetro opcional (:rutaImagen) para cambiar foto por color
  function parseColors(raw) {
    return raw
      .split('|')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => {
        const parts = entry.split(':');
        const label = (parts[0] || '').trim();
        const hex = (parts[1] || '#333333').trim();
        const image = parts.length > 2 ? parts.slice(2).join(':').trim() : '';
        return { label, hex, image };
      });
  }

  // ==========================================================================
  // R1.3 [Add]: Estadísticas, contadores de categoría y clonación de ofertas
  // ==========================================================================
  function populateStatsAndOffers() {
    const counts = new Map();
    let totalOffers = 0;

    productRegistry.forEach((p) => {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
      if (p.offer) totalOffers += 1;
    });

    document.querySelectorAll('[data-category-count]').forEach((el) => {
      const cat = el.dataset.categoryCount;
      const count = counts.get(cat) || 0;
      el.textContent = `${count} ${count === 1 ? 'producto' : 'productos'}`;
    });

    document.querySelectorAll('[data-stat="total"]').forEach((el) => {
      el.textContent = String(productRegistry.size);
    });

    document.querySelectorAll('[data-stat="offers"]').forEach((el) => {
      el.textContent = String(totalOffers);
    });

    // Clonar productos en oferta a su grupo en #ofertas
    document.querySelectorAll('[data-offers-grid]').forEach((grid) => {
      const cat = grid.dataset.offersGrid;
      const group = grid.closest('[data-offer-group]');
      let groupCount = 0;

      productRegistry.forEach((p) => {
        if (p.offer && p.category === cat) {
          grid.appendChild(p.cardEl.cloneNode(true));
          groupCount += 1;
        }
      });

      if (group) {
        group.hidden = groupCount === 0;
      }
    });

    // Clonar 8 mejores ofertas al bloque de destacados en #inicio
    const featuredGrid = document.getElementById('featured-grid');
    if (featuredGrid) {
      const topOffers = Array.from(productRegistry.values())
        .filter((p) => p.offer)
        .sort((a, b) => b.discount - a.discount)
        .slice(0, 8);

      topOffers.forEach((p) => {
        featuredGrid.appendChild(p.cardEl.cloneNode(true));
      });
    }

    // R5 [Add]: Clonar los 16 carros a la sección dedicada en #inicio (sin strings HTML)
    const carsGrid = document.getElementById('cars-grid');
    if (carsGrid) {
      productRegistry.forEach((p) => {
        if (p.category === 'carros') {
          carsGrid.appendChild(p.cardEl.cloneNode(true));
        }
      });
    }
  }

  // ==========================================================================
  // R1.1 [Add]: Enrutador SPA por hash (#inicio, #ofertas, #catalogo, etc.)
  // ==========================================================================
  function getViewFromHash() {
    const hash = window.location.hash.replace(/^#/, '').trim().toLowerCase();
    return VALID_VIEWS.has(hash) ? hash : 'inicio';
  }

  function showView(viewName, scroll = true) {
    const target = VALID_VIEWS.has(viewName) ? viewName : 'inicio';

    document.querySelectorAll('.view[data-view]').forEach((section) => {
      section.hidden = section.dataset.view !== target;
    });

    document.querySelectorAll('.nav__link[data-nav]').forEach((link) => {
      const active = link.dataset.nav === target;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    closeMobileMenu();
    if (scroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // R6 [Add]: Registrar cambio de vista SPA en GA4
      trackEvent('page_view', {
        page_title: `Express Aires del Sur - ${target}`,
        page_location: window.location.href,
        page_path: `/#${target}`
      });
    }
  }

  function initRouter() {
    window.addEventListener('hashchange', () => {
      showView(getViewFromHash());
    });
    showView(getViewFromHash(), false);
  }

  // ==========================================================================
  // R1.1 [Add]: Menú móvil
  // ==========================================================================
  function closeMobileMenu() {
    const nav = document.getElementById('main-nav');
    const btn = document.querySelector('[data-action="toggle-menu"]');
    if (!nav || !btn) return;
    nav.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
  }

  function toggleMobileMenu() {
    const nav = document.getElementById('main-nav');
    const btn = document.querySelector('[data-action="toggle-menu"]');
    if (!nav || !btn) return;
    const isOpen = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(isOpen));
  }

  // ==========================================================================
  // R1.2 [Add]: Filtros, búsqueda y ordenamiento del catálogo
  // ==========================================================================
  function applyCatalogFilters() {
    const grid = document.getElementById('catalog-grid');
    const countEl = document.getElementById('catalog-count');
    const emptyEl = document.getElementById('catalog-empty');
    if (!grid) return;

    const query = filterState.query.trim().toLowerCase();
    const matched = [];

    productRegistry.forEach((p) => {
      const matchCat = filterState.category === 'all' || p.category === filterState.category;
      const matchOffer = !filterState.onlyOffers || p.offer;
      const haystack = `${p.name} ${p.brand} ${p.spec} ${p.category} ${p.description}`.toLowerCase();
      const matchQuery = !query || haystack.includes(query);

      const visible = matchCat && matchOffer && matchQuery;
      p.cardEl.hidden = !visible;
      if (visible) matched.push(p);
    });

    matched.sort((a, b) => {
      switch (filterState.sort) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'discount':
          return b.discount - a.discount || a.order - b.order;
        case 'name':
          return a.name.localeCompare(b.name, 'es');
        case 'featured':
        default:
          return Number(b.offer) - Number(a.offer) || a.order - b.order;
      }
    });

    // Reordenar nodos visibles en el DOM sin destruirlos ni recrear HTML
    matched.forEach((p) => grid.appendChild(p.cardEl));

    if (countEl) {
      countEl.textContent = `Mostrando ${matched.length} de ${productRegistry.size} productos`;
    }
    if (emptyEl) {
      emptyEl.hidden = matched.length > 0;
    }
  }

  function setCategoryFilter(category) {
    filterState.category = category;
    document.querySelectorAll('.chip[data-filter]').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.filter === category);
    });
    applyCatalogFilters();
  }

  function resetCatalogFilters() {
    filterState.category = 'all';
    filterState.query = '';
    filterState.onlyOffers = false;
    filterState.sort = 'featured';

    const searchInput = document.getElementById('catalog-search');
    const offersCheck = document.getElementById('only-offers');
    const sortSelect = document.getElementById('catalog-sort');
    if (searchInput) searchInput.value = '';
    if (offersCheck) offersCheck.checked = false;
    if (sortSelect) sortSelect.value = 'featured';

    setCategoryFilter('all');
  }

  function initCatalogFilters() {
    document.querySelectorAll('.chip[data-filter]').forEach((chip) => {
      chip.addEventListener('click', () => setCategoryFilter(chip.dataset.filter));
    });

    const searchInput = document.getElementById('catalog-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        filterState.query = e.target.value;
        applyCatalogFilters();
      });
    }

    const offersCheck = document.getElementById('only-offers');
    if (offersCheck) {
      offersCheck.addEventListener('change', (e) => {
        filterState.onlyOffers = e.target.checked;
        applyCatalogFilters();
      });
    }

    const sortSelect = document.getElementById('catalog-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        filterState.sort = e.target.value;
        applyCatalogFilters();
      });
    }

    applyCatalogFilters();
  }

  // ==========================================================================
  // R1.4 [Add]: Modal de detalle al hacer clic en cualquier imagen o "Ver detalle"
  // ==========================================================================
  function openProductDetail(productId) {
    const product = productRegistry.get(productId);
    const dialog = document.getElementById('detail-dialog');
    if (!product || !dialog) return;

    currentDetailId = product.id;

    const img = document.getElementById('detail-img');
    const badge = document.getElementById('detail-badge');
    const oldPrice = document.getElementById('detail-old-price');
    const save = document.getElementById('detail-save');

    img.src = product.imgSrc;
    img.alt = product.imgAlt;

    document.getElementById('detail-brand').textContent = product.brand;
    document.getElementById('detail-name').textContent = product.name;
    document.getElementById('detail-spec').textContent = product.spec;
    document.getElementById('detail-price').textContent = formatPrice(product.price);
    document.getElementById('detail-stock').textContent = `Unidades disponibles: ${product.stock} en stock`;
    document.getElementById('detail-desc').textContent = product.description;
    document.getElementById('detail-dimensions').textContent = product.dimensions;
    document.getElementById('detail-warranty').textContent = product.warranty;

    if (product.offer && product.oldPrice > product.price) {
      badge.textContent = `Oferta navideña -${product.discount}%`;
      badge.hidden = false;
      oldPrice.textContent = formatPrice(product.oldPrice);
      oldPrice.hidden = false;
      save.textContent = `Ahorras ${formatPrice(product.oldPrice - product.price)}`;
      save.hidden = false;
    } else {
      badge.hidden = true;
      oldPrice.hidden = true;
      save.hidden = true;
    }

    // Colores disponibles clonando #color-swatch-tpl | R5 [Update]: clic cambia la imagen si el color tiene foto
    const colorsEl = document.getElementById('detail-colors');
    const colorTpl = document.getElementById('color-swatch-tpl');
    colorsEl.replaceChildren();
    product.colors.forEach((c, idx) => {
      const node = colorTpl.content.cloneNode(true);
      const chip = node.querySelector('.color-chip');
      node.querySelector('.color-chip__dot').style.backgroundColor = c.hex;
      node.querySelector('.color-chip__label').textContent = c.label;
      if (c.image) {
        chip.classList.add('color-chip--interactive');
        chip.setAttribute('role', 'button');
        chip.setAttribute('tabindex', '0');
        if (idx === 0) chip.classList.add('is-selected');
        const selectColor = () => {
          img.src = c.image;
          img.alt = `${product.name} - ${c.label}`;
          colorsEl.querySelectorAll('.color-chip').forEach((el) => el.classList.remove('is-selected'));
          chip.classList.add('is-selected');
        };
        chip.addEventListener('click', selectColor);
        chip.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            selectColor();
          }
        });
      }
      colorsEl.appendChild(node);
    });

    // Características clonando #feature-item-tpl
    const featuresEl = document.getElementById('detail-features');
    const featureTpl = document.getElementById('feature-item-tpl');
    featuresEl.replaceChildren();
    product.features.forEach((text) => {
      const node = featureTpl.content.cloneNode(true);
      node.querySelector('span').textContent = text;
      featuresEl.appendChild(node);
    });

    const waBtn = document.getElementById('detail-wa');
    const msg = `Hola Express Aires del Sur, me interesa el producto: ${product.name} (${formatPrice(product.price)}). ¿Tienen disponibilidad?`;
    waBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

    // R6 [Add]: Evento GA4 al abrir ficha de producto
    trackEvent('view_item', {
      item_id: product.id,
      item_name: product.name,
      item_category: product.category,
      price: product.price,
      currency: 'PEN'
    });

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeProductDetail() {
    const dialog = document.getElementById('detail-dialog');
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  }

  // ==========================================================================
  // R1.5 [Add]: Carrito persistente y pedido por WhatsApp (996 006 144)
  // ==========================================================================
  function addToCart(productId, triggerBtn) {
    const product = productRegistry.get(productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      if (existing.qty >= product.stock) {
        showToast(`Solo quedan ${product.stock} unidades disponibles.`);
        return;
      }
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }

    saveJSON(STORAGE_CART_KEY, cart);
    renderCart();
    bumpCartButton();
    triggerBellAnimation(triggerBtn);
    playJingleSound();
    showToast(`Agregado al carrito: ${product.name}`);

    // R6 [Add]: Evento GA4 al agregar producto al carrito
    trackEvent('add_to_cart', {
      item_id: product.id,
      item_name: product.name,
      item_category: product.category,
      value: product.price,
      currency: 'PEN'
    });
  }

  function updateCartQty(productId, delta) {
    const item = cart.find((i) => i.id === productId);
    const product = productRegistry.get(productId);
    if (!item || !product) return;

    const next = item.qty + delta;
    if (next <= 0) {
      removeFromCart(productId);
      return;
    }
    if (next > product.stock) {
      showToast(`Stock máximo disponible: ${product.stock} unidades.`);
      return;
    }
    item.qty = next;
    saveJSON(STORAGE_CART_KEY, cart);
    renderCart();
  }

  function removeFromCart(productId) {
    cart = cart.filter((i) => i.id !== productId);
    saveJSON(STORAGE_CART_KEY, cart);
    renderCart();
  }

  function clearCart() {
    cart = [];
    saveJSON(STORAGE_CART_KEY, cart);
    renderCart();
  }

  function renderCart() {
    // Limpiar ítems cuyo ID ya no exista
    cart = cart.filter((item) => productRegistry.has(item.id));

    const listEl = document.getElementById('cart-list');
    const emptyEl = document.getElementById('cart-empty');
    const footEl = document.getElementById('cart-foot');
    const totalEl = document.getElementById('cart-total');
    const tpl = document.getElementById('cart-item-tpl');
    if (!listEl || !tpl) return;

    let totalQty = 0;
    let totalAmount = 0;
    listEl.replaceChildren();

    cart.forEach((item) => {
      const p = productRegistry.get(item.id);
      if (!p) return;

      totalQty += item.qty;
      totalAmount += p.price * item.qty;

      const node = tpl.content.cloneNode(true);
      const li = node.querySelector('.cart-item');
      li.dataset.id = p.id;

      const img = node.querySelector('.cart-item__img');
      img.src = p.imgSrc;
      img.alt = p.imgAlt;

      node.querySelector('.cart-item__name').textContent = p.name;
      node.querySelector('.cart-item__price').textContent = `${formatPrice(p.price)} c/u`;
      node.querySelector('.qty__val').textContent = String(item.qty);

      listEl.appendChild(node);
    });

    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = String(totalQty);
    });

    if (emptyEl) emptyEl.hidden = cart.length > 0;
    if (footEl) footEl.hidden = cart.length === 0;
    if (totalEl) totalEl.textContent = formatPrice(totalAmount);
  }

  function openCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-backdrop');
    if (!drawer || !backdrop) return;
    backdrop.hidden = false;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
  }

  function closeCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-backdrop');
    if (!drawer || !backdrop) return;
    backdrop.hidden = true;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function bumpCartButton() {
    const btn = document.querySelector('.cart-btn');
    if (!btn) return;
    btn.classList.remove('is-bump');
    void btn.offsetWidth;
    btn.classList.add('is-bump');
  }

  function checkoutWhatsApp() {
    if (cart.length === 0) return;

    playJingleSound();
    let total = 0;
    const lines = [
      '🎄 *Hola Express Aires del Sur!*',
      'Quisiera solicitar información y disponibilidad de los siguientes productos de mi carrito navideño:',
      ''
    ];

    cart.forEach((item, idx) => {
      const p = productRegistry.get(item.id);
      if (!p) return;
      const subtotal = p.price * item.qty;
      total += subtotal;
      lines.push(`${idx + 1}. *${p.name}* (${p.brand}) — Cant: ${item.qty} — ${formatPrice(subtotal)}`);
    });

    lines.push('');
    lines.push(`*Total referencial:* ${formatPrice(total)}`);
    lines.push('Quedo atento(a) para coordinar mi pedido. ¡Gracias!');

    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    // R6 [Add]: Evento GA4 de intención de compra por WhatsApp desde carrito
    trackEvent('whatsapp_click', {
      source: 'cart_checkout',
      value: total,
      items_count: cart.reduce((acc, i) => acc + i.qty, 0),
      currency: 'PEN'
    });
    window.open(url, '_blank', 'noopener');
  }

  // ==========================================================================
  // R1.7 [Add]: Formulario de contacto → redirección a WhatsApp
  // ==========================================================================
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const topic = String(data.get('topic') || 'Consulta general').trim();
      const message = String(data.get('message') || '').trim();

      const lines = [
        `🎄 *Consulta desde la web — ${topic}*`,
        `*Nombre:* ${name}`,
        phone ? `*Teléfono:* ${phone}` : '',
        `*Mensaje:* ${message}`
      ].filter(Boolean);

      playJingleSound();
      const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(url, '_blank', 'noopener');
      form.reset();
      showToast('Redirigiendo a WhatsApp...');
    });
  }

  // ==========================================================================
  // R1.6 [Add]: Efectos navideños (Nieve, Cascabeles WebAudio, Countdown, Vitrina)
  // ==========================================================================
  let snowAnimId = null;

  function initSnowfall() {
    const canvas = document.getElementById('snow-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      canvas.classList.add('is-off');
      return;
    }

    let width = 0;
    let height = 0;
    const flakes = [];
    // R4 [Update]: Menos partículas en móvil para optimizar rendimiento (Lighthouse)
    const flakeCount = window.innerWidth < 768 ? 26 : 46;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function createFlake(randomY) {
      return {
        x: Math.random() * (width || window.innerWidth),
        y: randomY ? Math.random() * (height || window.innerHeight) : -10,
        r: Math.random() * 2.5 + 1.1,
        speedY: Math.random() * 1.0 + 0.45,
        speedX: Math.random() * 0.5 - 0.25,
        alpha: Math.random() * 0.48 + 0.25
      };
    }

    resize();
    for (let i = 0; i < flakeCount; i += 1) {
      flakes.push(createFlake(true));
    }

    window.addEventListener('resize', resize, { passive: true });

    function draw() {
      if (!prefs.snow || document.hidden) {
        snowAnimId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.y * 0.012) * 0.22;

        if (f.y > height + 8) {
          flakes[i] = createFlake(false);
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.fill();
      }
      snowAnimId = requestAnimationFrame(draw);
    }

    applySnowPref();
    if (prefs.snow && !document.hidden && !snowAnimId) {
      snowAnimId = requestAnimationFrame(draw);
    }

    // R4 [Add]: Pausa automática de animación cuando la pestaña está oculta para ahorrar CPU
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && snowAnimId) {
        cancelAnimationFrame(snowAnimId);
        snowAnimId = null;
      } else if (!document.hidden && prefs.snow && !snowAnimId) {
        snowAnimId = requestAnimationFrame(draw);
      }
    });

    // Guardar reanudación para toggleSnow
    canvas._startSnow = () => {
      if (!snowAnimId && !document.hidden) snowAnimId = requestAnimationFrame(draw);
    };
  }

  function applySnowPref() {
    const canvas = document.getElementById('snow-canvas');
    const btn = document.querySelector('[data-action="toggle-snow"]');
    if (canvas) canvas.classList.toggle('is-off', !prefs.snow);
    if (btn) btn.setAttribute('aria-pressed', String(prefs.snow));
  }

  function toggleSnow() {
    prefs.snow = !prefs.snow;
    saveJSON(STORAGE_PREFS_KEY, prefs);
    applySnowPref();
    const canvas = document.getElementById('snow-canvas');
    if (prefs.snow && canvas?._startSnow) {
      canvas._startSnow();
    }
    showToast(prefs.snow ? 'Nieve activada' : 'Nieve pausada');
  }

  // R1.6 [Add]: Sonido sintetizado de cascabeles con Web Audio API (sin archivos externos)
  let audioCtx = null;

  function playJingleSound() {
    if (!prefs.sound) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    try {
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const notes = [2637, 3136, 3520, 4186]; // Tonos metálicos agudos tipo cascabel

      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = now + idx * 0.045;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.06, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.22);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.24);
      });
    } catch {
      // Silencio seguro si el navegador bloquea autoplay
    }
  }

  function triggerBellAnimation(el) {
    if (!el) return;
    const target = el.closest('.btn-bell, .btn');
    if (!target) return;
    target.classList.remove('is-ringing');
    void target.offsetWidth;
    target.classList.add('is-ringing');
    window.setTimeout(() => target.classList.remove('is-ringing'), 600);
  }

  function applySoundPref() {
    const btn = document.querySelector('[data-action="toggle-sound"]');
    if (btn) btn.setAttribute('aria-pressed', String(prefs.sound));
  }

  function toggleSound() {
    prefs.sound = !prefs.sound;
    saveJSON(STORAGE_PREFS_KEY, prefs);
    applySoundPref();
    if (prefs.sound) playJingleSound();
    showToast(prefs.sound ? 'Cascabeles activados' : 'Sonido silenciado');
  }

  // R1.6 [Add]: Cuenta regresiva hacia Navidad
  function initCountdown() {
    const daysEl = document.querySelector('[data-countdown="days"]');
    const hoursEl = document.querySelector('[data-countdown="hours"]');
    const minsEl = document.querySelector('[data-countdown="minutes"]');
    const secsEl = document.querySelector('[data-countdown="seconds"]');
    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    function tick() {
      const now = new Date();
      let year = now.getFullYear();
      let christmas = new Date(year, 11, 25, 0, 0, 0);
      if (now > christmas) {
        christmas = new Date(year + 1, 11, 25, 0, 0, 0);
      }

      const diff = Math.max(0, christmas - now);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minsEl.textContent = String(mins).padStart(2, '0');
      secsEl.textContent = String(secs).padStart(2, '0');
    }

    tick();
    window.setInterval(tick, 1000);
  }

  // R1.3 [Add]: Rotación de ofertas estrella en el Hero
  function initShowcaseRotation() {
    const items = document.querySelectorAll('.showcase__item');
    if (items.length < 2) return;
    let index = 0;

    window.setInterval(() => {
      items[index].classList.remove('is-active');
      index = (index + 1) % items.length;
      items[index].classList.add('is-active');
    }, 4200);
  }

  // R1.8 [Add]: Animación Reveal al hacer scroll
  function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    els.forEach((el) => observer.observe(el));
  }

  // ==========================================================================
  // R1.8 [Add]: Toast + Delegación global de eventos
  // ==========================================================================
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  function initDelegatedEvents() {
    document.addEventListener('click', (e) => {
      // R6 [Add]: Registrar cualquier clic directo a enlaces de WhatsApp o TikTok
      const socialLink = e.target.closest('a[href*="wa.me"], a[href*="tiktok.com"]');
      if (socialLink) {
        const isWa = socialLink.href.includes('wa.me');
        trackEvent(isWa ? 'whatsapp_click' : 'tiktok_click', {
          source: socialLink.className || 'link'
        });
      }

      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;

      const action = actionEl.dataset.action;
      const card = actionEl.closest('.product-card');
      const cartItem = actionEl.closest('.cart-item');

      switch (action) {
        case 'open-detail':
          if (card) openProductDetail(card.dataset.id);
          break;
        case 'close-detail':
          closeProductDetail();
          break;
        case 'add-to-cart':
          if (card) addToCart(card.dataset.id, actionEl);
          break;
        case 'goto-category': {
          const cat = actionEl.dataset.category || 'all';
          window.location.hash = '#catalogo';
          setCategoryFilter(cat);
          break;
        }
        case 'reset-filters':
          resetCatalogFilters();
          break;
        case 'open-cart':
          openCartDrawer();
          break;
        case 'close-cart':
          closeCartDrawer();
          break;
        case 'qty-inc':
          if (cartItem) updateCartQty(cartItem.dataset.id, 1);
          break;
        case 'qty-dec':
          if (cartItem) updateCartQty(cartItem.dataset.id, -1);
          break;
        case 'qty-del':
          if (cartItem) removeFromCart(cartItem.dataset.id);
          break;
        case 'clear-cart':
          clearCart();
          break;
        case 'checkout-wa':
          checkoutWhatsApp();
          break;
        case 'toggle-snow':
          toggleSnow();
          break;
        case 'toggle-sound':
          toggleSound();
          break;
        case 'toggle-menu':
          toggleMobileMenu();
          break;
        default:
          break;
      }
    });

    // Botón "Agregar al carrito" dentro del modal de detalle
    const detailAddBtn = document.getElementById('detail-add');
    if (detailAddBtn) {
      detailAddBtn.addEventListener('click', () => {
        if (currentDetailId) addToCart(currentDetailId, detailAddBtn);
      });
    }

    // Cerrar modal haciendo clic en el backdrop del <dialog>
    const dialog = document.getElementById('detail-dialog');
    if (dialog) {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) closeProductDetail();
      });
    }

    // Cerrar carrito haciendo clic en el backdrop o con Escape
    const backdrop = document.getElementById('cart-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', closeCartDrawer);
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeCartDrawer();
    });
  }

  // ==========================================================================
  // R1 [Add]: Inicialización de la aplicación
  // ==========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    buildProductRegistry();
    populateStatsAndOffers();
    initCatalogFilters();
    initRouter();
    renderCart();
    initContactForm();
    initDelegatedEvents();
    applySoundPref();
    initSnowfall();
    initCountdown();
    initShowcaseRotation();
    initReveal();
  });
})();
