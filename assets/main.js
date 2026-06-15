// PETER FOOD WINE & BAR — Sondrio · interazioni

// Site-wide conversion layer: ogni pagina pubblica deve avere una via rapida a prenotazione, telefono e Maps.
(() => {
  const isGestionale = document.body.classList.contains('gestione') || /gestione\.html$/.test(location.pathname);
  if (isGestionale) return;

  const mapsUrl = 'https://www.google.com/maps/dir/?api=1&destination=Peter+Food+Wine+Bar+Via+Stelvio+51+23100+Sondrio';
  const root = /\/(magazine|vino)\//.test(location.pathname) ? '../' : '';
  const reservationsHref = `${root}reservations.html`;
  const icon = {
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v4M16 2v4M3 10h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4.5 8-11a8 8 0 1 0-16 0c0 6.5 8 11 8 11z"/><circle cx="12" cy="11" r="2.5"/></svg>',
    assistant: `<img class="assistant-logo" src="${root}assets/img/logo-white.svg" alt="" />`,
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>'
  };

  document.querySelector('.mobile-conversion-bar')?.remove();

  let actionDock = document.querySelector('.site-action-dock');
  if (!actionDock) {
    const dock = document.createElement('nav');
    dock.className = 'site-action-dock';
    dock.setAttribute('aria-label', 'Azioni rapide');
    dock.innerHTML = `
      <a href="${reservationsHref}">${icon.calendar}<span>Prenota</span></a>
      <button type="button" class="voice-assistant-trigger">${icon.assistant}<span>Parla con l'assistente virtuale</span></button>
      <a href="tel:+393394478342">${icon.phone}<span>Chiama</span></a>
      <a href="${mapsUrl}" target="_blank" rel="noopener">${icon.pin}<span>Maps</span></a>
    `;
    document.body.appendChild(dock);
    actionDock = dock;
  }

  const homepageContactStrip = document.querySelector('.hp-contact-strip');
  if (!document.querySelector('.site-proof-strip') && !homepageContactStrip) {
    const anchor = document.querySelector([
      '.hero',
      '.page-head',
      '.shop-hero',
      '.mag-hero',
      '.club-hero',
      '.b2b-hero',
      '.wine-hero',
      '.article-hero',
      '.cmp-hero',
      '.gift-hero',
      '.quiz-hero',
      '.deg-hero',
      '.vg-hero'
    ].join(', '));
    const fallbackMain = document.querySelector('main');
    if ((anchor && anchor.parentNode) || fallbackMain) {
      const strip = document.createElement('section');
      strip.className = 'site-proof-strip';
      strip.style.padding = '0';
      strip.innerHTML = `
        <div class="site-proof-inner">
          <div class="site-proof-item">
            <div class="k">Prova sociale</div>
            <div class="v">4,4 Google · 528 recensioni</div>
            <div class="s">Reputazione reale visibile prima della scelta.</div>
          </div>
          <a class="site-proof-item action" href="${reservationsHref}">
            <div class="k">Prenota</div>
            <div class="v">Richiedi un tavolo ${icon.arrow}</div>
            <div class="s">Conferma in giornata, anche da mobile.</div>
          </a>
          <a class="site-proof-item action" href="tel:+393394478342">
            <div class="k">Telefono</div>
            <div class="v">339 447 8342 ${icon.arrow}</div>
            <div class="s">Per aperitivi, tavoli e richieste veloci.</div>
          </a>
          <a class="site-proof-item action" href="${mapsUrl}" target="_blank" rel="noopener">
            <div class="k">Dove siamo</div>
            <div class="v">Via Stelvio 51 ${icon.arrow}</div>
            <div class="s">Indicazioni Google Maps gia pronte.</div>
          </a>
        </div>
      `;
      if (anchor && anchor.parentNode) {
        anchor.insertAdjacentElement('afterend', strip);
      } else {
        fallbackMain.insertAdjacentElement('afterbegin', strip);
      }
      strip.insertAdjacentElement('afterend', actionDock);
    }
  } else if (homepageContactStrip) {
    homepageContactStrip.insertAdjacentElement('afterend', actionDock);
  }
})();

