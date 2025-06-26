// js/servicios.js

// Importo funciones y constantes necesarias.
import { showAlert, getNextId, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn } from './login.js';

// Defino la clave para los servicios en LocalStorage.
const SERVICIOS_STORAGE_KEY = LOCAL_STORAGE_KEYS.SERVICIOS;

// Cuando el DOM esté listo, ejecuto la lógica.
document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    AOS.init(); // Inicializo AOS para las animaciones.

    // Si estoy en la página de administración de servicios.
    if (currentPath.includes('admin/servicios.html')) {
        // Verifico si el usuario está logueado.
        if (!isUserLoggedIn()) {
            showAlert('Acceso denegado. Por favor, inicia sesión.', 'danger');
            setTimeout(() => {
                window.location.href = '../login.html'; // Redirijo al login.
            }, 1500);
            return; // Detengo la ejecución.
        }
        initAdminServicios(); // Inicializo la parte del admin.
    // Si estoy en la página pública de servicios.
    } else if (currentPath.includes('servicios.html')) {
        displayPublicServicios(); // Muestro los servicios al público.
    }
});

// Función para inicializar la sección de administración de servicios.
function initAdminServicios() {
    // Obtengo los elementos del DOM.
    const servicioForm = document.getElementById('servicio-form');
    const serviciosTableBody = document.getElementById('servicios-table-body');
    const addServicioBtn = document.getElementById('add-servicio-btn');
    const servicioModalElement = document.getElementById('servicioModal');
    const servicioModal = new bootstrap.Modal(servicioModalElement); // Creo el modal de Bootstrap.

    displayServiciosAdmin(); // Muestro los servicios en la tabla.

    // Listener para el envío del formulario (agregar/editar).
    servicioForm.addEventListener('submit', (event) => {
        event.preventDefault(); // Evito el comportamiento por defecto.
        event.stopPropagation();

        if (!servicioForm.checkValidity()) { // Valido el formulario.
            servicioForm.classList.add('was-validated');
            return;
        }

        const servicioData = getServicioDataFromForm(); // Obtengo los datos del formulario.
        if (servicioData.id) {
            updateServicio(servicioData); // Si tiene ID, actualizo.
        } else {
            addServicio(servicioData); // Si no, agrego.
        }
        servicioModal.hide(); // Cierro el modal.
        servicioForm.reset(); // Reseteo el formulario.
        servicioForm.classList.remove('was-validated');
    });

    // Listener para el botón "Agregar Nuevo Servicio".
    addServicioBtn.addEventListener('click', () => {
        servicioForm.reset(); // Reseteo el formulario.
        servicioForm.classList.remove('was-validated');
        document.getElementById('servicio-id').value = ''; // Limpio ID oculto.
        document.getElementById('servicioModalLabel').textContent = 'Agregar Nuevo Servicio'; // Cambio título del modal.
        document.getElementById('servicio-image-url').value = ''; // Limpio campo de imagen.
    });

    // Listener para los botones de editar y eliminar en la tabla.
    serviciosTableBody.addEventListener('click', (event) => {
        // Si clickeo en editar.
        if (event.target.closest('.edit-servicio-btn')) {
            const id = parseInt(event.target.closest('.edit-servicio-btn').dataset.id);
            editServicio(id); // Cargo datos para editar.
            servicioModal.show(); // Abro el modal.
        // Si clickeo en eliminar.
        } else if (event.target.closest('.delete-servicio-btn')) {
            const id = parseInt(event.target.closest('.delete-servicio-btn').dataset.id);
            if (confirm('¿Estás seguro de que quieres eliminar este servicio?')) {
                deleteServicio(id); // Confirmo y elimino.
            }
        }
    });
}

// Función para obtener los datos del servicio desde el formulario.
function getServicioDataFromForm() {
    return {
        id: document.getElementById('servicio-id').value ? parseInt(document.getElementById('servicio-id').value) : null,
        description: document.getElementById('servicio-description').value,
        value: parseFloat(document.getElementById('servicio-precio').value),
        details: document.getElementById('servicio-details').value,
        image: document.getElementById('servicio-image-url').value, // Obtengo la URL de la imagen.
    };
}

