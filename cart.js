(() => {
    const STORAGE_KEY = "chella-scent-cart-v1";
    const ACCESS_KEY = "YOUR_WEB3FORMS_ACCESS_KEY";
    const drawer = document.querySelector("#cart-drawer");
    const backdrop = document.querySelector("[data-cart-backdrop]");
    const itemsElement = document.querySelector("[data-cart-items]");
    const totalElement = document.querySelector("[data-cart-total]");
    const form = document.querySelector("[data-order-form]");
    const statusElement = document.querySelector("[data-order-status]");
    const requestedGoods = document.querySelector("[data-requested-goods]");
    const currency = amount => `₦${amount.toLocaleString("en-NG")}`;
    const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

    let cart = [];
    let returnFocus = null;
    let toastTimer;

    function loadCart() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            if (!Array.isArray(parsed)) throw new TypeError("Saved cart data is not an array.");
            cart = parsed.filter(item =>
                item &&
                typeof item.id === "string" &&
                typeof item.name === "string" &&
                Number.isSafeInteger(item.price) &&
                item.price >= 0 &&
                Number.isSafeInteger(item.quantity) &&
                item.quantity > 0
            );
        } catch (error) {
            console.error("Could not read the saved scent bag.", error);
            cart = [];
            if (statusElement) {
                setStatus("We couldn't load your saved bag in this browser. You can still add items for this visit.", "error");
            }
        }
    }

    function saveCart() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        } catch (error) {
            console.error("Could not save the scent bag in this browser.", error);
            if (statusElement) {
                setStatus("Your browser could not save the bag between pages. Keep this page open while ordering.", "error");
            }
        }
    }

    function orderSummary() {
        const lines = cart.map(item => `${item.name} (${item.size}) x ${item.quantity} — ${currency(item.price * item.quantity)}`);
        return `${lines.join("\n")}\nTotal: ${currency(cart.reduce((sum, item) => sum + item.price * item.quantity, 0))}`;
    }

    function updateBadge() {
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        document.querySelectorAll("[data-cart-count]").forEach(badge => {
            badge.textContent = String(count);
        });
    }

    function renderCart() {
        if (!itemsElement || !totalElement) return;
        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        totalElement.textContent = currency(total);
        if (requestedGoods) requestedGoods.value = cart.length ? orderSummary() : "";

        if (!cart.length) {
            itemsElement.innerHTML = '<p class="cart-empty">Your scent bag is empty — <a href="menu.html">explore the menu</a>.</p>';
        } else {
            itemsElement.innerHTML = cart.map(item => `
                <article class="cart-item">
                    <div>
                        <h3>${escapeHTML(item.name)}</h3>
                        <p>${escapeHTML(item.size)} · ${currency(item.price)} each</p>
                        <button class="remove-item" type="button" data-cart-remove="${escapeHTML(item.id)}" aria-label="Remove ${escapeHTML(item.name)}">Remove</button>
                    </div>
                    <div class="cart-item-side">
                        <strong>${currency(item.price * item.quantity)}</strong>
                        <div class="cart-quantity" aria-label="Quantity for ${escapeHTML(item.name)}">
                            <button type="button" data-cart-decrease="${escapeHTML(item.id)}" aria-label="Decrease quantity of ${escapeHTML(item.name)}">−</button>
                            <span>${item.quantity}</span>
                            <button type="button" data-cart-increase="${escapeHTML(item.id)}" aria-label="Increase quantity of ${escapeHTML(item.name)}">+</button>
                        </div>
                    </div>
                </article>`).join("");
        }
        updateBadge();
    }

    function setStatus(message, state = "") {
        if (!statusElement) return;
        statusElement.textContent = message;
        if (state) statusElement.dataset.state = state;
        else delete statusElement.dataset.state;
    }

    function showToast(message) {
        let toast = document.querySelector("[data-toast]");
        if (!toast) {
            toast = document.createElement("div");
            toast.className = "toast";
            toast.dataset.toast = "true";
            toast.setAttribute("role", "status");
            toast.setAttribute("aria-live", "polite");
            document.body.append(toast);
        }
        toast.textContent = message;
        toast.classList.add("is-visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
    }

    function openCart(trigger) {
        if (!drawer || !backdrop) return;
        returnFocus = trigger || document.activeElement;
        drawer.hidden = false;
        backdrop.hidden = false;
        document.body.classList.add("cart-open");
        document.querySelectorAll("[data-cart-open]").forEach(button => button.setAttribute("aria-expanded", "true"));
        requestAnimationFrame(() => {
            drawer.classList.add("is-open");
            backdrop.classList.add("is-open");
        });
        drawer.querySelector("[data-cart-close]")?.focus();
    }

    function closeCart() {
        if (!drawer || !backdrop || drawer.hidden) return;
        drawer.classList.remove("is-open");
        backdrop.classList.remove("is-open");
        document.body.classList.remove("cart-open");
        document.querySelectorAll("[data-cart-open]").forEach(button => button.setAttribute("aria-expanded", "false"));
        window.setTimeout(() => {
            if (!drawer.classList.contains("is-open")) {
                drawer.hidden = true;
                backdrop.hidden = true;
            }
        }, 310);
        if (returnFocus && typeof returnFocus.focus === "function") returnFocus.focus();
    }

    function updateItem(id, change) {
        const item = cart.find(entry => entry.id === id);
        if (!item) return;
        item.quantity += change;
        if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
        saveCart();
        renderCart();
    }

    function addProduct(id, button) {
        const card = button?.closest("[data-product-card]");
        const product = card ? {
            id,
            name: card.dataset.productName,
            size: card.dataset.productSize,
            price: Number(card.dataset.productPrice)
        } : null;
        if (!product) {
            console.error(`Product "${id}" is not present in the catalog.`);
            showToast("Sorry, this item could not be added.");
            return;
        }
        const existing = cart.find(item => item.id === product.id);
        if (existing) existing.quantity += 1;
        else cart.push({
            id: product.id,
            name: product.name,
            size: product.size,
            price: product.price,
            quantity: 1
        });
        saveCart();
        renderCart();
        showToast(`${product.name} added to your bag`);
        const badge = document.querySelector("[data-cart-count]");
        if (badge) {
            badge.classList.remove("is-bouncing");
            void badge.offsetWidth;
            badge.classList.add("is-bouncing");
        }
        if (button) button.setAttribute("aria-label", `${product.name} added to order`);
        openCart(button);
    }

    function showReceipt(orderText, customerName, deliveryLocation, phoneNumber) {
        const receipt = document.createElement("section");
        receipt.className = "order-receipt";
        const heading = document.createElement("h3");
        heading.textContent = "Order request sent";
        const message = document.createElement("p");
        message.textContent = `Thank you, ${customerName}. Your request has been sent to Chella Scent House. We will contact you at ${phoneNumber} to confirm availability, delivery to ${deliveryLocation} and payment.`;
        const list = document.createElement("pre");
        list.textContent = orderText;
        const done = document.createElement("button");
        done.className = "button";
        done.type = "button";
        done.textContent = "Continue browsing";
        done.addEventListener("click", closeCart);
        receipt.append(heading, message, list, done);
        form.replaceWith(receipt);
    }

    async function submitOrder(event) {
        event.preventDefault();
        if (!form) return;
        if (!cart.length) {
            setStatus("Your scent bag is empty. Add an item before submitting an order.", "error");
            return;
        }
        const nameInput = form.elements.customer_name;
        const locationInput = form.elements.delivery_location;
        const phoneInput = form.elements.phone_number;
        nameInput.setCustomValidity(nameInput.value.trim() ? "" : "Enter your full name.");
        locationInput.setCustomValidity(locationInput.value.trim() ? "" : "Enter your delivery address and state.");
        const phoneDigits = phoneInput.value.replace(/\D/g, "");
        phoneInput.setCustomValidity(phoneDigits.length >= 7 && phoneDigits.length <= 15
            ? ""
            : "Enter a valid phone or WhatsApp number, including country code if needed.");
        if (!form.reportValidity()) {
            setStatus("Please complete your name, delivery location and phone number.", "error");
            return;
        }
        if (!ACCESS_KEY || ACCESS_KEY === "YOUR_WEB3FORMS_ACCESS_KEY") {
            setStatus("The online email service is not activated yet. Please send this request by WhatsApp to 0810 971 1149 or email oche.solomon@gmail.com.", "error");
            return;
        }

        const submitButton = form.querySelector('[type="submit"]');
        const originalLabel = submitButton.textContent;
        const orderText = orderSummary();
        const customerName = nameInput.value.trim();
        const deliveryLocation = locationInput.value.trim();
        const phoneNumber = phoneInput.value.trim();
        const payload = new FormData(form);
        payload.set("access_key", ACCESS_KEY);
        payload.set("subject", "New Chella Scent House order request");
        payload.set("from_name", "Chella Scent House website");
        payload.set("requested_goods", orderText);

        submitButton.disabled = true;
        submitButton.textContent = "Sending Order…";
        setStatus("Sending your order request…");
        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                body: payload,
                headers: { Accept: "application/json" }
            });
            const result = await response.json();
            if (!response.ok || !result.success) {
                throw new Error(result.message || `The email service returned status ${response.status}.`);
            }
            cart = [];
            saveCart();
            renderCart();
            showReceipt(orderText, customerName, deliveryLocation, phoneNumber);
        } catch (error) {
            console.error("Order submission failed.", error);
            setStatus(`We couldn't send your order: ${error.message} Please try again or contact us directly.`, "error");
            submitButton.disabled = false;
            submitButton.textContent = originalLabel;
        }
    }

    loadCart();
    renderCart();
    document.addEventListener("click", event => {
        const addButton = event.target.closest("[data-add-to-cart]");
        if (addButton) {
            addProduct(addButton.dataset.addToCart, addButton);
            return;
        }
        const openButton = event.target.closest("[data-cart-open]");
        if (openButton) {
            openCart(openButton);
            return;
        }
        if (event.target.closest("[data-cart-close]") || event.target === backdrop) {
            closeCart();
            return;
        }
        const removeButton = event.target.closest("[data-cart-remove]");
        if (removeButton) {
            cart = cart.filter(item => item.id !== removeButton.dataset.cartRemove);
            saveCart();
            renderCart();
            return;
        }
        const increaseButton = event.target.closest("[data-cart-increase]");
        if (increaseButton) {
            updateItem(increaseButton.dataset.cartIncrease, 1);
            return;
        }
        const decreaseButton = event.target.closest("[data-cart-decrease]");
        if (decreaseButton) updateItem(decreaseButton.dataset.cartDecrease, -1);
    });
    form?.querySelectorAll('input[name="customer_name"], input[name="delivery_location"], input[name="phone_number"]').forEach(input => {
        input.addEventListener("input", () => {
            input.setCustomValidity("");
            if (statusElement?.dataset.state === "error") setStatus("");
        });
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeCart();
        if (event.key === "Tab" && drawer && !drawer.hidden) {
            const focusable = [...drawer.querySelectorAll('button:not(:disabled), input:not(:disabled), a[href], textarea:not(:disabled)')];
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
    form?.addEventListener("submit", submitOrder);
    document.querySelectorAll("[data-current-year]").forEach(element => {
        element.textContent = String(new Date().getFullYear());
    });

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });
        document.querySelectorAll(".reveal:not([data-reveal-observed])").forEach(element => {
            element.dataset.revealObserved = "true";
            observer.observe(element);
        });
    } else {
        document.querySelectorAll(".reveal").forEach(element => element.classList.add("is-visible"));
    }
})();
