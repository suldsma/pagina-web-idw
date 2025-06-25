// js/salones.js
import { showAlert, getNextId, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn } from './login.js'; // Para control de sesión

const SALONES_STORAGE_KEY = LOCAL_STORAGE_KEYS.SALONES;
const IMAGENES_STORAGE_KEY = LOCAL_STORAGE_KEYS.IMAGENES;

document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    if (currentPath.includes('admin/salones.html')) {
        // Verificar autenticación para la página de administración
        if (!isUserLoggedIn()) {
            // La redirección ya es manejada por login.js si no está logueado
            return;
        }
        initAdminSalones();
    } else if (currentPath.includes('salones.html')) { // Vista pública de salones
        displayPublicSalones();
        // setupPublicSalonFilters(); // Dejamos comentada la funcionalidad de filtros si no se implementa en el HTML
    }
});

/**
 * Inicializa la funcionalidad de administración de salones.
 */
function initAdminSalones() {
    const salonForm = document.getElementById('salon-form');
    const salonesTableBody = document.getElementById('salones-table-body');
    const addSalonBtn = document.getElementById('add-salon-btn');
    const salonModalElement = document.getElementById('salonModal');
    const salonModal = new bootstrap.Modal(salonModalElement);

    displaySalonesAdmin(); // Cargar la tabla de salones al iniciar

    // Event listener para el envío del formulario (crear/editar)
    salonForm.addEventListener('submit', (event) => {
        event.preventDefault(); // Evitar el envío por defecto
        event.stopPropagation(); // Detener la propagación del evento

        // Validar formulario de Bootstrap
        if (!salonForm.checkValidity()) {
            salonForm.classList.add('was-validated');
            return;
        }

        const salonData = getSalonDataFromForm(salonForm);

        if (salonData.id) { // Si hay un ID, es una edición
            updateSalon(salonData);
            showAlert('Salón actualizado con éxito!', 'success');
        } else { // Si no hay ID, es un nuevo salón
            addSalon(salonData);
            showAlert('Salón agregado con éxito!', 'success');
        }

        resetSalonForm(); // Limpiar el formulario
        displaySalonesAdmin(); // Volver a cargar la tabla
        salonModal.hide(); // Ocultar el modal
    });

    // Event listener para abrir el modal en modo "añadir"
    addSalonBtn.addEventListener('click', () => {
        resetSalonForm(); // Limpiar el formulario antes de añadir uno nuevo
        document.getElementById('salonModalLabel').textContent = 'Añadir Nuevo Salón';
    });

    // Event listeners para los botones de la tabla (editar/eliminar)
    salonesTableBody.addEventListener('click', (event) => {
        const targetButton = event.target.closest('.edit-btn, .delete-btn');
        if (!targetButton) return; // No es un botón de editar/eliminar

        const id = parseInt(targetButton.dataset.id);

        if (targetButton.classList.contains('edit-btn')) {
            editSalon(id); // Cargar datos en el formulario para editar
            salonModal.show(); // Mostrar el modal para edición
        } else if (targetButton.classList.contains('delete-btn')) {
            if (confirm('¿Estás seguro de que quieres eliminar este salón?')) {
                deleteSalon(id); // Eliminar salón
            }
        }
    });
}

/**
 * Obtiene los datos del salón desde el formulario.
 * @param {HTMLFormElement} form - El formulario del salón.
 * @returns {Object} Los datos del salón.
 */
function getSalonDataFromForm(form) {
    return {
        id: form.querySelector('#salon-id').value ? parseInt(form.querySelector('#salon-id').value) : null,
        title: form.querySelector('#salon-title').value,
        description: form.querySelector('#salon-description').value,
        capacidadMin: parseInt(form.querySelector('#salon-cap-min').value),
        capacidadMax: parseInt(form.querySelector('#salon-cap-max').value),
        value: parseFloat(form.querySelector('#salon-value').value),
        tematica: form.querySelector('#salon-tematica').value,
        status: form.querySelector('#salon-status').value,
        address: form.querySelector('#salon-address').value,
        // Asumiendo que las imágenes se gestionan por separado o se añaden como URLs estáticas aquí
        // Para este integrador, puedes usar una imagen por defecto o cargar una array vacío si no hay.
        images: ["img/default_salon.jpg"] // Simplificado: usa una imagen por defecto
    };
}

/**
 * Limpia y reinicia el formulario de salón.
 */
function resetSalonForm() {
    const form = document.getElementById('salon-form');
    form.reset(); // Resetea todos los campos del formulario
    form.classList.remove('was-validated'); // Quita la clase de validación
    document.getElementById('salon-id').value = ''; // Asegura que el ID oculto esté vacío
    document.getElementById('salonModalLabel').textContent = 'Añadir/Editar Salón'; // Restablecer título del modal
}

/**
 * Muestra la lista de salones en la tabla de administración.
 */
