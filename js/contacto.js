document.addEventListener('DOMContentLoaded', function () {
    AOS.init();

    const form = document.getElementById('contactForm');
    const alertPlaceholder = document.getElementById('alert-placeholder');

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        e.stopPropagation();

        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        showAlert('✅ ¡Tu mensaje fue enviado con éxito! Nos pondremos en contacto pronto.', 'success', 5000);

        form.reset();
        form.classList.remove('was-validated');
    });
});