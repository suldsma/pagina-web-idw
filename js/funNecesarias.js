// Importa las funciones necesarias desde login.js y main.js
import { loginUser, redirectToAdminDashboard } from './js/login.js'; // Asegúrate de que esta ruta sea correcta
import { showAlert } from './js/main.js'; // Asegúrate de que esta ruta sea correcta

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');

    if (loginForm) {
        loginForm.addEventListener('submit', async (event) => {
            event.preventDefault(); // Evita el envío del formulario por defecto

            // Bootstrap validación de formulario
            if (!loginForm.checkValidity()) {
                event.stopPropagation();
                loginForm.classList.add('was-validated');
                return;
            }

            const username = document.getElementById('inputUsername').value;
            const password = document.getElementById('inputPassword').value;

            // Llama a la función de login (que ahora maneja la API y el fallback local)
            const success = await loginUser(username, password);

            if (success) {
                // Si el login fue exitoso, redirige al dashboard de administración
                redirectToAdminDashboard();
            }
            // Si no fue exitoso, la función loginUser ya muestra una alerta de error.
        });
    }
});