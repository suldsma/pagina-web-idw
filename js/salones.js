// js/salones.js

// Importo funciones y constantes de otros módulos.
import { showAlert, getNextId, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn } from './login.js'; // Para controlar la sesión del usuario.

// Defino la clave de LocalStorage para los salones.
const SALONES_STORAGE_KEY = LOCAL_STORAGE_KEYS.SALONES;
// Si IMAGENES_STORAGE_KEY no se usa en este archivo, se puede borrar la línea.
// const IMAGENES_STORAGE_KEY = LOCAL_STORAGE_KEYS.IMAGENES; 

// Cuando el DOM está listo, ejecuto la lógica principal.
document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    // Si estoy en la página de administración de salones.
    if (currentPath.includes('admin/salones.html')) {
        AOS.init(); // Inicializo AOS para animaciones en el admin.

        // Verifico si el usuario está logueado para acceder al admin.
        if (!isUserLoggedIn()) {
            // La redirección ya la maneja login.js si no hay sesión.
            return;
        }
        initAdminSalones(); // Inicializo la funcionalidad del admin.
    // Si estoy en la vista pública de salones.
    } else if (currentPath.includes('salones.html')) {
        filterAndRenderPublicSalones(); // Cargo y filtro los salones inicialmente.
        setupPublicSalonFilters(); // Configuro los filtros para la vista pública.
        AOS.init(); // Inicializo AOS para animaciones en la vista pública.
    }
});

// Inicializa la funcionalidad de administración de salones (CRUD).
function initAdminSalones() {
    // Obtengo los elementos del DOM.
    const salonForm = document.getElementById('salon-form');
    const salonesTableBody = document.getElementById('salones-table-body');
    const addSalonBtn = document.getElementById('add-salon-btn');
    const salonModalElement = document.getElementById('salonModal');
    const salonModal = new bootstrap.Modal(salonModalElement); // Creo una instancia del modal.

    displaySalonesAdmin(); // Cargo los salones en la tabla del admin al inicio.

    // Listener para el envío del formulario (agregar o editar salón).
    salonForm.addEventListener('submit', (event) => {
        event.preventDefault();
        event.stopPropagation();

        // Valido el formulario.
        if (!salonForm.checkValidity()) {
            salonForm.classList.add('was-validated');
            return;
        }

        const salonData = getSalonDataFromForm(); // Obtengo los datos.
        if (salonData.id) {
            updateSalon(salonData); // Si tiene ID, es una actualización.
        } else {
            addSalon(salonData); // Si no, es un nuevo salón.
        }

        salonModal.hide(); // Oculto el modal.
        salonForm.classList.remove('was-validated'); // Limpio la validación.
        salonForm.reset(); // Reseteo el formulario.
    });

    // Listener para el botón "Agregar Salón".
    addSalonBtn.addEventListener('click', () => {
        salonForm.reset(); // Reseteo el formulario.
        document.getElementById('salon-id').value = ''; // Limpio el ID oculto.
        document.getElementById('salon-title').focus(); // Pongo el foco en el título.
        salonForm.classList.remove('was-validated');
        document.getElementById('salonModalLabel').textContent = 'Agregar Salón'; // Cambio el título del modal.
        document.getElementById('salon-images').value = ''; // Limpio el campo de imágenes.
    });

    // Listener para cuando el modal se cierra, limpio la validación y el formulario.
    salonModalElement.addEventListener('hidden.bs.modal', () => {
        salonForm.classList.remove('was-validated');
        salonForm.reset();
        document.getElementById('salon-id').value = '';
    });

    // Configuro listeners para los botones de editar y eliminar en la tabla (delegación de eventos).
    salonesTableBody.addEventListener('click', (event) => {
        // Busco el botón más cercano que tenga la clase 'edit-btn' o 'delete-btn'.
        const target = event.target.closest('.edit-btn, .delete-btn');
        if (!target) return; // Si no se clickeó en un botón relevante, salgo.

        const id = parseInt(target.dataset.id); // Obtengo el ID del salón.

        // Si es el botón de editar.
        if (target.classList.contains('edit-btn')) {
            editSalon(id); // Cargo los datos para editar.
            salonModal.show(); // Muestro el modal.
            document.getElementById('salonModalLabel').textContent = 'Editar Salón'; // Cambio el título del modal.
        // Si es el botón de eliminar.
        } else if (target.classList.contains('delete-btn')) {
            if (confirm('¿Estás seguro de que quieres eliminar este salón?')) { // Pido confirmación.
                deleteSalon(id); // Elimino el salón.
            }
        }
    });
}

