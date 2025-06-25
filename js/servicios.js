import { showAlert, getNextId, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn } from './login.js'; // Para control de sesión

const SERVICIOS_STORAGE_KEY = LOCAL_STORAGE_KEYS.SERVICIOS;

document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    if (currentPath.includes('admin/servicios.html')) {
        if (!isUserLoggedIn()) {
            return; // La redirección ya es manejada por login.js si no está logueado
        }
        initAdminServicios();
    } else if (currentPath.includes('servicios.html')) { // Vista pública de servicios
        displayPublicServicios();
        // setupPublicServicioFilters(); // Dejamos comentada la funcionalidad de filtros si no se implementa en el HTML
    }
});

function initAdminServicios() {
    const servicioForm = document.getElementById('servicio-form');
    const serviciosTableBody = document.getElementById('servicios-table-body');
    const addServicioBtn = document.getElementById('add-servicio-btn');
    const servicioModalElement = document.getElementById('servicioModal');
    const servicioModal = new bootstrap.Modal(servicioModalElement);

    displayServiciosAdmin(); // Cargar la tabla al iniciar

    servicioForm.addEventListener('submit', (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (!servicioForm.checkValidity()) {
            servicioForm.classList.add('was-validated');
            return;
        }

        const servicioData = getServicioDataFromForm(servicioForm);

        if (servicioData.id) {
            updateServicio(servicioData);
            showAlert('Servicio actualizado con éxito!', 'success');
        } else {
            addServicio(servicioData);
            showAlert('Servicio agregado con éxito!', 'success');
        }

        resetServicioForm();
        displayServiciosAdmin();
        servicioModal.hide(); // Ocultar el modal
    });

    addServicioBtn.addEventListener('click', () => {
        resetServicioForm();
        document.getElementById('servicioModalLabel').textContent = 'Añadir Nuevo Servicio';
    });

    serviciosTableBody.addEventListener('click', (event) => {
        const targetButton = event.target.closest('.edit-btn, .delete-btn');
        if (!targetButton) return;

        const id = parseInt(targetButton.dataset.id);

        if (targetButton.classList.contains('edit-btn')) {
            editServicio(id);
            servicioModal.show(); // Mostrar el modal para edición
        } else if (targetButton.classList.contains('delete-btn')) {
            if (confirm('¿Estás seguro de que quieres eliminar este servicio?')) {
                deleteServicio(id);
            }
        }
    });
}

function getServicioDataFromForm(form) {
    return {
        id: form.querySelector('#servicio-id').value ? parseInt(form.querySelector('#servicio-id').value) : null,
        description: form.querySelector('#servicio-descripcion').value,
        value: parseFloat(form.querySelector('#servicio-precio').value)
    };
}

function resetServicioForm() {
    const form = document.getElementById('servicio-form');
    form.reset();
    form.classList.remove('was-validated');
    document.getElementById('servicio-id').value = '';
    document.getElementById('servicioModalLabel').textContent = 'Añadir/Editar Servicio';
}

export function displayServiciosAdmin() {
    const servicios = getItems(SERVICIOS_STORAGE_KEY);
    const tableBody = document.getElementById('servicios-table-body');
    const noServiciosMessage = document.getElementById('no-servicios-message');

    if (!tableBody) return;

    tableBody.innerHTML = ''; // Limpiar el contenido existente

    if (servicios.length === 0) {
        if (noServiciosMessage) noServiciosMessage.classList.remove('d-none');
        return;
    } else {
        if (noServiciosMessage) noServiciosMessage.classList.add('d-none');
    }

    servicios.forEach(servicio => {
        const row = `
            <tr data-id="${servicio.id}">
                <td>${servicio.id}</td>
                <td>${servicio.description}</td>
                <td>$${servicio.value.toLocaleString('es-AR')}</td>
                <td>
                    <button class="btn btn-sm btn-warning me-1 edit-btn" data-id="${servicio.id}"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-danger delete-btn" data-id="${servicio.id}"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });
}

function addServicio(servicioData) {
    const servicios = getItems(SERVICIOS_STORAGE_KEY);
    const newServicio = { id: getNextId(SERVICIOS_STORAGE_KEY), ...servicioData };
    servicios.push(newServicio);
    saveItems(SERVICIOS_STORAGE_KEY, servicios);
}

function editServicio(id) {
    const servicios = getItems(SERVICIOS_STORAGE_KEY);
    const servicio = servicios.find(s => s.id === id);

    if (servicio) {
        document.getElementById('servicio-id').value = servicio.id;
        document.getElementById('servicio-descripcion').value = servicio.description;
        document.getElementById('servicio-precio').value = servicio.value;
        document.getElementById('servicioModalLabel').textContent = 'Editar Servicio';
    }
}

function updateServicio(updatedServicioData) {
    let servicios = getItems(SERVICIOS_STORAGE_KEY);
    servicios = servicios.map(servicio => servicio.id === updatedServicioData.id ? { ...servicio, ...updatedServicioData } : servicio);
    saveItems(SERVICIOS_STORAGE_KEY, servicios);
}

function deleteServicio(id) {
    let servicios = getItems(SERVICIOS_STORAGE_KEY);
    servicios = servicios.filter(s => s.id !== id);
    saveItems(SERVICIOS_STORAGE_KEY, servicios);
    showAlert('Servicio eliminado con éxito!', 'success');
    displayServiciosAdmin();
}

// Para catálogo público
export function displayPublicServicios(filters = {}) {
    let servicios = getItems(SERVICIOS_STORAGE_KEY);
    const contenedor = document.getElementById('servicios-catalogo');
    const noServiciosMessage = document.getElementById('no-servicios-message');

    if (!contenedor) return;

    contenedor.innerHTML = ''; // Limpiar

    if (servicios.length === 0) {
        if (noServiciosMessage) noServiciosMessage.classList.remove('d-none');
        return;
    } else {
        if (noServiciosMessage) noServiciosMessage.classList.add('d-none');
    }

    servicios.forEach(servicio => {
        const col = document.createElement('div');
        col.className = 'col-md-4 mb-4';
        col.setAttribute('data-aos', 'fade-up');
        col.setAttribute('data-aos-duration', '800');

        col.innerHTML = `
            <div class="card h-100 text-center">
                <div class="card-body">
                    <h5 class="card-title text-primary">${servicio.description}</h5>
                    <p class="card-text"><strong>Precio:</strong> $${servicio.value.toLocaleString('es-AR')}</p>
                    ${servicio.details ? `<p class="card-text text-muted">${servicio.details}</p>` : ''}
                    <a href="presupuesto.html" class="btn btn-outline-primary mt-3">Solicitar Presupuesto</a>
                </div>
            </div>
        `;
        contenedor.appendChild(col);
    });
}

function setupPublicServicioFilters() {
    // No implementado en este ejemplo para simplificar
}