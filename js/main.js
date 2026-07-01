/* ==========================================================================
   Botong Sihai - Main JavaScript
   ========================================================================== */

(function() {
    'use strict';

    // ============================================================
    // Page Loader
    // ============================================================
    const loader = document.querySelector('.page-loader');
    if (loader) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                loader.classList.add('hidden');
                setTimeout(() => loader.remove(), 700);
            }, 400);
        });

        // Fallback: hide loader after 3s even if load event doesn't fire
        setTimeout(() => {
            if (loader) {
                loader.classList.add('hidden');
                setTimeout(() => loader.remove(), 700);
            }
        }, 3000);
    }

    // ============================================================
    // Header Scroll Effect
    // ============================================================
    const header = document.querySelector('.site-header');
    let lastScroll = 0;

    function handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (header) {
            if (scrollTop > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        // Back to top button
        const backToTop = document.querySelector('.back-to-top');
        if (backToTop) {
            if (scrollTop > 400) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        }

        lastScroll = scrollTop;
    }

    window.addEventListener('scroll', handleScroll, { passive: true });

    // ============================================================
    // Mobile Menu Toggle
    // ============================================================
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            mainNav.classList.toggle('mobile-open');
            document.body.style.overflow = mainNav.classList.contains('mobile-open') ? 'hidden' : '';
        });

        // Close on link click
        mainNav.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                mainNav.classList.remove('mobile-open');
                document.body.style.overflow = '';
            });
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mainNav.classList.contains('mobile-open')) {
                menuToggle.classList.remove('active');
                mainNav.classList.remove('mobile-open');
                document.body.style.overflow = '';
            }
        });
    }

    // ============================================================
    // Back to Top Button
    // ============================================================
    const backToTop = document.querySelector('.back-to-top');
    if (backToTop) {
        backToTop.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ============================================================
    // Smooth Scroll for Anchor Links
    // ============================================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#' || targetId.length < 2) return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ============================================================
    // Intersection Observer for Animations
    // ============================================================
    const animatedElements = document.querySelectorAll(
        '.fade-in, .fade-in-up, .slide-in-left, .slide-in-right, .scale-in, ' +
        '.observable, .reveal-mask, .clip-reveal, .lazy-fade'
    );

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible', 'in-view', 'loaded');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        animatedElements.forEach(el => observer.observe(el));
    } else {
        // Fallback: just show all elements
        animatedElements.forEach(el => el.classList.add('visible', 'in-view', 'loaded'));
    }

    // ============================================================
    // Counter Animation
    // ============================================================
    const counters = document.querySelectorAll('[data-counter]');
    if (counters.length > 0 && 'IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseFloat(counter.getAttribute('data-counter'));
                    const duration = parseInt(counter.getAttribute('data-duration') || '2000');
                    const decimals = parseInt(counter.getAttribute('data-decimals') || '0');
                    const suffix = counter.getAttribute('data-suffix') || '';
                    const prefix = counter.getAttribute('data-prefix') || '';

                    animateCounter(counter, target, duration, decimals, prefix, suffix);
                    counterObserver.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(counter => counterObserver.observe(counter));
    }

    function animateCounter(element, target, duration, decimals, prefix, suffix) {
        const start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Easing: easeOutQuart
            const eased = 1 - Math.pow(1 - progress, 4);
            const current = start + (target - start) * eased;

            element.textContent = prefix + current.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + suffix;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.textContent = prefix + target.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + suffix;
            }
        }

        requestAnimationFrame(update);
    }

    // ============================================================
    // Parallax Scrolling (Background images)
    // ============================================================
    const parallaxElements = document.querySelectorAll('[data-parallax]');

    if (parallaxElements.length > 0) {
        let ticking = false;

        function updateParallax() {
            parallaxElements.forEach(el => {
                const speed = parseFloat(el.getAttribute('data-parallax') || '0.3');
                const rect = el.getBoundingClientRect();
                const windowH = window.innerHeight;

                if (rect.bottom > 0 && rect.top < windowH) {
                    const yPos = (rect.top - windowH) * speed;
                    el.style.transform = `translate3d(0, ${yPos}px, 0)`;
                }
            });
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        }, { passive: true });
    }

    // ============================================================
    // Tabs
    // ============================================================
    const tabGroups = document.querySelectorAll('[data-tab-group]');
    tabGroups.forEach(group => {
        const triggers = group.querySelectorAll('[data-tab-trigger]');
        const contents = group.querySelectorAll('[data-tab-content]');

        triggers.forEach(trigger => {
            trigger.addEventListener('click', () => {
                const target = trigger.getAttribute('data-tab-trigger');

                triggers.forEach(t => t.classList.remove('active'));
                contents.forEach(c => c.classList.remove('active'));

                trigger.classList.add('active');
                const targetContent = group.querySelector(`[data-tab-content="${target}"]`);
                if (targetContent) targetContent.classList.add('active');
            });
        });
    });

    // ============================================================
    // Accordion
    // ============================================================
    const accordionTriggers = document.querySelectorAll('.accordion-trigger');
    accordionTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const expanded = trigger.getAttribute('aria-expanded') === 'true';
            trigger.setAttribute('aria-expanded', !expanded);
            const content = trigger.nextElementSibling;
            if (content) {
                content.style.maxHeight = !expanded ? content.scrollHeight + 'px' : null;
            }
        });
    });

    // ============================================================
    // Form Handling
    // ============================================================
    const forms = document.querySelectorAll('form[data-form]');
    forms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const submitBtn = form.querySelector('[type="submit"]');
            if (submitBtn) {
                const originalText = submitBtn.textContent;
                submitBtn.disabled = true;
                submitBtn.textContent = 'Sending...';

                // Simulate API call
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;

                    // Show success message
                    const success = form.querySelector('.form-success');
                    if (success) {
                        success.style.display = 'block';
                        setTimeout(() => {
                            success.style.display = 'none';
                            form.reset();
                        }, 4000);
                    }
                }, 1500);
            }
        });
    });

    // ============================================================
    // Search/Filter (if exists)
    // ============================================================
    const searchInputs = document.querySelectorAll('[data-search]');
    searchInputs.forEach(input => {
        const targetSelector = input.getAttribute('data-search');
        const targets = document.querySelectorAll(targetSelector);

        input.addEventListener('input', () => {
            const query = input.value.toLowerCase().trim();

            targets.forEach(target => {
                const text = target.textContent.toLowerCase();
                target.style.display = text.includes(query) ? '' : 'none';
            });
        });
    });

    // ============================================================
    // 3D Tilt Cards
    // ============================================================
    const tiltCards = document.querySelectorAll('[data-tilt]');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const cx = rect.width / 2;
            const cy = rect.height / 2;
            const rotateX = ((y - cy) / cy) * -5;
            const rotateY = ((x - cx) / cx) * 5;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // ============================================================
    // Cursor Glow (Desktop)
    // ============================================================
    if (window.matchMedia('(hover: hover)').matches && window.innerWidth > 768) {
        const cursorGlow = document.createElement('div');
        cursorGlow.className = 'cursor-glow';
        document.body.appendChild(cursorGlow);

        let cursorX = 0, cursorY = 0;
        let glowX = 0, glowY = 0;

        document.addEventListener('mousemove', (e) => {
            cursorX = e.clientX;
            cursorY = e.clientY;
            cursorGlow.style.display = 'block';
        });

        document.addEventListener('mouseleave', () => {
            cursorGlow.style.display = 'none';
        });

        function animateCursor() {
            glowX += (cursorX - glowX) * 0.15;
            glowY += (cursorY - glowY) * 0.15;
            cursorGlow.style.left = glowX + 'px';
            cursorGlow.style.top = glowY + 'px';
            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // Hover effect on interactive elements
        document.querySelectorAll('a, button, .feature-card, .app-card').forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorGlow.style.width = '40px';
                cursorGlow.style.height = '40px';
            });
            el.addEventListener('mouseleave', () => {
                cursorGlow.style.width = '20px';
                cursorGlow.style.height = '20px';
            });
        });
    }

    // ============================================================
    // Console Greeting
    // ============================================================
    console.log('%cBotong Sihai', 'font-family: sans-serif; font-size: 24px; font-weight: bold; color: #00d4ff;');
    console.log('%cBeijing Botong Sihai Property Management Co., Ltd.', 'font-family: sans-serif; font-size: 14px; color: #888;');
    console.log('%cwebsite: botongsh.com | support: support@botongsh.com', 'font-family: monospace; font-size: 12px; color: #555;');
})();