// ElevenLabs voice assistant: Peter Food Wine sommelier/concierge.
(() => {
  const agentId = 'agent_2501kv1mmkcre7svbkhtfz3npahe';
  const widgetSrc = 'https://unpkg.com/@elevenlabs/convai-widget-embed';

  const boot = () => {
    const disabled = document.documentElement.dataset.peterVoiceAssistant === 'off' ||
      document.body?.dataset.peterVoiceAssistant === 'off' ||
      /gestione\.html$/.test(location.pathname);
    if (disabled || document.querySelector('elevenlabs-convai')) return;

    const widget = document.createElement('elevenlabs-convai');
    widget.setAttribute('agent-id', agentId);
    widget.setAttribute('data-peter-food-wine', 'voice-assistant');
    document.body.appendChild(widget);

    if (!document.querySelector(`script[src="${widgetSrc}"]`)) {
      const script = document.createElement('script');
      script.src = widgetSrc;
      script.async = true;
      script.type = 'text/javascript';
      document.head.appendChild(script);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();

// Open the ElevenLabs widget from site CTAs.
(() => {
  const openAssistant = () => {
    const dispatchOpen = () => {
      const detail = { action: 'expand' };
      document.dispatchEvent(new CustomEvent('elevenlabs-agent:expand', { detail }));
      document.querySelector('elevenlabs-convai')?.dispatchEvent(new CustomEvent('elevenlabs-agent:expand', {
        detail,
        bubbles: true,
        composed: true
      }));
    };

    dispatchOpen();
    window.setTimeout(dispatchOpen, 450);
  };

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('.voice-assistant-trigger');
    if (!trigger) return;
    event.preventDefault();
    openAssistant();
  });
})();

// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
if (toggle && mobileMenu) {
  toggle.addEventListener('click', () => {
    toggle.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    closeNavDropdowns();
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    toggle.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }));
}

// Navbar dropdowns
const navDropdowns = document.querySelectorAll('.nav-drop');
const dropdownCloseTimers = new WeakMap();
const dropdownOpenModes = new WeakMap();

function setNavDropdown(drop, open, mode = null) {
  const button = drop.querySelector('.nav-drop-toggle');
  const timer = dropdownCloseTimers.get(drop);
  if (timer) window.clearTimeout(timer);
  drop.classList.toggle('nav-drop--open', open);
  if (button) button.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open && mode) dropdownOpenModes.set(drop, mode);
  if (!open) dropdownOpenModes.delete(drop);
}

function closeNavDropdowns(except = null) {
  navDropdowns.forEach(drop => {
    if (drop !== except) setNavDropdown(drop, false);
  });
}

function scheduleNavDropdownClose(drop) {
  const timer = dropdownCloseTimers.get(drop);
  if (timer) window.clearTimeout(timer);
  dropdownCloseTimers.set(drop, window.setTimeout(() => setNavDropdown(drop, false), 140));
}

