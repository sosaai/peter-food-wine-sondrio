/* ============================================================
   PETER FOOD WINE & BAR — Gestionale (demo CRM)
   Dati dimostrativi: ordini, clienti, prenotazioni, wine club.
   Generati relativi alla data odierna così la dashboard è
   sempre "fresca" durante la presentazione.
   Nessun dato reale di clienti — solo esempi per il pitch.
   ============================================================ */

(function () {
  'use strict';

  const DAY = 86400000;
  const now = new Date();
  const iso = (d) => d.toISOString();
  const daysAgo = (n, h = 10, m = 0) => {
    const d = new Date(now.getTime() - n * DAY);
    d.setHours(h, m, 0, 0);
    return iso(d);
  };
  const daysAhead = (n, h = 19, m = 30) => {
    const d = new Date(now.getTime() + n * DAY);
    d.setHours(h, m, 0, 0);
    return iso(d);
  };

  let _ord = 1042; // contatore progressivo numeri ordine
  const num = () => 'PFW-' + (++_ord);

  /* -------------------- ORDINI --------------------
     items: [{id (matcha PETER_VINI), qty}] — prezzo risolto da shop data */
  const orders = [
    { numero: num(), data: daysAgo(0, 9, 12),  cliente: 'Marco Bertolini',   email: 'm.bertolini@gmail.com',      citta: 'Sondrio',  canale: 'online',   stato: 'nuovo',
      items: [{ id: 'arpepe-stella-retica', qty: 2 }, { id: 'ferrari-maximum-brut', qty: 1 }] },
    { numero: num(), data: daysAgo(0, 11, 5),  cliente: 'Giulia Pedrini',    email: 'giulia.pedrini@outlook.it',  citta: 'Morbegno', canale: 'online',   stato: 'nuovo',
      items: [{ id: 'dirupi-grumello', qty: 6 }] },
    { numero: num(), data: daysAgo(0, 14, 40), cliente: 'Ristorante Al Tempio', email: 'ordini@altempio.it',      citta: 'Tirano',   canale: 'b2b',      stato: 'nuovo',
      items: [{ id: 'mamete-opera', qty: 12 }, { id: 'sandro-fay-rosso-tre', qty: 12 }, { id: 'plozza-sassella-numero-uno', qty: 6 }] },
    { numero: num(), data: daysAgo(1, 10, 20), cliente: 'Andrea Moretti',     email: 'andrea.moretti87@gmail.com', citta: 'Milano',   canale: 'online',   stato: 'preparazione',
      items: [{ id: 'gaja-barbaresco', qty: 1 }, { id: 'arpepe-rocce-rosse', qty: 1 }] },
    { numero: num(), data: daysAgo(1, 16, 8),  cliente: 'Chiara Fanchi',      email: 'chiarafanchi@libero.it',     citta: 'Tirano',   canale: 'telefono', stato: 'preparazione',
      items: [{ id: 'nino-negri-inferno-carlo', qty: 3 }, { id: 'santadi-vermentino', qty: 2 }] },
    { numero: num(), data: daysAgo(2, 12, 0),  cliente: 'Stefano Gianoli',    email: 's.gianoli@gmail.com',        citta: 'Chiavenna', canale: 'online',  stato: 'preparazione',
      items: [{ id: 'ferrari-perle', qty: 2 }, { id: 'bellavista-alma-cuvee', qty: 1 }] },
    { numero: num(), data: daysAgo(2, 18, 30), cliente: 'Federica Rossi',     email: 'fede.rossi@gmail.com',       citta: 'Sondrio',  canale: 'sala',     stato: 'spedito',
      items: [{ id: 'allegrini-amarone', qty: 1 }, { id: 'santadi-vermentino', qty: 1 }] },
    { numero: num(), data: daysAgo(3, 9, 50),  cliente: 'Luca Bonomi',        email: 'luca.bonomi@fastwebnet.it',  citta: 'Lecco',    canale: 'online',   stato: 'spedito',
      items: [{ id: 'masi-costasera-amarone', qty: 2 }, { id: 'maculan-torcolato', qty: 1 }] },
    { numero: num(), data: daysAgo(4, 13, 15), cliente: 'Elena Trabucchi',    email: 'elena.trab@gmail.com',       citta: 'Teglio',   canale: 'online',   stato: 'spedito',
      items: [{ id: 'rainoldi-sassella', qty: 3 }] },
    { numero: num(), data: daysAgo(4, 17, 0),  cliente: 'Hotel della Posta',  email: 'cantina@hoteldellaposta.it', citta: 'Sondrio',  canale: 'b2b',      stato: 'consegnato',
      items: [{ id: 'ferrari-maximum-brut', qty: 18 }, { id: 'mamete-sommarovina', qty: 12 }] },
    { numero: num(), data: daysAgo(5, 11, 30), cliente: 'Paolo Negrini',      email: 'paolonegrini@gmail.com',     citta: 'Como',     canale: 'online',   stato: 'consegnato',
      items: [{ id: 'nino-negri-5-stelle', qty: 2 }] },
    { numero: num(), data: daysAgo(6, 10, 10), cliente: 'Martina Spini',      email: 'martina.spini@gmail.com',    citta: 'Bormio',   canale: 'online',   stato: 'consegnato',
      items: [{ id: 'plozza-sassella-numero-uno', qty: 6 }, { id: 'ferrari-rose', qty: 2 }] },
    { numero: num(), data: daysAgo(7, 15, 45), cliente: 'Davide Corti',       email: 'd.corti@gmail.com',          citta: 'Milano',   canale: 'online',   stato: 'consegnato',
      items: [{ id: 'antinori-tignanello', qty: 1 }, { id: 'gaja-gaia-rey', qty: 1 }] },
    { numero: num(), data: daysAgo(8, 9, 0),   cliente: 'Sara Fascendini',    email: 'sara.fasce@gmail.com',       citta: 'Sondrio',  canale: 'telefono', stato: 'consegnato',
      items: [{ id: 'sandro-fay-costa-bassa', qty: 4 }] },
    { numero: num(), data: daysAgo(9, 12, 20), cliente: 'Roberto Maffezzini', email: 'r.maffezzini@gmail.com',     citta: 'Berbenno', canale: 'online',   stato: 'consegnato',
      items: [{ id: 'dirupi-sforzato', qty: 2 }, { id: 'mamete-corte-di-cama', qty: 1 }] },
    { numero: num(), data: daysAgo(11, 14, 0), cliente: 'Alessia Del Curto',  email: 'alessia.delcurto@gmail.com', citta: 'Tresivio', canale: 'online',   stato: 'consegnato',
      items: [{ id: 'arpepe-rosso-valtellina', qty: 6 }] },
    { numero: num(), data: daysAgo(13, 16, 30),cliente: 'Enoteca Da Vittorio',email: 'acquisti@davittorio.it',     citta: 'Bergamo',  canale: 'b2b',      stato: 'consegnato',
      items: [{ id: 'arpepe-stella-retica', qty: 12 }, { id: 'nino-negri-ca-guicciardi', qty: 6 }] },
    { numero: num(), data: daysAgo(15, 10, 0), cliente: 'Marco Bertolini',    email: 'm.bertolini@gmail.com',      citta: 'Sondrio',  canale: 'online',   stato: 'consegnato',
      items: [{ id: 'krug-grande-cuvee', qty: 1 }] },
    { numero: num(), data: daysAgo(18, 11, 0), cliente: 'Giulia Pedrini',     email: 'giulia.pedrini@outlook.it',  citta: 'Morbegno', canale: 'online',   stato: 'consegnato',
      items: [{ id: 'jermann-vintage-tunina', qty: 2 }, { id: 'la-scolca-gavi-nera', qty: 1 }] },
    { numero: num(), data: daysAgo(21, 17, 20),cliente: 'Paolo Negrini',      email: 'paolonegrini@gmail.com',     citta: 'Como',     canale: 'online',   stato: 'consegnato',
      items: [{ id: 'biondi-santi-brunello', qty: 1 }] },
    { numero: num(), data: daysAgo(24, 9, 40), cliente: 'Davide Corti',       email: 'd.corti@gmail.com',          citta: 'Milano',   canale: 'online',   stato: 'consegnato',
      items: [{ id: 'bollinger-special-cuvee', qty: 2 }, { id: 'pol-roger-brut', qty: 1 }] },
    { numero: num(), data: daysAgo(27, 13, 0), cliente: 'Stefano Gianoli',    email: 's.gianoli@gmail.com',        citta: 'Chiavenna',canale: 'online',   stato: 'consegnato',
      items: [{ id: 'mamete-sforzato-albareda', qty: 2 }] },
    { numero: num(), data: daysAgo(2, 19, 50), cliente: 'Cliente al banco',   email: '—',                          citta: 'Sondrio',  canale: 'sala',     stato: 'annullato',
      items: [{ id: 'sandeman-porto', qty: 1 }] }
  ];

  /* -------------------- CLIENTI (CRM) --------------------
     totaleSpeso/ordini calcolati lato gestione.js dagli ordini reali quando combaciano,
     ma teniamo qui i campi anagrafici + note + tier club. */
  const customers = [
    { nome: 'Marco Bertolini',   email: 'm.bertolini@gmail.com',      tel: '+39 339 221 4456', citta: 'Sondrio',   regione: 'Valtellina', club: 'Collezionista', dal: daysAgo(420), note: 'Ama i Nebbiolo di montagna e le grandi bollicine. Compra spesso magnum.' },
    { nome: 'Giulia Pedrini',    email: 'giulia.pedrini@outlook.it',  tel: '+39 347 882 1190', citta: 'Morbegno',  regione: 'Valtellina', club: 'Intenditore',   dal: daysAgo(300), note: 'Predilige bianchi e bollicine. Regali aziendali a dicembre.' },
    { nome: 'Andrea Moretti',    email: 'andrea.moretti87@gmail.com', tel: '+39 333 410 7782', citta: 'Milano',    regione: 'Italia',     club: '',              dal: daysAgo(95),  note: 'Cliente alto-spendente, cerca etichette da collezione.' },
    { nome: 'Chiara Fanchi',     email: 'chiarafanchi@libero.it',     tel: '+39 340 556 9921', citta: 'Tirano',    regione: 'Valtellina', club: 'Esploratore',   dal: daysAgo(140), note: 'Iscritta dopo una degustazione "Valtellina in 6 calici".' },
    { nome: 'Stefano Gianoli',   email: 's.gianoli@gmail.com',        tel: '+39 348 771 3320', citta: 'Chiavenna', regione: 'Valtellina', club: 'Intenditore',   dal: daysAgo(260), note: 'Appassionato di Sforzato. Preferisce ritiro in sede.' },
    { nome: 'Federica Rossi',    email: 'fede.rossi@gmail.com',       tel: '+39 392 118 4477', citta: 'Sondrio',   regione: 'Italia',     club: '',              dal: daysAgo(60),  note: 'Conosciuta in sala durante un aperitivo.' },
    { nome: 'Luca Bonomi',       email: 'luca.bonomi@fastwebnet.it',  tel: '+39 335 990 2231', citta: 'Lecco',     regione: 'Italia',     club: 'Esploratore',   dal: daysAgo(110), note: 'Ama gli Amarone e i passiti.' },
    { nome: 'Elena Trabucchi',   email: 'elena.trab@gmail.com',       tel: '+39 346 220 1145', citta: 'Teglio',    regione: 'Valtellina', club: '',              dal: daysAgo(45),  note: '' },
    { nome: 'Paolo Negrini',     email: 'paolonegrini@gmail.com',     tel: '+39 333 776 5512', citta: 'Como',      regione: 'Italia',     club: 'Collezionista', dal: daysAgo(510), note: 'Top client. Brunello, Barolo, grandi annate. Avvisare sempre per le rarità.' },
    { nome: 'Martina Spini',     email: 'martina.spini@gmail.com',    tel: '+39 349 008 7741', citta: 'Bormio',    regione: 'Valtellina', club: '',              dal: daysAgo(70),  note: '' },
    { nome: 'Davide Corti',      email: 'd.corti@gmail.com',          tel: '+39 338 552 9080', citta: 'Milano',    regione: 'Mondo',      club: 'Intenditore',   dal: daysAgo(220), note: 'Champagne e Borgogna. Cliente abituale online.' },
    { nome: 'Sara Fascendini',   email: 'sara.fasce@gmail.com',       tel: '+39 340 119 3367', citta: 'Sondrio',   regione: 'Valtellina', club: '',              dal: daysAgo(33),  note: 'Preferisce essere chiamata, non legge molto le email.' },
    { nome: 'Roberto Maffezzini',email: 'r.maffezzini@gmail.com',     tel: '+39 333 221 8890', citta: 'Berbenno',  regione: 'Valtellina', club: 'Esploratore',   dal: daysAgo(180), note: '' },
    { nome: 'Alessia Del Curto', email: 'alessia.delcurto@gmail.com', tel: '+39 347 660 1123', citta: 'Tresivio',  regione: 'Valtellina', club: '',              dal: daysAgo(52),  note: 'Comprato un cartone di Rosso di Valtellina per matrimonio.' }
  ];

  /* -------------------- PRENOTAZIONI --------------------
     tipo: degustazione | tavolo | evento */
  const reservations = [
    { tipo: 'degustazione', titolo: 'Verticale di Sfursat',     nome: 'Andrea Moretti',   persone: 2, prezzo: 45, data: daysAhead(1),  stato: 'confermata', note: 'Anniversario. Tavolo in cantina.' },
    { tipo: 'tavolo',       titolo: 'Cena à la carte',          nome: 'Federica Rossi',   persone: 4, prezzo: 0,  data: daysAhead(1, 20, 0), stato: 'confermata', note: '' },
    { tipo: 'degustazione', titolo: 'Aperitivo in cantina',     nome: 'Chiara Fanchi',    persone: 2, prezzo: 25, data: daysAhead(2, 18, 30), stato: 'in attesa',  note: 'Da confermare disponibilità.' },
    { tipo: 'degustazione', titolo: 'Valtellina in 6 calici',   nome: 'Luca Bonomi',      persone: 6, prezzo: 40, data: daysAhead(3),  stato: 'confermata', note: 'Gruppo amici, possibile tagliere extra.' },
    { tipo: 'evento',       titolo: 'Cena con il vignaiolo · Ar.Pe.Pe.', nome: 'Lista evento (12 posti)', persone: 12, prezzo: 75, data: daysAhead(6), stato: 'confermata', note: '9 posti venduti su 12.' },
    { tipo: 'tavolo',       titolo: 'Pranzo di lavoro',         nome: 'Hotel della Posta', persone: 3, prezzo: 0,  data: daysAhead(2, 13, 0), stato: 'confermata', note: 'Fattura aziendale.' },
    { tipo: 'degustazione', titolo: "Bollicine d'Europa",       nome: 'Davide Corti',     persone: 2, prezzo: 50, data: daysAhead(8),  stato: 'in attesa',  note: '' },
    { tipo: 'degustazione', titolo: 'Aperitivo in cantina',     nome: 'Martina Spini',    persone: 4, prezzo: 25, data: daysAhead(4, 18, 30), stato: 'confermata', note: '' },
    { tipo: 'tavolo',       titolo: 'Tavolo serale',            nome: 'Sara Fascendini',  persone: 2, prezzo: 0,  data: daysAgo(1, 20, 0), stato: 'annullata', note: 'Disdetta per maltempo.' },
    { tipo: 'degustazione', titolo: 'Verticale di Sfursat',     nome: 'Paolo Negrini',    persone: 2, prezzo: 45, data: daysAhead(12), stato: 'confermata', note: 'Cliente Collezionista — riservare i calici Zalto.' }
  ];

  /* -------------------- WINE CLUB --------------------
     piano: Esploratore 39 · Intenditore 69 · Collezionista 129 (€/mese) */
  const PIANI = { Esploratore: 39, Intenditore: 69, Collezionista: 129 };
  const wineclub = [
    { nome: 'Marco Bertolini',   piano: 'Collezionista', dal: daysAgo(420), prossima: daysAhead(9),  stato: 'attivo' },
    { nome: 'Paolo Negrini',     piano: 'Collezionista', dal: daysAgo(510), prossima: daysAhead(9),  stato: 'attivo' },
    { nome: 'Giulia Pedrini',    piano: 'Intenditore',   dal: daysAgo(300), prossima: daysAhead(9),  stato: 'attivo' },
    { nome: 'Stefano Gianoli',   piano: 'Intenditore',   dal: daysAgo(260), prossima: daysAhead(9),  stato: 'attivo' },
    { nome: 'Davide Corti',      piano: 'Intenditore',   dal: daysAgo(220), prossima: daysAhead(9),  stato: 'attivo' },
    { nome: 'Chiara Fanchi',     piano: 'Esploratore',   dal: daysAgo(140), prossima: daysAhead(9),  stato: 'attivo' },
    { nome: 'Luca Bonomi',       piano: 'Esploratore',   dal: daysAgo(110), prossima: daysAhead(9),  stato: 'attivo' },
    { nome: 'Roberto Maffezzini',piano: 'Esploratore',   dal: daysAgo(180), prossima: daysAhead(9),  stato: 'attivo' },
    { nome: 'Franca Pini',       piano: 'Esploratore',   dal: daysAgo(25),  prossima: daysAhead(9),  stato: 'nuovo'  },
    { nome: 'Giorgio Tarca',     piano: 'Intenditore',   dal: daysAgo(75),  prossima: null,          stato: 'in pausa' }
  ];

  /* -------------------- SERIE FATTURATO (30 giorni) --------------------
     ricostruita dagli ordini reali + un fondo realistico per i giorni vuoti.
     gestione.js può preferire il calcolo dagli ordini; teniamo qui un fallback. */
  function salesSeries() {
    const days = 30;
    const arr = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * DAY);
      arr.push({ date: iso(d), key: d.toISOString().slice(0, 10), totale: 0 });
    }
    return arr;
  }

  window.PETER_GEST = {
    orders,
    customers,
    reservations,
    wineclub,
    PIANI,
    salesSeries,
    meta: {
      negozio: 'Peter Food Wine & Bar',
      titolare: 'Pietro (Peter) Silvestri',
      indirizzo: 'Via Stelvio 51, 23100 Sondrio (SO)',
      generato: iso(now)
    }
  };
})();
