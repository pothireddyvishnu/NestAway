(() => {
    const dialog = document.getElementById("confirm-action");
    const title = document.getElementById("confirm-action-title");
    let pending;
    let confirmedForm;

    document.addEventListener("submit", event => {
        const form = event.target;
        if (!form.matches("form[data-confirm]") || form === confirmedForm || event.defaultPrevented) return;

        if (typeof dialog?.showModal !== "function") {
            if (!window.confirm(form.dataset.confirm)) event.preventDefault();
            return;
        }

        event.preventDefault();
        if (dialog.open) return;
        pending = { form, submitter: event.submitter };
        dialog.returnValue = "";
        title.textContent = form.dataset.confirm;
        dialog.showModal();
    });

    dialog?.addEventListener("close", () => {
        const action = pending;
        pending = null;
        if (dialog.returnValue !== "confirm" || !action?.form.isConnected) return;
        confirmedForm = action.form;
        try {
            action.form.requestSubmit(action.submitter || undefined);
        } finally {
            confirmedForm = null;
        }
    });
})();
