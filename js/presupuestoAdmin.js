// js/presupuestoAdmin.js

// Importo las funciones y claves necesarias para interactuar con LocalStorage y la sesión.
import { showAlert, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn } from './login.js';

// Defino las claves de LocalStorage que usaré.
const PRESUPUESTO_STORAGE_KEY = LOCAL_STORAGE_KEYS.PRESUPUESTOS;
const SALONES_STORAGE_KEY = LOCAL_STORAGE_KEYS.SALONES;
const SERVICIOS_STORAGE_KEY = LOCAL_STORAGE_KEYS.SERVICIOS;

// Cuando el DOM esté cargado, inicio la funcionalidad si estoy en la página correcta.
document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    if (currentPath.includes('admin/presupuesto.html')) {
        if (!isUserLoggedIn()) {
            return; // La redirección ya la maneja login.js
        }
        initAdminPresupuesto(); // Inicializo el panel de administración de presupuestos.
    }
});

// Configura los elementos y event listeners del panel de presupuestos.
function initAdminPresupuesto() {
    const presupuestoTableBody = document.getElementById('presupuesto-table-body');
    const presupuestoDetailModal = new bootstrap.Modal(document.getElementById('presupuestoDetailModal'));
    const updateStatusBtn = document.getElementById('update-status-btn');

    displayPresupuestoAdmin(); // Muestro los presupuestos existentes al cargar.

    // Manejo clics en los botones de la tabla (Ver, Procesar, Eliminar).
    presupuestoTableBody.addEventListener('click', (event) => {
        const btn = event.target.closest('button');
        if (!btn) return; // Salgo si no se hizo clic en un botón.

        const presupuestoId = btn.closest('tr').dataset.presupuestoId;
        if (!presupuestoId) return;

        const presupuestos = getItems(PRESUPUESTO_STORAGE_KEY);
        const presupuesto = presupuestos.find(p => p.id === parseInt(presupuestoId)); // Encuentro el presupuesto por ID.

        if (!presupuesto) return;

        if (btn.classList.contains('view-btn')) {
            showPresupuestoDetails(presupuesto, presupuestoDetailModal); // Muestro detalles en el modal.
        } else if (btn.classList.contains('mark-processed-btn')) {
            markPresupuestoAsProcessed(presupuesto.id); // Marco como procesado.
        } else if (btn.classList.contains('delete-btn')) {
            if (confirm('¿Estás seguro de que quieres eliminar este presupuesto?')) {
                deletePresupuesto(presupuesto.id); // Elimino el presupuesto.
            }
        }
    });

    // Event listener para el botón "Marcar como Procesado" dentro del modal de detalles.
    if (updateStatusBtn) {
        updateStatusBtn.addEventListener('click', () => {
            const presupuestoId = updateStatusBtn.dataset.presupuestoId;
            if (presupuestoId) {
                markPresupuestoAsProcessed(parseInt(presupuestoId));
                presupuestoDetailModal.hide(); // Cierro el modal después de actualizar.
            }
        });
    }
}