export function displaySalonesAdmin() {
    const salones = getItems(SALONES_STORAGE_KEY);
    const tableBody = document.getElementById('salones-table-body');
    const noSalonesMessage = document.getElementById('no-salones-message');

    if (!tableBody) return;

    tableBody.innerHTML = ''; // Limpiar el contenido existente

    if (salones.length === 0) {
        if (noSalonesMessage) noSalonesMessage.classList.remove('d-none');
        return;
    } else {
        if (noSalonesMessage) noSalonesMessage.classList.add('d-none');
    }

    salones.forEach(salon => {
        const row = `
            <tr data-id="${salon.id}">
                <td>${salon.id}</td>
                <td>${salon.title}</td>
                <td>${salon.capacidadMin}</td>
                <td>${salon.capacidadMax}</td>
                <td>$${salon.value.toLocaleString('es-AR')}</td>
                <td>${salon.tematica || 'N/A'}</td>
                <td><span class="badge bg-${salon.status === 'disponible' ? 'success' : salon.status === 'mantenimiento' ? 'warning text-dark' : 'danger'}">${salon.status.charAt(0).toUpperCase() + salon.status.slice(1)}</span></td>
                <td>
                    <button class="btn btn-sm btn-warning me-1 edit-btn" data-id="${salon.id}"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-danger delete-btn" data-id="${salon.id}"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });
}

/**
 * Agrega un nuevo salón a LocalStorage.
 * @param {Object} salonData - Los datos del nuevo salón.
 */
export function addSalon(salonData) {
    const salones = getItems(SALONES_STORAGE_KEY);
    const newSalon = { id: getNextId(SALONES_STORAGE_KEY), ...salonData };
    salones.push(newSalon);
    saveItems(SALONES_STORAGE_KEY, salones);
}

/**
 * Carga los datos de un salón existente en el formulario para su edición.
 * @param {number} id - El ID del salón a editar.
 */
export function editSalon(id) {
    const salones = getItems(SALONES_STORAGE_KEY);
    const salon = salones.find(s => s.id === id);

    if (salon) {
        document.getElementById('salon-id').value = salon.id;
        document.getElementById('salon-title').value = salon.title;
        document.getElementById('salon-description').value = salon.description;
        document.getElementById('salon-cap-min').value = salon.capacidadMin;
        document.getElementById('salon-cap-max').value = salon.capacidadMax;
        document.getElementById('salon-value').value = salon.value;
        document.getElementById('salon-tematica').value = salon.tematica;
        document.getElementById('salon-status').value = salon.status;
        document.getElementById('salon-address').value = salon.address;
        document.getElementById('salonModalLabel').textContent = 'Editar Salón';
    }
}

/**
 * Actualiza un salón existente en LocalStorage.
 * @param {Object} updatedSalonData - Los datos actualizados del salón.
 */
export function updateSalon(updatedSalonData) {
    let salones = getItems(SALONES_STORAGE_KEY);
    salones = salones.map(salon => salon.id === updatedSalonData.id ? { ...salon, ...updatedSalonData } : salon);
    saveItems(SALONES_STORAGE_KEY, salones);
}

/**
 * Elimina un salón de LocalStorage.
 * @param {number} id - El ID del salón a eliminar.
 */
export function deleteSalon(id) {
    let salones = getItems(SALONES_STORAGE_KEY);
    salones = salones.filter(salon => salon.id !== id);
    saveItems(SALONES_STORAGE_KEY, salones);
    showAlert('Salón eliminado con éxito!', 'success');
    displaySalonesAdmin(); // Volver a renderizar la tabla
}

/**
 * Muestra los salones en la vista pública (salones.html).
 * @param {Object} filters - Filtros a aplicar (no implementado en este ejemplo).
 */
export function displayPublicSalones(filters = {}) {
    const salones = getItems(SALONES_STORAGE_KEY);
    const container = document.getElementById('salones-list-container');
    const noSalonesMessage = document.getElementById('no-salones-message');

    if (!container) return;

    container.innerHTML = ''; // Limpiar contenido existente

    const availableSalones = salones.filter(salon => salon.status === 'disponible');

    if (availableSalones.length === 0) {
        if (noSalonesMessage) noSalonesMessage.classList.remove('d-none');
        return;
    } else {
        if (noSalonesMessage) noSalonesMessage.classList.add('d-none');
    }

    availableSalones.forEach(salon => {
        // Obtener la primera imagen o una imagen por defecto
        const imageUrl = (salon.images && salon.images.length > 0) ? salon.images[0] : 'img/default_salon.jpg';

        const col = document.createElement('div');
        col.className = 'col';
        col.setAttribute('data-aos', 'fade-up');
        col.setAttribute('data-aos-duration', '800');

        col.innerHTML = `
            <div class="card h-100">
                <img src="${imageUrl}" class="card-img-top" alt="Imagen de ${salon.title}" style="height: 200px; object-fit: cover;">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title text-primary">${salon.title}</h5>
                    <p class="card-text text-muted">${salon.description.substring(0, 100)}${salon.description.length > 100 ? '...' : ''}</p>
                    <p class="card-text"><strong>Capacidad:</strong> ${salon.capacidadMin}-${salon.capacidadMax} personas</p>
                    <p class="card-text"><strong>Precio:</strong> $${salon.value.toLocaleString('es-AR')}</p>
                    <p class="card-text"><span class="badge bg-success">Disponible</span></p>
                    <a href="presupuesto.html?salonId=${salon.id}" class="btn btn-primary mt-auto">Solicitar Presupuesto</a>
                </div>
            </div>
        `;
        container.appendChild(col);
    });
}