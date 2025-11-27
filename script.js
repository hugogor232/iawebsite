/**
 * Script Global - AutoIA
 * Gestion du menu, animations, validation formulaires et utilitaires
 */

document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initSmoothScroll();
    initScrollAnimations();
    initFormValidation();
});

/* --- Menu Mobile --- */
function initMobileMenu() {
    const burgerBtn = document.querySelector('.burger-menu');
    const navMenu = document.querySelector('.nav-menu');
    
    if (burgerBtn && navMenu) {
        burgerBtn.addEventListener('click', () => {
            document.body.classList.toggle('menu-open');
            const isOpen = document.body.classList.contains('menu-open');
            burgerBtn.setAttribute('aria-expanded', isOpen);
        });

        // Fermer le menu au clic sur un lien
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                document.body.classList.remove('menu-open');
                burgerBtn.setAttribute('aria-expanded', false);
            });
        });

        // Fermer le menu au clic en dehors
        document.addEventListener('click', (e) => {
            if (document.body.classList.contains('menu-open') && 
                !navMenu.contains(e.target) && 
                !burgerBtn.contains(e.target)) {
                document.body.classList.remove('menu-open');
                burgerBtn.setAttribute('aria-expanded', false);
            }
        });
    }
}

/* --- Smooth Scroll --- */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/* --- Animations au Scroll (Intersection Observer) --- */
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Cible les éléments à animer
    const animatedElements = document.querySelectorAll('.card, .stat-card, .feature-card, .step-card, .pricing-card');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        observer.observe(el);
    });
}

/* --- Validation Formulaires --- */
function initFormValidation() {
    const forms = document.querySelectorAll('form[novalidate]');
    
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            let isValid = true;
            const inputs = form.querySelectorAll('input, textarea, select');

            inputs.forEach(input => {
                if (!validateInput(input)) {
                    isValid = false;
                }
            });

            if (!isValid) {
                e.preventDefault();
            }
        });

        // Validation en temps réel
        form.querySelectorAll('input, textarea, select').forEach(input => {
            input.addEventListener('blur', () => validateInput(input));
            input.addEventListener('input', () => {
                if (input.classList.contains('error')) {
                    validateInput(input);
                }
            });
        });
    });
}

function validateInput(input) {
    let isValid = true;
    const value = input.value.trim();
    const errorMsg = input.parentElement.querySelector('.validation-message');

    // Reset styles
    input.classList.remove('error', 'success');
    if (errorMsg) errorMsg.style.display = 'none';

    // Required check
    if (input.hasAttribute('required') && value === '') {
        isValid = false;
    }

    // Email check
    if (input.type === 'email' && value !== '') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
        }
    }

    // Minlength check
    if (input.hasAttribute('minlength') && value.length < input.getAttribute('minlength')) {
        isValid = false;
    }

    // Apply styles
    if (!isValid) {
        input.classList.add('error');
        if (errorMsg) errorMsg.style.display = 'block';
    } else if (value !== '') {
        input.classList.add('success');
    }

    return isValid;
}

/* --- Utilitaires --- */

// Debounce function pour limiter les appels fréquents (ex: resize, scroll)
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function pour garantir l'exécution à intervalle régulier
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

// Formatage de date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
}

// Génération d'ID unique
function generateId(prefix = 'id') {
    return `${prefix}_${Math.random().toString(36).substr(2, 9)}`;
}

// Gestion des Modales (Popups)
const ModalManager = {
    open(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Empêche le scroll background
        }
    },
    
    close(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    },
    
    init() {
        // Fermer au clic sur l'overlay ou bouton fermer
        document.querySelectorAll('.modal-overlay, .modal-close').forEach(el => {
            el.addEventListener('click', (e) => {
                if (e.target === el) {
                    const modal = el.closest('.modal') || el.parentElement;
                    if (modal) {
                        modal.classList.remove('active');
                        document.body.style.overflow = '';
                    }
                }
            });
        });
        
        // Fermer avec Echap
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const activeModal = document.querySelector('.modal.active');
                if (activeModal) {
                    activeModal.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        });
    }
};

// Initialisation des modales au chargement
ModalManager.init();