// Función para agregar un nuevo servicio.
function addServicio(servicioData) {
    const servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    servicioData.id = getNextId(SERVICIOS_STORAGE_KEY); // Asigno un nuevo ID.
    if (!servicioData.image) {
        servicioData.image = 'img/default_servicio.jpg'; // Imagen por defecto si no hay.
    }
    servicioData.status = 'disponible'; // Estado por defecto.
    servicios.push(servicioData); // Agrego el nuevo servicio.
    saveItems(SERVICIOS_STORAGE_KEY, servicios); // Guardo en LocalStorage.
    showAlert('Servicio añadido con éxito!', 'success'); // Muestro alerta.
    displayServiciosAdmin(); // Actualizo la tabla.
}

// Función para actualizar un servicio existente.
function updateServicio(updatedServicio) {
    let servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    servicios = servicios.map(servicio => {
        if (servicio.id === updatedServicio.id) {
            // Actualizo datos, manteniendo imagen y estado si no se cambian.
            return { ...servicio, ...updatedServicio, image: updatedServicio.image || servicio.image, status: servicio.status || 'disponible' };
        }
        return servicio;
    });
    saveItems(SERVICIOS_STORAGE_KEY, servicios); // Guardo cambios.
    showAlert('Servicio actualizado con éxito!', 'success'); // Muestro alerta.
    displayServiciosAdmin(); // Actualizo la tabla.
}

// Función para eliminar un servicio.
function deleteServicio(id) {
    let servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    servicios = servicios.filter(servicio => servicio.id !== id); // Filtro para eliminar.
    saveItems(SERVICIOS_STORAGE_KEY, servicios); // Guardo cambios.
    showAlert('Servicio eliminado con éxito!', 'success'); // Muestro alerta.
    displayServiciosAdmin(); // Actualizo la tabla.
}

// Función para cargar los datos de un servicio en el formulario de edición.
function editServicio(id) {
    const servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    const servicio = servicios.find(s => s.id === id); // Busco el servicio por ID.

    if (servicio) {
        document.getElementById('servicioModalLabel').textContent = 'Editar Servicio'; // Cambio título del modal.
        document.getElementById('servicio-id').value = servicio.id;
        document.getElementById('servicio-description').value = servicio.description;
        document.getElementById('servicio-precio').value = servicio.value;
        document.getElementById('servicio-details').value = servicio.details || '';
        document.getElementById('servicio-image-url').value = servicio.image || ''; // Cargo la URL de la imagen.
    }
}

// Función para mostrar los servicios en la tabla de administración.
function displayServiciosAdmin() {
    const servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    const tbody = document.getElementById('servicios-table-body');
    const noServiciosMessage = document.getElementById('no-servicios-message'); // Mensaje "No hay servicios".

    if (!tbody) {
        console.error("No se encontró el tbody de la tabla de servicios en el panel de administración.");
        return;
    }

    tbody.innerHTML = ''; // Limpio la tabla.

    // Muestro u oculto el mensaje si no hay servicios.
    if (servicios.length === 0) {
        if (noServiciosMessage) noServiciosMessage.classList.remove('d-none');
        return;
    } else {
        if (noServiciosMessage) noServiciosMessage.classList.add('d-none');
    }

    // Creo las filas de la tabla para cada servicio.
    servicios.forEach(servicio => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${servicio.id}</td>
            <td>${servicio.description}</td>
            <td>$${servicio.value ? servicio.value.toLocaleString('es-AR') : 'N/A'}</td>
            <td>${servicio.details || 'N/A'}</td>
            <td>
                <img src="${servicio.image || '../img/default_servicio_admin.jpg'}" alt="${servicio.description}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">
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

// Función para mostrar los servicios en la página pública.
function displayPublicServicios() {
    const servicios = getItems(SERVICIOS_STORAGE_KEY) || [];
    const contenedor = document.getElementById('servicios-catalogo');
    const noServiciosMessage = document.getElementById('no-servicios-message'); // Mensaje "No hay servicios".

    if (!contenedor) return;

    contenedor.innerHTML = ''; // Limpio el contenedor.

    // Muestro u oculto el mensaje si no hay servicios.
    if (servicios.length === 0) {
        if (noServiciosMessage) noServiciosMessage.classList.remove('d-none');
        return;
    } else {
        if (noServiciosMessage) noServiciosMessage.classList.add('d-none');
    }

    // Creo las tarjetas de servicio para cada uno.
    servicios.forEach(servicio => {
        const col = document.createElement('div');
        col.className = 'col';
        col.setAttribute('data-aos', 'zoom-in'); // Agrego animación.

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
        contenedor.appendChild(col); // Agrego la tarjeta al contenedor.
    });
}

// Función auxiliar para obtener la clase CSS del badge de estado.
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