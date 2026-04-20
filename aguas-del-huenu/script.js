/* script.js — Aguas del Hueñu */

// ── BROCHURE DOWNLOAD ──
function downloadBrochure(e) {
    e.preventDefault();
    const a = document.createElement('a');
    a.href = 'Presentacio_n_Aguas_del_Huen_u.pdf';
    a.download = 'Brochure_Aguas_del_Huenu.pdf';
    a.click();
}

document.addEventListener('DOMContentLoaded', () => {

    // ── MOBILE MENU WITH OVERLAY ──
    const toggle   = document.getElementById('menuToggle');
    const nav      = document.getElementById('mainNav');
    const overlay  = document.getElementById('navOverlay');

    // Inject close button inside nav panel
    if (nav) {
        const closeBtn = document.createElement('button');
        closeBtn.className = 'nav-close';
        closeBtn.setAttribute('aria-label', 'Cerrar menú');
        closeBtn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        closeBtn.addEventListener('click', closeMenu);
        nav.prepend(closeBtn);
    }

    function openMenu() {
        nav?.classList.add('show');
        overlay?.classList.add('show');
        document.body.style.overflow = 'hidden';
        toggle?.setAttribute('aria-expanded', 'true');
    }

    function closeMenu() {
        nav?.classList.remove('show');
        overlay?.classList.remove('show');
        document.body.style.overflow = '';
        toggle?.setAttribute('aria-expanded', 'false');
    }

    if (toggle) {
        toggle.addEventListener('click', () => {
            nav?.classList.contains('show') ? closeMenu() : openMenu();
        });
    }
    overlay?.addEventListener('click', closeMenu);

    // Close on nav link click
    nav?.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
    });

    // ── HEADER SCROLL ──
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        header?.classList.toggle('scrolled', window.pageYOffset > 80);
    }, { passive: true });

    // ── BACK TO TOP ──
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            backToTopBtn.classList.toggle('show', window.pageYOffset > 300);
        }, { passive: true });
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ── SCROLL ANIMATIONS (fade-up) ──
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

    document.querySelectorAll('.fade-up').forEach(el => fadeObserver.observe(el));

    // Legacy animation support (activity-card, timeline-item, stat-card)
    const legacyObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.activity-card, .timeline-item').forEach(el => {
        if (!el.classList.contains('fade-up')) {
            el.style.opacity = '0';
            el.style.transform = 'translateY(24px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            legacyObserver.observe(el);
        }
    });

    // ── STATS COUNTER ──
    const statNumbers  = document.querySelectorAll('.stat-number');
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                animateCounter(entry.target);
            }
        });
    }, { threshold: 0.5 });

    function animateCounter(el) {
        const raw     = el.textContent.replace(/\D/g, '');
        const target  = parseInt(raw, 10);
        if (isNaN(target)) return;
        const hasDot  = el.textContent.includes('.');
        const hasPlus = el.textContent.includes('+');
        const duration = 1800;
        const step    = target / (duration / 16);
        let current   = 0;

        const tick = () => {
            current += step;
            if (current < target) {
                el.textContent = hasDot
                    ? Math.floor(current).toLocaleString('es-CL')
                    : Math.floor(current).toString();
                requestAnimationFrame(tick);
            } else {
                el.textContent = hasDot
                    ? target.toLocaleString('es-CL')
                    : target.toString();
                if (hasPlus) el.textContent += '+';
            }
        };
        tick();
    }

    statNumbers.forEach(stat => statsObserver.observe(stat));

    // ── FORM VALIDATION ──
    const form = document.querySelector('form:not(.newsletter-form)');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre  = form.querySelector('#nombre')?.value?.trim();
            const email   = form.querySelector('#email')?.value?.trim();
            const mensaje = form.querySelector('#mensaje')?.value?.trim();
            if (!nombre || !email || !mensaje) {
                alert('Por favor completa todos los campos obligatorios.');
                return;
            }
            alert(`Gracias, ${nombre}. Nos pondremos en contacto a: ${email}`);
            form.reset();
        });
    }

    // ── SMOOTH SCROLL for anchor links ──
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });

    // ── LAZY LOADING ──
    if ('IntersectionObserver' in window) {
        const imgObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    obs.unobserve(img);
                }
            });
        });
        document.querySelectorAll('img[data-src]').forEach(img => imgObserver.observe(img));
    }
});

// ── LIGHTBOX ──
let currentImageIndex = 0;
const lightboxImages = [
    'img/hero-volcan.jpg',
    'img/osorno-pano.jpg',
    'img/osorno-panorama.jpg',
    'img/lago-escondido.jpg',
    'img/lago-greda.jpg',
    'img/otono-lagos.jpg',
    'img/proyecto-volcan.jpg',
    'img/volcan-yates.jpg',
    'img/inicio-resumen.jpg',
    'img/pesca.jpg',
    'img/pesca-rio.jpg',
    'img/pesca-fly.jpg',
    'img/deportes.jpg',
    'img/mtb-bosque.jpg',
    'img/mtb-trail.jpg',
    'img/mtb-puente.jpg',
    'img/cabalgata.jpg',
    'img/blest-navegacion.jpg',
    'img/terreno-aereo.jpg',
    'img/terreno-01.jpg',
    'img/terreno-02.jpg',
    'img/entorno-01.jpg',
    'img/entorno-02.jpg',
    'img/familia-campo.jpg',
    'img/encuentro.jpg',
    'img/gastronomia.jpg',
    'img/lodge-cantarias.jpg'
];

function openLightbox(index) {
    currentImageIndex = index;
    const lightbox    = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    if (lightbox && lightboxImg) {
        lightboxImg.src = lightboxImages[currentImageIndex];
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function changeLightboxImage(direction) {
    currentImageIndex = (currentImageIndex + direction + lightboxImages.length) % lightboxImages.length;
    const lightboxImg = document.getElementById('lightbox-img');
    if (lightboxImg) {
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.src = lightboxImages[currentImageIndex];
            lightboxImg.style.opacity = '1';
            lightboxImg.style.transition = 'opacity 0.2s ease';
        }, 180);
    }
}

document.addEventListener('keydown', (e) => {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox?.classList.contains('active')) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  changeLightboxImage(-1);
    if (e.key === 'ArrowRight') changeLightboxImage(1);
});

// ── NEWSLETTER ──
function subscribeNewsletter(event) {
    event.preventDefault();
    const form  = event.target;
    const email = form.querySelector('input[type="email"]')?.value?.trim();
    if (!email) { alert('Por favor ingresa tu correo electrónico.'); return; }
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(email)) { alert('Por favor ingresa un correo válido.'); return; }
    alert(`¡Gracias por suscribirte! Te enviaremos novedades a: ${email}`);
    form.reset();
}
