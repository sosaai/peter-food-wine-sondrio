/* ============================================================
   Peter Food & Wine — JSON-LD Schema builder
   ------------------------------------------------------------
   Espone una funzione globale injectSchema(options) che costruisce
   e inietta nel <head> i blocchi schema.org pertinenti alla pagina:

     • Restaurant + Store (l'attività: enoteca con cucina)
     • LocalBusiness            (dati locali, orari, geo)
     • WebSite + SearchAction   (sitelinks searchbox)
     • BreadcrumbList           (breadcrumb della pagina)
     • Product                  (vini — opzionale, per le schede vino)
     • Event                    (degustazioni — opzionale)

   Uso:
     injectSchema({ page: 'home' });
     injectSchema({ page: 'cantina', breadcrumb: [...] });
     injectSchema({ page: 'vino', product: {...}, breadcrumb: [...] });
     injectSchema({ page: 'degustazioni', events: [ {...}, {...} ] });
   ============================================================ */

(function (global) {
  'use strict';

  var SITE = 'https://www.peterfoodwine.it';
  var BUSINESS_ID = SITE + '/#business';
  var WEBSITE_ID = SITE + '/#website';

  /* ---- dati canonici dell'attività (NAP) ---- */
  var BIZ = {
    name: 'Peter Food Wine & Bar',
    legalName: 'Peter Food Wine & Bar',
    slogan: 'Caffè, vino e cucina in Valtellina',
    description: "Enoteca con cucina, caffetteria e aperitivi nel cuore di Sondrio. 500 etichette di cui 80 della Valtellina, taglieri di Bresaola Slow Food e cucina valtellinese.",
    phone: '+39 339 447 8342',
    email: 'pietrosilvestri@gmail.com',
    street: 'Via Stelvio 51',
    city: 'Sondrio',
    province: 'SO',
    postalCode: '23100',
    country: 'IT',
    lat: 46.1712,
    lng: 9.8728,
    priceRange: '€€',
    foundingDate: '2015',
    currency: 'EUR',
    sameAs: [
      'https://www.instagram.com/peterfoodwinebar/',
      'https://www.facebook.com/vineriaPeterr/',
      'https://www.tripadvisor.it/Restaurant_Review-g680959-d8846183-Reviews-Peter_Food_Wine_Bar-Sondrio_Province_of_Sondrio_Lombardy.html'
    ],
    servesCuisine: ['Valtellinese', 'Italiana', 'Wine bar'],
    cuisineKeywords: 'enoteca, wine bar, aperitivo, caffetteria, vini Valtellina, Sforzato, Sassella, Inferno, Grumello'
  };

  /* orari: Lun-Ven + Dom 07-21, Sab 07-23, Mer chiuso */
  function openingHours() {
    return [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Thursday', 'Friday', 'Sunday'],
        opens: '07:00',
        closes: '21:00'
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '07:00',
        closes: '23:00'
      }
    ];
  }

  function postalAddress() {
    return {
      '@type': 'PostalAddress',
      streetAddress: BIZ.street,
      addressLocality: BIZ.city,
      addressRegion: BIZ.province,
      postalCode: BIZ.postalCode,
      addressCountry: BIZ.country
    };
  }

  function geo() {
    return { '@type': 'GeoCoordinates', latitude: BIZ.lat, longitude: BIZ.lng };
  }

  function aggregateRating() {
    return {
      '@type': 'AggregateRating',
      ratingValue: '4.4',
      reviewCount: '528',
      bestRating: '5',
      worstRating: '1'
    };
  }

  /* ---- Restaurant + Store + LocalBusiness (nodo principale) ---- */
  function businessNode() {
    return {
      '@type': ['Restaurant', 'Store', 'LocalBusiness'],
      '@id': BUSINESS_ID,
      name: BIZ.name,
      legalName: BIZ.legalName,
      slogan: BIZ.slogan,
      description: BIZ.description,
      url: SITE + '/',
      telephone: BIZ.phone,
      email: BIZ.email,
      image: SITE + '/assets/img/hero%20image.png',
      logo: SITE + '/assets/img/logo.png',
      priceRange: BIZ.priceRange,
      currenciesAccepted: BIZ.currency,
      paymentAccepted: 'Cash, Credit Card, Debit Card',
      foundingDate: BIZ.foundingDate,
      servesCuisine: BIZ.servesCuisine,
      keywords: BIZ.cuisineKeywords,
      address: postalAddress(),
      geo: geo(),
      hasMap: 'https://www.google.com/maps/search/?api=1&query=' +
        encodeURIComponent(BIZ.name + ' ' + BIZ.street + ' ' + BIZ.city),
      openingHoursSpecification: openingHours(),
      aggregateRating: aggregateRating(),
      acceptsReservations: 'True',
      sameAs: BIZ.sameAs,
      areaServed: { '@type': 'AdministrativeArea', name: 'Valtellina, Sondrio' },
      department: [
        { '@type': 'CafeOrCoffeeShop', name: 'Caffetteria Peter' },
        { '@type': 'BarOrPub', name: 'Wine bar & aperitivo' },
        { '@type': 'Store', name: 'Enoteca da asporto' }
      ]
    };
  }

  /* ---- WebSite + SearchAction ---- */
  function websiteNode() {
    return {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: SITE + '/',
      name: BIZ.name,
      inLanguage: 'it-IT',
      publisher: { '@id': BUSINESS_ID },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: SITE + '/omakase.html?q={search_term_string}'
        },
        'query-input': 'required name=search_term_string'
      }
    };
  }

  /* ---- BreadcrumbList ---- */
  function breadcrumbNode(items) {
    if (!items || !items.length) return null;
    return {
      '@type': 'BreadcrumbList',
      itemListElement: items.map(function (it, i) {
        return {
          '@type': 'ListItem',
          position: i + 1,
          name: it.name,
          item: /^https?:/i.test(it.url) ? it.url : SITE + '/' + String(it.url).replace(/^\//, '')
        };
      })
    };
  }

  /* ---- Product (vino) ---- */
  function productNode(p) {
    if (!p) return null;
    var node = {
      '@type': 'Product',
      '@context': 'https://schema.org',
      name: p.name,
      category: p.category || 'Vino',
      description: p.description || '',
      brand: { '@type': 'Brand', name: p.producer || p.brand || BIZ.name }
    };
    if (p.image) node.image = /^https?:/i.test(p.image) ? p.image : SITE + '/' + p.image.replace(/^\//, '');
    if (p.sku) node.sku = p.sku;
    if (p.url) node.url = /^https?:/i.test(p.url) ? p.url : SITE + '/' + p.url.replace(/^\//, '');
    if (p.vintage) {
      node.additionalProperty = [{ '@type': 'PropertyValue', name: 'Annata', value: String(p.vintage) }];
    }
    if (p.price) {
      node.offers = {
        '@type': 'Offer',
        price: String(p.price),
        priceCurrency: p.currency || BIZ.currency,
        availability: 'https://schema.org/InStock',
        seller: { '@id': BUSINESS_ID }
      };
      if (p.url) node.offers.url = node.url;
    }
    return node;
  }

  /* ---- Event (degustazione) ---- */
  function eventNode(e) {
    if (!e) return null;
    var node = {
      '@type': 'Event',
      '@context': 'https://schema.org',
      name: e.name,
      description: e.description || '',
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      organizer: { '@id': BUSINESS_ID },
      location: {
        '@type': 'Place',
        name: BIZ.name,
        address: postalAddress(),
        geo: geo()
      }
    };
    if (e.startDate) node.startDate = e.startDate;
    if (e.endDate) node.endDate = e.endDate;
    if (e.image) node.image = /^https?:/i.test(e.image) ? e.image : SITE + '/' + e.image.replace(/^\//, '');
    if (e.price != null) {
      node.offers = {
        '@type': 'Offer',
        price: String(e.price),
        priceCurrency: e.currency || BIZ.currency,
        availability: 'https://schema.org/InStock',
        url: e.url ? (/^https?:/i.test(e.url) ? e.url : SITE + '/' + e.url.replace(/^\//, '')) : SITE + '/degustazioni.html'
      };
    }
    return node;
  }

  /* ---- helper di iniezione ---- */
  function inject(obj, id) {
    if (!obj) return;
    try {
      var existing = document.getElementById(id);
      if (existing) existing.remove();
      var s = document.createElement('script');
      s.type = 'application/ld+json';
      s.id = id;
      s.text = JSON.stringify(obj);
      document.head.appendChild(s);
    } catch (err) { /* fail-safe: lo schema non deve mai rompere la pagina */ }
  }

  /* ============================================================
     API pubblica
     ============================================================ */
  function injectSchema(opts) {
    opts = opts || {};

    /* grafo principale: business sempre presente + website sulla home */
    var graph = [businessNode()];
    if (opts.page === 'home' || opts.website === true) {
      graph.push(websiteNode());
    }
    var crumbs = breadcrumbNode(opts.breadcrumb);
    if (crumbs) graph.push(crumbs);

    inject({ '@context': 'https://schema.org', '@graph': graph }, 'ld-core');

    /* Product (uno o più) */
    if (opts.product) inject(productNode(opts.product), 'ld-product');
    if (opts.products && opts.products.length) {
      inject({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: opts.products.map(function (p, i) {
          return { '@type': 'ListItem', position: i + 1, item: productNode(p) };
        })
      }, 'ld-products');
    }

    /* Event (uno o più) */
    if (opts.event) inject(eventNode(opts.event), 'ld-event');
    if (opts.events && opts.events.length) {
      inject({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: opts.events.map(function (e, i) {
          return { '@type': 'ListItem', position: i + 1, item: eventNode(e) };
        })
      }, 'ld-events');
    }
  }

  /* esponi anche i builder, utili per le schede vino dinamiche */
  injectSchema.business = businessNode;
  injectSchema.website = websiteNode;
  injectSchema.product = productNode;
  injectSchema.event = eventNode;
  injectSchema.breadcrumb = breadcrumbNode;

  global.injectSchema = injectSchema;
})(window);
