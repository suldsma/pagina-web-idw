// js/administracion.js

// Importaciones necesarias para la funcionalidad del panel de administración
import { getItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn, logout } from './login.js';

// Ejecuta la lógica principal una vez que el DOM está completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    // Verifica si el usuario está logueado para controlar el acceso
    if (!isUserLoggedIn()) {
        console.warn('Usuario no logueado. Redirigiendo a la página de inicio de sesión.');
        window.location.href = '../login.html'; // Redirección al login
        return; // Detiene la ejecución si no hay sesión
    }

    // Si el usuario está autenticado, carga los datos del panel
    actualizarResumenAdministracion();
    cargarActividadReciente(); // Carga actividad simulada
    setupLogoutButton(); // Configura el botón de cerrar sesión
});

/**
 * Actualiza los datos numéricos en el dashboard, obteniendo información de LocalStorage.
 */
async function actualizarResumenAdministracion() {
    // Obtengo los datos de salones, presupuestos y usuarios.
    const salones = getItems(LOCAL_STORAGE_KEYS.SALONES) || [];
    const presupuestos = getItems(LOCAL_STORAGE_KEYS.PRESUPUESTOS) || [];
    const users = getItems(LOCAL_STORAGE_KEYS.USERS) || [];

    // Filtro para obtener solo los presupuestos pendientes.
    const presupuestosPendientes = presupuestos.filter(p => p.status === 'Pendiente');

    // Actualizo los elementos del DOM con los conteos.
    document.getElementById('total-salones').textContent = salones.length;
    document.getElementById('presupuestos-pendientes').textContent = presupuestosPendientes.length;
    document.getElementById('total-usuarios').textContent = users.length;
}

/**
 * Simula la carga de actividad reciente para mostrar en la tabla.
 */
function cargarActividadReciente() {
    // Defino datos de ejemplo para la actividad.
    const actividades = [
        { fecha: '2025-06-23', tipo: 'Presupuesto', descripcion: 'Nuevo presupuesto #1005 recibido.' },
        { fecha: '2025-06-22', tipo: 'Salón', descripcion: 'Salón "Aventura Mágica" actualizado.' },
        { fecha: '2025-06-21', tipo: 'Servicio', descripcion: 'Servicio "Show de Magia" añadido.' },
        { fecha: '2025-06-20', tipo: 'Usuario', descripcion: "Usuario 'integrador' inició sesión." },
        { fecha: '2025-06-19', tipo: 'Imagen', descripcion: "Nueva imagen 'Globos Coloridos' añadida." },
    ];

    const tbody = document.getElementById('activity-feed');
    tbody.innerHTML = ''; // Limpio el contenido existente.

    // Muestro las últimas 5 actividades.
    const actividadesToShow = actividades.slice(0, 5);

    if (actividadesToShow.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="text-center">No hay actividad reciente.</td></tr>';
        return;
    }

    // Creo y añado las filas a la tabla.
    actividadesToShow.forEach(act => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${act.fecha}</td>
            <td>${act.tipo}</td>
            <td>${act.descripcion}</td>
        `;
        tbody.appendChild(tr);
    });
}

/**
 * Configura el event listener para el botón de cerrar sesión.
 */
function setupLogoutButton() {
    const logoutBtn = document.getElementById('logout-btn-admin');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault(); // Evita la acción por defecto del click
            logout(); // Llama a la función de cierre de sesión
        });
    }
}