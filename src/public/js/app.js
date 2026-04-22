document.querySelectorAll(".needs-loading").forEach((form) => {
  form.addEventListener("submit", () => {
    const submitButton = form.querySelector('button[type="submit"]');

    if (!submitButton) {
      return;
    }

    const loadingText = submitButton.dataset.loadingText;

    if (loadingText) {
      submitButton.dataset.originalText = submitButton.innerHTML;
      submitButton.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>${loadingText}`;
    }

    submitButton.disabled = true;
  });
});
