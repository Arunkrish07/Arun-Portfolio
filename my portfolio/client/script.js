/* =========================================================
   Arun Kumar — Portfolio (Modern UI) interactions
   ========================================================= */

(function () {
    'use strict';

    // ----- AOS init -----
    if (window.AOS) {
        AOS.init({
            duration: 800,
            easing: 'ease-out-cubic',
            once: true,
            offset: 60,
        });
    }

    // ----- Current year in footer -----
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // ----- Theme toggle -----
    const root = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');

    const savedTheme = localStorage.getItem('arunPortfolioTheme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
        root.setAttribute('data-theme', savedTheme);
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
            root.setAttribute('data-theme', next);
            localStorage.setItem('arunPortfolioTheme', next);
        });
    }

    // ----- Scroll progress bar -----
    const progress = document.getElementById('scrollProgress');
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');

    function onScroll() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        if (progress) progress.style.width = pct + '%';
        if (backToTop) backToTop.classList.toggle('show', scrollTop > 600);
        if (navbar) navbar.classList.toggle('scrolled', scrollTop > 30);
        updateActiveNav();
    }

    // ----- Active nav link on scroll -----
    const sections = ['home', 'about', 'skills', 'projects', 'contact']
        .map(id => document.getElementById(id))
        .filter(Boolean);
    const navLinks = document.querySelectorAll('.nav-link');

    function updateActiveNav() {
        if (!sections.length) return;
        const y = window.scrollY + 120;
        let current = sections[0].id;
        for (const s of sections) {
            if (s.offsetTop <= y) current = s.id;
        }
        navLinks.forEach(a => {
            const isActive = a.getAttribute('href') === '#' + current;
            a.classList.toggle('active', isActive);
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ----- Close mobile menu after click -----
    const menuToggle = document.getElementById('menu-toggle');
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            if (menuToggle && menuToggle.checked) menuToggle.checked = false;
        });
    });

    // ----- Role rotator (typed effect) -----
    const roles = [
        'Python Full Stack Developer',
        'UI / UX Enthusiast',
        'Django Backend Builder',
        'JavaScript Tinkerer',
        'Problem Solver',
    ];
    const roleEl = document.getElementById('roleRotator');

    if (roleEl) {
        let r = 0;
        let i = 0;
        let deleting = false;

        function tick() {
            const text = roles[r];
            roleEl.textContent = deleting ? text.slice(0, i--) : text.slice(0, i++);

            let delay = deleting ? 40 : 70;
            if (!deleting && i === text.length + 1) {
                deleting = true;
                delay = 1500;
            } else if (deleting && i === -1) {
                deleting = false;
                i = 0;
                r = (r + 1) % roles.length;
                delay = 300;
            }
            setTimeout(tick, delay);
        }
        tick();
    }

    // ----- Skill bar fill on enter -----
    const skillCards = document.querySelectorAll('.skill-card');
    if ('IntersectionObserver' in window && skillCards.length) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });
        skillCards.forEach(c => io.observe(c));
    } else {
        skillCards.forEach(c => c.classList.add('in-view'));
    }

    // ----- Stat count-up -----
    const stats = document.querySelectorAll('.stat-num');
    if ('IntersectionObserver' in window && stats.length) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.dataset.count || '0', 10);
                const suffix = (el.textContent.match(/[^\d]+$/) || ['+'])[0];
                let n = 0;
                const step = Math.max(1, Math.round(target / 30));
                const tick = () => {
                    n += step;
                    if (n >= target) {
                        el.textContent = target + suffix;
                    } else {
                        el.textContent = n + suffix;
                        requestAnimationFrame(tick);
                    }
                };
                tick();
                io.unobserve(el);
            });
        }, { threshold: 0.5 });
        stats.forEach(s => io.observe(s));
    }

    // ----- Card tilt (subtle, mouse-based) -----
    const tiltCards = document.querySelectorAll('.skill-card, .project-card');
    const maxTilt = 6;
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `translateY(-6px) rotateX(${-y * maxTilt}deg) rotateY(${x * maxTilt}deg)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // ----- Floating-label helper (mark inputs with value) -----
    document.querySelectorAll('.contact-form input, .contact-form textarea').forEach(el => {
        const sync = () => el.classList.toggle('has-value', !!el.value);
        el.addEventListener('input', sync);
        el.addEventListener('blur', sync);
        sync();
    });

    // ----- Contact form submit (client-side only — wire to backend later) -----
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    if (form && status) {
        form.addEventListener('submit', e => {
            e.preventDefault();
            const name = form.querySelector('#cf-name');
            const email = form.querySelector('#cf-email');
            const message = form.querySelector('#cf-message');
            if (!name.value || !email.value || !message.value) {
                status.textContent = 'Please fill in every field.';
                status.style.color = 'var(--accent-c)';
                return;
            }
            status.textContent = 'Thanks! Your message is queued — I will get back to you soon.';
            status.style.color = 'var(--accent-b)';
            form.reset();
            form.querySelectorAll('input, textarea').forEach(el => el.classList.remove('has-value'));
        });
    }
})();
