// js/administracion.js

// Importo funciones y constantes necesarias.
import { getItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn, logout } from './login.js';

// Cuando el DOM esté cargado, inicio la lógica.
document.addEventListener('DOMContentLoaded', () => {
    // Verifico si el usuario está logueado para acceder.
    if (!isUserLoggedIn()) {
        console.warn('Usuario no logueado. Redirigiendo.');
        window.location.href = '../login.html'; // Redirijo al login.
        return; // Salgo de la función.
    }

    // Si está logueado, actualizo el dashboard.
    actualizarResumenAdministracion();
    cargarActividadReciente(); // Cargo actividad simulada.
    setupLogoutButton(); // Configuro el botón de cerrar sesión.
});

// Actualiza los datos numéricos del dashboard.
async function actualizarResumenAdministracion() {
    // Obtengo los datos de LocalStorage.
    const salones = getItems(LOCAL_STORAGE_KEYS.SALONES) || [];
    const presupuestos = getItems(LOCAL_STORAGE_KEYS.PRESUPUESTOS) || [];
    const users = getItems(LOCAL_STORAGE_KEYS.USERS) || [];

    // Cuento los presupuestos pendientes.
    const presupuestosPendientes = presupuestos.filter(p => p.status === 'Pendiente');

    // Actualizo los elementos en el HTML.
    document.getElementById('total-salones').textContent = salones.length;
    document.getElementById('presupuestos-pendientes').textContent = presupuestosPendientes.length;
    document.getElementById('total-usuarios').textContent = users.length;
}

// Simula y carga la actividad reciente en una tabla.
function cargarActividadReciente() {
    // Datos de ejemplo para la actividad.
    const actividades = [
        { fecha: '2025-06-23', tipo: 'Presupuesto', descripcion: 'Nuevo presupuesto #1005 recibido.' },
        { fecha: '2025-06-22', tipo: 'Salón', descripcion: 'Salón "Aventura Mágica" actualizado.' },
        { fecha: '2025-06-21', tipo: 'Servicio', descripcion: 'Servicio "Show de Magia" añadido.' },
        { fecha: '2025-06-20', tipo: 'Usuario', descripcion: "Usuario 'integrador' inició sesión." },
        { fecha: '2025-06-19', tipo: 'Imagen', descripcion: "Nueva imagen 'Globos Coloridos' añadida." },
    ];

    const tbody = document.getElementById('activity-feed');
    tbody.innerHTML = ''; // Limpio la tabla.

    const actividadesToShow = actividades.slice(0, 5); // Muestro las últimas 5.

    if (actividadesToShow.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="text-center">No hay actividad reciente.</td></tr>';
        return;
    }

    // Creo las filas de la tabla para cada actividad.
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

// Configura el botón para cerrar sesión.
function setupLogoutButton() {
    const logoutBtn = document.getElementById('logout-btn-admin');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault(); // Evito el comportamiento por defecto.
            logout(); // Llamo a la función de cierre de sesión.
        });
    }
}