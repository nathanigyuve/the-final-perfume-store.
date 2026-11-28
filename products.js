// EDIT HERE: Replace each product name, size, price, scent notes and tone.
// To use real photos, add the images to assets/products/ and replace the .product-visual CSS artwork in the card markup.
(() => {
const products = [
        {
            id: "oud-royale",
            name: "Oud Royale",
            category: "perfumes",
            categoryLabel: "Eau de parfum",
            size: "Extrait · 100ml",
            price: 45000,
            top: "Saffron",
            heart: "Rose",
            base: "Oud",
            moods: ["woody", "sweet"],
            featured: true,
            tone: "#b58b51"
        },
        {
            id: "velvet-bloom",
            name: "Velvet Bloom",
            category: "perfumes",
            categoryLabel: "Eau de parfum",
            size: "Eau de parfum · 50ml",
            price: 38000,
            top: "Bergamot",
            heart: "Rose",
            base: "Musk",
            moods: ["floral", "fresh"],
            featured: true,
            tone: "#c58d8c"
        },
        {
            id: "amber-muse",
            name: "Amber Muse",
            category: "oils",
            categoryLabel: "Perfume oil",
            size: "Perfume oil · 15ml",
            price: 12000,
            top: "Cardamom",
            heart: "Amber",
            base: "Vanilla",
            moods: ["sweet", "woody"],
            featured: true,
            tone: "#bf995b"
        },
        {
            id: "sandalwood-veil",
            name: "Sandalwood Veil",
            category: "oils",
            categoryLabel: "Perfume oil",
            size: "Perfume oil · 15ml",
            price: 14500,
            top: "Citrus",
            heart: "Iris",
            base: "Sandalwood",
            moods: ["woody", "fresh"],
            featured: false,
            tone: "#a99578"
        },
        {
            id: "golden-hour",
            name: "Golden Hour",
            category: "home",
            categoryLabel: "Reed diffuser",
            size: "Diffuser · 200ml",
            price: 22000,
            top: "Mandarin",
            heart: "Neroli",
            base: "Amber",
            moods: ["fresh", "sweet"],
            featured: false,
            tone: "#bca76d"
        },
        {
            id: "quiet-evening",
            name: "Quiet Evening",
            category: "home",
            categoryLabel: "Scented candle",
            size: "Candle · 220g",
            price: 18000,
            top: "Lavender",
            heart: "Cedar",
            base: "Tonka",
            moods: ["woody", "floral"],
            featured: false,
            tone: "#867e75"
        }
    ];

    const currency = amount => `₦${amount.toLocaleString("en-NG")}`;
    const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

    function productCard(product) {
        const searchable = [product.name, product.categoryLabel, product.top, product.heart, product.base, ...product.moods].join(" ");
        return `
            <article class="product-card reveal" data-product-card data-product-id="${escapeHTML(product.id)}" data-product-name="${escapeHTML(product.name)}" data-product-size="${escapeHTML(product.size)}" data-product-price="${product.price}" data-category="${product.category}" data-moods="${product.moods.join(" ")}" data-searchable="${escapeHTML(searchable)}">
                <div class="product-visual" style="--bottle-tone:${escapeHTML(product.tone)}" aria-hidden="true">
                    <span class="product-label">CHELLA<br>${escapeHTML(product.name)}</span>
                </div>
                <div class="product-info">
                    <span class="product-category">${escapeHTML(product.categoryLabel)}</span>
                    <h3>${escapeHTML(product.name)}</h3>
                    <div class="note-pills" aria-label="Scent notes">
                        <span class="note-pill">Top · ${escapeHTML(product.top)}</span>
                        <span class="note-pill">Heart · ${escapeHTML(product.heart)}</span>
                        <span class="note-pill">Base · ${escapeHTML(product.base)}</span>
                    </div>
                    <div class="product-bottom">
                        <div><span class="product-price">${currency(product.price)}</span><br><span class="product-size">${escapeHTML(product.size)}</span></div>
                        <button class="button button-small" type="button" data-add-to-cart="${escapeHTML(product.id)}">Add to Order</button>
                    </div>
                </div>
            </article>`;
    }

    function observeReveals(scope = document) {
        const items = scope.querySelectorAll(".reveal:not([data-reveal-observed])");
        if (!("IntersectionObserver" in window)) {
            items.forEach(item => item.classList.add("is-visible"));
            return;
        }
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
        items.forEach(item => {
            item.dataset.revealObserved = "true";
            observer.observe(item);
        });
    }

    const catalogGrid = document.querySelector("[data-product-grid]");
    const featuredGrid = document.querySelector("[data-featured-products]");
    let activeCategory = "all";
    let activeMood = "all";
    let searchQuery = "";

    if (catalogGrid) {
        catalogGrid.innerHTML = products.map(productCard).join("");
        const categoryButtons = document.querySelectorAll("[data-category]");
        const moodButtons = document.querySelectorAll("[data-mood]");

        function filterCatalog() {
            const cards = catalogGrid.querySelectorAll("[data-product-card]");
            let visible = 0;
            cards.forEach(card => {
                const categoryMatch = activeCategory === "all" || card.dataset.category === activeCategory;
                const moodMatch = activeMood === "all" || card.dataset.moods.split(" ").includes(activeMood);
                const queryMatch = card.dataset.searchable.toLowerCase().includes(searchQuery);
                const show = categoryMatch && moodMatch && queryMatch;
                if (show) {
                    if (card.hidden) {
                        card.hidden = false;
                        card.classList.add("filter-enter");
                        requestAnimationFrame(() => card.classList.remove("filter-enter"));
                    }
                    visible += 1;
                } else {
                    card.hidden = true;
                }
            });

            let empty = catalogGrid.querySelector("[data-empty-results]");
            if (!visible && !empty) {
                empty = document.createElement("p");
                empty.className = "product-empty";
                empty.dataset.emptyResults = "true";
                empty.textContent = "No scents match that search. Try another note or category.";
                catalogGrid.append(empty);
            } else if (visible && empty) {
                empty.remove();
            }
        }

        categoryButtons.forEach(button => button.addEventListener("click", () => {
            activeCategory = button.dataset.category;
            categoryButtons.forEach(tab => tab.setAttribute("aria-pressed", String(tab === button)));
            filterCatalog();
        }));
        moodButtons.forEach(button => button.addEventListener("click", () => {
            activeMood = button.dataset.mood;
            moodButtons.forEach(tab => tab.setAttribute("aria-pressed", String(tab === button)));
            filterCatalog();
        }));
        document.querySelector("[data-product-search]")?.addEventListener("input", event => {
            searchQuery = event.target.value.trim().toLowerCase();
            filterCatalog();
        });
        observeReveals(catalogGrid);
    }

    if (featuredGrid) {
        featuredGrid.innerHTML = products.filter(product => product.featured).map(productCard).join("");
        observeReveals(featuredGrid);
    }
})();
