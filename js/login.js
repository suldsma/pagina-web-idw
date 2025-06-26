// js/login.js

// Importo las funciones que necesito de main.js para mis alertas y el manejo de datos.
import { showAlert, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';

// Defino las URLs a las que voy a redirigir.
const ADMIN_DASHBOARD_URL = '/admin/administracion.html';
const LOGIN_PAGE_URL = './login.html';

/**
 * Función para intentar loguear al usuario. Primero pruebo con una API, si falla, intento con usuarios guardados localmente.
 * @param {string} username - El nombre de usuario.
 * @param {string} password - La contraseña.
 * @returns {Promise<boolean>} Devuelve true si el login fue exitoso, false si no.
 */
export async function loginUser(username, password) {
    if (!username || !password) {
        showAlert('Por favor, ingresa tu nombre de usuario y contraseña.', 'danger');
        return false;
    }

    // Intento loguearme usando una API externa (DummyJSON para este ejemplo).
    try {
        const response = await fetch('https://dummyjson.com/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username,
                password: password,
            })
        });

        // Si la API responde OK, procesamos los datos.
        if (response.ok) {
            const data = await response.json(); // Parseo la respuesta.

            // Guardo el token y los datos del usuario en sessionStorage.
            const token = data.token;
            const currentUser = {
                id: data.id,
                username: data.username,
                email: data.email,
                firstName: data.firstName,
                lastName: data.lastName,
                role: 'admin' // Asumo que los usuarios de la API son administradores.
            };

            sessionStorage.setItem('accessToken', token);
            sessionStorage.setItem('isAuthenticated', 'true');
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));

            showAlert('¡Acceso concedido! Redirigiendo...', 'success');
            return true;
        } else {
            // Si la API falla, muestro el error de la API y luego intento con un usuario local.
            const errorData = await response.json();
            showAlert(`Error con la API: ${errorData.message || 'Credenciales inválidas.'}`, 'danger');
            console.warn('Fallo el login con la API. Intentando con usuario local...');
            return await loginUserLocal(username, password); // Llamo a mi función de login local.
        }
    } catch (error) {
        // Si hay un error de red o similar, también intento con el usuario local.
        console.error('Error de red al intentar login con la API:', error);
        showAlert('Ocurrió un error de red. Intentando con usuario local.', 'warning');
        return await loginUserLocal(username, password);
    }
}

/**
 * Función para autenticar al usuario usando los datos guardados en LocalStorage (como un "fallback" o para desarrollo).
 * @param {string} username - El nombre de usuario.
 * @param {string} password - La contraseña.
 * @returns {boolean} Devuelve true si el login local fue exitoso, false si no.
 */
async function loginUserLocal(username, password) {
    const users = getItems(LOCAL_STORAGE_KEYS.USERS); // Obtengo los usuarios locales.
    // Busco un usuario que coincida.
    const foundUser = users.find(u => u.username === username && u.password === password);

    if (foundUser) {
        // Si encuentro el usuario, guardo la sesión en sessionStorage.
        sessionStorage.setItem('accessToken', 'local_dummy_token_123'); // Token de ejemplo.
        sessionStorage.setItem('isAuthenticated', 'true');
        sessionStorage.setItem('currentUser', JSON.stringify({
            id: foundUser.id,
            username: foundUser.username,
            email: foundUser.email || '',
            firstName: foundUser.firstName || '',
            lastName: foundUser.lastName || '',
            role: foundUser.role || 'viewer' // Rol por defecto si no está.
        }));
        showAlert('Acceso concedido con usuario local.', 'success');
        return true;
    } else {
        // Si no se encuentra, muestro error.
        showAlert('Credenciales incorrectas. Inténtalo de nuevo.', 'danger');
        return false;
    }
}


/**
 * Verifica si el usuario tiene una sesión activa (mirando sessionStorage).
 * @returns {boolean} True si está logueado, false si no.
 */
export function isUserLoggedIn() {
    return sessionStorage.getItem('isAuthenticated') === 'true';
}

/**
 * Obtiene la información del usuario actual desde sessionStorage.
 * @returns {object|null} El objeto de usuario o null si no hay sesión.
 */
export function getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

/**
 * Redirige al usuario al panel de administración.
 */
export function redirectToAdminDashboard() {
    window.location.href = ADMIN_DASHBOARD_URL;
}

/**
 * Cierra la sesión del usuario, limpia sessionStorage y redirige al login.
 */
export function logout() {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('currentUser');
    showAlert('Sesión cerrada. Redirigiendo al inicio de sesión.', 'info');
    // Espero un poco antes de redirigir para que se vea la alerta.
    setTimeout(() => {
        window.location.href = LOGIN_PAGE_URL;
    }, 1000);
}

// Cuando la página carga, configuro el comportamiento de login/logout en el nav.
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;

    // Si ya estoy logueado y estoy en la página de login, redirijo.
    if (path.includes('login.html') && isUserLoggedIn()) {
        showAlert('Ya estás logueado. Redirigiendo al panel de administración.', 'info', 1500);
        setTimeout(() => {
            redirectToAdminDashboard();
        }, 1000);
    }

    // Obtengo los elementos del menú de navegación.
    const navLoginItem = document.getElementById('nav-login-item');
    const navLogoutItem = document.getElementById('nav-logout-item');
    const navAdminLink = document.getElementById('nav-admin-link');

    if (isUserLoggedIn()) {
        // Si estoy logueado, muestro "Cerrar Sesión" y el enlace de administración.
        if (navLoginItem) navLoginItem.classList.add('d-none'); // Oculto "Iniciar Sesión".
        if (navLogoutItem) navLogoutItem.classList.remove('d-none'); // Muestro "Cerrar Sesión".

        const currentUser = getCurrentUser();
        // Muestro el nombre del usuario en el enlace de admin si existe.
        if (navAdminLink) {
            if (currentUser?.username) {
                navAdminLink.textContent = `Administración (${currentUser.username})`;
                navAdminLink.classList.remove('d-none'); // Aseguro que el link sea visible.
            } else {
                navAdminLink.textContent = `Administración`;
                navAdminLink.classList.add('d-none'); // Si no hay usuario, oculto el link.
            }
        }
    } else {
        // Si no estoy logueado, muestro "Iniciar Sesión" y oculto lo demás.
        if (navLoginItem) navLoginItem.classList.remove('d-none'); // Muestro "Iniciar Sesión".
        if (navLogoutItem) navLogoutItem.classList.add('d-none'); // Oculto "Cerrar Sesión".
        if (navAdminLink) navAdminLink.classList.add('d-none'); // Oculto el link de admin.
    }
});