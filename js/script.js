console.log("Shree Ganesh Enterprises — loaded");

/* ── MOBILE MENU ── */
function toggleMenu() {
    const nav = document.getElementById("mobileNav");
    if (nav) nav.classList.toggle("open");
}

/* ── GLOBAL TOAST ── */
function showToast(msg, type = "info") {
    const t = document.getElementById("toast");
    if (!t) return;
    t.innerText = msg;
    t.style.background = type === "success"
        ? "linear-gradient(135deg,#10b981,#059669)"
        : type === "error"
        ? "linear-gradient(135deg,#ef4444,#dc2626)"
        : "linear-gradient(135deg,#2563eb,#1e40af)";
    t.classList.remove("show");
    void t.offsetWidth;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2600);
}

/* ── CART COUNT ── */
function updateCartCount() {
    fetch("/cart/count")
        .then(res => res.json())
        .then(data => {
            ["cart-count","cart-count-mobile","cart-count-mobile-menu"].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.textContent = data.count;
            });
        })
        .catch(() => {});
}

/* ── MAIN INIT ── */
document.addEventListener("DOMContentLoaded", () => {

    updateCartCount();

    /* QTY BUTTONS */
    document.querySelectorAll(".qty-box").forEach(box => {
        const plus  = box.querySelector(".plus");
        const minus = box.querySelector(".minus");
        const input = box.querySelector(".qty-input") || box.querySelector("#qty");
        if (!plus || !minus || !input) return;
        const max = parseInt(input.getAttribute("max")) || 200;

        input.addEventListener("input", () => {
            let v = parseInt(input.value) || 1;
            if (v < 1) v = 1;
            if (v > max) { v = max; showToast("Maximum " + max + " allowed", "error"); }
            input.value = v;
        });
        plus.addEventListener("click",  () => {
            let v = parseInt(input.value) || 1;
            if (v >= max) { showToast("Max limit reached", "error"); return; }
            input.value = v + 1;
        });
        minus.addEventListener("click", () => {
            let v = parseInt(input.value) || 1;
            if (v > 1) input.value = v - 1;
        });
    });

    /* CSRF */
    const csrfToken  = document.querySelector('meta[name="_csrf"]')?.getAttribute("content");
    const csrfHeader = document.querySelector('meta[name="_csrf_header"]')?.getAttribute("content");

    /* ADD TO CART */
    document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const productId = btn.getAttribute("data-product-id");
            const qtyInput  = btn.closest(".product-card")?.querySelector(".qty-input") || document.querySelector("#qty");
            const qty = qtyInput ? qtyInput.value : 1;

            const headers = { "Content-Type": "application/x-www-form-urlencoded", "X-Requested-With": "XMLHttpRequest" };
            if (csrfToken && csrfHeader) headers[csrfHeader] = csrfToken;

            fetch("/cart/ajax/add", { method: "POST", headers, body: "id=" + productId + "&qty=" + qty })
                .then(res => res.json())
                .then(data => {
                    if (data.error === "not_logged_in") {
                        window.location.href = "/login?redirect=" + encodeURIComponent(window.location.href);
                        return;
                    }
                    showToast("Added to Cart!", "success");
                    updateCartCount();
                })
                .catch(() => showToast("Something went wrong", "error"));
        });
    });

    /* PRODUCT CARD CLICK */
    document.querySelectorAll(".product-card").forEach(card => {
        card.addEventListener("click", (e) => {
            if (e.target.closest(".qty-box,.add-to-cart-btn,.view-details-btn,.enquire-btn,button,input,a")) return;
            const url = card.getAttribute("data-url");
            if (url) window.location.href = url;
        });
    });

    /* ENQUIRY FORM SUBMIT FEEDBACK */
    document.querySelectorAll(".enquiry-form").forEach(form => {
        form.addEventListener("submit", () => {
            const btn = form.querySelector("button[type='submit']");
            if (btn) {
                btn.textContent = "Sending...";
                btn.classList.add("loading");
            }
        });
    });

    /* AUTO-DISMISS SUCCESS FLASH */
    const successMsg = document.querySelector(".success-msg");
    if (successMsg) {
        setTimeout(() => {
            successMsg.style.transition = "opacity 0.6s ease";
            successMsg.style.opacity = "0";
        }, 5000);
    }

});

/* ── SAFE FALLBACK ── */
if (typeof window.openProductCard !== "function") {
    window.openProductCard = function () {};
}
