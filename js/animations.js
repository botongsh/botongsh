/* ==========================================================================
   Botong Sihai - Animations JavaScript
   ========================================================================== */

(function() {
    'use strict';

    // ============================================================
    // Hero Particle/Network Animation
    // ============================================================
    function initHeroCanvas() {
        const canvases = document.querySelectorAll('.hero-canvas');
        if (canvases.length === 0) return;

        canvases.forEach(canvas => {
            const ctx = canvas.getContext('2d');
            let particles = [];
            let animationId;

            function setSize() {
                const rect = canvas.getBoundingClientRect();
                canvas.width = rect.width * window.devicePixelRatio;
                canvas.height = rect.height * window.devicePixelRatio;
                ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
                return rect;
            }

            function createParticles() {
                const rect = canvas.getBoundingClientRect();
                particles = [];
                const count = Math.min(80, Math.floor((rect.width * rect.height) / 12000));

                for (let i = 0; i < count; i++) {
                    particles.push({
                        x: Math.random() * rect.width,
                        y: Math.random() * rect.height,
                        vx: (Math.random() - 0.5) * 0.5,
                        vy: (Math.random() - 0.5) * 0.5,
                        radius: Math.random() * 2 + 0.5,
                        color: Math.random() > 0.5 ? '#00d4ff' : '#7b68ff'
                    });
                }
            }

            function animate() {
                const rect = canvas.getBoundingClientRect();
                ctx.clearRect(0, 0, rect.width, rect.height);

                // Update particles
                particles.forEach(p => {
                    p.x += p.vx;
                    p.y += p.vy;

                    if (p.x < 0 || p.x > rect.width) p.vx *= -1;
                    if (p.y < 0 || p.y > rect.height) p.vy *= -1;

                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                    ctx.fillStyle = p.color;
                    ctx.fill();
                });

                // Draw connections
                for (let i = 0; i < particles.length; i++) {
                    for (let j = i + 1; j < particles.length; j++) {
                        const dx = particles[i].x - particles[j].x;
                        const dy = particles[i].y - particles[j].y;
                        const dist = Math.sqrt(dx * dx + dy * dy);

                        if (dist < 120) {
                            ctx.beginPath();
                            ctx.moveTo(particles[i].x, particles[i].y);
                            ctx.lineTo(particles[j].x, particles[j].y);
                            ctx.strokeStyle = `rgba(0, 212, 255, ${0.15 * (1 - dist / 120)})`;
                            ctx.lineWidth = 0.5;
                            ctx.stroke();
                        }
                    }
                }

                animationId = requestAnimationFrame(animate);
            }

            // Reduced motion check
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                setSize();
                createParticles();
                animate();

                let resizeTimer;
                window.addEventListener('resize', () => {
                    clearTimeout(resizeTimer);
                    resizeTimer = setTimeout(() => {
                        cancelAnimationFrame(animationId);
                        setSize();
                        createParticles();
                        animate();
                    }, 250);
                });
            }
        });
    }

    // ============================================================
    // Animated Text Reveal (Word by Word)
    // ============================================================
    function initTextReveal() {
        const elements = document.querySelectorAll('[data-text-reveal]');
        elements.forEach(el => {
            const text = el.textContent.trim();
            const words = text.split(/\s+/);

            el.innerHTML = words.map((word, i) => {
                return `<span class="reveal-mask"><span style="display:inline-block; transform: translateY(110%); transition-delay: ${i * 50}ms;">${word}</span></span>`;
            }).join(' ');

            // Trigger reveal when in viewport
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        entry.target.querySelectorAll('.reveal-mask').forEach(mask => {
                            mask.classList.add('in-view');
                        });
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.3 });

            observer.observe(el);
        });
    }

    // ============================================================
    // Hero Mouse Move Effect
    // ============================================================
    function initHeroMouseEffect() {
        const heroes = document.querySelectorAll('[data-hero-mouse]');
        heroes.forEach(hero => {
            const layers = hero.querySelectorAll('[data-mouse-layer]');

            hero.addEventListener('mousemove', (e) => {
                const rect = hero.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;

                layers.forEach(layer => {
                    const depth = parseFloat(layer.getAttribute('data-mouse-layer')) || 1;
                    const xShift = x * depth * 20;
                    const yShift = y * depth * 20;
                    layer.style.transform = `translate(${xShift}px, ${yShift}px)`;
                });
            });

            hero.addEventListener('mouseleave', () => {
                layers.forEach(layer => {
                    layer.style.transform = '';
                });
            });
        });
    }

    // ============================================================
    // Magnetic Buttons
    // ============================================================
    function initMagneticButtons() {
        const buttons = document.querySelectorAll('[data-magnetic]');
        buttons.forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                const strength = parseFloat(btn.getAttribute('data-magnetic')) || 0.3;

                btn.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    // ============================================================
    // Mouse Trail Effect (Cursor follower dots)
    // ============================================================
    function initMouseTrail() {
        if (!window.matchMedia('(hover: hover)').matches) return;

        const trailContainer = document.querySelector('[data-mouse-trail]');
        if (!trailContainer) return;

        let lastTime = 0;
        const throttle = 30;

        document.addEventListener('mousemove', (e) => {
            const now = Date.now();
            if (now - lastTime < throttle) return;
            lastTime = now;

            const dot = document.createElement('div');
            dot.className = 'trail-dot';
            dot.style.cssText = `
                position: fixed;
                width: 6px;
                height: 6px;
                background: #00d4ff;
                border-radius: 50%;
                pointer-events: none;
                left: ${e.clientX - 3}px;
                top: ${e.clientY - 3}px;
                z-index: 9999;
                opacity: 0.6;
                box-shadow: 0 0 10px rgba(0, 212, 255, 0.5);
                transition: opacity 0.8s ease, transform 0.8s ease;
            `;
            trailContainer.appendChild(dot);

            setTimeout(() => {
                dot.style.opacity = '0';
                dot.style.transform = 'scale(0)';
                setTimeout(() => dot.remove(), 800);
            }, 50);
        });
    }

    // ============================================================
    // Stagger Reveal
    // ============================================================
    function initStaggerReveal() {
        const containers = document.querySelectorAll('[data-stagger]');

        containers.forEach(container => {
            const children = container.children;
            const delay = parseInt(container.getAttribute('data-stagger')) || 100;

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        Array.from(children).forEach((child, i) => {
                            setTimeout(() => {
                                child.classList.add('visible', 'in-view');
                            }, i * delay);
                        });
                        observer.unobserve(container);
                    }
                });
            }, { threshold: 0.1 });

            observer.observe(container);
        });
    }

    // ============================================================
    // Mouse Wheel Horizontal Scroll
    // ============================================================
    function initHorizontalScroll() {
        const containers = document.querySelectorAll('[data-horizontal-scroll]');
        containers.forEach(container => {
            container.addEventListener('wheel', (e) => {
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                    e.preventDefault();
                    container.scrollLeft += e.deltaY;
                }
            }, { passive: false });
        });
    }

    // ============================================================
    // Scroll Progress Bar
    // ============================================================
    function initScrollProgress() {
        const progressBar = document.querySelector('[data-scroll-progress]');
        if (!progressBar) return;

        function updateProgress() {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = (scrollTop / scrollHeight) * 100;
            progressBar.style.width = progress + '%';
        }

        window.addEventListener('scroll', updateProgress, { passive: true });
        updateProgress();
    }

    // ============================================================
    // Animated Number Ticker
    // ============================================================
    function initNumberTicker() {
        const tickers = document.querySelectorAll('[data-ticker]');
        tickers.forEach(ticker => {
            const text = ticker.textContent;
            const max = parseInt(ticker.getAttribute('data-ticker')) || 9999;

            ticker.innerHTML = '';
            for (let i = 0; i <= max.toString().length + 2; i++) {
                const digit = document.createElement('span');
                digit.style.cssText = `
                    display: inline-block;
                    transition: transform 0.6s cubic-bezier(0.65, 0, 0.35, 1);
                    overflow: hidden;
                    height: 1.2em;
                    width: 0.6em;
                    text-align: center;
                    vertical-align: middle;
                `;
                ticker.appendChild(digit);
            }
        });
    }

    // ============================================================
    // Smooth Tab Indicator
    // ============================================================
    function initTabIndicator() {
        const tabContainers = document.querySelectorAll('[data-tab-group]');

        tabContainers.forEach(container => {
            const triggers = container.querySelectorAll('[data-tab-trigger]');

            triggers.forEach(trigger => {
                trigger.addEventListener('click', function() {
                    const rect = this.getBoundingClientRect();
                    const parentRect = this.parentElement.getBoundingClientRect();

                    // Move indicator (if exists)
                    const indicator = this.parentElement.querySelector('.tab-indicator');
                    if (indicator) {
                        indicator.style.transform = `translateX(${rect.left - parentRect.left}px)`;
                        indicator.style.width = `${rect.width}px`;
                    }
                });
            });
        });
    }

    // ============================================================
    // Section Reveal Observer
    // ============================================================
    function initSectionReveal() {
        const sections = document.querySelectorAll('[data-section-reveal]');

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15 });

            sections.forEach(section => observer.observe(section));
        }
    }

    // ============================================================
    // Direction-aware Scroll Reveal (slide in from sides based on scroll direction)
    // ============================================================
    function initDirectionReveal() {
        let lastScroll = 0;
        const directionMap = new WeakMap();

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.classList.contains('revealed')) {
                    const direction = directionMap.get(entry.target) || 'up';
                    entry.target.classList.add('revealed', `from-${direction}`);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('[data-reveal]').forEach(el => {
            observer.observe(el);
        });

        window.addEventListener('scroll', () => {
            const current = window.scrollY;
            const direction = current > lastScroll ? 'down' : 'up';
            lastScroll = current;

            document.querySelectorAll('[data-reveal]:not(.revealed)').forEach(el => {
                directionMap.set(el, direction);
            });
        }, { passive: true });
    }

    // ============================================================
    // Live Time Update (for elements like timestamps)
    // ============================================================
    function initLiveTime() {
        const elements = document.querySelectorAll('[data-time]');

        function updateTime() {
            const now = new Date();
            elements.forEach(el => {
                const format = el.getAttribute('data-time') || 'locale';
                if (format === 'locale') {
                    el.textContent = now.toLocaleString();
                }
            });
        }

        if (elements.length > 0) {
            updateTime();
            setInterval(updateTime, 1000);
        }
    }

    // ============================================================
    // Initialize
    // ============================================================
    function init() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            // Reduced motion: skip heavy animations
            return;
        }

        initHeroCanvas();
        initTextReveal();
        initHeroMouseEffect();
        initMagneticButtons();
        // initMouseTrail(); // Disabled by default to avoid performance issues
        initStaggerReveal();
        initHorizontalScroll();
        initScrollProgress();
        initTabIndicator();
        initSectionReveal();
        initLiveTime();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
