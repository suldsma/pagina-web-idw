// js/main.js
import { initializeLocalStorage } from './initLocalStorage.js'; // Para inicializar datos de prueba.

/**
 * Muestra una alerta Bootstrap en la pantalla.
 */
export function showAlert(message, type, duration = 5000) {
    const alertPlaceholder = document.getElementById('alert-placeholder');
    if (!alertPlaceholder) return; // Salgo si no hay placeholder.

    const validTypes = ['success', 'danger', 'warning', 'info'];
    if (!validTypes.includes(type)) return; // Salgo si el tipo no es válido.

    const alertWrapper = document.createElement('div');
    alertWrapper.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show d-block" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button>
        </div>
    `;
    alertPlaceholder.appendChild(alertWrapper);

    // Cierro la alerta automáticamente.
    setTimeout(() => {
        const bsAlert = new bootstrap.Alert(alertWrapper.querySelector('.alert'));
        bsAlert.dispose();
        alertWrapper.remove();
    }, duration);
}

/**
 * Obtiene el próximo ID disponible para una clave de LocalStorage.
 */
export function getNextId(key) {
    const items = getItems(key);
    if (items.length === 0) return 1;
    const maxId = Math.max(...items.map(item => item.id));
    return maxId + 1;
}

/**
 * Obtiene todos los elementos de una clave específica de LocalStorage.
 */
export function getItems(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

/**
 * Guarda un array de elementos en una clave específica de LocalStorage.
 */
export function saveItems(key, items) {
    localStorage.setItem(key, JSON.stringify(items));
}

// Defino las claves de LocalStorage que usaré.
export const LOCAL_STORAGE_KEYS = {
    SALONES: 'salones',
    SERVICIOS: 'servicios',
    IMAGENES: 'imagenes',
    PRESUPUESTOS: 'presupuesto',
    USERS: 'users'
};

/**
 * Inicializa las claves de LocalStorage y un usuario administrador por defecto.
 */
export function initializeLocalStorageKeys() {
    // Aseguro que todas mis claves de LocalStorage existan.
    Object.values(LOCAL_STORAGE_KEYS).forEach(key => {
        if (localStorage.getItem(key) === null) {
            saveItems(key, []);
        }
    });

    // Creo el usuario administrador por defecto si no existe.
    const users = getItems(LOCAL_STORAGE_KEYS.USERS);
    if (users.length === 0 || !users.some(user => user.username === 'integrador')) {
        const defaultAdmin = {
            id: 1,
            username: 'integrador',
            password: 'idw',
        };
        saveItems(LOCAL_STORAGE_KEYS.USERS, [defaultAdmin]);
        showAlert('Usuario administrador por defecto creado: integrador / idw', 'info', 7000);
    }
}

// Ejecuto la inicialización cuando el DOM esté listo.
document.addEventListener('DOMContentLoaded', () => {
    initializeLocalStorageKeys(); // Inicializo claves y admin.
    initializeLocalStorage(); // Cargo datos de prueba.

    // Inicializo AOS si está disponible.
    if (typeof AOS !== 'undefined') {
        AOS.init();
    }
});