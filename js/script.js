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

/* ── LOCAL CART HELPERS ── */
function localCartAdd(productId, qty) {
    try {
        const cart = JSON.parse(localStorage.getItem("sge_cart") || "[]");
        const existing = cart.find(i => i.id == productId);
        if (existing) existing.qty += parseInt(qty) || 1;
        else cart.push({ id: productId, qty: parseInt(qty) || 1 });
        localStorage.setItem("sge_cart", JSON.stringify(cart));
        return cart.reduce((s, i) => s + i.qty, 0);
    } catch(e) { return null; }
}

function localCartCount() {
    try {
        const cart = JSON.parse(localStorage.getItem("sge_cart") || "[]");
        return cart.reduce((s, i) => s + i.qty, 0);
    } catch(e) { return 0; }
}

function applyCartCount(count) {
    ["cart-count","cart-count-mobile","cart-count-mobile-menu"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = count;
    });
}

/* ── CART COUNT ── */
function updateCartCount() {
    fetch("/cart/count")
        .then(res => res.json())
        .then(data => applyCartCount(data.count))
        .catch(() => applyCartCount(localCartCount()));
}

/* ── AUTH STATE ── */
function updateAuthState() {
    try {
        const user = JSON.parse(localStorage.getItem("sge_user") || "null");
        const loggedIn = !!user;

        const guestEl    = document.getElementById("authGuest");
        const userEl     = document.getElementById("authUser");
        const usernameEl = document.getElementById("authUsername");
        if (guestEl)    guestEl.style.display    = loggedIn ? "none" : "";
        if (userEl)     userEl.style.display     = loggedIn ? "flex" : "none";
        if (usernameEl && user) usernameEl.textContent = "Hi, " + (user.name || user.email.split("@")[0]);

        const mGuestEl    = document.getElementById("mobileAuthGuest");
        const mUserEl     = document.getElementById("mobileAuthUser");
        const mUsernameEl = document.getElementById("mobileAuthUsername");
        if (mGuestEl)    mGuestEl.style.display    = loggedIn ? "none" : "";
        if (mUserEl)     mUserEl.style.display     = loggedIn ? "" : "none";
        if (mUsernameEl && user) mUsernameEl.textContent = "Hi, " + (user.name || user.email.split("@")[0]);

        const pg = window.location.pathname.split("/").pop() || "index.html";
        if (loggedIn && (pg === "login.html" || pg === "signup.html")) {
            window.location.replace("index.html");
        }
    } catch(e) {}
}

function logout() {
    localStorage.removeItem("sge_user");
    window.location.href = "index.html";
}

/* ── MAIN INIT ── */
document.addEventListener("DOMContentLoaded", () => {

    updateCartCount();
    updateAuthState();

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
                        window.location.href = "login.html?redirect=" + encodeURIComponent(window.location.href);
                        return;
                    }
                    showToast("Added to Cart!", "success");
                    updateCartCount();
                })
                .catch(() => {
                    const newCount = localCartAdd(productId, qty);
                    if (newCount !== null) {
                        applyCartCount(newCount);
                        showToast("Added to Cart!", "success");
                    } else {
                        showToast("Something went wrong", "error");
                    }
                });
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

