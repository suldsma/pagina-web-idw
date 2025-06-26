// js/servicios.js

import { showAlert, getNextId, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn } from './login.js';

const SERVICIOS_STORAGE_KEY = LOCAL_STORAGE_KEYS.SERVICIOS;

document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    AOS.init();

    if (currentPath.includes('admin/servicios.html')) {
        if (!isUserLoggedIn()) {
            showAlert('Acceso denegado. Por favor, inicia sesión.', 'danger');
            setTimeout(() => {
                window.location.href = '../login.html';
            }, 1500);
            return;
        }
        initAdminServicios();
    } else if (currentPath.includes('servicios.html')) {
        displayPublicServicios();
    }
});

function initAdminServicios() {
    const servicioForm = document.getElementById('servicio-form');
    const serviciosTableBody = document.getElementById('servicios-table-body');
    const addServicioBtn = document.getElementById('add-servicio-btn');
    const servicioModalElement = document.getElementById('servicioModal');
    const servicioModal = new bootstrap.Modal(servicioModalElement);

    displayServiciosAdmin();

    servicioForm.addEventListener('submit', (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (!servicioForm.checkValidity()) {
            servicioForm.classList.add('was-validated');
            return;
        }

        const servicioData = getServicioDataFromForm();
        if (servicioData.id) {
            updateServicio(servicioData);
        } else {
            addServicio(servicioData);
        }
        servicioModal.hide();
        servicioForm.reset();
        servicioForm.classList.remove('was-validated');
    });

    addServicioBtn.addEventListener('click', () => {
        servicioForm.reset();
        servicioForm.classList.remove('was-validated');
        document.getElementById('servicio-id').value = '';
        document.getElementById('servicioModalLabel').textContent = 'Agregar Nuevo Servicio';
        document.getElementById('servicio-image-url').value = '';
    });

    serviciosTableBody.addEventListener('click', (event) => {
        if (event.target.closest('.edit-servicio-btn')) {
            const id = parseInt(event.target.closest('.edit-servicio-btn').dataset.id);
            editServicio(id);
            servicioModal.show();
        } else if (event.target.closest('.delete-servicio-btn')) {
            const id = parseInt(event.target.closest('.delete-servicio-btn').dataset.id);
            if (confirm('¿Estás seguro de que quieres eliminar este servicio?')) {
                deleteServicio(id);
            }
        }
    });
}

function getServicioDataFromForm() {
    return {
        id: document.getElementById('servicio-id').value ? parseInt(document.getElementById('servicio-id').value) : null,
        description: document.getElementById('servicio-description').value,
        value: parseFloat(document.getElementById('servicio-precio').value),
        details: document.getElementById('servicio-details').value,
        image: document.getElementById('servicio-image-url').value,
    };
}

function addServicio(servicioData) {
    const servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    servicioData.id = getNextId(SERVICIOS_STORAGE_KEY);
    if (!servicioData.image) {
        servicioData.image = 'img/default_servicio.jpg';
    }
    servicioData.status = 'disponible';
    servicios.push(servicioData);
    saveItems(SERVICIOS_STORAGE_KEY, servicios);
    showAlert('Servicio añadido con éxito!', 'success');
    displayServiciosAdmin();
}

function updateServicio(updatedServicio) {
    let servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    servicios = servicios.map(servicio => {
        if (servicio.id === updatedServicio.id) {
            return { ...servicio, ...updatedServicio, image: updatedServicio.image || servicio.image, status: servicio.status || 'disponible' };
        }
        return servicio;
    });
    saveItems(SERVICIOS_STORAGE_KEY, servicios);
    showAlert('Servicio actualizado con éxito!', 'success');
    displayServiciosAdmin();
}

function deleteServicio(id) {
    let servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    servicios = servicios.filter(servicio => servicio.id !== id);
    saveItems(SERVICIOS_STORAGE_KEY, servicios);
    showAlert('Servicio eliminado con éxito!', 'success');
    displayServiciosAdmin();
}

function editServicio(id) {
    const servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    const servicio = servicios.find(s => s.id === id);

    if (servicio) {
        document.getElementById('servicioModalLabel').textContent = 'Editar Servicio';
        document.getElementById('servicio-id').value = servicio.id;
        document.getElementById('servicio-description').value = servicio.description;
        document.getElementById('servicio-precio').value = servicio.value;
        document.getElementById('servicio-details').value = servicio.details || '';
        document.getElementById('servicio-image-url').value = servicio.image || '';
    }
}

function displayServiciosAdmin() {
    const servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    const tbody = document.getElementById('servicios-table-body');
    const noServiciosMessage = document.getElementById('no-servicios-message');

    if (!tbody) {
        console.error("No se encontró el tbody de la tabla de servicios en el panel de administración.");
        return;
    }

    tbody.innerHTML = '';

    if (servicios.length === 0) {
        if (noServiciosMessage) noServiciosMessage.classList.remove('d-none');
        return;
    } else {
        if (noServiciosMessage) noServiciosMessage.classList.add('d-none');
    }

    servicios.forEach(servicio => {
        const row = tbody.insertRow();
        // Corrección: Asegura que la URL de la imagen tenga '../' para ser visible desde admin/
        const correctedImageUrl = servicio.image ? `../${servicio.image}` : '../img/default_servicio_admin.jpg';
        
        row.innerHTML = `
            <td>${servicio.id}</td>
            <td>${servicio.description}</td>
            <td>$${servicio.value ? servicio.value.toLocaleString('es-AR') : 'N/A'}</td>
            <td>${servicio.details || 'N/A'}</td>
            <td>
                <img src="${correctedImageUrl}" alt="${servicio.description}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">
            </td>
            <td>
                <button class="btn btn-sm btn-info edit-servicio-btn" data-id="${servicio.id}" data-bs-toggle="modal" data-bs-target="#servicioModal">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-servicio-btn" data-id="${servicio.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
    });
}

function displayPublicServicios() {
    const servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    const contenedor = document.getElementById('servicios-catalogo');
    const noServiciosMessage = document.getElementById('no-servicios-message');

    if (!contenedor) return;

    contenedor.innerHTML = '';

    if (servicios.length === 0) {
        if (noServiciosMessage) noServiciosMessage.classList.remove('d-none');
        return;
    } else {
        if (noServiciosMessage) noServiciosMessage.classList.add('d-none');
    }

    servicios.forEach(servicio => {
        const col = document.createElement('div');
        col.className = 'col';
        col.setAttribute('data-aos', 'zoom-in');

        col.innerHTML = `
            <div class="card h-100 shadow-sm">
                <img src="${servicio.image || 'img/default_servicio.jpg'}" class="card-img-top" alt="${servicio.description}" style="object-fit: cover; height: 250px;" />
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title text-primary">${servicio.description}</h5>
                    <p class="card-text text-muted">${servicio.details || ''}</p>
                    <p class="card-text"><strong>Precio:</strong> $${servicio.value ? servicio.value.toLocaleString('es-AR') : 'N/A'}</p>
                    <p class="card-text"><span class="badge ${getBadgeClass(servicio.status)}">${servicio.status || 'N/A'}</span></p>
                    <a href="presupuesto.html?servicioId=${servicio.id}" class="btn btn-primary mt-auto">Solicitar Presupuesto</a>
                </div>
            </div>
        `;
        contenedor.appendChild(col);
    });
}

function getBadgeClass(status) {
    switch (status && status.toLowerCase()) {
        case 'disponible':
            return 'bg-success';
        case 'no disponible':
            return 'bg-danger';
        default:
            return 'bg-secondary';
    }
}