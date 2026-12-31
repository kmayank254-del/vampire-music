// Persist incoming UTM / ad-click attribution across internal page navigation
try {
  const params = new URLSearchParams(window.location.search);
  const utmParts = ['utm_source', 'utm_medium', 'utm_campaign']
    .map((k) => params.get(k)?.trim())
    .filter(Boolean);
  if (utmParts.length) {
    sessionStorage.setItem('vampire_utm', utmParts.join(' / ').slice(0, 180));
  } else if (params.get('fbclid') && !sessionStorage.getItem('vampire_utm')) {
    sessionStorage.setItem('vampire_utm', 'meta / paid-click');
  } else if (params.get('gclid') && !sessionStorage.getItem('vampire_utm')) {
    sessionStorage.setItem('vampire_utm', 'google / paid-click');
  }
} catch {
  // Ignore storage restrictions in private browsing
}

for (const extLink of document.querySelectorAll('a[href^="https://"]')) {
  extLink.target = '_blank';
  extLink.rel = 'noopener noreferrer';
}

function escapeText(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const search = document.querySelector('#search');
search?.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  const rows = Array.from(document.querySelectorAll('[data-name]'));
  for (const row of rows) row.hidden = !row.dataset.name.toLowerCase().includes(query);
  document.querySelector('#empty').hidden = rows.some((row) => !row.hidden);
});

const form = document.querySelector('#inquiry');

// 1-click Distribution Plan & Meta Ads Campaign auto-selection into #inquiry
for (const trigger of document.querySelectorAll('[data-plan]')) {
  trigger.addEventListener('click', (e) => {
    if (!form) return;
    e.preventDefault();
    if (form.elements.plan) form.elements.plan.value = trigger.dataset.plan;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => form.elements.name?.focus(), 250);
  });
}

for (const trigger of document.querySelectorAll('[data-campaign]')) {
  trigger.addEventListener('click', (e) => {
    if (!form) return;
    e.preventDefault();
    if (form.elements.campaignPackage) form.elements.campaignPackage.value = trigger.dataset.campaign;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => form.elements.name?.focus(), 250);
  });
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  const status = document.querySelector('#status');
  const payload = Object.fromEntries(new FormData(form));

  if (payload.campaignPackage) {
    payload.message = `Campaign package: ${payload.campaignPackage}\n${payload.message || ''}`.slice(0, 3900);
    delete payload.campaignPackage;
  }
  payload.sourcePage = window.location.pathname;
  try {
    payload.utm = sessionStorage.getItem('vampire_utm') || '';
  } catch {
    payload.utm = '';
  }

  button.disabled = true;
  status.textContent = 'Submitting…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (response.status === 400) {
      status.textContent = 'Check your email address and required fields.';
      return;
    }
    if (!response.ok) throw Error('Submission failed');

    // Fire confirmed lead conversion hook ONLY after 201 server confirmation
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'inquiry_submitted',
      service: payload.service || 'General inquiry',
      source_page: payload.sourcePage,
    });
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', { service: payload.service || 'General inquiry' });
    }
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', { content_name: payload.service || 'General inquiry' });
    }

    const summaryParts = [
      `Hello Vampire Music Company, I just submitted an inquiry on your website.`,
      `Name: ${payload.name}`,
      `Service: ${payload.service || 'General inquiry'}`,
      payload.plan ? `Plan: ${payload.plan}` : '',
      payload.project ? `Project: ${payload.project}` : '',
    ].filter(Boolean);
    const waHref = 'https://wa.me/918789473568?text=' + encodeURIComponent(summaryParts.join(' · '));

    status.innerHTML = `
      <div class="confirm-card">
        <strong>Inquiry received — thank you, ${escapeText(payload.name)}.</strong>
        <p>Our team has recorded your ${escapeText(payload.service || 'project')} brief and will reply by email or WhatsApp.</p>
        <a class="btn secondary" href="${escapeText(waHref)}" target="_blank" rel="noopener noreferrer">Fast-track on WhatsApp ↗</a>
      </div>
    `;
    form.reset();
  } catch {
    status.textContent = 'We could not confirm receipt. Please try again or contact us on WhatsApp.';
  } finally {
    button.disabled = false;
  }
});

