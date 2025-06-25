// js/login.js

// Importo funciones y constantes de main.js para manejar alertas y LocalStorage
import { showAlert, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';

// Defino las URLs de redirección para mi aplicación
const ADMIN_DASHBOARD_URL = '/admin/administracion.html';
const LOGIN_PAGE_URL = './login.html';

/**
 * Función para autenticar al usuario usando los datos de LocalStorage.
 * @param {string} username - Nombre de usuario.
 * @param {string} password - Contraseña.
 * @returns {Promise<boolean>} Indica si el login fue exitoso.
 */
export async function loginUser(username, password) {
    if (!username || !password) {
        showAlert('Por favor, ingresa tu nombre de usuario y contraseña.', 'danger');
        return false;
    }

    // Obtengo la lista de usuarios de LocalStorage
    const users = getItems(LOCAL_STORAGE_KEYS.USERS);

    // Busco un usuario que coincida con las credenciales
    const foundUser = users.find(u => u.username === username && u.password === password);

    if (foundUser) {
        // Si el usuario existe, guardo la sesión en LocalStorage/SessionStorage
        localStorage.setItem('accessToken', 'local_dummy_token_123'); // Token dummy
        localStorage.setItem('isAuthenticated', 'true'); // Bandera de sesión
        sessionStorage.setItem('currentUser', JSON.stringify({
            id: foundUser.id,
            username: foundUser.username,
            role: (foundUser.username === 'integrador') ? 'admin' : 'user' // Asigno rol
        }));
        localStorage.setItem('userRole', (foundUser.username === 'integrador') ? 'admin' : 'user');

        showAlert('Inicio de sesión exitoso!', 'success');
        redirectToAdminDashboard(); // Redirijo al panel
        return true;
    } else {
        showAlert('Error al iniciar sesión: Credenciales inválidas.', 'danger');
        return false;
    }
}

/**
 * Redirige al usuario al panel de administración.
 */
function redirectToAdminDashboard() {
    window.location.href = ADMIN_DASHBOARD_URL;
}

/**
 * Verifica si el usuario está actualmente logueado.
 * @returns {boolean} True si hay una sesión activa, false de lo contrario.
 */
export function isUserLoggedIn() {
    return !!localStorage.getItem('accessToken') && localStorage.getItem('isAuthenticated') === 'true';
}

/**
 * Obtiene la información del usuario logueado de sessionStorage.
 * @returns {object|null} Objeto del usuario o null si no hay sesión.
 */
export function getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    try {
        return user ? JSON.parse(user) : null;
    } catch (e) {
        console.warn('No se pudo parsear la información del usuario de sessionStorage:', e);
        return null;
    }
}

/**
 * Cierra la sesión del usuario, eliminando los datos de sesión.
 */
export function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    sessionStorage.removeItem('currentUser');

    showAlert('Sesión cerrada.', 'info', 2000);
}

// Lógica que se ejecuta al cargar el script en cualquier página
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;

    // Conecto el formulario de login si estoy en login.html
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Valido el formulario
            if (!loginForm.checkValidity()) {
                loginForm.classList.add('was-validated');
                showAlert('Por favor, rellena todos los campos requeridos.', 'danger');
                return;
            }

            const username = document.getElementById('inputUsername').value;
            const password = document.getElementById('inputPassword').value;

            await loginUser(username, password); // Intento iniciar sesión
        });
    }

    // Conecto el botón de logout (para la navegación pública)
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            logout();
            // Redirijo a la página de login después de un breve retardo
            setTimeout(() => {
                window.location.href = LOGIN_PAGE_URL;
            }, 500);
        });
    }

    // Protección de rutas: si estoy en una página /admin/ y no logueado, redirijo
    if (path.includes('/admin/') && !isUserLoggedIn()) {
        if (!path.includes('login.html')) { // Evito bucle de redirección en la propia página de login
            showAlert('Acceso no autorizado. Por favor, inicia sesión.', 'warning', 2000);
            setTimeout(() => {
                window.location.href = '../login.html';
            }, 1500);
        }
    }

    // Si ya estoy logueado y visito login.html, redirijo al dashboard
    if (path.includes('login.html') && isUserLoggedIn()) {
        showAlert('Ya estás logueado. Redirigiendo al panel de administración.', 'info', 1500);
        setTimeout(() => {
            redirectToAdminDashboard();
        }, 1000);
    }

    // Actualizo los elementos de la interfaz de usuario (ej. botones de login/logout en el nav)
    const navLoginItem = document.getElementById('nav-login-item');
    const navLogoutItem = document.getElementById('nav-logout-item');
    const navAdminLink = document.getElementById('nav-admin-link');

    if (isUserLoggedIn()) {
        // Muestro logout y, si es admin, el link de administración
        if (navLoginItem) navLoginItem.classList.add('d-none');
        if (navLogoutItem) navLogoutItem.classList.remove('d-none');
        const currentUser = getCurrentUser();
        if (navAdminLink && currentUser?.username) {
            navAdminLink.textContent = `Administración (${currentUser.username})`; // Muestro el nombre del usuario
        } else if (navAdminLink) {
            navAdminLink.textContent = `Administración`;
        }
    } else {
        // Muestro login y oculto logout
        if (navLoginItem) navLoginItem.classList.remove('d-none');
        if (navLogoutItem) navLogoutItem.classList.add('d-none');
        if (navAdminLink) navAdminLink.textContent = `Administración`; // Aseguro el texto por defecto
    }
});