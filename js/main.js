
/**
 * @param {string} path
 * @param {string} id
 */
async function loadComponent(path, id) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Error ${response.status} al cargar: ${path}`);
  const html = await response.text();
  const target = document.getElementById(id);
  if (target) target.innerHTML = html;
}

async function loadAllComponents() {
  const components = [
    { path: 'components/navbar.html',      id: 'navbar-placeholder' },
    { path: 'components/hero.html',        id: 'hero-placeholder' },
    { path: 'components/info.html',        id: 'info-placeholder' },
    { path: 'components/estudios.html',    id: 'estudios-placeholder' },
    { path: 'components/experiencia.html', id: 'experiencia-placeholder' },
    { path: 'components/lenguajes.html',   id: 'lenguajes-placeholder' },
    { path: 'components/intereses.html',   id: 'intereses-placeholder' },
  ];

  try {
    await Promise.all(components.map(({ path, id }) => loadComponent(path, id)));
  } catch (err) {
    console.error('[ComponentLoader]', err.message);
    showServerWarning();
    return;
  }

  initNavbar();
  initActiveNavLinks();
  initSmoothScroll();
  initScrollReveal();
  hideLoadingScreen();
}

function showServerWarning() {
  hideLoadingScreen();
  document.body.innerHTML = `
    <div style="
      min-height: 100vh;
      display: flex; align-items: center; justify-content: center;
      background: #0a0c10; color: #e8eaf0;
      font-family: 'DM Sans', sans-serif;
      text-align: center; padding: 2rem;
    ">
      <div>
        <div style="font-size: 3rem; margin-bottom: 1rem;">⚠️</div>
        <h2 style="font-family: 'Syne', sans-serif; font-size: 1.6rem; margin-bottom: 0.75rem;">
          Servidor local requerido
        </h2>
        <p style="color: #8892a0; max-width: 460px; line-height: 1.7; margin: 0 auto 1.5rem;">
          Este portafolio usa carga dinámica de componentes (<code>fetch</code>),
          lo que requiere un servidor HTTP local. No puede abrirse directamente
          como archivo en el navegador.
        </p>
        <p style="color: #4f8ef7; font-family: 'JetBrains Mono', monospace; font-size: 0.9rem;">
          Ejecuta en la carpeta del proyecto:<br><br>
          <strong>npx serve .</strong><br>
          &nbsp;&nbsp;&nbsp;&nbsp;— o —<br>
          <strong>python -m http.server 8080</strong>
        </p>
      </div>
    </div>
  `;
}

function initNavbar() {
  const nav = document.getElementById('mainNav');
  if (!nav) return;

  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const togglerBtn  = nav.querySelector('.navbar-toggler');
  const collapseEl  = nav.querySelector('#navbarNav');

  if (togglerBtn && collapseEl) {
    const bsCollapse = new bootstrap.Collapse(collapseEl, { toggle: false });

    togglerBtn.addEventListener('click', () => {
      bsCollapse.toggle();
    });

    nav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => bsCollapse.hide());
    });
  }
}

function initActiveNavLinks() {
  const sections = document.querySelectorAll('section[id]');
  if (!sections.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const link = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
      if (!link) return;
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
}

function initSmoothScroll() {
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    e.preventDefault();
    const offset = document.getElementById('mainNav')?.offsetHeight ?? 70;
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
  });
}

function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.edu-card, .exp-card, .lang-card, .interest-card, .info-card, .avatar-wrapper, .stat-box'
  );

  targets.forEach(el => {
    el.classList.add('reveal');
    const siblings = [...(el.parentElement?.querySelectorAll('.reveal') ?? [])];
    const idx = siblings.indexOf(el);
    if (idx > 0 && idx <= 3) el.classList.add(`reveal-delay-${idx}`);
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function hideLoadingScreen() {
  setTimeout(() => document.getElementById('loading-screen')?.classList.add('hidden'), 400);
}

document.addEventListener('DOMContentLoaded', loadAllComponents);