// js/main.js
import { initializeLocalStorage } from './initLocalStorage.js';

export function showAlert(message, type, duration = 5000) {
    const alertPlaceholder = document.getElementById('alert-placeholder');
    if (!alertPlaceholder) return;

    const validTypes = ['success', 'danger', 'warning', 'info'];
    if (!validTypes.includes(type)) return;

    const alertWrapper = document.createElement('div');
    alertWrapper.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show d-block" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button>
        </div>
    `;
    alertPlaceholder.appendChild(alertWrapper);

    setTimeout(() => {
        const bsAlert = new bootstrap.Alert(alertWrapper.querySelector('.alert'));
        bsAlert.dispose();
        alertWrapper.remove();
    }, duration);
}

export function getNextId(key) {
    const items = getItems(key);
    if (items.length === 0) return 1;
    const maxId = Math.max(...items.map(item => item.id));
    return maxId + 1;
}

export function getItems(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

export function saveItems(key, items) {
    localStorage.setItem(key, JSON.stringify(items));
}

export const LOCAL_STORAGE_KEYS = {
    SALONES: 'salones',
    SERVICIOS: 'servicios',
    IMAGENES: 'imagenes',
    PRESUPUESTOS: 'presupuesto',
    USERS: 'users'
};

export function initializeLocalStorageKeys() {
    Object.values(LOCAL_STORAGE_KEYS).forEach(key => {
        if (localStorage.getItem(key) === null) {
            saveItems(key, []);
        }
    });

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

document.addEventListener('DOMContentLoaded', () => {
    initializeLocalStorageKeys();
    initializeLocalStorage();

    if (typeof AOS !== 'undefined') {
        AOS.init();
    }
});