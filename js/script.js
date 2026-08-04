document.getElementById('year').textContent = new Date().getFullYear();

/* ===== Header scroll state ===== */
const header = document.getElementById('siteHeader');
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  const scrolled = window.scrollY > 40;
  header.classList.toggle('scrolled', scrolled);
  backToTop.classList.toggle('visible', window.scrollY > 600);
});
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ===== Mobile nav ===== */
const navToggle = document.getElementById('navToggle');
const navWrapper = document.getElementById('navWrapper');
navToggle.addEventListener('click', () => {
  const open = navWrapper.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open);
});
navWrapper.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navWrapper.classList.remove('open');
  navToggle.setAttribute('aria-expanded', false);
}));

/* ===== Reveal on scroll ===== */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ===== Animated counters ===== */
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const isDecimal = target % 1 !== 0;
    const duration = 1400;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = (isDecimal ? value.toFixed(1) : Math.round(value)) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

/* ===== Sales chart draw-in ===== */
const salesChart = document.getElementById('salesChart');
if (salesChart) {
  const chartObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        salesChart.classList.add('in-view');
        chartObserver.unobserve(salesChart);
      }
    });
  }, { threshold: 0.3 });
  chartObserver.observe(salesChart);
}

/* ===== Fraud gauge ===== */
const gaugeValue = document.getElementById('gaugeValue');
const gaugeNumber = document.getElementById('gaugeNumber');
if (gaugeValue) {
  const CIRC = 326.7;
  const RISK_PCT = 8;
  const gaugeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      gaugeValue.style.strokeDashoffset = CIRC - (CIRC * RISK_PCT) / 100;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / 1400, 1);
        gaugeNumber.textContent = Math.round(RISK_PCT * progress) + '%';
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      gaugeObserver.unobserve(gaugeValue);
    });
  }, { threshold: 0.5 });
  gaugeObserver.observe(gaugeValue.closest('.fraud-visual'));
}

/* ===== Campaign bars ===== */
document.querySelectorAll('.bar span').forEach(bar => {
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        bar.style.width = bar.dataset.width;
        barObserver.unobserve(bar);
      }
    });
  }, { threshold: 0.5 });
  barObserver.observe(bar);
});

/* ===== Persona-driven recommendation demo ===== */
const personaChips = document.querySelectorAll('.persona-chip');
const productCards = document.querySelectorAll('.product-card');
function applyPersona(persona) {
  const scored = Array.from(productCards).map(card => {
    const scores = JSON.parse(card.dataset.scores);
    return { card, score: scores[persona] };
  }).sort((a, b) => b.score - a.score);

  scored.forEach((item, index) => {
    item.card.style.order = index;
    item.card.querySelector('.match-badge').textContent = item.score + '% afinidad';
    item.card.classList.toggle('top-match', index === 0);
    item.card.classList.toggle('low-match', item.score < 20);
  });
}
personaChips.forEach(chip => {
  chip.addEventListener('click', () => {
    personaChips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    applyPersona(chip.dataset.persona);
  });
});
if (productCards.length) applyPersona('deportista');