// Obtiene los datos del salón desde el formulario.
function getSalonDataFromForm() {
    const id = document.getElementById('salon-id').value;
    const title = document.getElementById('salon-title').value;
    const description = document.getElementById('salon-description').value;
    const capacidadMin = parseInt(document.getElementById('salon-capacidad-min').value);
    const capacidadMax = parseInt(document.getElementById('salon-capacidad-max').value);
    const value = parseFloat(document.getElementById('salon-value').value);
    const imagesInput = document.getElementById('salon-images').value;
    // Convierto la cadena de imágenes en un array, filtrando vacíos.
    const images = imagesInput ? imagesInput.split(',').map(img => img.trim()).filter(img => img !== '') : [];
    const status = document.getElementById('salon-status').value;
    const tematica = document.getElementById('salon-tematica').value;
    const address = document.getElementById('salon-address').value;

    return {
        id: id ? parseInt(id) : null, // Convierto el ID a número o lo dejo en null.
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

// Muestra los salones en la tabla de administración.
function displaySalonesAdmin() {
    const salones = getItems(SALONES_STORAGE_KEY) || []; // Obtengo los salones (o un array vacío).
    const tbody = document.getElementById('salones-table-body');
    // Elemento para el mensaje de "no hay salones".
    const noSalonesMessage = document.getElementById('no-salones-message');

    if (!tbody) {
        console.error("Error: No se encontró el elemento 'salones-table-body'.");
        return;
    }

    tbody.innerHTML = ''; // Limpio el contenido actual de la tabla.

    // Muestro u oculto el mensaje si no hay salones.
    if (salones.length === 0) {
        if (noSalonesMessage) {
            noSalonesMessage.classList.remove('d-none'); // Muestro el mensaje.
        }
        return;
    } else {
        if (noSalonesMessage) {
            noSalonesMessage.classList.add('d-none'); // Oculto el mensaje.
        }
    }

    // Itero sobre cada salón para crear una fila en la tabla.
    salones.forEach(salon => {
        const row = tbody.insertRow();
        // Obtengo la primera imagen o una por defecto. La ruta es relativa al archivo HTML de administración.
        const imageUrl = (salon.images && salon.images.length > 0) ? salon.images[0] : '../img/default_salon_admin.jpg'; // Ruta desde admin/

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
                <img src="${imageUrl}" alt="Imagen de ${salon.title}" style="width: 70px; height: 50px; object-fit: cover; border-radius: 4px;">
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

// Añade un nuevo salón a LocalStorage.
function addSalon(salonData) {
    const salones = getItems(SALONES_STORAGE_KEY) || [];
    const newSalon = { id: getNextId(SALONES_STORAGE_KEY), ...salonData };
    // Asigno una imagen por defecto si no se proporcionaron.
    if (!newSalon.images || newSalon.images.length === 0) {
        newSalon.images = ['img/default_salon.jpg']; // Ruta para la vista pública.
    }
    salones.push(newSalon); // Agrego el nuevo salón.
    saveItems(SALONES_STORAGE_KEY, salones); // Guardo en LocalStorage.
    showAlert('Salón agregado con éxito!', 'success'); // Muestro alerta.
    displaySalonesAdmin(); // Actualizo la tabla del admin.
}

// Actualiza un salón existente en LocalStorage.
function updateSalon(updatedSalon) {
    const salones = getItems(SALONES_STORAGE_KEY) || [];
    const updatedSalones = salones.map(salon => {
        if (salon.id === updatedSalon.id) {
            // Si el campo de imágenes del formulario está vacío, mantengo las imágenes previas.
            // Si quieres borrar explícitamente, la lógica debería ser diferente.
            if (!updatedSalon.images || updatedSalon.images.length === 0) {
                updatedSalon.images = salon.images;
            }
            return updatedSalon; // Retorno el salón actualizado.
        }
        return salon; // Retorno los demás salones sin cambios.
    });
    saveItems(SALONES_STORAGE_KEY, updatedSalones); // Guardo los salones actualizados.
    showAlert('Salón actualizado con éxito!', 'success'); // Muestro alerta.
    displaySalonesAdmin(); // Actualizo la tabla del admin.
}

// Carga los datos de un salón en el formulario para su edición.
function editSalon(id) {
    const salones = getItems(SALONES_STORAGE_KEY) || [];
    const salon = salones.find(s => s.id === id); // Busco el salón por ID.

    if (salon) {
        document.getElementById('salon-id').value = salon.id;
        document.getElementById('salon-title').value = salon.title;
        document.getElementById('salon-description').value = salon.description;
        document.getElementById('salon-capacidad-min').value = salon.capacidadMin;
        document.getElementById('salon-capacidad-max').value = salon.capacidadMax;
        document.getElementById('salon-value').value = salon.value;
        document.getElementById('salon-images').value = salon.images ? salon.images.join(', ') : ''; // Uno las imágenes con coma.
        document.getElementById('salon-status').value = salon.status;
        document.getElementById('salon-tematica').value = salon.tematica || '';
        document.getElementById('salon-address').value = salon.address || '';
    }
}

// Elimina un salón de LocalStorage.
function deleteSalon(id) {
    let salones = getItems(SALONES_STORAGE_KEY) || [];
    salones = salones.filter(salon => salon.id !== id); // Filtro el salón a eliminar.
    saveItems(SALONES_STORAGE_KEY, salones); // Guardo los cambios.
    showAlert('Salón eliminado con éxito!', 'danger'); // Muestro alerta.
    displaySalonesAdmin(); // Actualizo la tabla del admin.
}

// Obtiene la clase CSS para el badge de estado.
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

// Configura los event listeners para los filtros de la vista pública de salones.
function setupPublicSalonFilters() {
    const capacityFilter = document.getElementById('capacity-filter');
    const priceFilter = document.getElementById('price-range-filter');
    const applyFiltersBtn = document.getElementById('apply-filters');
    const clearFiltersBtn = document.getElementById('clear-filters');

    applyFiltersBtn.addEventListener('click', filterAndRenderPublicSalones); // Aplico filtros al click.
    clearFiltersBtn.addEventListener('click', () => {
        capacityFilter.value = ''; // Limpio filtro de capacidad.
        priceFilter.value = ''; // Limpio filtro de precio.
        filterAndRenderPublicSalones(); // Vuelvo a renderizar sin filtros.
    });

    // Permito filtrar al presionar Enter en los campos de filtro.
    capacityFilter.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') filterAndRenderPublicSalones();
    });
    priceFilter.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') filterAndRenderPublicSalones();
    });
}

// Filtra los salones y los renderiza en la vista pública.
function filterAndRenderPublicSalones() {
    const allSalones = getItems(SALONES_STORAGE_KEY) || [];
    const publicSalonesContainer = document.getElementById('salones-catalogo');
    // Elemento para el mensaje de "no hay resultados".
    const noSalonesMessage = document.getElementById('no-salones-message');

    if (!publicSalonesContainer) {
        console.error("Error: No se encontró el elemento 'salones-catalogo' en la vista pública.");
        return;
    }

    publicSalonesContainer.innerHTML = ''; // Limpio el contenedor.

    const minCapacity = parseInt(document.getElementById('capacity-filter').value) || 0;
    const maxPrice = parseFloat(document.getElementById('price-range-filter').value) || Infinity;

    // Filtro los salones por disponibilidad, capacidad y precio.
    const filteredSalones = allSalones.filter(salon => {
        const isAvailable = salon.status === 'disponible';
        const meetsCapacity = salon.capacidadMax >= minCapacity;
        const meetsPrice = salon.value <= maxPrice;
        return isAvailable && meetsCapacity && meetsPrice;
    });

    // Muestro u oculto el mensaje si no hay salones que coincidan.
    if (filteredSalones.length === 0) {
        if (noSalonesMessage) {
            noSalonesMessage.classList.remove('d-none'); // Muestro el mensaje.
        }
    } else {
        if (noSalonesMessage) {
            noSalonesMessage.classList.add('d-none'); // Oculto el mensaje.
        }

        // Creo las tarjetas de salones filtrados.
        filteredSalones.forEach(salon => {
            // Obtengo la primera imagen o una por defecto.
            const imageUrl = (salon.images && salon.images.length > 0) ? salon.images[0] : 'img/default_salon.jpg'; // Ruta para la vista pública.

            const col = document.createElement('div');
            col.className = 'col'; // Columna de Bootstrap.
            col.setAttribute('data-aos', 'zoom-in'); // Animación AOS.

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
            publicSalonesContainer.appendChild(col); // Agrego la tarjeta al contenedor.
        });
    }
}