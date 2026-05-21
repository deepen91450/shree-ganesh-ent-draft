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
        const btn = e.target.closest(".btn, .btn-primary, .btn-secondary, .about-btn, .add-to-cart-btn, .enquire-btn");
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

    /* ── INIT ── */
    document.addEventListener("DOMContentLoaded", () => {
        attachReveal();
        attachCounters();
    });

    // Also run after fonts + images load
    window.addEventListener("load", () => {
        attachReveal();
        attachCounters();
    });

})();
