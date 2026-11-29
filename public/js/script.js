// Example starter JavaScript for disabling form submissions if there are invalid fields
(() => {
    "use strict";

    // Fetch all the forms we want to apply custom Bootstrap validation styles to
    const forms = document.querySelectorAll(".needs-validation");

    // Loop over them and prevent submission
    Array.from(forms).forEach((form) => {
        form.addEventListener(
            "submit",
            (event) => {
                if (!form.checkValidity()) {
                    event.preventDefault();
                    event.stopPropagation();
                }

                form.classList.add("was-validated");
            },
            false
        );
    });
})();

const taxSwitch = document.getElementById("switchCheckDefault");
if (taxSwitch) {
    // Retain the project's existing 18% GST rate for the display calculation.
    const gstRate = 0.18;
    const currency = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
        minimumFractionDigits: 0,
    });
    const floatingSwitch = document.getElementById("floatingGstSwitch");
    const floatingControl = document.getElementById("floatingGst");
    const priceAnimations = new WeakMap();
    const updatePrices = (animate = false) => {
        if (floatingSwitch) floatingSwitch.checked = taxSwitch.checked;
        document.querySelectorAll(".listing-price").forEach((price) => {
            const basePrice = Number(price.dataset.basePrice);
            const total = taxSwitch.checked ? basePrice * (1 + gstRate) : basePrice;
            const formatted = currency.format(Math.round((total + Number.EPSILON) * 100) / 100);
            const changed = price.textContent !== formatted;
            price.textContent = formatted;
            priceAnimations.get(price)?.cancel();
            const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (animate && changed && !reducedMotion && price.animate) {
                priceAnimations.set(price, price.animate([
                    { opacity: 0.35 },
                    { opacity: 1 },
                ], { duration: 240, easing: "ease-out" }));
            }
        });
    };
    taxSwitch.addEventListener("change", () => updatePrices(true));
    if (floatingSwitch) {
        floatingSwitch.addEventListener("change", () => {
            taxSwitch.checked = floatingSwitch.checked;
            updatePrices(true);
        });
    }
    if (floatingControl) {
        const desktop = window.matchMedia("(min-width: 992px)");
        const mobileSlot = document.getElementById("mobileGstSlot");
        const navbar = document.querySelector(".site-navbar");
        const originalControl = taxSwitch.closest(".tax-toggle");
        const controlLabel = floatingControl.querySelector(".gst-control > span");
        floatingSwitch.setAttribute("aria-label", "Show price with GST");
        const updateFloatingControl = () => {
            if (mobileSlot && floatingControl.parentElement !== mobileSlot) mobileSlot.appendChild(floatingControl);
            controlLabel.textContent = "GST";
            floatingControl.title = "Include 18% GST in nightly prices";
            // Compare against the sticky header, rather than waiting until the
            // original switch has completely left the viewport.
            const headerBottom = navbar ? navbar.getBoundingClientRect().bottom : 0;
            const scrolledPastSwitch = originalControl.getBoundingClientRect().bottom <= headerBottom;
            floatingControl.hidden = !scrolledPastSwitch;
            document.body.classList.toggle("has-floating-gst", false);
            navbar?.classList.toggle("has-navbar-gst", scrolledPastSwitch);
        };
        let scrollFrame = null;
        const scheduleFloatingUpdate = () => {
            if (scrollFrame !== null) return;
            scrollFrame = window.requestAnimationFrame(() => {
                scrollFrame = null;
                updateFloatingControl();
            });
        };
        window.addEventListener("scroll", scheduleFloatingUpdate, { passive: true });
        window.addEventListener("resize", scheduleFloatingUpdate);
        window.addEventListener("pageshow", updateFloatingControl);
        desktop.addEventListener("change", updateFloatingControl);
        updateFloatingControl();
    }
    // Also synchronize if the browser restores the switch after navigation.
    window.addEventListener("pageshow", () => updatePrices());
    updatePrices();
}
const categoryBar = document.getElementById("filters");
const activeCategory = categoryBar?.querySelector('[aria-current="page"]');
if (activeCategory) {
    categoryBar.scrollLeft = activeCategory.offsetLeft
        - (categoryBar.clientWidth - activeCategory.offsetWidth) / 2;
}

// Only success notifications expire; errors remain available until dismissed.
document.querySelectorAll(".alert-success[data-auto-dismiss]").forEach((alert) => {
    window.setTimeout(() => {
        if (!alert.isConnected) return;
        if (window.bootstrap?.Alert) {
            window.bootstrap.Alert.getOrCreateInstance(alert).close();
        } else {
            alert.remove();
        }
    }, Number(alert.dataset.autoDismiss));
});
