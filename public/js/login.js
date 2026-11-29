(() => {
    const password = document.getElementById("password");
    const visibility = document.querySelector(".password-visibility");
    if (!password || !visibility) return;

    visibility.addEventListener("click", () => {
        const show = password.type === "password";
        password.type = show ? "text" : "password";
        visibility.textContent = show ? "Hide" : "Show";
        visibility.setAttribute("aria-pressed", String(show));
    });
})();