if (navDropdowns.length) {
  const canHoverNav = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  navDropdowns.forEach((drop, index) => {
    const button = drop.querySelector('.nav-drop-toggle');
    const menu = drop.querySelector('.nav-drop-menu');
    const links = menu ? Array.from(menu.querySelectorAll('a')) : [];
    if (!button || !menu) return;

    const menuId = menu.id || `nav-drop-menu-${index + 1}`;
    menu.id = menuId;
    button.setAttribute('aria-controls', menuId);

    const openDrop = (mode = 'click') => {
      closeNavDropdowns(drop);
      setNavDropdown(drop, true, mode);
    };
    const closeDrop = () => setNavDropdown(drop, false);

    button.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      const clickOpened = drop.classList.contains('nav-drop--open') && dropdownOpenModes.get(drop) === 'click';
      clickOpened ? closeDrop() : openDrop('click');
    });

    button.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        openDrop();
        window.setTimeout(() => links[0]?.focus(), 40);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        closeDrop();
      }
    });

    if (canHoverNav) {
      drop.addEventListener('pointerenter', () => openDrop('hover'));
      drop.addEventListener('pointerleave', () => scheduleNavDropdownClose(drop));
      menu.addEventListener('pointerenter', () => setNavDropdown(drop, true));
      menu.addEventListener('pointerleave', () => scheduleNavDropdownClose(drop));
    }

    links.forEach((link, linkIndex) => {
      link.addEventListener('click', closeDrop);
      link.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeDrop();
          button.focus();
        } else if (event.key === 'ArrowDown') {
          event.preventDefault();
          links[(linkIndex + 1) % links.length]?.focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          links[(linkIndex - 1 + links.length) % links.length]?.focus();
        }
      });
    });

    drop.addEventListener('focusout', event => {
      if (!drop.contains(event.relatedTarget)) closeDrop();
    });
  });

  document.addEventListener('click', event => {
    if (!event.target.closest('.nav-drop')) closeNavDropdowns();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeNavDropdowns();
  });

  window.addEventListener('resize', () => closeNavDropdowns());
}

// Reveal on scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Animated counters (facts / numbers)
const animateCount = (el) => {
  const raw = el.dataset.count;
  if (!raw) return;
  const target = parseFloat(raw.replace(',', '.'));
  const decimals = (raw.split(/[.,]/)[1] || '').length;
  const suffix = el.dataset.suffix || '';
  const dur = 1400;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = target * eased;
    el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val).toString()).replace('.', ',') + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const countObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { animateCount(e.target); countObs.unobserve(e.target); }
  });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach(el => countObs.observe(el));

// Sticky menu nav active state
const menuSections = document.querySelectorAll('.menu-section');
const menuLinks = document.querySelectorAll('.menu-nav a');
if (menuSections.length && menuLinks.length) {
  const so = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        menuLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  menuSections.forEach(s => so.observe(s));
}

// Chips (form selection)
document.querySelectorAll('.chip-group').forEach(group => {
  group.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      group.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
    });
  });
});

// Gallery filters
const filters = document.querySelectorAll('.gallery-filters button');
const galleryItems = document.querySelectorAll('.gallery-item');
filters.forEach(f => f.addEventListener('click', () => {
  filters.forEach(x => x.classList.remove('active'));
  f.classList.add('active');
  const cat = f.dataset.cat;
  galleryItems.forEach(item => {
    item.style.display = (cat === 'all' || item.dataset.cat === cat) ? '' : 'none';
  });
}));

// Nav scroll state
const nav = document.querySelector('.nav-shell');
if (nav) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
  }, { passive: true });
}

// FAQ accordion
document.querySelectorAll('.faq-item').forEach(item => {
  item.addEventListener('click', () => {
    const wasOpen = item.classList.contains('open');
    item.parentElement.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});

// FAQ category filter
const faqCats = document.querySelectorAll('.faq-cats button');
const faqItems = document.querySelectorAll('.faq-item');
faqCats.forEach(b => b.addEventListener('click', () => {
  faqCats.forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  const cat = b.dataset.cat;
  faqItems.forEach(it => {
    it.classList.remove('open');
    it.style.display = (cat === 'all' || it.dataset.cat === cat) ? '' : 'none';
  });
}));

// Form submission (demo)
document.querySelectorAll('form').forEach(form => {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    if (btn) {
      const original = btn.innerHTML;
      btn.innerHTML = 'Richiesta inviata — a presto!';
      btn.style.background = 'var(--accent-2)';
      btn.style.color = '#1a0e0e';
      setTimeout(() => { btn.innerHTML = original; btn.style.background = ''; btn.style.color = ''; form.reset(); }, 2600);
    }
  });
});
