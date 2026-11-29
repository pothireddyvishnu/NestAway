(() => {
    const input = document.querySelector(".navbar-search input[name=search]");
    const list = document.getElementById("search-suggestions");
    if (!input || !list) return;

    let timer;
    let request;
    let active = -1;

    function close() {
        clearTimeout(timer);
        request?.abort();
        list.hidden = true;
        list.replaceChildren();
        input.setAttribute("aria-expanded", "false");
        input.removeAttribute("aria-activedescendant");
        active = -1;
    }

    function select(option) {
        input.value = option.dataset.value;
        close();
        input.form.requestSubmit();
    }

    input.addEventListener("input", () => {
        close();
        const query = input.value.trim();
        if (query.length < 2) return;

        timer = setTimeout(async () => {
            const controller = new AbortController();
            request = controller;
            try {
                const params = new URLSearchParams({ q: query });
                const response = await fetch("/listings/suggestions?" + params, { signal: controller.signal });
                if (!response.ok) return;
                const suggestions = await response.json();
                if (controller.signal.aborted || document.activeElement !== input || !suggestions.length) return;

                suggestions.forEach((suggestion, index) => {
                    const option = document.createElement("li");
                    option.id = "search-suggestion-" + index;
                    option.setAttribute("role", "option");
                    option.setAttribute("aria-selected", "false");
                    option.dataset.value = suggestion;

                    const icon = document.createElement("span");
                    icon.className = "suggestion-icon fa-solid fa-magnifying-glass";
                    icon.setAttribute("aria-hidden", "true");

                    const label = document.createElement("span");
                    label.className = "suggestion-label";
                    const start = suggestion.toLowerCase().indexOf(query.toLowerCase());
                    if (start < 0) {
                        label.textContent = suggestion;
                    } else {
                        const match = document.createElement("strong");
                        match.textContent = suggestion.slice(start, start + query.length);
                        label.append(suggestion.slice(0, start), match, suggestion.slice(start + query.length));
                    }

                    option.append(icon, label);
                    list.append(option);
                });
                list.hidden = false;
                input.setAttribute("aria-expanded", "true");
            } catch {
                // The normal search form remains available if suggestions fail.
            }
        }, 200);
    });

    input.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            close();
            return;
        }
        if (list.hidden) return;

        const options = list.children;
        if (event.key === "Enter" && active >= 0) {
            event.preventDefault();
            select(options[active]);
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            options[active]?.setAttribute("aria-selected", "false");
            const step = event.key === "ArrowDown" ? 1 : -1;
            active = active < 0 && step === -1 ? options.length - 1
                : (active + step + options.length) % options.length;
            const option = options[active];
            option.setAttribute("aria-selected", "true");
            input.setAttribute("aria-activedescendant", option.id);
            option.scrollIntoView({ block: "nearest" });
        }
    });

    list.addEventListener("mousedown", event => event.preventDefault());
    list.addEventListener("click", event => {
        const option = event.target.closest('[role="option"]');
        if (option) select(option);
    });
    input.addEventListener("blur", () => {
        // Allow a touch selection to finish before dismissing the list.
        if (!list.matches(":hover")) close();
    });
    document.addEventListener("pointerdown", event => {
        if (event.target !== input && !list.contains(event.target)) close();
    });
})();
