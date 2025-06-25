// js/main.js
import { initializeLocalStorage } from './initLocalStorage.js'; // Importo la inicialización de datos de prueba

/**
 * Muestro una alerta tipo Bootstrap en la pantalla.
 * @param {string} message - El mensaje a mostrar.
 * @param {string} type - El tipo de alerta ('success', 'danger', 'warning', 'info').
 * @param {number} [duration=5000] - Cuánto tiempo se muestra la alerta en milisegundos.
 */
export function showAlert(message, type, duration = 5000) {
    const alertPlaceholder = document.getElementById('alert-placeholder');
    if (!alertPlaceholder) {
        console.error('Placeholder de alerta no encontrado. Revisa tu HTML.');
        return;
    }

    const validTypes = ['success', 'danger', 'warning', 'info'];
    if (!validTypes.includes(type)) {
        console.error(`Tipo de alerta inválido: ${type}.`);
        return;
    }

    const alertWrapper = document.createElement('div');
    alertWrapper.innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show d-block" role="alert">
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button>
        </div>
    `;
    alertPlaceholder.appendChild(alertWrapper);

    // Quito la alerta automáticamente después de la duración especificada
    setTimeout(() => {
        const bsAlert = new bootstrap.Alert(alertWrapper.querySelector('.alert'));
        bsAlert.dispose();
        alertWrapper.remove();
    }, duration);
}

/**
 * Obtengo el próximo ID disponible para un tipo de elemento en LocalStorage.
 * @param {string} key - La clave de LocalStorage (ej. 'salones', 'servicios').
 * @returns {number} El siguiente ID disponible.
 */
export function getNextId(key) {
    const items = getItems(key);
    if (items.length === 0) {
        return 1;
    }
    const maxId = Math.max(...items.map(item => item.id));
    return maxId + 1;
}

/**
 * Obtengo todos los elementos de una clave específica de LocalStorage.
 * @param {string} key - La clave de LocalStorage.
 * @returns {Array} Un array de objetos, o un array vacío si no hay datos.
 */
export function getItems(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

/**
 * Guardo un array de elementos en una clave específica de LocalStorage.
 * @param {string} key - La clave de LocalStorage.
 * @param {Array} items - El array de objetos a guardar.
 */
export function saveItems(key, items) {
    localStorage.setItem(key, JSON.stringify(items));
}

// Defino las claves que usaré para LocalStorage en todo el proyecto
export const LOCAL_STORAGE_KEYS = {
    SALONES: 'salones',
    SERVICIOS: 'servicios',
    IMAGENES: 'imagenes',
    PRESUPUESTOS: 'presupuesto',
    USERS: 'users'
};

/**
 * Inicializo las claves de LocalStorage y el usuario administrador por defecto si no existen.
 */
export function initializeLocalStorageKeys() {
    console.log('Verificando y/o inicializando LocalStorage...');

    // Aseguro que todas mis claves de LocalStorage estén inicializadas (vacías si no tienen datos)
    Object.values(LOCAL_STORAGE_KEYS).forEach(key => {
        if (localStorage.getItem(key) === null) {
            saveItems(key, []);
            console.log(`LocalStorage key "${key}" inicializada.`);
        }
    });

    // Creo el usuario administrador por defecto si no existe
    const users = getItems(LOCAL_STORAGE_KEYS.USERS);
    if (users.length === 0 || !users.some(user => user.username === 'integrador')) {
        const defaultAdmin = {
            id: 1,
            username: 'integrador',
            password: 'idw',
        };
        saveItems(LOCAL_STORAGE_KEYS.USERS, [defaultAdmin]);
        console.log('Usuario administrador por defecto "integrador" creado.');
        showAlert('Usuario administrador por defecto creado: integrador / idw', 'info', 7000);
    } else {
        console.log('Usuario administrador ya existe.');
    }
}

// Ejecuto la inicialización de LocalStorage y AOS cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    initializeLocalStorageKeys(); // Mi función para inicializar datos
    initializeLocalStorage(); // Esto es para cargar los datos de prueba de initLocalStorage.js

    // Inicializo AOS si está disponible en la página
    if (typeof AOS !== 'undefined') {
        AOS.init();
    }
});