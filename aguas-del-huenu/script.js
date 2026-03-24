/* script.js - Funcionalidades Completas */

document.addEventListener('DOMContentLoaded', () => {
    // ==================== MENÚ MÓVIL ====================
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('nav ul');

    if(toggle){
        toggle.addEventListener('click', () => {
            nav.classList.toggle('show');
        });
        const navLinks = document.querySelectorAll('nav a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if(window.innerWidth <= 768) {
                    nav.classList.remove('show');
                }
            });
        });
    }

    // ==================== HEADER SCROLL ====================
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if(window.pageYOffset > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // ==================== BACK TO TOP BUTTON ====================
    const backToTopBtn = document.getElementById('backToTop');
    if(backToTopBtn) {
        window.addEventListener('scroll', () => {
            if(window.pageYOffset > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ==================== VALIDACIÓN FORMULARIO ====================
    const form = document.querySelector('form');
    if(form && !form.classList.contains('newsletter-form')) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = form.querySelector('#nombre')?.value;
            const email = form.querySelector('#email')?.value;
            const mensaje = form.querySelector('#mensaje')?.value;
            if(!nombre || !email || !mensaje) {
                alert('Por favor completa todos los campos obligatorios');
                return;
            }
            alert(`Gracias por tu interés, ${nombre}. Nos pondremos en contacto pronto al correo: ${email}`);
            form.reset();
        });
    }

    // ==================== ANIMACIONES AL SCROLL ====================
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.activity-card, .timeline-item, .stat-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // ==================== CONTADOR ANIMADO (STATS) ====================
    const statNumbers = document.querySelectorAll('.stat-number');
    const animateCounter = (element) => {
        const target = parseInt(element.textContent.replace(/\D/g, ''));
        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;
        const updateCounter = () => {
            current += increment;
            if(current < target) {
                element.textContent = Math.floor(current).toLocaleString();
                requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target.toLocaleString() + (element.textContent.includes('+') ? '+' : '');
            }
        };
        updateCounter();
    };
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted');
                animateCounter(entry.target);
            }
        });
    }, { threshold: 0.5 });
    statNumbers.forEach(stat => statsObserver.observe(stat));
});

// ==================== LIGHTBOX ====================
let currentImageIndex = 0;
const images = [
    'img/hero-placeholder.jpg',
    'img/osorno-panorama.jpg',
    'img/lago-escondido.jpg',
    'img/lago-greda.jpg',
    'img/otono-lagos.jpg',
    'img/proyecto-volcan.jpg',
    'img/volcan-yates.jpg',
    'img/inicio-resumen.jpg',
    'img/cisnes-rio.jpg',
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
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    if(lightbox && lightboxImg) {
        lightboxImg.src = images[currentImageIndex];
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if(lightbox) {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function changeLightboxImage(direction) {
    currentImageIndex += direction;
    if(currentImageIndex < 0) currentImageIndex = images.length - 1;
    else if(currentImageIndex >= images.length) currentImageIndex = 0;
    const lightboxImg = document.getElementById('lightbox-img');
    if(lightboxImg) {
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.src = images[currentImageIndex];
            lightboxImg.style.opacity = '1';
        }, 200);
    }
}

document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape') closeLightbox();
    else if(e.key === 'ArrowLeft') changeLightboxImage(-1);
    else if(e.key === 'ArrowRight') changeLightboxImage(1);
});

// ==================== NEWSLETTER ====================
function subscribeNewsletter(event) {
    event.preventDefault();
    const form = event.target;
    const email = form.querySelector('input[type="email"]').value;
    if(!email) { alert('Por favor ingresa tu correo electrónico'); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailRegex.test(email)) { alert('Por favor ingresa un correo electrónico válido'); return; }
    alert(`¡Gracias por suscribirte! Te enviaremos novedades a: ${email}`);
    form.reset();
}

// ==================== SMOOTH SCROLL ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if(href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            document.querySelector(href).scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ==================== LAZY LOADING ====================
if('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                const img = entry.target;
                if(img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                observer.unobserve(img);
            }
        });
    });
    document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
}

// ==================== DEVICE DETECTION ====================
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
if(isMobile) document.body.classList.add('is-mobile');