// Muestra la lista de presupuestos en la tabla de administración.
function displayPresupuestoAdmin() {
    const presupuestos = getItems(PRESUPUESTO_STORAGE_KEY);
    const tableBody = document.getElementById('presupuesto-table-body');
    const noPresupuestosMessage = document.getElementById('no-presupuestos-message');

    if (!tableBody) return;

    tableBody.innerHTML = ''; // Limpio la tabla.

    // Muestro u oculto el mensaje de "no hay presupuestos".
    if (presupuestos.length === 0) {
        if (noPresupuestosMessage) noPresupuestosMessage.classList.remove('d-none');
        return;
    } else {
        if (noPresupuestosMessage) noPresupuestosMessage.classList.add('d-none');
    }

    // Creo y añado las filas para cada presupuesto.
    presupuestos.forEach(p => {
        const statusBadgeClass = p.status === 'Pendiente' ? 'bg-warning text-dark' : 'bg-success';
        const row = `
            <tr data-presupuesto-id="${p.id}">
                <td>${p.id}</td>
                <td>${p.eventDate}</td>
                <td>${p.fullName}</td>
                <td>${p.contactInfo}</td>
                <td><span class="badge ${statusBadgeClass}">${p.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-info me-1 view-btn" title="Ver Detalles" data-bs-toggle="modal" data-bs-target="#presupuestoDetailModal"><i class="fas fa-eye"></i> Ver</button>
                    <button class="btn btn-sm btn-success me-1 mark-processed-btn" title="Marcar como Procesado" ${p.status === 'Procesado' ? 'disabled' : ''}><i class="fas fa-check"></i> Procesar</button>
                    <button class="btn btn-sm btn-danger delete-btn" title="Eliminar"><i class="fas fa-trash"></i> Eliminar</button>
                </td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });
}

// Muestra los detalles de un presupuesto específico en el modal.
function showPresupuestoDetails(presupuesto, modalInstance) {
    // Relleno los campos del modal con la información del presupuesto.
    document.getElementById('detail-presupuesto-id').textContent = presupuesto.id;
    document.getElementById('detail-event-date').textContent = presupuesto.eventDate;
    document.getElementById('detail-full-name').textContent = presupuesto.fullName;
    document.getElementById('detail-contact-info').textContent = presupuesto.contactInfo;
    document.getElementById('detail-event-type').textContent = presupuesto.eventType;
    document.getElementById('detail-children-count').textContent = presupuesto.childrenCount;
    document.getElementById('detail-adults-count').textContent = presupuesto.adultsCount;

    // Obtengo y muestro el nombre del salón asociado.
    const salones = getItems(SALONES_STORAGE_KEY);
    const salon = salones.find(s => s.id === presupuesto.salonId);
    document.getElementById('detail-salon-name').textContent = salon ? salon.title : 'No especificado';

    // Listo los servicios seleccionados.
    const servicios = getItems(SERVICIOS_STORAGE_KEY);
    const selectedServicesList = document.getElementById('detail-selected-services');
    selectedServicesList.innerHTML = '';
    if (presupuesto.selectedServices && presupuesto.selectedServices.length > 0) {
        presupuesto.selectedServices.forEach(serviceId => {
            const servicio = servicios.find(s => s.id === serviceId);
            if (servicio) {
                const li = document.createElement('li');
                li.className = 'list-group-item';
                li.textContent = `${servicio.description} ($${servicio.value.toLocaleString('es-AR')})`;
                selectedServicesList.appendChild(li);
            }
        });
    } else {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        li.textContent = 'Ningún servicio adicional seleccionado.';
        selectedServicesList.appendChild(li);
    }

    document.getElementById('detail-total-value').textContent = `$${presupuesto.totalValue.toLocaleString('es-AR')}`;

    // Actualizo el badge de estado.
    const statusBadge = document.getElementById('detail-status');
    statusBadge.textContent = presupuesto.status;
    statusBadge.className = `badge ${presupuesto.status === 'Pendiente' ? 'bg-warning text-dark' : 'bg-success'}`;

    // Configuro el botón de "Marcar como Procesado" dentro del modal.
    const updateStatusBtn = document.getElementById('update-status-btn');
    if (updateStatusBtn) {
        updateStatusBtn.dataset.presupuestoId = presupuesto.id;
        if (presupuesto.status === 'Procesado') {
            updateStatusBtn.setAttribute('disabled', 'true');
        } else {
            updateStatusBtn.removeAttribute('disabled');
        }
    }
}

// Marca un presupuesto como "Procesado" y actualiza la tabla.
function markPresupuestoAsProcessed(id) {
    const presupuestos = getItems(PRESUPUESTO_STORAGE_KEY);
    const index = presupuestos.findIndex(p => p.id === id);

    if (index !== -1) {
        presupuestos[index].status = 'Procesado';
        saveItems(PRESUPUESTO_STORAGE_KEY, presupuestos);
        showAlert(`Presupuesto #${id} marcado como procesado.`, 'success');
        displayPresupuestoAdmin(); // Refresco la tabla.
    } else {
        showAlert('Error: Presupuesto no encontrado.', 'danger');
    }
}

// Elimina un presupuesto y actualiza la tabla.
function deletePresupuesto(id) {
    let presupuestos = getItems(PRESUPUESTO_STORAGE_KEY);
    presupuestos = presupuestos.filter(p => p.id !== id);
    saveItems(PRESUPUESTO_STORAGE_KEY, presupuestos);
    showAlert(`Presupuesto #${id} eliminado con éxito.`, 'success');
    displayPresupuestoAdmin(); // Refresco la tabla.
}