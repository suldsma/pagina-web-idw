// js/salones.js

import { showAlert, getNextId, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn } from './login.js';

const SALONES_STORAGE_KEY = LOCAL_STORAGE_KEYS.SALONES;

document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    if (currentPath.includes('admin/salones.html')) {
        AOS.init();

        if (!isUserLoggedIn()) {
            return;
        }
        initAdminSalones();
    } else if (currentPath.includes('salones.html')) {
        filterAndRenderPublicSalones();
        setupPublicSalonFilters();
        AOS.init();
    }
});

function initAdminSalones() {
    const salonForm = document.getElementById('salon-form');
    const salonesTableBody = document.getElementById('salones-table-body');
    const addSalonBtn = document.getElementById('add-salon-btn');
    const salonModalElement = document.getElementById('salonModal');
    const salonModal = new bootstrap.Modal(salonModalElement);

    displaySalonesAdmin();

    salonForm.addEventListener('submit', (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (!salonForm.checkValidity()) {
            salonForm.classList.add('was-validated');
            return;
        }

        const salonData = getSalonDataFromForm();
        if (salonData.id) {
            updateSalon(salonData);
        } else {
            addSalon(salonData);
        }

        salonModal.hide();
        salonForm.classList.remove('was-validated');
        salonForm.reset();
    });

    addSalonBtn.addEventListener('click', () => {
        salonForm.reset();
        document.getElementById('salon-id').value = '';
        document.getElementById('salon-title').focus();
        salonForm.classList.remove('was-validated');
        document.getElementById('salonModalLabel').textContent = 'Agregar Salón';
        document.getElementById('salon-images').value = '';
    });

    salonModalElement.addEventListener('hidden.bs.modal', () => {
        salonForm.classList.remove('was-validated');
        salonForm.reset();
        document.getElementById('salon-id').value = '';
    });

    salonesTableBody.addEventListener('click', (event) => {
        const target = event.target.closest('.edit-btn, .delete-btn');
        if (!target) return;

        const id = parseInt(target.dataset.id);

        if (target.classList.contains('edit-btn')) {
            editSalon(id);
            salonModal.show();
            document.getElementById('salonModalLabel').textContent = 'Editar Salón';
        } else if (target.classList.contains('delete-btn')) {
            if (confirm('¿Estás seguro de que quieres eliminar este salón?')) {
                deleteSalon(id);
            }
        }
    });
}

function getSalonDataFromForm() {
    const id = document.getElementById('salon-id').value;
    const title = document.getElementById('salon-title').value;
    const description = document.getElementById('salon-description').value;
    const capacidadMin = parseInt(document.getElementById('salon-capacidad-min').value);
    const capacidadMax = parseInt(document.getElementById('salon-capacidad-max').value);
    const value = parseFloat(document.getElementById('salon-value').value);
    const imagesInput = document.getElementById('salon-images').value;
    const images = imagesInput ? imagesInput.split(',').map(img => img.trim()).filter(img => img !== '') : [];
    const status = document.getElementById('salon-status').value;
    const tematica = document.getElementById('salon-tematica').value;
    const address = document.getElementById('salon-address').value;

    return {
        id: id ? parseInt(id) : null,
        title,
        description,
        capacidadMin,
        capacidadMax,
        value,
        images,
        status,
        tematica,
        address
    };
}

function displaySalonesAdmin() {
    const salones = getItems(SALONES_STORAGE_KEY) || [];
    const tbody = document.getElementById('salones-table-body');
    const noSalonesMessage = document.getElementById('no-salones-message');

    if (!tbody) {
        console.error("Error: No se encontró el elemento 'salones-table-body'.");
        return;
    }

    tbody.innerHTML = '';

    if (salones.length === 0) {
        if (noSalonesMessage) {
            noSalonesMessage.classList.remove('d-none');
        }
        return;
    } else {
        if (noSalonesMessage) {
            noSalonesMessage.classList.add('d-none');
        }
    }

    salones.forEach(salon => {
        const row = tbody.insertRow();
        // Obtengo la primera imagen del salón. Si no hay, uso una por defecto.
        // ** CORRECCIÓN AQUÍ: Aseguro que la URL de la imagen del salón también tenga '../' **
        const rawImageUrl = (salon.images && salon.images.length > 0) ? salon.images[0] : 'img/default_salon_admin.jpg';
        const correctedImageUrl = `../${rawImageUrl}`; // Asegura que la ruta sea correcta desde admin/

        row.innerHTML = `
            <td>${salon.id}</td>
            <td>${salon.title}</td>
            <td>${salon.capacidadMin}</td>
            <td>${salon.capacidadMax}</td>
            <td>$${salon.value.toLocaleString('es-AR')}</td>
            <td><span class="badge ${getBadgeClass(salon.status)}">${salon.status}</span></td>
            <td>${salon.tematica || 'N/A'}</td>
            <td>${salon.address || 'N/A'}</td>
            <td>
                <img src="${correctedImageUrl}" alt="Imagen de ${salon.title}" style="width: 70px; height: 50px; object-fit: cover; border-radius: 4px;">
            </td>
            <td>
                <button class="btn btn-sm btn-info edit-btn me-2" data-id="${salon.id}">
                    <i class="fas fa-edit" data-id="${salon.id}"></i>
                </button>
                <button class="btn btn-sm btn-danger delete-btn" data-id="${salon.id}">
                    <i class="fas fa-trash" data-id="${salon.id}"></i>
                </button>
            </td>
        `;
    });
}

