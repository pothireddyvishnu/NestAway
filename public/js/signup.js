(() => {
    const password = document.getElementById("password");
    const confirmation = document.getElementById("confirm-password");
    const visibility = document.querySelector(".password-visibility");
    if (!password || !confirmation || !visibility) return;

    const validateConfirmation = () => {
        confirmation.setCustomValidity(
            confirmation.value && confirmation.value !== password.value
                ? "Passwords must match."
                : ""
        );
    };
    password.addEventListener("input", validateConfirmation);
    confirmation.addEventListener("input", validateConfirmation);
    password.form.addEventListener("submit", validateConfirmation, true);
    visibility.addEventListener("click", () => {
        const show = password.type === "password";
        password.type = confirmation.type = show ? "text" : "password";
        visibility.textContent = show ? "Hide" : "Show";
        visibility.setAttribute("aria-pressed", String(show));
    });
})();
