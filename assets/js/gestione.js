/* ============================================================
   PETER FOOD WINE & BAR — Gestionale (CRM demo) · app logic
   Legge window.PETER_VINI (catalogo reale) + window.PETER_GEST
   (dati demo). Le modifiche a prezzi/giacenze/stati restano
   salvate in localStorage su questo dispositivo.
   ============================================================ */

(function () {
  'use strict';

  /* ============ DATI ============ */
  const VINI = (window.PETER_VINI || []);
  const G = (window.PETER_GEST || {});
  const ORDERS = G.orders || [];
  const CUSTOMERS = G.customers || [];
  const RES = G.reservations || [];
  const CLUB = G.wineclub || [];
  const PIANI = G.PIANI || { Esploratore: 39, Intenditore: 69, Collezionista: 129 };

  const MAG = [
    { file: 'sforzato-spiegato.html', titolo: 'Lo Sforzato di Valtellina: come nasce il grande rosso', cat: 'Approfondimenti', stato: 'pubblicato', data: dAgo(6),  views: 1284 },
    { file: 'sassella-grumello-inferno-valgella.html', titolo: 'I 5 cru della Valtellina', cat: 'Territorio', stato: 'pubblicato', data: dAgo(13), views: 2056 },
    { file: 'abbinamento-pizzoccheri-vino.html', titolo: 'Cosa bere con i pizzoccheri', cat: 'Abbinamenti', stato: 'pubblicato', data: dAgo(20), views: 1671 },
    { file: 'nebbiolo-chiavennasca.html', titolo: 'Nebbiolo o Chiavennasca? Lo stesso vitigno, due nomi', cat: 'Territorio', stato: 'pubblicato', data: dAgo(28), views: 932 },
    { file: 'temperatura-servizio-vino.html', titolo: 'A che temperatura servire ogni vino', cat: 'Guide', stato: 'pubblicato', data: dAgo(35), views: 3140 },
    { file: 'bollicine-franciacorta-champagne-trento.html', titolo: 'Franciacorta, Champagne o Trento DOC', cat: 'Approfondimenti', stato: 'pubblicato', data: dAgo(44), views: 1502 },
    { file: 'come-leggere-etichetta-vino.html', titolo: "Come si legge un'etichetta di vino", cat: 'Guide', stato: 'pubblicato', data: dAgo(58), views: 2890 },
    { file: 'costruire-cantina-casa.html', titolo: 'Costruire una piccola cantina in casa', cat: 'Guide', stato: 'bozza', data: dAgo(2), views: 0 }
  ];

  /* ============ STORAGE ============ */
  const LS = { cat: 'peter_gest_catalog_v1', ord: 'peter_gest_orders_v1', neww: 'peter_gest_newwines_v1', auth: 'peter_gest_auth_v1', coach: 'peter_gest_coach_v1' };
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  let catOv = read(LS.cat, {});       // { id: {prezzo, stock, vetrina} }
  let ordOv = read(LS.ord, {});       // { numero: stato }
  let newWines = read(LS.neww, []);   // [ {id, nome, cantina, regione, tipo, prezzo, stock, vetrina} ]

  /* ============ HELPERS ============ */
  const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  const euro = (n) => '€ ' + Number(n || 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const euro0 = (n) => '€ ' + Math.round(Number(n || 0)).toLocaleString('it-IT');
  const el = (sel, ctx) => (ctx || document).querySelector(sel);
  const els = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  function dAgo(n) { const d = new Date(Date.now() - n * 86400000); d.setHours(10, 0, 0, 0); return d.toISOString(); }
  function fmtDate(iso) { const d = new Date(iso); return d.getDate() + ' ' + MESI[d.getMonth()]; }
  function fmtDateTime(iso) { const d = new Date(iso); return d.getDate() + ' ' + MESI[d.getMonth()] + ' · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function initials(name) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase(); }
  function relTime(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const h = Math.floor(diff / 3600000), d = Math.floor(diff / 86400000);
    if (diff < 3600000) return Math.max(1, Math.floor(diff / 60000)) + ' min fa';
    if (h < 24) return h + (h === 1 ? ' ora fa' : ' ore fa');
    if (d === 1) return 'ieri';
    if (d < 7) return d + ' giorni fa';
    return fmtDate(iso);
  }
  function relFuture(iso) {
    const diff = new Date(iso).getTime() - Date.now();
    const d = Math.ceil(diff / 86400000);
    if (diff < 0) return fmtDate(iso);
    if (d <= 0) return 'oggi';
    if (d === 1) return 'domani';
    if (d < 8) return 'fra ' + d + ' giorni';
    return fmtDate(iso);
  }

  /* ---- vini con override ---- */
  function allWines() {
    const base = VINI.map(v => {
      const o = catOv[v.id] || {};
      const regione = (o.regione != null ? o.regione : v.regione);
      return {
        id: v.id,
        nome: (o.nome != null ? o.nome : v.nome),
        cantina: (o.cantina != null ? o.cantina : v.cantina),
        regione: regione,
        tipo: (o.tipo != null ? o.tipo : v.tipo),
        annata: (o.annata != null ? o.annata : v.annata),
        prezzo: (o.prezzo != null ? o.prezzo : v.prezzo),
        stock: (o.stock != null ? o.stock : v.stock),
        vetrina: (o.vetrina != null ? o.vetrina : true),
        descrizione: (o.descrizione != null ? o.descrizione : (v.descrizione || '')),
        valtellina: regione === 'Valtellina', custom: false
      };
    });
    return base.concat(newWines.map(w => ({ ...w, valtellina: w.regione === 'Valtellina', custom: true })));
  }
  function wineById(id) { return allWines().find(w => w.id === id) || { nome: id, cantina: '', prezzo: 0, regione: '—', tipo: 'rosso' }; }

  /* ---- ordini ---- */
  function ordStato(o) { return ordOv[o.numero] || o.stato; }
  function lineTotal(it) { const w = wineById(it.id); let t = w.prezzo * it.qty; if (it.qty >= 6) t *= 0.85; return t; }
  function ordTotal(o) { return o.items.reduce((s, it) => s + lineTotal(it), 0); }
  function ordBottles(o) { return o.items.reduce((s, it) => s + it.qty, 0); }
  function inMonth(iso) { const d = new Date(iso), n = new Date(); return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); }
  const STATI = { nuovo: 'Nuovo', preparazione: 'In preparazione', spedito: 'Spedito', consegnato: 'Consegnato', annullato: 'Annullato' };
  const REGION_COLORS = { Valtellina: '#a01916', Italia: '#cba24f', Bollicine: '#d9b35a', Mondo: '#5b86c4', '—': '#7a6850' };

  /* ---- clienti: statistiche dagli ordini ---- */
  function custStats(name) {
    const list = ORDERS.filter(o => o.cliente === name && ordStato(o) !== 'annullato');
    const speso = list.reduce((s, o) => s + ordTotal(o), 0);
    const bott = list.reduce((s, o) => s + ordBottles(o), 0);
    const ultimo = list.length ? list.slice().sort((a, b) => new Date(b.data) - new Date(a.data))[0].data : null;
    return { ordini: list.length, speso, bottiglie: bott, ultimo };
  }

  /* ============ TOAST ============ */
  let toastT;
  function toast(msg) {
    const t = el('#toast'); el('#toast-msg').textContent = msg;
    t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ============ MODAL ============ */
  function openModal(title, sub, body, foot) {
    el('#modal-title').textContent = title;
    el('#modal-sub').textContent = sub || '';
    el('#modal-body').innerHTML = body;
    el('#modal-foot').innerHTML = foot || '';
    el('#modal-bg').classList.add('show');
    el('#modal').classList.add('show');
  }
  function closeModal() { el('#modal-bg').classList.remove('show'); el('#modal').classList.remove('show'); }

  /* ============================================================
     LOGIN
     ============================================================ */
  function enter() {
    el('#login').style.display = 'none';
    el('#app').classList.add('show');
    write(LS.auth, 1);
    boot();
  }
  el('#login-form').addEventListener('submit', (e) => { e.preventDefault(); enter(); });
  el('#logout').addEventListener('click', (e) => { write(LS.auth, 0); });
  // NB: l'auto-login (sessione già attiva) è in fondo allo script, dopo che
  // tutte le const (TITLES, STATI, …) sono inizializzate, per evitare la TDZ.

  /* ============================================================
     ROUTER
     ============================================================ */
  const TITLES = {
    dashboard: ['Dashboard', 'Una panoramica del tuo locale, oggi.'],
    ordini: ['Ordini', 'Online, telefono, sala e B2B — tutto in un posto.'],
    catalogo: ['Catalogo vini', 'Le tue etichette, prezzi e giacenze.'],
    prenotazioni: ['Prenotazioni', 'Tavoli, degustazioni ed eventi.'],
    clienti: ['Clienti', 'La tua rubrica intelligente.'],
    wineclub: ['Wine Club', 'Abbonati e incasso ricorrente.'],
    magazine: ['Magazine', 'Gli articoli del tuo blog.'],
    impostazioni: ['Impostazioni', 'Le regole del tuo shop.']
  };
  function showView(name) {
    els('.side-link').forEach(l => l.classList.toggle('active', l.dataset.view === name));
    els('.view').forEach(v => v.classList.remove('active'));
    const v = el('#view-' + name); if (v) v.classList.add('active');
    el('#top-h').textContent = TITLES[name][0];
    el('#top-p').textContent = TITLES[name][1];
    el('#side').classList.remove('open'); el('#scrim').classList.remove('show');
    el('.gest-scroll').scrollTop = 0; window.scrollTo(0, 0);
    if (name === 'dashboard') renderDashboard();
    if (name === 'ordini') renderOrdini();
    if (name === 'catalogo') renderCatalogo();
    if (name === 'prenotazioni') renderPrenotazioni();
    if (name === 'clienti') renderClienti();
    if (name === 'wineclub') renderWineclub();
    if (name === 'magazine') renderMagazine();
  }

  /* ============================================================
     DASHBOARD
     ============================================================ */
  function dailyRevenue(days) {
    const map = {};
    for (let i = days - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 86400000); map[d.toISOString().slice(0, 10)] = { date: d, tot: 0 }; }
    ORDERS.forEach(o => { if (ordStato(o) === 'annullato') return; const k = new Date(o.data).toISOString().slice(0, 10); if (map[k]) map[k].tot += ordTotal(o); });
    return Object.values(map);
  }

  /* serie giornaliere per sparkline KPI */
  function dailySeries(days, kind) {
    const map = {};
    for (let i = days - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 86400000); map[d.toISOString().slice(0, 10)] = 0; }
    ORDERS.forEach(o => { if (ordStato(o) === 'annullato') return; const k = new Date(o.data).toISOString().slice(0, 10); if (k in map) map[k] += kind === 'rev' ? ordTotal(o) : kind === 'bottles' ? ordBottles(o) : 1; });
    return Object.values(map);
  }
  function reservationSeries(days) {
    const map = {};
    for (let i = 0; i < days; i++) { const d = new Date(Date.now() + i * 86400000); map[d.toISOString().slice(0, 10)] = 0; }
    RES.forEach(r => { if (r.stato === 'annullata') return; const k = new Date(r.data).toISOString().slice(0, 10); if (k in map) map[k] += 1; });
    return Object.values(map);
  }
  let _sparkId = 0;
  function sparkSVG(vals) {
    const w = 240, h = 40, id = 'sp' + (++_sparkId);
    const max = Math.max(...vals, 1), min = Math.min(...vals, 0), n = vals.length;
    const pts = vals.map((v, i) => [n === 1 ? w / 2 : (i / (n - 1)) * w, 4 + (1 - (v - min) / ((max - min) || 1)) * (h - 8)]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = line + ` L${w} ${h} L0 ${h} Z`;
    return `<svg class="kpi-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a01916" stop-opacity="0.30"/><stop offset="100%" stop-color="#a01916" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#${id})"/><path d="${line}" fill="none" stroke="#cba24f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function renderKpis() {
    const since = Date.now() - 30 * 86400000;
    const recent = ORDERS.filter(o => new Date(o.data).getTime() >= since && ordStato(o) !== 'annullato');
    const fatt = recent.reduce((s, o) => s + ordTotal(o), 0);
    const nOrd = recent.length;
    const bott = recent.reduce((s, o) => s + ordBottles(o), 0);
    const nuovi = ORDERS.filter(o => ordStato(o) === 'nuovo').length;
    const prenSett = RES.filter(r => { const t = new Date(r.data).getTime(); return r.stato !== 'annullata' && t >= Date.now() && t <= Date.now() + 7 * 86400000; }).length;
    const data = [
      { ico: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', label: 'Incasso · 30 giorni', val: euro0(fatt), delta: '+18%', dir: 'up', spark: dailySeries(30, 'rev') },
      { ico: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>', label: 'Ordini · 30 giorni', val: nOrd, delta: nuovi + ' da evadere', dir: 'up', spark: dailySeries(30, 'count') },
      { ico: '<path d="M8 2h8M9 2v6l-2 4v8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-8l-2-4V2"/>', label: 'Bottiglie vendute', val: bott, delta: '+12%', dir: 'up', spark: dailySeries(30, 'bottles') },
      { ico: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', label: 'Prenotazioni · 7 giorni', val: prenSett, delta: 'in agenda', dir: 'up', spark: reservationSeries(14) }
    ];
    el('#kpi-grid').innerHTML = data.map(k => `
      <div class="kpi">
        <div class="ico"><svg viewBox="0 0 24 24">${k.ico}</svg></div>
        <div class="label">${k.label}</div>
        <div class="val">${k.val}</div>
        <div class="delta ${k.dir}"><svg viewBox="0 0 24 24"><path d="${k.dir === 'up' ? 'M7 17 17 7M17 7H8M17 7v9' : 'M7 7l10 10M17 17H8M17 17V8'}"/></svg>${k.delta}</div>
        ${sparkSVG(k.spark)}
      </div>`).join('');
  }

  let chartPts = [];
  function renderRevChart(days) {
    const series = dailyRevenue(days);
    const W = 720, H = 220, padB = 22, padT = 14;
    const max = Math.max(10, ...series.map(s => s.tot));
    const n = series.length;
    chartPts = series.map((s, i) => {
      const x = n === 1 ? W / 2 : (i / (n - 1)) * (W - 8) + 4;
      const y = padT + (1 - s.tot / max) * (H - padB - padT);
      return { x, y, val: s.tot, date: s.date };
    });
    const line = chartPts.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
    const area = line + ` L${chartPts[chartPts.length - 1].x.toFixed(1)} ${H - padB} L${chartPts[0].x.toFixed(1)} ${H - padB} Z`;
    const grid = [0, 0.5, 1].map(f => { const y = padT + f * (H - padB - padT); return `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`; }).join('');
    const labels = chartPts.filter((p, i) => i % Math.ceil(n / 6) === 0 || i === n - 1).map(p => `<text class="chart-x" x="${p.x}" y="${H - 6}" text-anchor="middle">${p.date.getDate()}/${p.date.getMonth() + 1}</text>`).join('');
    el('#rev-chart').innerHTML = `
      <defs><linearGradient id="gGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#a01916" stop-opacity="0.34"/><stop offset="100%" stop-color="#a01916" stop-opacity="0"/>
      </linearGradient></defs>
      <g class="chart-grid">${grid}</g>
      <path class="chart-area" d="${area}"/>
      <path class="chart-line" d="${line}"/>
      <line id="rev-guide" x1="0" y1="${padT}" x2="0" y2="${H - padB}" stroke="#cba24f" stroke-width="1" stroke-dasharray="3 3" style="opacity:0"/>
      <circle id="rev-cur" class="chart-dot" r="4" style="opacity:0"/>
      <g>${labels}</g>`;
  }
  function bindChartHover() {
    const wrap = el('.chart-wrap'), svg = el('#rev-chart'), tip = el('#rev-tip');
    if (!wrap) return;
    wrap.onmousemove = (e) => {
      if (!chartPts.length) return;
      const r = svg.getBoundingClientRect();
      const xr = (e.clientX - r.left) / r.width * 720;
      let best = chartPts[0], bd = Infinity;
      chartPts.forEach(p => { const d = Math.abs(p.x - xr); if (d < bd) { bd = d; best = p; } });
      const guide = el('#rev-guide'), cur = el('#rev-cur');
      guide.setAttribute('x1', best.x); guide.setAttribute('x2', best.x); guide.style.opacity = 1;
      cur.setAttribute('cx', best.x); cur.setAttribute('cy', best.y); cur.style.opacity = 1;
      tip.style.opacity = 1;
      tip.style.left = (best.x / 720 * r.width) + 'px';
      tip.style.top = (best.y / 220 * r.height) + 'px';
      tip.innerHTML = `${best.date.getDate()} ${MESI[best.date.getMonth()]} · <strong>${euro0(best.val)}</strong>`;
    };
    wrap.onmouseleave = () => { tip.style.opacity = 0; const g = el('#rev-guide'), c = el('#rev-cur'); if (g) g.style.opacity = 0; if (c) c.style.opacity = 0; };
  }

  function renderDonut() {
    const buckets = {};
    ORDERS.forEach(o => { if (ordStato(o) === 'annullato') return; o.items.forEach(it => { const w = wineById(it.id); const r = w.regione || '—'; buckets[r] = (buckets[r] || 0) + it.qty; }); });
    const entries = Object.entries(buckets).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((s, e) => s + e[1], 0) || 1;
    const C = 2 * Math.PI * 52; let off = 0;
    const rings = entries.map(([r, v]) => {
      const frac = v / total, len = frac * C;
      const seg = `<circle cx="65" cy="65" r="52" fill="none" stroke="${REGION_COLORS[r] || '#7a6850'}" stroke-width="16" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"/>`;
      off += len; return seg;
    }).join('');
    el('#donut').innerHTML = `<svg width="130" height="130" viewBox="0 0 130 130">${rings}</svg><div class="center"><span class="big">${total}</span><span class="small">bottiglie</span></div>`;
    el('#donut-legend').innerHTML = entries.map(([r, v]) => `<div class="li"><span class="sw" style="background:${REGION_COLORS[r] || '#7a6850'}"></span>${r}<span class="v">${v}</span></div>`).join('');
  }

  function renderTopWines() {
    const agg = {};
    ORDERS.forEach(o => { if (ordStato(o) === 'annullato') return; o.items.forEach(it => { agg[it.id] = agg[it.id] || { qty: 0, rev: 0 }; agg[it.id].qty += it.qty; agg[it.id].rev += lineTotal(it); }); });
    const rows = Object.entries(agg).map(([id, a]) => ({ w: wineById(id), ...a })).sort((a, b) => b.qty - a.qty).slice(0, 6);
    const max = Math.max(...rows.map(r => r.qty), 1);
    el('#top-wines').innerHTML = rows.map(r => `
      <div class="bar-row">
        <div class="bl"><span class="n">${r.w.nome} <span style="color:var(--fg-dim)">· ${r.w.cantina}</span></span><span class="v">${r.qty} btl · ${euro0(r.rev)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:0"></div></div>
      </div>`).join('');
    requestAnimationFrame(() => els('#top-wines .bar-fill').forEach((b, i) => b.style.width = (rows[i].qty / max * 100) + '%'));
  }

  function renderFeed() {
    const items = [];
    ORDERS.slice().sort((a, b) => new Date(b.data) - new Date(a.data)).slice(0, 4).forEach(o => {
      items.push({ t: o.data, k: 'ord', ic: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/>', html: `Nuovo ordine da <strong>${o.cliente}</strong> · ${euro0(ordTotal(o))}` });
    });
    const nuovoClub = CLUB.find(c => c.stato === 'nuovo');
    if (nuovoClub) items.push({ t: nuovoClub.dal, k: 'club', ic: '<path d="M12 2 15 8l6 .9-4.5 4.3 1 6L12 16.5 6.5 19.2l1-6L3 8.9 9 8z"/>', html: `<strong>${nuovoClub.nome}</strong> si è iscritto al Wine Club · piano ${nuovoClub.piano}` });
    const nextRes = RES.filter(r => r.stato === 'confermata' && new Date(r.data) > Date.now()).sort((a, b) => new Date(a.data) - new Date(b.data))[0];
    if (nextRes) items.push({ t: dAgo(0), future: nextRes.data, k: 'res', ic: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', html: `Prenotazione <strong>${nextRes.titolo}</strong> · ${nextRes.persone} pers. · ${relFuture(nextRes.data)}` });
    const low = allWines().filter(w => w.vetrina && w.stock <= 6).sort((a, b) => a.stock - b.stock)[0];
    if (low) items.push({ t: dAgo(0.04), k: 'stock', ic: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>', html: `Scorta bassa: <strong>${low.nome}</strong> · ${low.stock} bottiglie rimaste` });
    items.sort((a, b) => new Date(b.t) - new Date(a.t));
    el('#feed').innerHTML = items.slice(0, 6).map(i => `
      <div class="feed-item">
        <div class="feed-ico ${i.k}"><svg viewBox="0 0 24 24">${i.ic}</svg></div>
        <div class="feed-body"><div class="t">${i.html}</div><div class="when">${i.future ? relFuture(i.future) : relTime(i.t)}</div></div>
      </div>`).join('');
  }

  function statoPill(s) { const cls = s === 'annullato' ? 'annullato' : s; return `<span class="pill ${cls}">${STATI[s] || s}</span>`; }

  function renderRecentOrders() {
    const rows = ORDERS.slice().sort((a, b) => new Date(b.data) - new Date(a.data)).slice(0, 6);
    el('#recent-orders').innerHTML = `
      <thead><tr><th>Ordine</th><th>Cliente</th><th>Bottiglie</th><th class="right">Totale</th><th>Stato</th></tr></thead>
      <tbody>${rows.map(o => `
        <tr data-ord="${o.numero}" style="cursor:pointer">
          <td><span class="num cell-strong">${o.numero}</span><div class="cell-dim">${fmtDate(o.data)}</div></td>
          <td>${o.cliente}</td>
          <td class="num">${ordBottles(o)}</td>
          <td class="right num cell-strong">${euro0(ordTotal(o))}</td>
          <td>${statoPill(ordStato(o))}</td>
        </tr>`).join('')}</tbody>`;
    els('#recent-orders tr[data-ord]').forEach(tr => tr.onclick = () => openOrder(tr.dataset.ord));
  }

  function renderDashboard() {
    renderKpis(); renderRevChart(30); bindChartHover(); renderDonut(); renderTopWines(); renderFeed(); renderRecentOrders();
  }

  /* ============================================================
     ORDINI
     ============================================================ */
  let ordFilter = 'all', ordQ = '';
  function renderOrdStrip() {
    const active = ORDERS.filter(o => ordStato(o) !== 'annullato');
    const fatt = active.reduce((s, o) => s + ordTotal(o), 0);
    const nuovi = ORDERS.filter(o => ordStato(o) === 'nuovo').length;
    const prep = ORDERS.filter(o => ordStato(o) === 'preparazione').length;
    const medio = active.length ? fatt / active.length : 0;
    el('#ord-strip').innerHTML = `
      <div class="ms"><div class="l">Ordini totali</div><div class="v">${ORDERS.length}</div></div>
      <div class="ms"><div class="l">Da evadere</div><div class="v">${nuovi + prep} <small>${nuovi} nuovi</small></div></div>
      <div class="ms"><div class="l">Incasso totale</div><div class="v">${euro0(fatt)}</div></div>
      <div class="ms"><div class="l">Scontrino medio</div><div class="v">${euro0(medio)}</div></div>`;
  }
  function renderOrdTable() {
    let rows = ORDERS.slice().sort((a, b) => new Date(b.data) - new Date(a.data));
    if (ordFilter !== 'all') rows = rows.filter(o => ordStato(o) === ordFilter);
    if (ordQ) { const q = ordQ.toLowerCase(); rows = rows.filter(o => o.cliente.toLowerCase().includes(q) || o.numero.toLowerCase().includes(q)); }
    const chanLabel = { online: 'Online', telefono: 'Telefono', sala: 'In sala', b2b: 'B2B' };
    el('#ord-table').innerHTML = `
      <thead><tr><th>Ordine</th><th>Cliente</th><th>Canale</th><th>Bottiglie</th><th class="right">Totale</th><th>Stato</th></tr></thead>
      <tbody>${rows.length ? rows.map(o => `
        <tr data-ord="${o.numero}" style="cursor:pointer">
          <td><span class="num cell-strong">${o.numero}</span><div class="cell-dim">${fmtDateTime(o.data)}</div></td>
          <td>${o.cliente}<div class="cell-dim">${o.citta}</div></td>
          <td><span class="tag-chan">${chanLabel[o.canale] || o.canale}</span></td>
          <td class="num">${ordBottles(o)}</td>
          <td class="right num cell-strong">${euro0(ordTotal(o))}</td>
          <td>${statoPill(ordStato(o))}</td>
        </tr>`).join('') : '<tr><td colspan="6"><div class="empty">Nessun ordine trovato.</div></td></tr>'}</tbody>`;
    els('#ord-table tr[data-ord]').forEach(tr => tr.onclick = () => openOrder(tr.dataset.ord));
  }
  function openOrder(numero) {
    const o = ORDERS.find(x => x.numero === numero); if (!o) return;
    const chanLabel = { online: 'Online', telefono: 'Telefono', sala: 'In sala', b2b: 'B2B' };
    const lines = o.items.map(it => { const w = wineById(it.id); return `
      <div class="order-line"><div class="ll"><div class="n">${w.nome}</div><div class="c">${w.cantina} · ${it.qty} × ${euro(w.prezzo)}${it.qty >= 6 ? ' · <span style="color:var(--gold)">cartone −15%</span>' : ''}</div></div><div class="lr">${euro(lineTotal(it))}</div></div>`; }).join('');
    const cur = ordStato(o);
    const picks = ['nuovo', 'preparazione', 'spedito', 'consegnato', 'annullato'].map(s => `<button data-stato="${s}" class="${s === cur ? 'on' : ''}">${STATI[s]}</button>`).join('');
    openModal('Ordine ' + o.numero, fmtDateTime(o.data) + ' · ' + (chanLabel[o.canale] || o.canale), `
      <div class="dl">
        <div class="dl-row"><span class="k">Cliente</span><span class="v">${o.cliente}</span></div>
        <div class="dl-row"><span class="k">Email</span><span class="v">${o.email}</span></div>
        <div class="dl-row"><span class="k">Città</span><span class="v">${o.citta}</span></div>
      </div>
      <div class="order-lines">${lines}<div class="order-total"><span>Totale</span><span class="v">${euro(ordTotal(o))}</span></div></div>
      <div class="field"><label>Stato ordine — cambialo con un click</label><div class="status-pick" id="status-pick">${picks}</div></div>
    `, `<button class="btn btn-ghost" data-close>Chiudi</button><button class="btn btn-primary" data-print><svg viewBox="0 0 24 24"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/></svg>Stampa bolla</button>`);
    els('#status-pick button').forEach(b => b.onclick = () => {
      ordOv[o.numero] = b.dataset.stato; write(LS.ord, ordOv);
      els('#status-pick button').forEach(x => x.classList.toggle('on', x === b));
      toast('Stato aggiornato → ' + STATI[b.dataset.stato]);
      renderOrdStrip(); renderOrdTable(); el('#cnt-ordini').textContent = ORDERS.filter(x => ordStato(x) === 'nuovo').length;
    });
    el('[data-print]').onclick = () => toast('Bolla di spedizione generata (demo)');
  }
  function renderOrdini() {
    renderOrdStrip(); renderOrdTable();
    el('#ord-search').oninput = (e) => { ordQ = e.target.value; renderOrdTable(); };
    els('#ord-filters .fchip').forEach(c => c.onclick = () => { els('#ord-filters .fchip').forEach(x => x.classList.remove('active')); c.classList.add('active'); ordFilter = c.dataset.f; renderOrdTable(); });
  }

  /* ============================================================
     CATALOGO
     ============================================================ */
  let catFilter = 'all', catQ = '';
  function stockBadge(s) { const cls = s <= 0 ? 'stock-out' : (s <= 6 ? 'stock-low' : 'stock-ok'); return `<span class="stock-badge ${cls}">${s}</span>`; }
  function tipoLabel(t) { return ({ rosso: 'Rosso', bianco: 'Bianco', bollicine: 'Bollicine', dolce: 'Dolce' })[t] || t; }
  function renderCatTable() {
    let rows = allWines();
    if (catFilter === 'valtellina') rows = rows.filter(w => w.valtellina);
    if (catFilter === 'low') rows = rows.filter(w => w.stock <= 6);
    if (catQ) { const q = catQ.toLowerCase(); rows = rows.filter(w => w.nome.toLowerCase().includes(q) || w.cantina.toLowerCase().includes(q)); }
    el('#cat-table').innerHTML = `
      <thead><tr><th>Etichetta</th><th>Regione</th><th>Tipo</th><th class="right">Prezzo</th><th class="right">Giacenza</th><th>In vetrina</th></tr></thead>
      <tbody>${rows.length ? rows.map(w => `
        <tr>
          <td><div class="cell-wine" data-wine="${w.id}" style="cursor:pointer" title="Apri scheda"><div class="chip-img"></div><div class="meta"><div class="n">${w.nome}</div><div class="c">${w.cantina}${w.custom ? ' · <span style="color:var(--gold)">nuovo</span>' : ''}</div></div></div></td>
          <td>${w.regione}</td>
          <td>${tipoLabel(w.tipo)}</td>
          <td class="right"><span class="inline-edit"><span class="unit">€</span><input type="number" step="1" min="0" value="${w.prezzo}" data-edit="prezzo" data-id="${w.id}"></span></td>
          <td class="right"><span class="inline-edit"><input type="number" step="1" min="0" value="${w.stock}" data-edit="stock" data-id="${w.id}"></span></td>
          <td><button class="tgl ${w.vetrina ? 'on' : ''}" data-vetrina="${w.id}" aria-label="In vetrina"></button></td>
        </tr>`).join('') : '<tr><td colspan="6"><div class="empty">Nessun vino trovato.</div></td></tr>'}</tbody>`;
    els('#cat-table input[data-edit]').forEach(inp => {
      inp.onchange = () => {
        const id = inp.dataset.id, field = inp.dataset.edit, val = Math.max(0, Number(inp.value) || 0);
        catOv[id] = Object.assign({}, catOv[id], { [field]: val });
        if (newWines.find(w => w.id === id)) { const nw = newWines.find(w => w.id === id); nw[field] = val; write(LS.neww, newWines); }
        write(LS.cat, catOv);
        toast(field === 'prezzo' ? 'Prezzo aggiornato → € ' + val : 'Giacenza aggiornata → ' + val + ' btl');
        renderCatTable();
      };
      inp.onkeydown = (e) => { if (e.key === 'Enter') inp.blur(); };
    });
    els('#cat-table [data-vetrina]').forEach(btn => btn.onclick = () => {
      const id = btn.dataset.vetrina, w = wineById(id), now = !w.vetrina;
      catOv[id] = Object.assign({}, catOv[id], { vetrina: now });
      if (newWines.find(x => x.id === id)) { newWines.find(x => x.id === id).vetrina = now; write(LS.neww, newWines); }
      write(LS.cat, catOv);
      btn.classList.toggle('on', now);
      toast(now ? '“' + w.nome + '” è di nuovo in vetrina' : '“' + w.nome + '” tolto dalla vetrina');
    });
    els('#cat-table .cell-wine[data-wine]').forEach(c => c.onclick = () => openWine(c.dataset.wine));
  }
  function openWine(id) {
    const w = wineById(id);
    openModal(w.nome || 'Vino', 'Scheda etichetta · catalogo', `
      <div class="vw-head"><div class="vw-bottle"></div><div><div class="vt">${w.nome}</div><div class="vc">${w.cantina} · ${w.regione}</div></div></div>
      <div class="field"><label>Nome etichetta</label><input id="vw-nome" value="${(w.nome || '').replace(/"/g, '&quot;')}"></div>
      <div class="field"><label>Cantina / produttore</label><input id="vw-cantina" value="${(w.cantina || '').replace(/"/g, '&quot;')}"></div>
      <div class="field-row">
        <div class="field"><label>Regione</label><select id="vw-regione">${['Valtellina', 'Italia', 'Bollicine', 'Mondo'].map(r => `<option ${r === w.regione ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
        <div class="field"><label>Tipo</label><select id="vw-tipo">${[['rosso', 'Rosso'], ['bianco', 'Bianco'], ['bollicine', 'Bollicine'], ['dolce', 'Dolce']].map(t => `<option value="${t[0]}" ${t[0] === w.tipo ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Prezzo (€)</label><input id="vw-prezzo" type="number" min="0" value="${w.prezzo}"></div>
        <div class="field"><label>Giacenza (bottiglie)</label><input id="vw-stock" type="number" min="0" value="${w.stock}"></div>
      </div>
      <div class="field"><label>Descrizione</label><textarea id="vw-descr">${(w.descrizione || '').replace(/</g, '&lt;')}</textarea></div>
      <div class="dl-row" style="border:none;padding-top:6px"><span class="k">In vetrina sul sito</span><button class="tgl ${w.vetrina ? 'on' : ''}" id="vw-vetrina" aria-label="In vetrina"></button></div>
    `, `<button class="btn btn-ghost" data-close>Annulla</button><button class="btn btn-primary" id="vw-save"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>Salva modifiche</button>`);
    let vet = w.vetrina;
    el('#vw-vetrina').onclick = () => { vet = !vet; el('#vw-vetrina').classList.toggle('on', vet); };
    el('#vw-save').onclick = () => {
      const patch = {
        nome: el('#vw-nome').value.trim() || w.nome,
        cantina: el('#vw-cantina').value.trim(),
        regione: el('#vw-regione').value,
        tipo: el('#vw-tipo').value,
        prezzo: Math.max(0, Number(el('#vw-prezzo').value) || 0),
        stock: Math.max(0, Number(el('#vw-stock').value) || 0),
        descrizione: el('#vw-descr').value.trim(),
        vetrina: vet
      };
      if (w.custom) { Object.assign(newWines.find(x => x.id === id), patch); write(LS.neww, newWines); }
      else { catOv[id] = Object.assign({}, catOv[id], patch); write(LS.cat, catOv); }
      closeModal(); toast('Scheda salvata → ' + patch.nome); renderCatTable();
    };
  }
  function addWineModal() {
    openModal('Aggiungi un vino', 'Inseriscilo nel catalogo online', `
      <div class="field"><label>Nome etichetta</label><input id="nw-nome" placeholder="es. Sassella Riserva"></div>
      <div class="field"><label>Cantina / produttore</label><input id="nw-cantina" placeholder="es. Ar.Pe.Pe."></div>
      <div class="field-row">
        <div class="field"><label>Regione</label><select id="nw-regione"><option>Valtellina</option><option>Italia</option><option>Bollicine</option><option>Mondo</option></select></div>
        <div class="field"><label>Tipo</label><select id="nw-tipo"><option value="rosso">Rosso</option><option value="bianco">Bianco</option><option value="bollicine">Bollicine</option><option value="dolce">Dolce</option></select></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Prezzo (€)</label><input id="nw-prezzo" type="number" min="0" value="25"></div>
        <div class="field"><label>Giacenza (bottiglie)</label><input id="nw-stock" type="number" min="0" value="12"></div>
      </div>
    `, `<button class="btn btn-ghost" data-close>Annulla</button><button class="btn btn-primary" id="nw-save"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>Pubblica in catalogo</button>`);
    el('#nw-save').onclick = () => {
      const nome = el('#nw-nome').value.trim() || 'Nuovo vino';
      newWines.push({ id: 'custom-' + Date.now(), nome, cantina: el('#nw-cantina').value.trim() || '—', regione: el('#nw-regione').value, tipo: el('#nw-tipo').value, prezzo: Number(el('#nw-prezzo').value) || 0, stock: Number(el('#nw-stock').value) || 0, vetrina: true });
      write(LS.neww, newWines);
      closeModal(); toast('“' + nome + '” pubblicato nel catalogo'); el('#cnt-vini').textContent = allWines().length; renderCatTable();
    };
  }
  function renderCatalogo() {
    renderCatTable();
    el('#cat-search').oninput = (e) => { catQ = e.target.value; renderCatTable(); };
    els('#cat-filters .fchip').forEach(c => c.onclick = () => { els('#cat-filters .fchip').forEach(x => x.classList.remove('active')); c.classList.add('active'); catFilter = c.dataset.f; renderCatTable(); });
    el('#cat-add').onclick = addWineModal;
  }

  /* ============================================================
     PRENOTAZIONI
     ============================================================ */
  let prenFilter = 'all';
  function prenStato(s) { const map = { confermata: 'confermata', 'in attesa': 'attesa', annullata: 'annullato' }; const lbl = { confermata: 'Confermata', 'in attesa': 'In attesa', annullata: 'Annullata' }; return `<span class="pill ${map[s]}">${lbl[s]}</span>`; }
  const TIPO_RES = { degustazione: 'Degustazione', tavolo: 'Tavolo', evento: 'Evento' };
  function renderPrenStrip() {
    const up = RES.filter(r => r.stato !== 'annullata' && new Date(r.data) >= Date.now());
    const coperti = up.reduce((s, r) => s + r.persone, 0);
    const attesa = RES.filter(r => r.stato === 'in attesa').length;
    const incasso = up.filter(r => r.tipo !== 'tavolo').reduce((s, r) => s + r.prezzo * r.persone, 0);
    el('#pren-strip').innerHTML = `
      <div class="ms"><div class="l">In agenda</div><div class="v">${up.length}</div></div>
      <div class="ms"><div class="l">Coperti previsti</div><div class="v">${coperti}</div></div>
      <div class="ms"><div class="l">Da confermare</div><div class="v">${attesa}</div></div>
      <div class="ms"><div class="l">Incasso degustazioni</div><div class="v">${euro0(incasso)}</div></div>`;
  }
  function renderPrenTable() {
    let rows = RES.slice().sort((a, b) => new Date(a.data) - new Date(b.data));
    if (prenFilter !== 'all') rows = rows.filter(r => r.tipo === prenFilter);
    el('#pren-table').innerHTML = `
      <thead><tr><th>Quando</th><th>Prenotazione</th><th>A nome di</th><th>Persone</th><th>Stato</th></tr></thead>
      <tbody>${rows.map((r) => `
        <tr data-pren="${RES.indexOf(r)}" style="cursor:pointer">
          <td><span class="cell-strong">${relFuture(r.data)}</span><div class="cell-dim">${fmtDateTime(r.data)}</div></td>
          <td><span class="cell-strong">${r.titolo}</span><div class="cell-dim"><span class="tag-chan">${TIPO_RES[r.tipo]}</span>${r.prezzo ? ' · ' + euro0(r.prezzo) + '/pers' : ''}</div></td>
          <td>${r.nome}</td>
          <td class="num">${r.persone}</td>
          <td>${prenStato(r.stato)}</td>
        </tr>`).join('')}</tbody>`;
    els('#pren-table tr[data-pren]').forEach(tr => tr.onclick = () => openPren(Number(tr.dataset.pren)));
  }
  function renderPrenCalendar() {
    const WD = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
    el('#pren-cal-head').innerHTML = WD.map(d => `<div>${d}</div>`).join('');
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const dow = (start.getDay() + 6) % 7; start.setDate(start.getDate() - dow); // lunedì di questa settimana
    const todayKey = new Date().toISOString().slice(0, 10);
    const curMonth = new Date().getMonth();
    let html = '';
    for (let i = 0; i < 28; i++) {
      const d = new Date(start.getTime() + i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const dayRes = RES.map((r, idx) => ({ r, idx })).filter(x => new Date(x.r.data).toISOString().slice(0, 10) === key)
        .sort((a, b) => new Date(a.r.data) - new Date(b.r.data));
      const chips = dayRes.slice(0, 3).map(x => `<button class="cal-chip ${x.r.tipo}${x.r.stato === 'annullata' ? ' off' : ''}" data-pren="${x.idx}" title="${x.r.titolo} · ${x.r.nome}">${new Date(x.r.data).getHours()}:${String(new Date(x.r.data).getMinutes()).padStart(2, '0')} ${x.r.nome.split(' ')[0]}</button>`).join('');
      const more = dayRes.length > 3 ? `<div class="cal-more">+${dayRes.length - 3} altri</div>` : '';
      html += `<div class="cal-day${d.getMonth() !== curMonth ? ' dim' : ''}${key === todayKey ? ' today' : ''}"><div class="dn">${d.getDate()}</div>${chips}${more}</div>`;
    }
    el('#pren-calendar').innerHTML = html;
    els('#pren-calendar .cal-chip').forEach(c => c.onclick = () => openPren(Number(c.dataset.pren)));
  }
  function openPren(idx) {
    const r = RES[idx]; if (!r) return;
    openModal(r.titolo, TIPO_RES[r.tipo] + ' · ' + fmtDateTime(r.data), `
      <div class="dl">
        <div class="dl-row"><span class="k">A nome di</span><span class="v">${r.nome}</span></div>
        <div class="dl-row"><span class="k">Persone</span><span class="v">${r.persone}</span></div>
        <div class="dl-row"><span class="k">Quando</span><span class="v">${relFuture(r.data)} · ${fmtDateTime(r.data)}</span></div>
        ${r.prezzo ? `<div class="dl-row"><span class="k">Quota</span><span class="v">${euro0(r.prezzo)}/pers · tot ${euro0(r.prezzo * r.persone)}</span></div>` : ''}
        <div class="dl-row"><span class="k">Stato</span><span class="v">${prenStato(r.stato)}</span></div>
      </div>
      ${r.note ? `<div class="field" style="margin-top:16px"><label>Nota</label><div style="color:var(--fg-muted);font-size:13px;line-height:1.6">${r.note}</div></div>` : ''}
    `, `<button class="btn btn-ghost" data-close>Chiudi</button>${r.stato !== 'confermata' ? '<button class="btn btn-primary" id="pren-ok"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>Conferma</button>' : '<button class="btn btn-ghost" id="pren-msg"><svg viewBox="0 0 24 24"><path d="M4 4h16v12H5.17L4 17.17z"/></svg>Invia promemoria</button>'}`);
    const ok = el('#pren-ok'); if (ok) ok.onclick = () => { r.stato = 'confermata'; closeModal(); toast('Prenotazione confermata'); renderPrenStrip(); renderPrenTable(); el('#cnt-pren').textContent = RES.filter(x => x.stato === 'in attesa').length; };
    const msg = el('#pren-msg'); if (msg) msg.onclick = () => { closeModal(); toast('Promemoria inviato a ' + r.nome + ' (demo)'); };
  }
  function renderPrenotazioni() {
    renderPrenStrip(); renderPrenTable(); renderPrenCalendar();
    els('#pren-filters .fchip').forEach(c => c.onclick = () => { els('#pren-filters .fchip').forEach(x => x.classList.remove('active')); c.classList.add('active'); prenFilter = c.dataset.f; renderPrenTable(); });
    els('#pren-view-seg button').forEach(b => b.onclick = () => {
      els('#pren-view-seg button').forEach(x => x.classList.toggle('active', x === b));
      const cal = b.dataset.pv === 'calendario';
      el('#pren-list-wrap').style.display = cal ? 'none' : '';
      el('#pren-cal-wrap').style.display = cal ? '' : 'none';
      if (cal) renderPrenCalendar();
    });
  }

  /* ============================================================
     CLIENTI
     ============================================================ */
  let cliFilter = 'all', cliQ = '';
  function renderCliStrip() {
    const tot = CUSTOMERS.length;
    const club = CUSTOMERS.filter(c => c.club).length;
    const speso = CUSTOMERS.reduce((s, c) => s + custStats(c.nome).speso, 0);
    const ltv = tot ? speso / tot : 0;
    el('#cli-strip').innerHTML = `
      <div class="ms"><div class="l">Clienti</div><div class="v">${tot}</div></div>
      <div class="ms"><div class="l">Iscritti al Club</div><div class="v">${club}</div></div>
      <div class="ms"><div class="l">Speso totale</div><div class="v">${euro0(speso)}</div></div>
      <div class="ms"><div class="l">Valore medio cliente</div><div class="v">${euro0(ltv)}</div></div>`;
  }
  function renderCliTable() {
    let rows = CUSTOMERS.map(c => ({ c, s: custStats(c.nome) }));
    if (cliFilter === 'club') rows = rows.filter(r => r.c.club);
    if (cliFilter === 'top') rows = rows.filter(r => r.s.speso > 0).sort((a, b) => b.s.speso - a.s.speso);
    else rows.sort((a, b) => b.s.speso - a.s.speso);
    if (cliQ) { const q = cliQ.toLowerCase(); rows = rows.filter(r => (r.c.nome + ' ' + r.c.citta + ' ' + r.c.email).toLowerCase().includes(q)); }
    el('#cli-table').innerHTML = `
      <thead><tr><th>Cliente</th><th>Città</th><th>Ordini</th><th class="right">Speso</th><th>Wine Club</th><th>Ultimo acquisto</th></tr></thead>
      <tbody>${rows.length ? rows.map(({ c, s }) => `
        <tr data-cli="${c.nome}" style="cursor:pointer">
          <td><span class="avatar-sm">${initials(c.nome)}</span><span class="cell-strong">${c.nome}</span><div class="cell-dim" style="margin-left:39px">${c.email}</div></td>
          <td>${c.citta}</td>
          <td class="num">${s.ordini}</td>
          <td class="right num cell-strong">${euro0(s.speso)}</td>
          <td>${c.club ? '<span class="tag-club">' + c.club + '</span>' : '<span class="cell-dim">—</span>'}</td>
          <td>${s.ultimo ? fmtDate(s.ultimo) : '<span class="cell-dim">—</span>'}</td>
        </tr>`).join('') : '<tr><td colspan="6"><div class="empty">Nessun cliente trovato.</div></td></tr>'}</tbody>`;
    els('#cli-table tr[data-cli]').forEach(tr => tr.onclick = () => openCli(tr.dataset.cli));
  }
  function openCli(name) {
    const c = CUSTOMERS.find(x => x.nome === name); if (!c) return;
    const s = custStats(name);
    const orders = ORDERS.filter(o => o.cliente === name && ordStato(o) !== 'annullato').sort((a, b) => new Date(b.data) - new Date(a.data));
    const hist = orders.length ? orders.map(o => `<div class="order-line"><div class="ll"><div class="n">${o.numero}</div><div class="c">${fmtDate(o.data)} · ${ordBottles(o)} btl</div></div><div class="lr">${euro0(ordTotal(o))}</div></div>`).join('') : '<div class="cell-dim">Nessun acquisto registrato.</div>';
    openModal(c.nome, c.citta + ' · cliente dal ' + fmtDate(c.dal), `
      <div class="dl">
        <div class="dl-row"><span class="k">Email</span><span class="v">${c.email}</span></div>
        <div class="dl-row"><span class="k">Telefono</span><span class="v">${c.tel}</span></div>
        <div class="dl-row"><span class="k">Ordini</span><span class="v">${s.ordini} · ${s.bottiglie} bottiglie</span></div>
        <div class="dl-row"><span class="k">Speso totale</span><span class="v" style="color:var(--gold)">${euro0(s.speso)}</span></div>
        <div class="dl-row"><span class="k">Predilige</span><span class="v">${c.regione}</span></div>
        <div class="dl-row"><span class="k">Wine Club</span><span class="v">${c.club ? c.club : '—'}</span></div>
      </div>
      ${c.note ? `<div class="field" style="margin-top:16px"><label>Note</label><div style="color:var(--fg-muted);font-size:13px;line-height:1.6">${c.note}</div></div>` : ''}
      <div class="field" style="margin-top:8px"><label>Storico acquisti</label><div class="order-lines" style="margin-top:4px">${hist}</div></div>
    `, `<button class="btn btn-ghost" data-close>Chiudi</button><button class="btn btn-primary" id="cli-mail"><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="m4 6 8 6 8-6"/></svg>Scrivi al cliente</button>`);
    el('#cli-mail').onclick = () => { closeModal(); toast('Email aperta verso ' + c.nome + ' (demo)'); };
  }
  function renderClienti() {
    renderCliStrip(); renderCliTable();
    el('#cli-search').oninput = (e) => { cliQ = e.target.value; renderCliTable(); };
    els('#cli-filters .fchip').forEach(c => c.onclick = () => { els('#cli-filters .fchip').forEach(x => x.classList.remove('active')); c.classList.add('active'); cliFilter = c.dataset.f; renderCliTable(); });
  }

  /* ============================================================
     WINE CLUB
     ============================================================ */
  function clubMRR() { return CLUB.filter(c => c.stato !== 'in pausa').reduce((s, c) => s + (PIANI[c.piano] || 0), 0); }
  function renderClubStrip() {
    const attivi = CLUB.filter(c => c.stato !== 'in pausa').length;
    const mrr = clubMRR();
    const nuovi = CLUB.filter(c => c.stato === 'nuovo').length;
    el('#club-strip').innerHTML = `
      <div class="ms"><div class="l">Abbonati attivi</div><div class="v">${attivi}</div></div>
      <div class="ms"><div class="l">Nuovi questo mese</div><div class="v">${nuovi}</div></div>
      <div class="ms"><div class="l">Incasso ricorrente</div><div class="v">${euro0(mrr)}<small>/mese</small></div></div>
      <div class="ms"><div class="l">Proiezione annua</div><div class="v">${euro0(mrr * 12)}</div></div>`;
  }
  function clubPill(s) { const map = { attivo: 'attivo', nuovo: 'nuovo-club', 'in pausa': 'pausa' }; const lbl = { attivo: 'Attivo', nuovo: 'Nuovo', 'in pausa': 'In pausa' }; return `<span class="pill ${map[s]}">${lbl[s]}</span>`; }
  function renderClubTable() {
    el('#club-table').innerHTML = `
      <thead><tr><th>Abbonato</th><th>Piano</th><th class="right">€/mese</th><th>Prossima spedizione</th><th>Stato</th></tr></thead>
      <tbody>${CLUB.map(c => `
        <tr>
          <td><span class="avatar-sm">${initials(c.nome)}</span><span class="cell-strong">${c.nome}</span></td>
          <td><span class="tag-club">${c.piano}</span></td>
          <td class="right num">${euro0(PIANI[c.piano] || 0)}</td>
          <td>${c.prossima ? relFuture(c.prossima) : '<span class="cell-dim">—</span>'}</td>
          <td>${clubPill(c.stato)}</td>
        </tr>`).join('')}</tbody>`;
  }
  function renderClubBars() {
    const byPlan = {};
    CLUB.filter(c => c.stato !== 'in pausa').forEach(c => byPlan[c.piano] = (byPlan[c.piano] || 0) + 1);
    const order = ['Collezionista', 'Intenditore', 'Esploratore'];
    const max = Math.max(...Object.values(byPlan), 1);
    el('#club-bars').innerHTML = order.filter(p => byPlan[p]).map(p => `
      <div class="bar-row"><div class="bl"><span class="n">${p} <span style="color:var(--fg-dim)">· ${euro0(PIANI[p])}/mese</span></span><span class="v">${byPlan[p]} abb.</span></div><div class="bar-track"><div class="bar-fill" style="width:0"></div></div></div>`).join('');
    requestAnimationFrame(() => els('#club-bars .bar-fill').forEach((b, i) => b.style.width = (byPlan[order.filter(p => byPlan[p])[i]] / max * 100) + '%'));
    const mrr = clubMRR();
    el('#club-mrr').textContent = euro0(mrr) + ' /mese';
    el('#club-arr').textContent = euro0(mrr * 12);
    const next = CLUB.filter(c => c.prossima).map(c => c.prossima).sort()[0];
    el('#club-next').textContent = next ? relFuture(next) : '—';
  }
  function renderWineclub() { renderClubStrip(); renderClubTable(); renderClubBars(); }

  /* ============================================================
     MAGAZINE
     ============================================================ */
  function renderMagazine() {
    el('#mag-table').innerHTML = `
      <thead><tr><th>Articolo</th><th>Categoria</th><th>Pubblicato</th><th class="right">Letture</th><th>Stato</th><th></th></tr></thead>
      <tbody>${MAG.map(m => `
        <tr>
          <td><span class="cell-strong">${m.titolo}</span><div class="cell-dim">/magazine/${m.file}</div></td>
          <td>${m.cat}</td>
          <td>${fmtDate(m.data)}</td>
          <td class="right num">${m.views ? m.views.toLocaleString('it-IT') : '—'}</td>
          <td>${m.stato === 'pubblicato' ? '<span class="pill attivo">Pubblicato</span>' : '<span class="pill attesa">Bozza</span>'}</td>
          <td class="right"><a class="btn btn-ghost btn-sm" href="magazine/${m.file}" target="_blank">Apri</a></td>
        </tr>`).join('')}</tbody>`;
    el('#mag-add').onclick = () => toast('Nuova bozza creata (demo) — scrivi e pubblica quando vuoi');
  }

  /* ============================================================
     INIT / WIRING
     ============================================================ */
  function setBadges() {
    el('#cnt-ordini').textContent = ORDERS.filter(o => ordStato(o) === 'nuovo').length;
    el('#cnt-vini').textContent = allWines().length;
    el('#cnt-pren').textContent = RES.filter(r => r.stato === 'in attesa').length;
    el('#cnt-cli').textContent = CUSTOMERS.length;
    el('#cnt-club').textContent = CLUB.filter(c => c.stato !== 'in pausa').length;
  }

  function boot() {
    setBadges();
    refreshBellDot();
    showView('dashboard');
  }

  // sidebar nav
  els('.side-link').forEach(l => l.addEventListener('click', (e) => { if (l.dataset.view) { e.preventDefault(); showView(l.dataset.view); } }));
  // goto buttons
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-goto]'); if (g) showView(g.dataset.goto);
    if (e.target.closest('[data-close]')) closeModal();
    const cc = e.target.closest('[data-close-coach]'); if (cc) { const c = el('#' + cc.dataset.closeCoach); if (c) c.style.display = 'none'; }
    if (e.target.closest('[data-save]')) toast('Impostazioni salvate');
  });
  // modal close
  el('#modal-close').addEventListener('click', closeModal);
  el('#modal-bg').addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  // mobile sidebar
  el('#menu-btn').addEventListener('click', () => { el('#side').classList.add('open'); el('#scrim').classList.add('show'); });
  el('#scrim').addEventListener('click', () => { el('#side').classList.remove('open'); el('#scrim').classList.remove('show'); });
  // notifiche
  let notifCleared = false;
  function buildNotifs() {
    const list = [];
    ORDERS.filter(o => ordStato(o) === 'nuovo').slice(0, 4).forEach(o => list.push({ k: 'ord', t: o.data, html: `Nuovo ordine da <strong>${o.cliente}</strong> · ${euro0(ordTotal(o))}`, view: 'ordini', ic: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/>' }));
    allWines().filter(w => w.vetrina && w.stock <= 6).sort((a, b) => a.stock - b.stock).slice(0, 3).forEach(w => list.push({ k: 'stock', t: dAgo(0.05), html: `Scorta bassa: <strong>${w.nome}</strong> · ${w.stock} bottiglie`, view: 'catalogo', ic: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>' }));
    RES.filter(r => r.stato === 'in attesa').forEach(r => list.push({ k: 'res', t: dAgo(0.1), future: r.data, html: `Da confermare: <strong>${r.titolo}</strong> · ${r.nome}`, view: 'prenotazioni', ic: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>' }));
    CLUB.filter(c => c.stato === 'nuovo').forEach(c => list.push({ k: 'club', t: c.dal, html: `Nuovo iscritto Wine Club: <strong>${c.nome}</strong> · ${c.piano}`, view: 'wineclub', ic: '<path d="M12 2 15 8l6 .9-4.5 4.3 1 6L12 16.5 6.5 19.2l1-6L3 8.9 9 8z"/>' }));
    list.sort((a, b) => new Date(b.t) - new Date(a.t));
    return list;
  }
  function renderNotifs() {
    const list = buildNotifs();
    el('#notif-list').innerHTML = list.length ? list.map(n => `
      <div class="notif-item" data-view="${n.view}">
        <div class="ni ${n.k}"><svg viewBox="0 0 24 24">${n.ic}</svg></div>
        <div class="nb"><div class="t">${n.html}</div><div class="w">${n.future ? relFuture(n.future) : relTime(n.t)}</div></div>
        ${notifCleared ? '' : '<span class="unread"></span>'}
      </div>`).join('') : '<div class="notif-empty">Nessuna notifica nuova.</div>';
    els('#notif-list .notif-item').forEach(it => it.onclick = () => { el('#notif-panel').classList.remove('show'); showView(it.dataset.view); });
  }
  function refreshBellDot() { const d = el('#bell-dot'); if (d) d.style.display = (buildNotifs().length && !notifCleared) ? '' : 'none'; }
  el('#bell').addEventListener('click', (e) => {
    e.stopPropagation();
    const p = el('#notif-panel'); const willShow = !p.classList.contains('show');
    p.classList.toggle('show', willShow); if (willShow) renderNotifs();
  });
  el('#notif-clear').addEventListener('click', () => { notifCleared = true; refreshBellDot(); renderNotifs(); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.notif-wrap')) el('#notif-panel').classList.remove('show'); });

  // export CSV
  function downloadCSV(filename, rows) {
    const csv = rows.map(r => r.map(c => { const s = String(c == null ? '' : c); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(';')).join('\r\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 100);
  }
  el('#ord-export').addEventListener('click', () => {
    const rows = [['Numero', 'Data', 'Cliente', 'Città', 'Canale', 'Bottiglie', 'Totale €', 'Stato']];
    ORDERS.forEach(o => rows.push([o.numero, fmtDateTime(o.data), o.cliente, o.citta, o.canale, ordBottles(o), ordTotal(o).toFixed(2), STATI[ordStato(o)] || ordStato(o)]));
    downloadCSV('ordini-peter-foodwine.csv', rows); toast('Esportati ' + ORDERS.length + ' ordini in CSV');
  });
  el('#cli-export').addEventListener('click', () => {
    const rows = [['Nome', 'Email', 'Telefono', 'Città', 'Ordini', 'Speso €', 'Wine Club', 'Ultimo acquisto']];
    CUSTOMERS.forEach(c => { const s = custStats(c.nome); rows.push([c.nome, c.email, c.tel, c.citta, s.ordini, s.speso.toFixed(2), c.club || '', s.ultimo ? fmtDate(s.ultimo) : '']); });
    downloadCSV('clienti-peter-foodwine.csv', rows); toast('Esportati ' + CUSTOMERS.length + ' clienti in CSV');
  });
  // global search → jump to best section
  el('#top-search').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const q = e.target.value.toLowerCase().trim(); if (!q) return;
    if (allWines().some(w => (w.nome + w.cantina).toLowerCase().includes(q))) { catQ = q; showView('catalogo'); const s = el('#cat-search'); if (s) s.value = q; renderCatTable(); }
    else if (CUSTOMERS.some(c => c.nome.toLowerCase().includes(q))) { cliQ = q; showView('clienti'); const s = el('#cli-search'); if (s) s.value = q; renderCliTable(); }
    else if (ORDERS.some(o => (o.cliente + o.numero).toLowerCase().includes(q))) { ordQ = q; showView('ordini'); const s = el('#ord-search'); if (s) s.value = q; renderOrdTable(); }
    else toast('Nessun risultato per “' + e.target.value + '”');
  });
  // revenue range
  els('#rev-seg button').forEach(b => b.addEventListener('click', () => { els('#rev-seg button').forEach(x => x.classList.remove('active')); b.classList.add('active'); el('#rev-sub').textContent = 'ultimi ' + b.dataset.range + ' giorni'; renderRevChart(Number(b.dataset.range)); bindChartHover(); }));

  // auto-login se la sessione è già attiva (tutte le const ora inizializzate)
  if (read(LS.auth, 0)) enter();

})();
