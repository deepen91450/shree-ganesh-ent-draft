/* =====================================================
   ANIMATIONS ENGINE — Shree Ganesh Enterprises
===================================================== */

(function () {
    "use strict";

    /* ── PAGE LOAD FADE-IN ── */
    document.documentElement.style.opacity = "0";
    document.documentElement.style.transition = "opacity 0.45s ease";
    window.addEventListener("load", () => {
        document.documentElement.style.opacity = "1";
    });

    /* ── NAVBAR SHRINK ON SCROLL ── */
    const header = document.querySelector("header");
    let lastScroll = 0;

    window.addEventListener("scroll", () => {
        const y = window.scrollY;

        if (y > 60) {
            header && header.classList.add("header-compact");
        } else {
            header && header.classList.remove("header-compact");
        }

        // Hide on scroll-down, reveal on scroll-up
        if (y > lastScroll && y > 120) {
            header && header.classList.add("header-hidden");
        } else {
            header && header.classList.remove("header-hidden");
        }
        lastScroll = y <= 0 ? 0 : y;
    }, { passive: true });

    /* ── ACTIVE NAV LINK ── */
    const path = window.location.pathname.split("?")[0];
    document.querySelectorAll(".header-nav .nav-link, .mobile-nav-panel a").forEach(a => {
        const href = a.getAttribute("href");
        if (href === path || (path === "/" && href === "/") || (path !== "/" && href !== "/" && path.startsWith(href))) {
            a.classList.add("active");
        }
    });

    /* ── SCROLL REVEAL (staggered) ── */
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const siblings = el.parentElement ? [...el.parentElement.children] : [el];
            const idx = siblings.indexOf(el);
            setTimeout(() => {
                el.classList.add("visible");
            }, idx * 90);
            revealObserver.unobserve(el);
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });

    function attachReveal() {
        document.querySelectorAll(
            ".reveal, .category-card, .why-card, .mvv-card, .contact-card, .product-card, .stat-item"
        ).forEach(el => {
            if (!el.classList.contains("visible")) {
                el.classList.add("reveal");
                revealObserver.observe(el);
            }
        });
    }

    /* ── COUNTER ANIMATION ── */
    function animateCounter(el) {
        const target = parseInt(el.getAttribute("data-count"), 10);
        if (isNaN(target)) return;
        const suffix = el.getAttribute("data-suffix") || "";
        const duration = 1800;
        const start = performance.now();

        function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            el.textContent = Math.round(eased * target) + suffix;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
        });
    }, { threshold: 0.5 });

    function attachCounters() {
        document.querySelectorAll("[data-count]").forEach(el => counterObserver.observe(el));
    }

    /* ── BUTTON RIPPLE ── */
    document.addEventListener("click", (e) => {
        const btn = e.target.closest(
            ".btn, .btn-primary, .btn-secondary, .about-btn, .add-to-cart-btn, .enquire-btn," +
            ".auth-submit, .cart-checkout-btn, .enquiry-form button[type='submit']," +
            ".search-box button, .logout-btn, .btn-signup, .btn-login, .whatsapp-btn, .category-btn"
        );
        if (!btn) return;

        const ripple = document.createElement("span");
        ripple.className = "ripple-fx";
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.cssText = `
            width:${size}px; height:${size}px;
            left:${e.clientX - rect.left - size / 2}px;
            top:${e.clientY - rect.top - size / 2}px;
        `;
        btn.style.position = btn.style.position || "relative";
        btn.style.overflow = "hidden";
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });

    /* ── PARALLAX HERO ── */
    const heroSlider = document.querySelector(".hero-section");
    if (heroSlider) {
        window.addEventListener("scroll", () => {
            const y = window.scrollY;
            if (y < 600) {
                heroSlider.style.setProperty("--parallax-y", y * 0.3 + "px");
            }
        }, { passive: true });
    }

    /* ── SMOOTH IMAGE LOAD ── */
    document.querySelectorAll("img").forEach(img => {
        if (img.complete) return;
        img.style.opacity = "0";
        img.style.transition = "opacity 0.5s ease";
        img.addEventListener("load", () => { img.style.opacity = "1"; });
    });

    /* ── FLOATING LABEL INPUTS ── */
    document.querySelectorAll(".enquiry-form input, .enquiry-form textarea, .enquiry-form select").forEach(input => {
        const wrap = input.parentElement;
        if (!wrap.classList.contains("field-wrap")) return;
        input.addEventListener("focus", () => wrap.classList.add("active"));
        input.addEventListener("blur", () => {
            if (!input.value) wrap.classList.remove("active");
        });
        if (input.value) wrap.classList.add("active");
    });

    /* ── MOBILE OVERLAY (close on outside click) ── */
    document.addEventListener("click", (e) => {
        const panel = document.getElementById("mobileNav");
        const btn = document.querySelector(".mobile-menu-btn");
        if (panel && panel.classList.contains("open") && !panel.contains(e.target) && !btn?.contains(e.target)) {
            panel.classList.remove("open");
        }
    });

    /* ── SHARED PARTICLE FACTORY ── */
    function createParticleSystem(container, opts) {
        opts = opts || {};
        const COUNT  = opts.count  || 75;
        const DIST   = opts.dist   || 90;
        const MOUSE_RADIUS = 100;

        const canvas = document.createElement("canvas");
        canvas.style.cssText =
            "position:absolute;top:0;left:0;width:100%;height:100%;" +
            "pointer-events:none;z-index:" + (opts.zIndex || 2) + ";opacity:" + (opts.opacity || 0.4) + ";";
        const pos = window.getComputedStyle(container).position;
        if (pos === "static") container.style.position = "relative";
        if (window.getComputedStyle(container).overflow === "visible") container.style.overflow = "hidden";
        container.insertBefore(canvas, container.firstChild);

        const ctx = canvas.getContext("2d");
        let particles = [];
        let mouse = { x: -9999, y: -9999 };

        function resize() {
            canvas.width  = container.offsetWidth;
            canvas.height = container.offsetHeight;
        }

        function rand(a, b) { return a + Math.random() * (b - a); }

        function makeParticle() {
            return {
                x: rand(0, canvas.width),
                y: rand(0, canvas.height),
                r:    rand(0.7, 2.5),
                dx:   rand(-0.28, 0.28),
                dy:   rand(-0.55, 0.05),
                alpha: rand(0.1, 0.55),
                hue:  Math.random() < 0.4 ? 38 : 214,
                ox: 0, oy: 0
            };
        }

        function resetParticle(p) {
            p.x = rand(0, canvas.width);
            p.y = canvas.height + 8;
            p.dx = rand(-0.28, 0.28);
            p.dy = rand(-0.55, -0.1);
            p.alpha = rand(0.1, 0.55);
            p.ox = 0; p.oy = 0;
        }

        resize();
        window.addEventListener("resize", resize, { passive: true });

        for (let i = 0; i < COUNT; i++) particles.push(makeParticle());

        /* Track mouse relative to canvas */
        container.addEventListener("mousemove", function(e) {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        }, { passive: true });
        container.addEventListener("mouseleave", function() {
            mouse.x = -9999; mouse.y = -9999;
        }, { passive: true });

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            /* Connection lines */
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const d  = Math.sqrt(dx * dx + dy * dy);
                    if (d < DIST) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(147,197,253,${0.1 * (1 - d / DIST)})`;
                        ctx.lineWidth = 0.65;
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }

            /* Dots + mouse repulsion */
            particles.forEach(p => {
                /* Mouse repulsion */
                const mdx = p.x - mouse.x;
                const mdy = p.y - mouse.y;
                const md  = Math.sqrt(mdx * mdx + mdy * mdy);
                if (md < MOUSE_RADIUS && md > 0) {
                    const force = (MOUSE_RADIUS - md) / MOUSE_RADIUS;
                    p.ox = (mdx / md) * force * 2.5;
                    p.oy = (mdy / md) * force * 2.5;
                } else {
                    p.ox *= 0.88;
                    p.oy *= 0.88;
                }

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${p.hue},85%,72%,${p.alpha})`;
                ctx.fill();

                p.x += p.dx + p.ox;
                p.y += p.dy + p.oy;

                if (p.y < -8) resetParticle(p);
                if (p.x < -5) p.x = canvas.width + 5;
                if (p.x > canvas.width + 5) p.x = -5;
            });

            requestAnimationFrame(draw);
        }

        draw();
    }

    /* ── BANNER / HERO PARTICLES ── */
    function initHeroParticles() {
        const hero =
            document.querySelector(".hero-section") ||
            document.querySelector(".about-hero") ||
            document.querySelector(".contact-header") ||
            document.querySelector(".category-page-hero") ||
            document.querySelector(".category-banner");
        if (!hero) return;
        createParticleSystem(hero, { count: 80, dist: 90, zIndex: 2, opacity: 0.38 });
    }

    /* ── FOOTER PARTICLES ── */
    function initFooterParticles() {
        const footer = document.querySelector("footer.footer");
        if (!footer) return;
        createParticleSystem(footer, { count: 70, dist: 80, zIndex: 0, opacity: 0.42 });
    }

    /* ── INIT ── */
    document.addEventListener("DOMContentLoaded", () => {
        attachReveal();
        attachCounters();
    });

    // Also run after fonts + images load
    window.addEventListener("load", () => {
        attachReveal();
        attachCounters();
        initHeroParticles();
        initFooterParticles();
        initPageLoadIntro();
    });

    /* ── GLOW CURSOR ── */
    if (!window.matchMedia("(pointer: coarse)").matches) {
        const glow = document.createElement("div");
        glow.id = "cursor-glow";
        document.body.appendChild(glow);

        let cx = -200, cy = -200, tx = -200, ty = -200;
        let raf;

        document.addEventListener("mousemove", (e) => {
            tx = e.clientX;
            ty = e.clientY;
            if (glow.style.opacity === "0" || !glow.style.opacity) {
                glow.style.opacity = "1";
                cx = tx; cy = ty;
            }
        }, { passive: true });

        const hoverTargets = "a, button, input, textarea, select, [data-url], .category-card, .product-card";
        document.addEventListener("mouseover", (e) => {
            if (e.target.closest(hoverTargets)) glow.classList.add("cursor-hover");
        }, { passive: true });
        document.addEventListener("mouseout", (e) => {
            if (e.target.closest(hoverTargets)) glow.classList.remove("cursor-hover");
        }, { passive: true });

        document.addEventListener("mouseleave", () => { glow.style.opacity = "0"; }, { passive: true });

        function animateCursor() {
            cx += (tx - cx) * 0.14;
            cy += (ty - cy) * 0.14;
            glow.style.left = cx + "px";
            glow.style.top  = cy + "px";
            raf = requestAnimationFrame(animateCursor);
        }
        animateCursor();
    }

    /* ── PAGE LOAD INTRO ── */
    function initPageLoadIntro() {
        const heroContent = document.querySelector(".hero-content");
        if (heroContent) {
            heroContent.querySelectorAll("h1, p, a, button").forEach((el, i) => {
                el.classList.add("hero-intro-animate");
                el.style.animationDelay = (0.15 + i * 0.14) + "s";
            });
        }
        const aboutHero = document.querySelector(".about-hero-content, .contact-header");
        if (aboutHero) {
            aboutHero.querySelectorAll("h1, h2, p").forEach((el, i) => {
                el.classList.add("hero-intro-animate");
                el.style.animationDelay = (0.12 + i * 0.12) + "s";
            });
        }
    }

})();
