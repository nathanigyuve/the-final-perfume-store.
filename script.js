/* ==========================================
   CHELLA SCENT HOUSE & ESSENTIALS
   Main Website Interaction Script
   ========================================== */

(() => {
    "use strict";

    // ======================================
    // 1. SELECTORS
    // ======================================

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        [...parent.querySelectorAll(selector)];


    // ======================================
    // 2. STICKY HEADER EFFECT
    // ======================================

    const header = $(".site-header");

    function updateHeader() {
        if (!header) return;

        header.classList.toggle(
            "is-scrolled",
            window.scrollY > 20
        );
    }

    window.addEventListener("scroll", updateHeader, {
        passive: true
    });

    updateHeader();


    // ======================================
    // 3. MOBILE NAVIGATION
    // ======================================

    const navigation = $(".primary-nav");
    const menuButton = $("[data-menu-toggle]");

    if (navigation && menuButton) {

        function closeMenu() {
            navigation.classList.remove("is-open");

            menuButton.setAttribute(
                "aria-expanded",
                "false"
            );
        }

        menuButton.addEventListener("click", () => {

            const isOpen =
                menuButton.getAttribute("aria-expanded") === "true";

            navigation.classList.toggle("is-open", !isOpen);

            menuButton.setAttribute(
                "aria-expanded",
                String(!isOpen)
            );
        });

        $$("a", navigation).forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });

        document.addEventListener("click", event => {

            if (
                !navigation.contains(event.target) &&
                !menuButton.contains(event.target)
            ) {
                closeMenu();
            }

        });
    }


    // ======================================
    // 4. SCROLL REVEAL ANIMATIONS
    // ======================================

    const revealElements = $$(".reveal");

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(
            entries => {

                entries.forEach(entry => {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("is-visible");

                        revealObserver.unobserve(entry.target);
                    }

                });

            },
            {
                threshold: 0.08,
                rootMargin: "0px 0px -20px 0px"
            }
        );

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("is-visible");
        });

    }


    // ======================================
    // 5. BACK TO TOP BUTTON
    // ======================================

    let backToTop = $("[data-back-to-top]");

    if (!backToTop) {

        backToTop = document.createElement("button");

        backToTop.type = "button";
        backToTop.className = "back-to-top";

        backToTop.textContent = "↑";

        backToTop.setAttribute(
            "aria-label",
            "Back to top"
        );

        backToTop.hidden = true;

        document.body.appendChild(backToTop);
    }

    function updateBackToTop() {

        backToTop.hidden = window.scrollY < 450;

    }

    window.addEventListener("scroll", updateBackToTop, {
        passive: true
    });

    updateBackToTop();

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });


    // ======================================
    // 6. AUTOMATIC COPYRIGHT YEAR
    // ======================================

    $$("[data-current-year]").forEach(element => {

        element.textContent = new Date().getFullYear();

    });


    // ======================================
    // 7. PRODUCT SEARCH SHORTCUT
    // ======================================

    const searchInput = $("[data-product-search]");

    if (searchInput) {

        document.addEventListener("keydown", event => {

            const typing =
                ["INPUT", "TEXTAREA"].includes(
                    document.activeElement.tagName
                );

            if (
                event.key === "/" &&
                !typing &&
                !event.ctrlKey &&
                !event.metaKey
            ) {

                event.preventDefault();

                searchInput.focus();

            }

            if (
                event.key === "Escape" &&
                document.activeElement === searchInput
            ) {

                searchInput.value = "";

                searchInput.dispatchEvent(
                    new Event("input", { bubbles: true })
                );

                searchInput.blur();

            }

        });

    }


    // ======================================
    // 8. ACCESSIBILITY IMPROVEMENTS
    // ======================================

    $$("a[href^='#']").forEach(link => {

        link.addEventListener("click", event => {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = $(targetId);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    });


    // ======================================
    // 9. ADDITIONAL STYLES
    // ======================================

    const extraStyles = document.createElement("style");

    extraStyles.textContent = `

        .site-header {
            transition: box-shadow .25s ease;
        }

        .site-header.is-scrolled {
            box-shadow: 0 8px 25px rgba(0,0,0,.15);
        }

        .back-to-top {
            position: fixed;
            right: 20px;
            bottom: 20px;
            z-index: 25;

            width: 46px;
            height: 46px;

            border: 1px solid #c5a059;
            border-radius: 50%;

            background: #4a0e17;
            color: white;

            font-size: 24px;
            cursor: pointer;

            box-shadow: 0 5px 18px rgba(0,0,0,.2);

            transition: transform .2s ease;
        }

        .back-to-top:hover {
            transform: translateY(-4px);
        }

        .back-to-top[hidden] {
            display: none;
        }

        .reveal {
            opacity: 0;
            transform: translateY(18px);

            transition:
                opacity .6s ease,
                transform .6s ease;
        }

        .reveal.is-visible {
            opacity: 1;
            transform: translateY(0);
        }

        @media (prefers-reduced-motion: reduce) {

            .reveal {
                opacity: 1;
                transform: none;
                transition: none;
            }

            html {
                scroll-behavior: auto;
            }

        }

    `;

    document.head.appendChild(extraStyles);


    // ======================================
    // 10. INITIALIZATION
    // ======================================

    document.addEventListener("DOMContentLoaded", () => {

        console.log(
            "%cCHELLA SCENT HOUSE",
            "color:#c5a059;font-size:20px;font-weight:bold;"
        );

        console.log(
            "Website interactions initialized successfully."
        );

    });

})();