/* ============================================================
   PETER FOOD WINE & BAR — Engine e-commerce enoteca
   Catalogo · filtri · sort · search · carrello (localStorage)
   sconto cartone · codice sconto · wishlist · age gate 18+
   quick-view · toast · cart counter · recently viewed
   Dipende da: assets/js/vini-data.js (window.PETER_VINI)
   ============================================================ */
(function () {
  'use strict';

  /* -------------------- CONFIG -------------------- */
  const CFG = {
    freeShippingThreshold: 80,     // € spedizione gratis sopra questa soglia
    shippingFlat: 9,               // € spedizione (imballo vino assicurato)
    cartoneQty: 6,                 // bottiglie stessa etichetta per sconto cartone
    cartoneDiscount: 0.15,         // -15%
    coupons: {                     // codici sconto demo
      'PETER10': { type: 'percent', value: 0.10, label: '−10% codice PETER10' },
      'BENVENUTO': { type: 'percent', value: 0.05, label: '−5% benvenuto' },
      'SPEDIZIONE': { type: 'freeship', value: 0, label: 'Spedizione gratuita' }
    }
  };

  const VINI = window.PETER_VINI || [];
  const byId = (id) => VINI.find(v => v.id === id);
  const euro = (n) => '€ ' + Number(n).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const euroShort = (n) => '€ ' + Number(n).toLocaleString('it-IT', { minimumFractionDigits: (n % 1 ? 2 : 0), maximumFractionDigits: 2 });

  /* -------------------- STORAGE -------------------- */
  const LS = {
    cart: 'peter_cart_v1',
    wish: 'peter_wishlist_v1',
    recent: 'peter_recent_v1',
    age: 'peter_age_ok_v1',
    coupon: 'peter_coupon_v1'
  };
  const read = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch (e) { return def; } };
  const write = (k, val) => { try { localStorage.setItem(k, JSON.stringify(val)); } catch (e) {} };

  let cart = read(LS.cart, []);          // [{id, qty}]
  let wishlist = read(LS.wish, []);      // [id]
  let recent = read(LS.recent, []);      // [id]
  let coupon = read(LS.coupon, null);    // code string

  /* -------------------- SVG BOTTLE ART --------------------
     Etichette SVG inline coerenti con palette. Tipo + sottozona
     determinano colore vetro e fascia etichetta. (no foto stock) */
  function bottleSVG(v) {
    const glass = {
      rosso: '#3a0f10', bollicine: '#1f1a0c', bianco: '#2a2410', dolce: '#3a2410'
    }[v.tipo] || '#3a0f10';
    const glass2 = {
      rosso: '#5e1416', bollicine: '#3a3216', bianco: '#4a4018', dolce: '#5e3a18'
    }[v.tipo] || '#5e1416';
    const isSpark = v.tipo === 'bollicine';
    const isMagnum = v.formato === 'magnum';
    const w = isMagnum ? 86 : 74;
    const cork = isSpark ? '#3a3320' : '#7a5a2a';
    const initials = (v.cantina || '').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'PW';
    return `
    <svg class="bottle-art" viewBox="0 0 ${w} 230" role="img" aria-label="${v.nome} — ${v.cantina}" preserveAspectRatio="xMidYMax meet">
      <defs>
        <linearGradient id="g-${v.id}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="${glass}"/>
          <stop offset="0.5" stop-color="${glass2}"/>
          <stop offset="1" stop-color="${glass}"/>
        </linearGradient>
      </defs>
      <!-- collo -->
      <rect x="${w/2-7}" y="26" width="14" height="46" rx="3" fill="url(#g-${v.id})"/>
      <!-- capsula -->
      <rect x="${w/2-8}" y="20" width="16" height="18" rx="2" fill="${cork}" opacity="0.92"/>
      ${isSpark ? `<rect x="${w/2-9}" y="14" width="18" height="12" rx="2" fill="${cork}"/>` : ''}
      <!-- corpo -->
      <path d="M${w/2-15} 70 q0 -8 ${w/2-(w/2-15)} -8 q15 0 15 8 l0 ${isMagnum?138:128} q0 14 -15 14 l${-(w-30)} 0 q-15 0 -15 -14 z"
            transform="translate(0,0)" fill="url(#g-${v.id})" stroke="rgba(245,235,208,0.08)"/>
      <!-- riflesso -->
      <rect x="${w/2-11}" y="78" width="5" height="${isMagnum?120:110}" rx="3" fill="rgba(245,235,208,0.10)"/>
      <!-- etichetta -->
      <rect x="${w/2-19}" y="124" width="38" height="58" rx="2" fill="#f5ebd0" opacity="0.95"/>
      <rect x="${w/2-19}" y="124" width="38" height="58" rx="2" fill="none" stroke="#cba24f" stroke-width="0.8"/>
      <text x="${w/2}" y="146" text-anchor="middle" fill="#a01916" font-family="Geist, sans-serif" font-size="13" font-weight="600">${initials}</text>
      <line x1="${w/2-13}" y1="152" x2="${w/2+13}" y2="152" stroke="#cba24f" stroke-width="0.7"/>
      <text x="${w/2}" y="166" text-anchor="middle" fill="#6b1418" font-family="Geist Mono, monospace" font-size="6" letter-spacing="0.5">${(v.sottozona||'').toUpperCase().slice(0,12)}</text>
      <text x="${w/2}" y="176" text-anchor="middle" fill="#7a6850" font-family="Geist Mono, monospace" font-size="6">${v.annata ? v.annata : 'S.A.'}</text>
    </svg>`;
  }

  /* -------------------- TOAST -------------------- */
  let toastTimer;
  function toast(msg, kind) {
    let host = document.querySelector('.toast-host');
    if (!host) { host = document.createElement('div'); host.className = 'toast-host'; document.body.appendChild(host); }
    const el = document.createElement('div');
    el.className = 'toast' + (kind ? ' toast--' + kind : '');
    el.innerHTML = `<span class="toast-dot"></span><span>${msg}</span>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 400); }, 2600);
  }

  /* -------------------- CART FLY ANIMATION -------------------- */
  function flyToCart(fromEl) {
    const target = document.querySelector('.cart-link');
    if (!fromEl || !target) return;
    const a = fromEl.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const dot = document.createElement('div');
    dot.className = 'fly-dot';
    dot.style.left = (a.left + a.width / 2) + 'px';
    dot.style.top = (a.top + a.height / 2) + 'px';
    document.body.appendChild(dot);
    requestAnimationFrame(() => {
      dot.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(0.3)`;
      dot.style.opacity = '0';
    });
    setTimeout(() => dot.remove(), 750);
    target.classList.add('bump');
    setTimeout(() => target.classList.remove('bump'), 400);
  }

  /* -------------------- CART OPERATIONS -------------------- */
  function cartCount() { return cart.reduce((n, l) => n + l.qty, 0); }

  function addToCart(id, qty, fromEl) {
    qty = qty || 1;
    const v = byId(id);
    if (!v) return;
    const line = cart.find(l => l.id === id);
    const inCart = line ? line.qty : 0;
    if (inCart + qty > v.stock) {
      toast('Solo ' + v.stock + ' bottiglie disponibili di ' + v.nome, 'warn');
      qty = Math.max(0, v.stock - inCart);
      if (qty === 0) return;
    }
    if (line) line.qty += qty; else cart.push({ id, qty });
    write(LS.cart, cart);
    updateCartBadge();
    flyToCart(fromEl);
    toast(v.nome + ' aggiunto al carrello', 'ok');
    renderCartPage();
  }

  function setQty(id, qty) {
    const v = byId(id);
    qty = Math.max(0, Math.min(qty, v ? v.stock : qty));
    const line = cart.find(l => l.id === id);
    if (!line) return;
    if (qty === 0) { cart = cart.filter(l => l.id !== id); }
    else line.qty = qty;
    write(LS.cart, cart);
    updateCartBadge();
    renderCartPage();
  }

  function removeFromCart(id) {
    cart = cart.filter(l => l.id !== id);
    write(LS.cart, cart);
    updateCartBadge();
    renderCartPage();
    toast('Articolo rimosso', 'warn');
  }

  /* -------------------- TOTALS (con sconto cartone + coupon) -------------------- */
  function computeTotals() {
    let subtotal = 0;
    let cartoneSavings = 0;
    const lines = cart.map(l => {
      const v = byId(l.id);
      if (!v) return null;
      const isCartone = l.qty >= CFG.cartoneQty;
      const unit = v.prezzo;
      const lineFull = unit * l.qty;
      const lineNet = isCartone ? +(lineFull * (1 - CFG.cartoneDiscount)).toFixed(2) : lineFull;
      cartoneSavings += (lineFull - lineNet);
      subtotal += lineNet;
      return { ...l, v, unit, isCartone, lineFull, lineNet };
    }).filter(Boolean);

    subtotal = +subtotal.toFixed(2);

    // coupon
    let couponDiscount = 0;
    let freeShipByCoupon = false;
    let couponLabel = null;
    if (coupon && CFG.coupons[coupon]) {
      const c = CFG.coupons[coupon];
      couponLabel = c.label;
      if (c.type === 'percent') couponDiscount = +(subtotal * c.value).toFixed(2);
      else if (c.type === 'freeship') freeShipByCoupon = true;
    }

    const afterCoupon = +(subtotal - couponDiscount).toFixed(2);
    const qualifiesFree = afterCoupon >= CFG.freeShippingThreshold || freeShipByCoupon;
    const shipping = (cart.length === 0) ? 0 : (qualifiesFree ? 0 : CFG.shippingFlat);
    const total = +(afterCoupon + shipping).toFixed(2);
    const toFreeShip = Math.max(0, CFG.freeShippingThreshold - afterCoupon);

    return { lines, subtotal, cartoneSavings: +cartoneSavings.toFixed(2), couponDiscount, couponLabel, shipping, total, qualifiesFree, toFreeShip };
  }

  /* -------------------- COUPON -------------------- */
  function applyCoupon(code) {
    code = (code || '').trim().toUpperCase();
    if (!code) return;
    if (CFG.coupons[code]) {
      coupon = code; write(LS.coupon, coupon);
      toast('Codice "' + code + '" applicato · ' + CFG.coupons[code].label, 'ok');
    } else {
      toast('Codice "' + code + '" non valido', 'warn');
    }
    renderCartPage();
  }
  function removeCoupon() { coupon = null; write(LS.coupon, null); renderCartPage(); }

  /* -------------------- WISHLIST -------------------- */
  function toggleWish(id) {
    const i = wishlist.indexOf(id);
    if (i >= 0) { wishlist.splice(i, 1); toast('Rimosso dai preferiti'); }
    else { wishlist.push(id); toast('Aggiunto ai preferiti', 'ok'); }
    write(LS.wish, wishlist);
    document.querySelectorAll('[data-wish="' + id + '"]').forEach(b => b.classList.toggle('active', wishlist.includes(id)));
  }

  /* -------------------- RECENTLY VIEWED -------------------- */
  function pushRecent(id) {
    recent = [id, ...recent.filter(x => x !== id)].slice(0, 8);
    write(LS.recent, recent);
  }

  /* -------------------- CART BADGE -------------------- */
  function updateCartBadge() {
    const n = cartCount();
    document.querySelectorAll('.cart-count').forEach(b => {
      b.textContent = n;
      b.classList.toggle('show', n > 0);
    });
  }

  /* ============================================================
     ENOTECA PAGE — catalogo + filtri + sort + search
     ============================================================ */
  const state = {
    regione: 'tutte', tipo: 'tutti', maxPrice: 999,
    soloConsigliati: false, soloValtellina: false,
    sort: 'consigliati', search: ''
  };

  function badge(v) {
    const out = [];
    if (v.valtellina) out.push('<span class="vbadge vbadge--vt">Valtellina</span>');
    if (v.consigliatoPeter) out.push('<span class="vbadge vbadge--peter">★ Peter</span>');
    if (v.stock > 0 && v.stock <= 6) out.push('<span class="vbadge vbadge--last">Ultimi ' + v.stock + '</span>');
    if (v.formato === 'magnum') out.push('<span class="vbadge vbadge--mag">Magnum</span>');
    return out.join('');
  }

  function wineCard(v) {
    const wished = wishlist.includes(v.id) ? ' active' : '';
    const sold = v.stock <= 0;
    const hasDet = !!v.dettaglio;
    // Vini con scheda dedicata: nome e foto linkano alla scheda completa.
    // Gli altri aprono la quick-view (anteprima rapida).
    const media = hasDet
      ? `<a class="wc-media" href="${v.dettaglio}" aria-label="Scheda completa ${v.nome}">
        ${bottleSVG(v)}
        <span class="wc-quick">Scheda completa</span>
      </a>`
      : `<button class="wc-media" data-quick="${v.id}" aria-label="Anteprima ${v.nome}">
        ${bottleSVG(v)}
        <span class="wc-quick">Anteprima rapida</span>
      </button>`;
    const name = hasDet
      ? `<h3 class="wc-name"><a href="${v.dettaglio}">${v.nome}</a></h3>`
      : `<h3 class="wc-name" data-quick="${v.id}">${v.nome}</h3>`;
    const detLink = hasDet
      ? `<a class="wc-detail" href="${v.dettaglio}">Scheda completa<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg></a>`
      : `<button class="wc-detail wc-detail--qv" data-quick="${v.id}">Anteprima rapida<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg></button>`;
    return `
    <article class="wine-card reveal" data-id="${v.id}" data-tipo="${v.tipo}" data-regione="${v.regione}" data-price="${v.prezzo}" data-annata="${v.annata}" data-nome="${v.nome.toLowerCase()}">
      <button class="wc-wish${wished}" data-wish="${v.id}" aria-label="Aggiungi ai preferiti" title="Preferiti">
        <svg viewBox="0 0 24 24"><path d="M12 21s-8-4.6-8-10a4.5 4.5 0 0 1 8-2.9A4.5 4.5 0 0 1 20 11c0 5.4-8 10-8 10z"/></svg>
      </button>
      <div class="wc-badges">${badge(v)}</div>
      ${media}
      <div class="wc-body">
        <div class="wc-region">${v.sottozona || v.regione}${v.annata ? ' · ' + v.annata : ''}</div>
        ${name}
        <div class="wc-cantina">${v.cantina}</div>
        <div class="wc-meta">
          <span class="wc-type wc-type--${v.tipo}">${tipoLabel(v.tipo)}</span>
          <span class="wc-vitigno">${v.vitigno}</span>
        </div>
        ${detLink}
        <div class="wc-foot">
          <div class="wc-price">
            <span class="wc-price-now">${euroShort(v.prezzo)}</span>
            <span class="wc-price-cartone">cartone ${euroShort(v.prezzoCartone)}</span>
          </div>
          ${sold
            ? '<span class="wc-sold">Esaurito</span>'
            : '<button class="wc-add" data-add="' + v.id + '" aria-label="Aggiungi al carrello"><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg><span>Aggiungi</span></button>'}
        </div>
      </div>
    </article>`;
  }

  function tipoLabel(t) {
    return { rosso: 'Rosso', bianco: 'Bianco', bollicine: 'Bollicine', dolce: 'Dolce' }[t] || t;
  }

  function applyFilters() {
    let list = VINI.slice();
    if (state.regione !== 'tutte') list = list.filter(v => v.regione === state.regione);
    if (state.tipo !== 'tutti') list = list.filter(v => v.tipo === state.tipo);
    if (state.soloConsigliati) list = list.filter(v => v.consigliatoPeter);
    if (state.soloValtellina) list = list.filter(v => v.valtellina);
    list = list.filter(v => v.prezzo <= state.maxPrice);
    if (state.search) {
      const q = state.search.toLowerCase();
      list = list.filter(v =>
        v.nome.toLowerCase().includes(q) ||
        v.cantina.toLowerCase().includes(q) ||
        v.vitigno.toLowerCase().includes(q) ||
        (v.sottozona || '').toLowerCase().includes(q) ||
        v.regione.toLowerCase().includes(q));
    }
    // sort
    const s = state.sort;
    if (s === 'prezzo-asc') list.sort((a, b) => a.prezzo - b.prezzo);
    else if (s === 'prezzo-desc') list.sort((a, b) => b.prezzo - a.prezzo);
    else if (s === 'annata-desc') list.sort((a, b) => (b.annata || 0) - (a.annata || 0));
    else if (s === 'annata-asc') list.sort((a, b) => (a.annata || 9999) - (b.annata || 9999));
    else if (s === 'nome') list.sort((a, b) => a.nome.localeCompare(b.nome, 'it'));
    else list.sort((a, b) => (b.consigliatoPeter - a.consigliatoPeter) || (b.valtellina - a.valtellina) || a.prezzo - b.prezzo);
    return list;
  }

  function renderCatalog() {
    const grid = document.getElementById('wine-grid');
    if (!grid) return;
    const list = applyFilters();
    const countEl = document.getElementById('result-count');
    if (countEl) countEl.textContent = list.length;
    if (list.length === 0) {
      grid.innerHTML = '<div class="wine-empty"><p>Nessuna etichetta trovata con questi filtri.</p><button class="btn btn-ghost" id="reset-filters">Azzera filtri</button></div>';
    } else {
      grid.innerHTML = list.map(wineCard).join('');
    }
    // re-observe reveal
    grid.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    bindCardEvents(grid);
  }

  function bindCardEvents(scope) {
    scope.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation();
      addToCart(b.dataset.add, 1, b);
    }));
    scope.querySelectorAll('[data-wish]').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation(); toggleWish(b.dataset.wish);
    }));
    scope.querySelectorAll('[data-quick]').forEach(b => b.addEventListener('click', (e) => {
      e.stopPropagation(); openQuickView(b.dataset.quick);
    }));
    const reset = scope.querySelector('#reset-filters');
    if (reset) reset.addEventListener('click', resetFilters);
  }

  function resetFilters() {
    state.regione = 'tutte'; state.tipo = 'tutti'; state.maxPrice = 999;
    state.soloConsigliati = false; state.soloValtellina = false; state.sort = 'consigliati'; state.search = '';
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.toggle('active', c.dataset.all !== undefined));
    document.querySelectorAll('[data-filter-group]').forEach(g => {
      g.querySelectorAll('.filter-chip').forEach((c, i) => c.classList.toggle('active', i === 0));
    });
    const ps = document.getElementById('price-range'); if (ps) { ps.value = ps.max; updatePriceLabel(); }
    const sc = document.getElementById('toggle-consigliati'); if (sc) sc.checked = false;
    const sv = document.getElementById('toggle-valtellina'); if (sv) sv.checked = false;
    const sb = document.getElementById('wine-search'); if (sb) sb.value = '';
    const so = document.getElementById('sort-select'); if (so) so.value = 'consigliati';
    renderCatalog();
  }

  function updatePriceLabel() {
    const ps = document.getElementById('price-range');
    const lbl = document.getElementById('price-label');
    if (ps && lbl) lbl.textContent = (+ps.value >= +ps.max) ? 'Qualsiasi prezzo' : 'Fino a ' + euroShort(+ps.value);
  }

  /* -------------------- QUICK VIEW MODAL -------------------- */
  function openQuickView(id) {
    const v = byId(id);
    if (!v) return;
    pushRecent(id);
    let modal = document.getElementById('quick-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'quick-modal';
      modal.className = 'qv-overlay';
      document.body.appendChild(modal);
    }
    const wished = wishlist.includes(id) ? ' active' : '';
    const premi = (v.premi && v.premi.length) ? '<div class="qv-premi">' + v.premi.map(p => '<span>★ ' + p + '</span>').join('') + '</div>' : '';
    modal.innerHTML = `
      <div class="qv-card" role="dialog" aria-modal="true" aria-label="${v.nome}">
        <button class="qv-close" aria-label="Chiudi">&times;</button>
        <div class="qv-media">
          <div class="qv-badges">${badge(v)}</div>
          ${bottleSVG(v)}
        </div>
        <div class="qv-info">
          <div class="qv-region">${v.regione}${v.sottozona && v.sottozona !== v.regione ? ' · ' + v.sottozona : ''}</div>
          <h2 class="qv-name">${v.nome}</h2>
          <div class="qv-cantina">${v.cantina} · ${v.paese}</div>
          <div class="qv-specs">
            <div><label>Tipo</label><span>${tipoLabel(v.tipo)}</span></div>
            <div><label>Vitigno</label><span>${v.vitigno}</span></div>
            <div><label>Annata</label><span>${v.annata || 'S.A.'}</span></div>
            <div><label>Gradazione</label><span>${v.gradazione}% vol</span></div>
            <div><label>Formato</label><span>${v.formato}</span></div>
            <div><label>Disponibilità</label><span>${v.stock > 0 ? v.stock + ' bottiglie' : 'Esaurito'}</span></div>
          </div>
          <p class="qv-desc">${v.descrizione}</p>
          <div class="qv-tasting">
            <div class="qv-tnote"><label>Vista</label><p>${v.tastingNotes.vista}</p></div>
            <div class="qv-tnote"><label>Naso</label><p>${v.tastingNotes.naso}</p></div>
            <div class="qv-tnote"><label>Palato</label><p>${v.tastingNotes.palato}</p></div>
          </div>
          <div class="qv-pair"><label>In abbinamento</label><div class="qv-pair-tags">${v.abbinamenti.map(a => '<span>' + a + '</span>').join('')}</div></div>
          ${premi}
          <div class="qv-buy">
            <div class="qv-price">
              <span class="qv-price-now">${euroShort(v.prezzo)}</span>
              <span class="qv-price-cartone">cartone da 6 · ${euroShort(v.prezzoCartone)} <em>(−15%)</em></span>
            </div>
            <div class="qv-actions">
              <button class="wc-wish${wished}" data-wish="${v.id}" aria-label="Preferiti"><svg viewBox="0 0 24 24"><path d="M12 21s-8-4.6-8-10a4.5 4.5 0 0 1 8-2.9A4.5 4.5 0 0 1 20 11c0 5.4-8 10-8 10z"/></svg></button>
              ${v.stock > 0
                ? '<button class="btn btn-accent" data-add="' + v.id + '">Aggiungi al carrello<svg class="arrow-icon" viewBox="0 0 24 24"><path d="M5 12h14M13 5l7 7-7 7"/></svg></button>'
                : '<span class="wc-sold">Esaurito</span>'}
            </div>
            ${v.dettaglio ? '<a class="qv-detail-link" href="' + v.dettaglio + '">Vai alla scheda completa<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg></a>' : ''}
          </div>
        </div>
      </div>`;
    requestAnimationFrame(() => modal.classList.add('open'));
    document.body.style.overflow = 'hidden';
    modal.querySelector('.qv-close').addEventListener('click', closeQuickView);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeQuickView(); });
    modal.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => addToCart(b.dataset.add, 1, b)));
    modal.querySelectorAll('[data-wish]').forEach(b => b.addEventListener('click', () => toggleWish(b.dataset.wish)));
    document.addEventListener('keydown', escClose);
  }
  function closeQuickView() {
    const modal = document.getElementById('quick-modal');
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', escClose);
  }
  function escClose(e) { if (e.key === 'Escape') closeQuickView(); }

  /* -------------------- SEARCH AUTOCOMPLETE -------------------- */
  function bindSearch() {
    const box = document.getElementById('wine-search');
    const ac = document.getElementById('search-ac');
    if (!box) return;
    box.addEventListener('input', () => {
      state.search = box.value.trim();
      renderCatalog();
      if (!ac) return;
      const q = state.search.toLowerCase();
      if (q.length < 2) { ac.innerHTML = ''; ac.classList.remove('open'); return; }
      const matches = VINI.filter(v =>
        v.nome.toLowerCase().includes(q) || v.cantina.toLowerCase().includes(q) || (v.sottozona || '').toLowerCase().includes(q)
      ).slice(0, 6);
      if (!matches.length) { ac.classList.remove('open'); ac.innerHTML = ''; return; }
      ac.innerHTML = matches.map(v =>
        '<button data-ac="' + v.id + '"><strong>' + v.nome + '</strong><span>' + v.cantina + ' · ' + euroShort(v.prezzo) + '</span></button>'
      ).join('');
      ac.classList.add('open');
      ac.querySelectorAll('[data-ac]').forEach(b => b.addEventListener('click', () => {
        ac.classList.remove('open'); openQuickView(b.dataset.ac);
      }));
    });
    document.addEventListener('click', (e) => { if (ac && !ac.contains(e.target) && e.target !== box) ac.classList.remove('open'); });
  }

  /* -------------------- BIND FILTERS -------------------- */
  function bindFilters() {
    // chip groups (regione, tipo)
    document.querySelectorAll('[data-filter-group]').forEach(group => {
      const key = group.dataset.filterGroup;
      group.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          group.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          state[key] = chip.dataset.value;
          renderCatalog();
        });
      });
    });
    // price range
    const ps = document.getElementById('price-range');
    if (ps) {
      ps.addEventListener('input', () => { state.maxPrice = +ps.value; updatePriceLabel(); renderCatalog(); });
      updatePriceLabel();
    }
    // toggles
    const tc = document.getElementById('toggle-consigliati');
    if (tc) tc.addEventListener('change', () => { state.soloConsigliati = tc.checked; renderCatalog(); });
    const tv = document.getElementById('toggle-valtellina');
    if (tv) tv.addEventListener('change', () => { state.soloValtellina = tv.checked; renderCatalog(); });
    // sort
    const so = document.getElementById('sort-select');
    if (so) so.addEventListener('change', () => { state.sort = so.value; renderCatalog(); });
  }

  /* ============================================================
     CART PAGE — render lista + totali + checkout
     ============================================================ */
  function renderCartPage() {
    const host = document.getElementById('cart-lines');
    if (!host) return;
    const t = computeTotals();

    // free shipping bar (cart)
    const fsb = document.getElementById('cart-freeship');
    if (fsb) {
      if (t.qualifiesFree) {
        fsb.innerHTML = '<span class="fs-ok">✓ Hai diritto alla spedizione gratuita</span>';
        fsb.querySelector('.fs-fill') && (fsb.querySelector('.fs-fill').style.width = '100%');
      } else {
        const pct = Math.min(100, (t.subtotal / CFG.freeShippingThreshold) * 100);
        fsb.innerHTML = 'Aggiungi <strong>' + euroShort(t.toFreeShip) + '</strong> per la <strong>spedizione gratuita</strong>' +
          '<span class="fs-track"><span class="fs-fill" style="width:' + pct + '%"></span></span>';
      }
    }

    if (cart.length === 0) {
      host.innerHTML = '<div class="cart-empty"><div class="ce-ico"><svg viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/></svg></div><h3>Il carrello è vuoto</h3><p>Non hai ancora scelto nessuna etichetta dalla cantina di Peter.</p><a href="enoteca.html" class="btn btn-accent">Esplora l\'enoteca<svg class="arrow-icon" viewBox="0 0 24 24"><path d="M5 12h14M13 5l7 7-7 7"/></svg></a></div>';
      const sumWrap = document.getElementById('cart-summary'); if (sumWrap) sumWrap.style.display = 'none';
      const checkout = document.getElementById('checkout-section'); if (checkout) checkout.style.display = 'none';
      return;
    }
    const sumWrap = document.getElementById('cart-summary'); if (sumWrap) sumWrap.style.display = '';
    const checkout = document.getElementById('checkout-section'); if (checkout) checkout.style.display = '';

    host.innerHTML = t.lines.map(l => {
      const v = l.v;
      const cartoneTag = l.isCartone
        ? '<span class="cl-cartone">✓ Cartone −15% applicato</span>'
        : (l.qty >= 1 ? '<span class="cl-hint">Arriva a ' + CFG.cartoneQty + ' per −15%</span>' : '');
      return `
      <div class="cart-line" data-id="${v.id}">
        <button class="cl-media" data-quick="${v.id}" aria-label="${v.nome}">${bottleSVG(v)}</button>
        <div class="cl-info">
          <div class="cl-region">${v.sottozona || v.regione}${v.annata ? ' · ' + v.annata : ''}</div>
          <h3 class="cl-name">${v.nome}</h3>
          <div class="cl-cantina">${v.cantina} · ${v.formato}</div>
          ${cartoneTag}
        </div>
        <div class="cl-qty">
          <button class="qbtn" data-dec="${v.id}" aria-label="Diminuisci">−</button>
          <input class="qinput" type="text" inputmode="numeric" value="${l.qty}" data-qty="${v.id}" aria-label="Quantità" />
          <button class="qbtn" data-inc="${v.id}" aria-label="Aumenta">+</button>
        </div>
        <div class="cl-price">
          ${l.isCartone ? '<span class="cl-was">' + euro(l.lineFull) + '</span>' : ''}
          <span class="cl-now">${euro(l.lineNet)}</span>
          <span class="cl-unit">${euroShort(l.unit)} / cad.</span>
        </div>
        <button class="cl-remove" data-remove="${v.id}" aria-label="Rimuovi">
          <svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/></svg>
        </button>
      </div>`;
    }).join('');

    // summary
    const set = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
    set('sum-subtotal', euro(t.subtotal));
    set('sum-shipping', t.shipping === 0 ? 'Gratuita' : euro(t.shipping));
    set('sum-total', euro(t.total));

    const cartoneRow = document.getElementById('sum-cartone-row');
    if (cartoneRow) {
      if (t.cartoneSavings > 0) { cartoneRow.style.display = ''; set('sum-cartone', '− ' + euro(t.cartoneSavings)); }
      else cartoneRow.style.display = 'none';
    }
    const couponRow = document.getElementById('sum-coupon-row');
    if (couponRow) {
      if (t.couponDiscount > 0 || (coupon && CFG.coupons[coupon] && CFG.coupons[coupon].type === 'freeship')) {
        couponRow.style.display = '';
        set('sum-coupon-label', t.couponLabel || coupon);
        set('sum-coupon', t.couponDiscount > 0 ? '− ' + euro(t.couponDiscount) : 'Spediz. gratis');
      } else couponRow.style.display = 'none';
    }
    // coupon input area state
    const cInput = document.getElementById('coupon-input');
    const cApplied = document.getElementById('coupon-applied');
    if (cInput && cApplied) {
      if (coupon && CFG.coupons[coupon]) {
        cApplied.style.display = 'flex';
        cApplied.querySelector('.ca-code').textContent = coupon;
        cInput.closest('.coupon-row').style.display = 'none';
      } else {
        cApplied.style.display = 'none';
        cInput.closest('.coupon-row').style.display = '';
      }
    }

    bindCartLineEvents();
  }

  function bindCartLineEvents() {
    document.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => {
      const l = cart.find(x => x.id === b.dataset.inc); if (l) setQty(b.dataset.inc, l.qty + 1);
    }));
    document.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => {
      const l = cart.find(x => x.id === b.dataset.dec); if (l) setQty(b.dataset.dec, l.qty - 1);
    }));
    document.querySelectorAll('[data-qty]').forEach(inp => {
      inp.addEventListener('change', () => {
        const n = parseInt(inp.value.replace(/\D/g, ''), 10);
        setQty(inp.dataset.qty, isNaN(n) ? 1 : n);
      });
    });
    document.querySelectorAll('[data-remove]').forEach(b => b.addEventListener('click', () => removeFromCart(b.dataset.remove)));
    document.querySelectorAll('[data-quick]').forEach(b => b.addEventListener('click', () => openQuickView(b.dataset.quick)));
  }

  function bindCartControls() {
    const apply = document.getElementById('coupon-apply');
    const input = document.getElementById('coupon-input');
    if (apply && input) {
      apply.addEventListener('click', () => applyCoupon(input.value));
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(input.value); } });
    }
    const rmCoupon = document.getElementById('coupon-remove');
    if (rmCoupon) rmCoupon.addEventListener('click', removeCoupon);

    // checkout form submit (demo)
    // Capture-phase + stopImmediatePropagation: ha priorità sul handler generico di main.js
    const form = document.getElementById('checkout-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        e.stopPropagation();        // blocca il handler generico di main.js (fase di bubbling)
        const age = document.getElementById('confirm-age');
        if (age && !age.checked) { toast('Devi confermare di avere almeno 18 anni', 'warn'); age.focus(); return; }
        const t = computeTotals();
        const wrap = document.querySelector('.checkout-wrap');
        if (wrap) {
          wrap.innerHTML = '<div class="order-confirmed">' +
            '<div class="oc-seal"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></div>' +
            '<span class="eyebrow"><span class="dot"></span>ORDINE CONFERMATO</span>' +
            '<h2 class="h2">Grazie! Peter<br/>prepara la cassa.</h2>' +
            '<p class="lede">Abbiamo ricevuto il tuo ordine di <strong>' + cartCount() + ' bottiglie</strong> per un totale di <strong>' + euro(t.total) + '</strong>. ' +
            'Riceverai una mail di conferma e la spedizione assicurata partirà entro 48 ore. A presto in Via Stelvio!</p>' +
            '<div class="oc-actions"><a href="enoteca.html" class="btn btn-accent">Torna all\'enoteca</a><a href="index.html" class="btn btn-ghost">Home</a></div>' +
            '<p class="oc-demo">Questo è un checkout dimostrativo: nessun pagamento è stato realmente elaborato.</p>' +
            '</div>';
          window.scrollTo({ top: wrap.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
        }
        cart = []; coupon = null; write(LS.cart, cart); write(LS.coupon, null); updateCartBadge();
      }, true);   // useCapture: shop.js intercetta prima del listener bubbling di main.js
    }
  }

  /* ============================================================
     AGE GATE 18+
     ============================================================ */
  function ageGate() {
    if (read(LS.age, false) === true) return;
    const gate = document.createElement('div');
    gate.className = 'age-gate';
    gate.innerHTML = `
      <div class="ag-card">
        <img class="ag-logo" src="assets/img/logo-white.svg" alt="Peter Food Wine & Bar" />
        <span class="eyebrow"><span class="dot"></span>VENDITA DI ALCOLICI</span>
        <h2 class="h2">Hai compiuto<br/>18 anni?</h2>
        <p>L'enoteca di Peter vende vino e bevande alcoliche. Per accedere allo shop devi essere maggiorenne. La vendita di alcolici ai minori di 18 anni è vietata dalla legge.</p>
        <div class="ag-actions">
          <button class="btn btn-accent" id="ag-yes">Sì, ho almeno 18 anni</button>
          <button class="btn btn-ghost" id="ag-no">No</button>
        </div>
        <small>Bevi responsabilmente.</small>
      </div>`;
    document.body.appendChild(gate);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => gate.classList.add('open'));
    gate.querySelector('#ag-yes').addEventListener('click', () => {
      write(LS.age, true); gate.classList.remove('open'); document.body.style.overflow = '';
      setTimeout(() => gate.remove(), 400);
    });
    gate.querySelector('#ag-no').addEventListener('click', () => { window.location.href = 'index.html'; });
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    updateCartBadge();
    // mark wishlist on any present buttons
    document.querySelectorAll('[data-wish]').forEach(b => b.classList.toggle('active', wishlist.includes(b.dataset.wish)));

    if (document.getElementById('wine-grid')) {       // enoteca page
      ageGate();
      bindFilters();
      bindSearch();
      renderCatalog();
    }
    if (document.getElementById('cart-lines')) {       // cart page
      ageGate();
      bindCartControls();
      renderCartPage();
    }
  }

  // expose minimal API (debug / inline)
  window.PeterShop = { addToCart, computeTotals, applyCoupon, cart: () => cart, openQuickView, resetFilters };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