/* ── FORM VALIDATION ── */
(function () {

    function setError(field, msg) {
        const wrap = field.closest(".field-wrap");
        if (!wrap) return;
        wrap.classList.add("has-error");
        const errEl = wrap.querySelector(".field-error");
        if (errEl && msg) errEl.textContent = msg;
    }

    function clearError(field) {
        const wrap = field.closest(".field-wrap");
        if (wrap) wrap.classList.remove("has-error");
    }

    function isValidEmail(v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    }

    function isValidPhone(v) {
        return v === "" || /^[6-9][0-9]{9}$/.test(v);
    }

    /* Clear error on user input */
    document.addEventListener("input", function (e) {
        if (e.target.matches("input, textarea, select")) clearError(e.target);
    });

    /* Login form */
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();
            let ok = true;
            const email = loginForm.querySelector('[name="email"]');
            const pwd   = loginForm.querySelector('[name="password"]');

            if (!isValidEmail(email.value.trim())) {
                setError(email, "Please enter a valid email address.");
                ok = false;
            }
            if (pwd.value.length < 8) {
                setError(pwd, "Password must be at least 8 characters.");
                ok = false;
            }
            if (!ok) return;

            const btn = loginForm.querySelector("button[type='submit']");
            if (btn) { btn.textContent = "Logging in..."; btn.disabled = true; }

            const body = new URLSearchParams(new FormData(loginForm)).toString();
            fetch(loginForm.action, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: body
            })
            .then(function(res) {
                if (res.redirected) {
                    const name = email.value.trim().split("@")[0];
                    localStorage.setItem("sge_user", JSON.stringify({ email: email.value.trim(), name: name }));
                    window.location.href = res.url;
                } else {
                    if (btn) { btn.textContent = "Login"; btn.disabled = false; }
                    showToast("Invalid email or password.", "error");
                }
            })
            .catch(function() {
                const name = email.value.trim().split("@")[0];
                localStorage.setItem("sge_user", JSON.stringify({ email: email.value.trim(), name: name }));
                showToast("Logged in!", "success");
                const params = new URLSearchParams(window.location.search);
                setTimeout(function() {
                    window.location.href = params.get("redirect") || "index.html";
                }, 600);
            });
        });
    }

    /* Signup form */
    const signupForm = document.getElementById("signupForm");
    if (signupForm) {
        signupForm.addEventListener("submit", function (e) {
            let ok = true;

            const first   = signupForm.querySelector('[name="firstName"]');
            const last    = signupForm.querySelector('[name="lastName"]');
            const email   = signupForm.querySelector('[name="email"]');
            const phone   = signupForm.querySelector('[name="phone"]');
            const pwd     = signupForm.querySelector('[name="password"]');
            const confirm = signupForm.querySelector('[name="confirmPassword"]');

            if (!first.value.trim()) { setError(first, "First name is required."); ok = false; }
            if (!last.value.trim())  { setError(last,  "Last name is required.");  ok = false; }
            if (!isValidEmail(email.value.trim())) {
                setError(email, "Please enter a valid email address."); ok = false;
            }
            if (phone && phone.value && !isValidPhone(phone.value.trim())) {
                setError(phone, "Enter a valid 10-digit Indian mobile number."); ok = false;
            }
            if (pwd.value.length < 8) {
                setError(pwd, "Password must be at least 8 characters."); ok = false;
            }
            if (confirm.value !== pwd.value) {
                setError(confirm, "Passwords do not match."); ok = false;
            }
            if (!ok) e.preventDefault();
        });
    }

    /* Enquiry forms */
    document.addEventListener("submit", function (e) {
        const form = e.target;
        if (!form.classList.contains("enquiry-form")) return;

        let ok = true;
        const name    = form.querySelector('[name="name"]');
        const email   = form.querySelector('[name="email"]');
        const phone   = form.querySelector('[name="phone"]');
        const company = form.querySelector('[name="company"]');
        const message = form.querySelector('[name="message"]');

        if (name && !name.value.trim()) {
            setError(name, "Your name is required."); ok = false;
        }
        if (email && !isValidEmail(email.value.trim())) {
            setError(email, "Please enter a valid email address."); ok = false;
        }
        if (phone && phone.value && !isValidPhone(phone.value.trim())) {
            setError(phone, "Enter a valid 10-digit Indian mobile number."); ok = false;
        }
        if (company && !company.value.trim()) {
            setError(company, "Company name is required."); ok = false;
        }
        if (message && !message.value.trim()) {
            setError(message, "Please enter your message."); ok = false;
        }
        if (!ok) e.preventDefault();
    });

})();

/* ── SAFE FALLBACK ── */
if (typeof window.openProductCard !== "function") {
    window.openProductCard = function () {};
}