/* ===== Smart search demo ===== */
const smartSearch = document.getElementById('smartSearch');
const searchStatus = document.getElementById('searchStatus');
const SEARCH_SYNONYMS = {
  'zapatilas': 'calzado deportivo', 'zapatillas': 'calzado deportivo', 'correr': 'calzado deportivo', 'running': 'calzado deportivo',
  'auriculares': 'audio', 'audifonos': 'audio', 'cascos': 'audio', 'musica': 'audio',
  'reloj': 'wearables', 'inteligente': 'wearables', 'smartwatch': 'wearables', 'salud': 'wearables',
  'perfume': 'fragancias', 'regalo': 'fragancias', 'fragancia': 'fragancias'
};
function normalize(str) {
  return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
if (smartSearch) {
  smartSearch.addEventListener('input', () => {
    const raw = normalize(smartSearch.value.trim());
    if (!raw) {
      productCards.forEach(c => c.style.display = '');
      searchStatus.textContent = productCards.length + ' productos · categorías detectadas automáticamente por IA';
      return;
    }
    let detectedCategory = null;
    for (const key in SEARCH_SYNONYMS) {
      if (raw.includes(key)) { detectedCategory = SEARCH_SYNONYMS[key]; break; }
    }
    let visible = 0;
    productCards.forEach(card => {
      const cat = normalize(card.querySelector('.product-cat').textContent);
      const name = normalize(card.querySelector('h4').textContent);
      const matches = detectedCategory
        ? cat.includes(detectedCategory)
        : (name.includes(raw) || cat.includes(raw));
      card.style.display = matches ? '' : 'none';
      if (matches) visible++;
    });
    searchStatus.textContent = detectedCategory
      ? `IA detectó intención de compra en "${detectedCategory}" · ${visible} resultado(s)`
      : `${visible} resultado(s) para "${smartSearch.value}"`;
  });
}

/* ===== Testimonial carousel ===== */
const track = document.getElementById('testimonialTrack');
const dotsWrap = document.getElementById('carouselDots');
if (track) {
  const slides = track.children.length;
  let current = 0;
  for (let i = 0; i < slides; i++) {
    const dot = document.createElement('button');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  }
  function goTo(index) {
    current = (index + slides) % slides;
    track.style.transform = `translateX(-${current * 100}%)`;
    [...dotsWrap.children].forEach((d, i) => d.classList.toggle('active', i === current));
  }
  let autoplay = setInterval(() => goTo(current + 1), 5500);
  track.closest('.testimonial-carousel').addEventListener('mouseenter', () => clearInterval(autoplay));
  track.closest('.testimonial-carousel').addEventListener('mouseleave', () => {
    autoplay = setInterval(() => goTo(current + 1), 5500);
  });
}

/* ===== Chatbot logic (shared by inline + floating widgets) ===== */
const CHAT_RESPONSES = [
  { keys: ['hola', 'buenas', 'hey', 'buenos dias', 'buenas tardes'], reply: '¡Hola! 👋 Soy Nova, tu asistente de compras con IA. ¿En qué puedo ayudarte hoy?' },
  { keys: ['recomend'], reply: 'Nuestro motor analiza tu historial de navegación, compras previas y productos similares para sugerirte lo que más te puede interesar. ¡Probá el demo de "Recomendaciones personalizadas" más arriba! 🛍️' },
  { keys: ['envio', 'entrega', 'demora', 'tarda'], reply: 'Los envíos estándar tardan entre 2 y 4 días hábiles. Los pedidos con envío exprés llegan en 24-48 horas. ¿Querés que rastree un pedido?' },
  { keys: ['devolu', 'cambio', 'reembolso'], reply: 'Tenés 30 días desde la compra para solicitar un cambio o devolución sin costo. Te genero la etiqueta automáticamente desde tu cuenta.' },
  { keys: ['precio', 'costo', 'cuanto sale', 'cuanto cuesta'], reply: 'Nuestros planes arrancan en $49/mes. Podés ver el detalle completo en la sección de Precios ⬆️. ¿Querés que te derive con un asesor?' },
  { keys: ['fraude', 'seguridad', 'estafa'], reply: 'Analizamos cada transacción en milisegundos combinando huella de dispositivo, geolocalización y comportamiento de compra para detectar fraude con 99.2% de precisión.' },
  { keys: ['humano', 'agente', 'persona'], reply: 'Entendido, te conecto con un agente humano ahora mismo. Tiempo estimado de espera: 1 minuto. 🙋' },
  { keys: ['gracias'], reply: '¡De nada! Estoy para ayudarte cuando lo necesites. 😊' },
];
const FALLBACK = 'Estoy aprendiendo sobre eso 🤔 ¿Podés reformular tu pregunta o preferís hablar con un agente humano?';

function getBotReply(text) {
  const norm = normalize(text);
  for (const item of CHAT_RESPONSES) {
    if (item.keys.some(k => norm.includes(k))) return item.reply;
  }
  return FALLBACK;
}

function initChat(bodyId, formId, inputId, quickRepliesId) {
  const body = document.getElementById(bodyId);
  const form = document.getElementById(formId);
  const input = document.getElementById(inputId);
  const quickReplies = document.getElementById(quickRepliesId);
  if (!body || !form) return;

  function addMessage(text, sender) {
    const msg = document.createElement('div');
    msg.className = 'msg ' + sender;
    msg.textContent = text;
    body.appendChild(msg);
    body.scrollTop = body.scrollHeight;
  }

  function sendMessage(text) {
    if (!text.trim()) return;
    addMessage(text, 'user');
    input.value = '';
    const typing = document.createElement('div');
    typing.className = 'msg typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(typing);
    body.scrollTop = body.scrollHeight;
    setTimeout(() => {
      typing.remove();
      addMessage(getBotReply(text), 'bot');
    }, 700 + Math.random() * 500);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage(input.value);
  });
  if (quickReplies) {
    quickReplies.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => sendMessage(btn.dataset.q));
    });
  }
}
initChat('chatBody', 'chatForm', 'chatInput', 'quickReplies');
initChat('chatBodyFloating', 'chatFormFloating', 'chatInputFloating', 'quickRepliesFloating');

/* ===== Floating chat widget open/close ===== */
const chatFab = document.getElementById('chatFab');
const chatWidget = document.getElementById('chatWidget');
const chatClose = document.getElementById('chatClose');
function toggleWidget(forceOpen) {
  const open = forceOpen !== undefined ? forceOpen : !chatWidget.classList.contains('open');
  chatWidget.classList.toggle('open', open);
  chatFab.classList.toggle('open', open);
}
chatFab.addEventListener('click', () => toggleWidget());
chatClose.addEventListener('click', () => toggleWidget(false));

/* ===== Form UX (demo-only, no backend) ===== */
const ctaForm = document.getElementById('ctaForm');
const ctaNote = document.getElementById('ctaNote');
if (ctaForm) {
  ctaForm.addEventListener('submit', (e) => {
    e.preventDefault();
    ctaNote.textContent = '¡Listo! Te contactaremos en menos de 24 horas 🎉';
    ctaForm.reset();
  });
}
const newsletterForm = document.getElementById('newsletterForm');
const newsletterNote = document.getElementById('newsletterNote');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    newsletterNote.textContent = '¡Gracias por suscribirte!';
    newsletterForm.reset();
  });
}
