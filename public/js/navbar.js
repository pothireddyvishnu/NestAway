(() => {
    const navbar = document.querySelector(".site-navbar");
    const menu = document.getElementById("navbarNavAltMarkup");
    const toggle = document.querySelector(".navbar-toggler");
    if (!navbar || !menu || !toggle || !window.bootstrap?.Collapse) return;

    const mobile = window.matchMedia("(max-width: 991.98px)");
    const backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.className = "nav-backdrop";
    backdrop.hidden = true;
    backdrop.tabIndex = -1;
    backdrop.setAttribute("aria-label", "Close navigation menu");
    navbar.after(backdrop);
    const content = [document.querySelector("main"), document.querySelector("footer")].filter(Boolean);
    const measureNavbar = () => {
        document.documentElement.style.setProperty("--navbar-height", `${navbar.getBoundingClientRect().height}px`);
    };
    const setOpen = (open) => {
        const active = open && mobile.matches;
        backdrop.hidden = !active;
        document.body.classList.toggle("mobile-menu-open", active);
        toggle.setAttribute("aria-label", active ? "Close navigation" : "Open navigation");
        content.forEach(element => { element.inert = active; });
    };
    const closeMenu = () => window.bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
    menu.addEventListener("show.bs.collapse", () => setOpen(true));
    menu.addEventListener("hidden.bs.collapse", () => setOpen(false));
    backdrop.addEventListener("click", closeMenu);
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !backdrop.hidden) {
            closeMenu();
            toggle.focus();
        }
    });
    menu.addEventListener("click", (event) => {
        if (mobile.matches && event.target.closest("a[href]")) closeMenu();
    });
    mobile.addEventListener("change", () => {
        setOpen(false);
        closeMenu();
        measureNavbar();
    });
    window.addEventListener("pageshow", () => {
        setOpen(mobile.matches && menu.classList.contains("show"));
        measureNavbar();
    });
    if ("ResizeObserver" in window) new ResizeObserver(measureNavbar).observe(navbar);
    else window.addEventListener("resize", measureNavbar);
    menu.querySelectorAll("a.nav-link").forEach(link => {
        if (link.getAttribute("href") === window.location.pathname) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }
    });
    measureNavbar();
})();