const carousel = document.querySelector('.review-carousel');
if (carousel) {
  const list = carousel.querySelector('ul');
  const slides = Array.from(list.children);
  const controls = carousel.querySelector('.review-controls');
  const toggle = controls.querySelector('.rotation');
  const position = controls.querySelector('.review-position');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0,
    paused = motion.matches,
    visible = false,
    timer,
    start;
  function schedule() {
    clearTimeout(timer);
    toggle.textContent = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', paused ? 'Play automatic reviews' : 'Pause automatic reviews');
    position.setAttribute('aria-live', paused ? 'polite' : 'off');
    if (visible && !paused && !document.hidden) timer = setTimeout(() => move(1), 9000);
  }
  function render() {
    slides.forEach((slide, i) => {
      slide.classList.toggle('current', i === index);
      slide.setAttribute('aria-hidden', String(i !== index));
    });
    position.textContent = index + 1 + ' of ' + slides.length;
    schedule();
  }
  function move(step) {
    index = (index + step + slides.length) % slides.length;
    carousel.style.setProperty('--slide-entry', step > 0 ? '100%' : '-100%');
    carousel.classList.add('moving');
    render();
  }
  for (const button of controls.querySelectorAll('[data-step]'))
    button.addEventListener('click', () => {
      paused = true;
      move(Number(button.dataset.step));
    });
  toggle.addEventListener('click', () => {
    paused = !paused;
    schedule();
  });
  list.addEventListener(
    'touchstart',
    (event) => {
      start = event.touches.length === 1 ? event.touches[0] : null;
      clearTimeout(timer);
    },
    { passive: true }
  );
  list.addEventListener(
    'touchend',
    (event) => {
      if (start) {
        const dx = event.changedTouches[0].clientX - start.clientX;
        const dy = event.changedTouches[0].clientY - start.clientY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          paused = true;
          move(dx < 0 ? 1 : -1);
        }
      }
      start = null;
      schedule();
    },
    { passive: true }
  );
  list.addEventListener('touchcancel', () => {
    start = null;
    schedule();
  });
  motion.addEventListener('change', () => {
    paused = motion.matches;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  carousel.classList.add('ready');
  render();
  controls.hidden = false;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      },
      { threshold: 0.25 }
    ).observe(carousel);
  } else {
    visible = true;
    schedule();
  }
}

const menu = document.querySelector('header .menu');
if (menu) {
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) menu.open = false;
  });
  menu.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
}

for (const img of document.querySelectorAll('.artist-image')) {
  function useInitials() {
    const initials = document.createElement('span');
    initials.className = 'credit-initials';
    initials.setAttribute('aria-hidden', 'true');
    initials.textContent = img
      .closest('[data-name]')
      .dataset.name.split(' ')
      .map((word) => word[0])
      .join('');
    img.replaceWith(initials);
  }
  img.addEventListener('error', useInitials, { once: true });
  if (img.complete && !img.naturalWidth) useInitials();
}

// Live 60fps Sonic Frequency Wave Canvas in Hero (auto-pauses offscreen & respects reduced-motion)
const sonicCanvas = document.getElementById('sonic-canvas');
if (sonicCanvas && sonicCanvas.getContext) {
  const ctx = sonicCanvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0,
    height = 0,
    rafId = 0,
    heroVisible = true,
    phase = 0;

  const ribbons = [
    { amp: 34, freq: 0.0042, speed: 0.016, yRatio: 0.44, color: 'rgba(196, 149, 255, 0.34)', lw: 2.0 },
    { amp: 48, freq: 0.0031, speed: -0.012, yRatio: 0.52, color: 'rgba(155, 81, 224, 0.28)', lw: 1.8 },
    { amp: 24, freq: 0.0058, speed: 0.021, yRatio: 0.58, color: 'rgba(234, 196, 255, 0.22)', lw: 1.3 },
    { amp: 58, freq: 0.0025, speed: 0.009, yRatio: 0.65, color: 'rgba(128, 56, 208, 0.22)', lw: 2.2 },
    { amp: 18, freq: 0.0072, speed: -0.018, yRatio: 0.49, color: 'rgba(214, 160, 255, 0.17)', lw: 1.1 },
  ];

  function resizeCanvas() {
    const rect = sonicCanvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    sonicCanvas.width = Math.floor(width * dpr);
    sonicCanvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    const step = width < 600 ? 10 : 8;
    for (let idx = 0; idx < ribbons.length; idx++) {
      const r = ribbons[idx];
      const baseY = height * r.yRatio;
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        const envelope = Math.sin((x / width) * Math.PI);
        const y =
          baseY +
          (Math.sin(x * r.freq + phase * (idx + 1) * 0.55) * r.amp +
            Math.cos(x * r.freq * 1.7 - phase * 0.8) * (r.amp * 0.42)) *
            (0.35 + 0.65 * envelope);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lw;
      ctx.stroke();
    }
  }

  function tick() {
    rafId = 0;
    if (!heroVisible || document.hidden || reducedMotion.matches) return;
    phase += 0.022;
    drawFrame();
    rafId = requestAnimationFrame(tick);
  }

  function startOrDraw() {
    resizeCanvas();
    drawFrame();
    if (!reducedMotion.matches && heroVisible && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  window.addEventListener('resize', startOrDraw, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId) startOrDraw();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => {
        heroVisible = entry.isIntersecting;
        if (heroVisible && !rafId && !reducedMotion.matches) rafId = requestAnimationFrame(tick);
      },
      { threshold: 0.05 }
    ).observe(sonicCanvas);
  }
  startOrDraw();
}

// Staggered Scroll-Reveal for cards and steps
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const targets = document.querySelectorAll(
    '.service-card, .profile, .steps li, .price-card, .cards article, .legal-copy article'
  );
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );
  targets.forEach((el, i) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) return;
    el.style.setProperty('--reveal-delay', `${(i % 4) * 55}ms`);
    el.classList.add('will-reveal');
    revealObserver.observe(el);
  });
}