function addSalon(salonData) {
    const salones = getItems(SALONES_STORAGE_KEY) || [];
    const newSalon = { id: getNextId(SALONES_STORAGE_KEY), ...salonData };
    if (!newSalon.images || newSalon.images.length === 0) {
        newSalon.images = ['img/default_salon.jpg'];
    }
    salones.push(newSalon);
    saveItems(SALONES_STORAGE_KEY, salones);
    showAlert('Salón agregado con éxito!', 'success');
    displaySalonesAdmin();
}

function updateSalon(updatedSalon) {
    const salones = getItems(SALONES_STORAGE_KEY) || [];
    const updatedSalones = salones.map(salon => {
        if (salon.id === updatedSalon.id) {
            if (!updatedSalon.images || updatedSalon.images.length === 0) {
                updatedSalon.images = salon.images;
            }
            return updatedSalon;
        }
        return salon;
    });
    saveItems(SALONES_STORAGE_KEY, updatedSalones);
    showAlert('Salón actualizado con éxito!', 'success');
    displaySalonesAdmin();
}

function editSalon(id) {
    const salones = getItems(SALONES_STORAGE_KEY) || [];
    const salon = salones.find(s => s.id === id);

    if (salon) {
        document.getElementById('salon-id').value = salon.id;
        document.getElementById('salon-title').value = salon.title;
        document.getElementById('salon-description').value = salon.description;
        document.getElementById('salon-capacidad-min').value = salon.capacidadMin;
        document.getElementById('salon-capacidad-max').value = salon.capacidadMax;
        document.getElementById('salon-value').value = salon.value;
        document.getElementById('salon-images').value = salon.images ? salon.images.join(', ') : '';
        document.getElementById('salon-status').value = salon.status;
        document.getElementById('salon-tematica').value = salon.tematica || '';
        document.getElementById('salon-address').value = salon.address || '';
    }
}

function deleteSalon(id) {
    let salones = getItems(SALONES_STORAGE_KEY) || [];
    salones = salones.filter(salon => salon.id !== id);
    saveItems(SALONES_STORAGE_KEY, salones);
    showAlert('Salón eliminado con éxito!', 'danger');
    displaySalonesAdmin();
}

function getBadgeClass(status) {
    switch (status) {
        case 'disponible':
            return 'bg-success';
        case 'mantenimiento':
            return 'bg-warning text-dark';
        case 'reservado':
            return 'bg-danger';
        default:
            return 'bg-secondary';
    }
}

function setupPublicSalonFilters() {
    const capacityFilter = document.getElementById('capacity-filter');
    const priceFilter = document.getElementById('price-range-filter');
    const applyFiltersBtn = document.getElementById('apply-filters');
    const clearFiltersBtn = document.getElementById('clear-filters');

    applyFiltersBtn.addEventListener('click', filterAndRenderPublicSalones);
    clearFiltersBtn.addEventListener('click', () => {
        capacityFilter.value = '';
        priceFilter.value = '';
        filterAndRenderPublicSalones();
    });

    capacityFilter.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') filterAndRenderPublicSalones();
    });
    priceFilter.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') filterAndRenderPublicSalones();
    });
}

function filterAndRenderPublicSalones() {
    const allSalones = getItems(SALONES_STORAGE_KEY) || [];
    const publicSalonesContainer = document.getElementById('salones-catalogo');
    const noSalonesMessage = document.getElementById('no-salones-message');

    if (!publicSalonesContainer) {
        console.error("Error: No se encontró el elemento 'salones-catalogo' en la vista pública.");
        return;
    }

    publicSalonesContainer.innerHTML = '';

    const minCapacity = parseInt(document.getElementById('capacity-filter').value) || 0;
    const maxPrice = parseFloat(document.getElementById('price-range-filter').value) || Infinity;

    const filteredSalones = allSalones.filter(salon => {
        const isAvailable = salon.status === 'disponible';
        const meetsCapacity = salon.capacidadMax >= minCapacity;
        const meetsPrice = salon.value <= maxPrice;
        return isAvailable && meetsCapacity && meetsPrice;
    });

    if (filteredSalones.length === 0) {
        if (noSalonesMessage) {
            noSalonesMessage.classList.remove('d-none');
        }
    } else {
        if (noSalonesMessage) {
            noSalonesMessage.classList.add('d-none');
        }

        filteredSalones.forEach(salon => {
            // Obtengo la primera imagen o una por defecto.
            const imageUrl = (salon.images && salon.images.length > 0) ? salon.images[0] : 'img/default_salon.jpg';

            const col = document.createElement('div');
            col.className = 'col';
            col.setAttribute('data-aos', 'zoom-in');

            col.innerHTML = `
                <div class="card h-100 shadow-sm">
                    <img src="${imageUrl}" class="card-img-top" alt="Imagen de ${salon.title}" style="object-fit: cover; height: 250px;">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title text-primary">${salon.title}</h5>
                        <p class="card-text text-muted">${salon.description.substring(0, 100)}${salon.description.length > 100 ? '...' : ''}</p>
                        <p class="card-text"><strong>Capacidad:</strong> ${salon.capacidadMin}-${salon.capacidadMax} niños</p>
                        <p class="card-text"><strong>Precio:</strong> $${salon.value ? salon.value.toLocaleString('es-AR') : 'N/A'}</p>
                        <p class="card-text"><span class="badge ${getBadgeClass(salon.status)}">${salon.status}</span></p>
                        <a href="presupuesto.html?salonId=${salon.id}" class="btn btn-primary mt-auto">Solicitar Presupuesto</a>
                    </div>
                </div>
            `;
            publicSalonesContainer.appendChild(col);
        });
    }
}