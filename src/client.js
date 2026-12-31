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

// Live 60fps Sonic Frequency Wave Canvas in Hero (mobile-scaled curvature + glowing nodes)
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
    { amp: 38, freq: 0.0046, yRatio: 0.34, color: 'rgba(218, 174, 255, 0.58)', lw: 2.3 },
    { amp: 52, freq: 0.0035, yRatio: 0.45, color: 'rgba(170, 96, 248, 0.50)', lw: 2.1 },
    { amp: 28, freq: 0.0064, yRatio: 0.54, color: 'rgba(242, 206, 255, 0.42)', lw: 1.6 },
    { amp: 60, freq: 0.0029, yRatio: 0.64, color: 'rgba(138, 62, 224, 0.42)', lw: 2.5 },
    { amp: 22, freq: 0.0078, yRatio: 0.40, color: 'rgba(226, 178, 255, 0.32)', lw: 1.4 },
  ];

  const nodes = Array.from({ length: 14 }, (_, i) => ({
    xRatio: (i * 0.073 + 0.06) % 0.94,
    yRatio: 0.18 + ((i * 0.19) % 0.64),
    r: 1.6 + (i % 3) * 0.9,
    offset: i * 0.9,
  }));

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
    const isMobile = width < 700;
    const freqScale = isMobile ? 2.35 : 1;
    const ampScale = isMobile ? 0.85 : 1;
    const step = isMobile ? 6 : 8;

    for (let idx = 0; idx < ribbons.length; idx++) {
      const r = ribbons[idx];
      const baseY = height * r.yRatio;
      const f = r.freq * freqScale;
      const a = r.amp * ampScale;
      ctx.beginPath();
      for (let x = 0; x <= width; x += step) {
        const envelope = Math.sin((x / width) * Math.PI);
        const y =
          baseY +
          (Math.sin(x * f + phase * (idx + 1) * 0.58) * a +
            Math.cos(x * f * 1.65 - phase * 0.9) * (a * 0.45)) *
            (0.42 + 0.58 * envelope);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lw;
      ctx.stroke();
    }

    for (const n of nodes) {
      const nx = width * n.xRatio + Math.sin(phase * 0.7 + n.offset) * 14;
      const ny = height * n.yRatio + Math.cos(phase * 0.85 + n.offset) * 16;
      const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(phase * 1.4 + n.offset));
      ctx.beginPath();
      ctx.arc(nx, ny, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232, 194, 255, ${alpha.toFixed(2)})`;
      ctx.fill();
    }
  }

  function tick() {
    rafId = 0;
    if (!heroVisible || document.hidden) return;
    phase += reducedMotion.matches ? 0.012 : 0.038;
    drawFrame();
    rafId = requestAnimationFrame(tick);
  }

  function startOrDraw() {
    resizeCanvas();
    drawFrame();
    if (heroVisible && !rafId) {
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
        if (heroVisible && !rafId) rafId = requestAnimationFrame(tick);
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

// 1-Click In-Page Spotify Artist Preview Modal
const spotifyModal = document.getElementById('spotify-modal');
const spotifySlot = document.getElementById('spotify-embed-slot');
const spotifyTitle = document.getElementById('spotify-modal-title');
const spotifyClose = document.getElementById('spotify-modal-close');

function closeSpotifyModal() {
  if (!spotifyModal) return;
  spotifyModal.hidden = true;
  if (spotifySlot) spotifySlot.innerHTML = '';
}

if (spotifyModal && spotifySlot) {
  for (const btn of document.querySelectorAll('[data-spotify-preview]')) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.spotifyPreview;
      const name = btn.dataset.artistName || 'Artist Preview';
      if (!/^[a-zA-Z0-9]{10,40}$/.test(id || '')) return;
      if (spotifyTitle) spotifyTitle.textContent = `${name} · Spotify Preview`;
      spotifySlot.innerHTML = `<iframe title="Spotify preview for ${escapeText(name)}" src="https://open.spotify.com/embed/artist/${encodeURIComponent(id)}?utm_source=generator&theme=0" width="100%" height="352" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" style="border:0;border-radius:12px;display:block"></iframe>`;
      spotifyModal.hidden = false;
      spotifyClose?.focus();
    });
  }
  spotifyClose?.addEventListener('click', closeSpotifyModal);
  spotifyModal.addEventListener('click', (e) => {
    if (e.target === spotifyModal) closeSpotifyModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !spotifyModal.hidden) closeSpotifyModal();
  });
}
