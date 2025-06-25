// js/imagenes.js

// Mis importaciones clave para la gestión de datos y la sesión
import { showAlert, getNextId, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn } from './login.js'; // Control de acceso

// Defino la clave para almacenar las imágenes en LocalStorage
const IMAGENES_STORAGE_KEY = LOCAL_STORAGE_KEYS.IMAGENES;

// Cuando el DOM esté listo, inicializo la lógica
document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    // Solo ejecuto la lógica de administración si estoy en la página correcta
    if (currentPath.includes('admin/imagenes.html')) {
        // La redirección de login.js ya me asegura que estoy logueado aquí.
        if (!isUserLoggedIn()) {
            return;
        }
        initAdminImagenes(); // Inicio la funcionalidad de administración de imágenes
    }
});

// Inicializa todos los event listeners y carga inicial para el panel de imágenes
function initAdminImagenes() {
    // Obtengo referencias a los elementos del DOM que voy a usar
    const imageForm = document.getElementById('image-upload-form');
    const imagesGallery = document.getElementById('image-gallery');
    const imageCancelBtn = document.getElementById('image-cancel-btn');
    const addImageBtn = document.getElementById('add-image-btn');
    const imageModal = new bootstrap.Modal(document.getElementById('imageModal'));

    displayImagenesAdmin(); // Muestro las imágenes existentes al cargar

    // Manejo el envío del formulario de agregar/editar imagen
    imageForm.addEventListener('submit', function(event) {
        event.preventDefault();
        event.stopPropagation();

        // Realizo la validación del formulario de Bootstrap
        if (!imageForm.checkValidity()) {
            imageForm.classList.add('was-validated');
            return;
        }

        // Obtengo los valores del formulario
        const id = document.getElementById('image-id')?.value;
        const imageUrl = document.getElementById('image-url').value;
        const imageTitle = document.getElementById('image-title').value;
        const imageSalonId = document.getElementById('image-salon-id').value;

        // Valido que la URL de la imagen sea correcta
        if (!imageUrl || !isValidImageUrl(imageUrl)) {
            showAlert('Por favor, ingresa una URL de imagen válida (jpeg, jpg, gif, png, svg).', 'danger');
            return;
        }

        // Creo el objeto con los datos de la imagen
        const imageData = {
            url: imageUrl,
            title: imageTitle,
            salonId: imageSalonId ? parseInt(imageSalonId) : null // Convierto a número o null
        };

        // Decido si agrego una nueva imagen o actualizo una existente
        if (id) {
            imageData.id = parseInt(id);
            updateImagen(imageData);
            showAlert('Imagen actualizada con éxito!', 'success');
        } else {
            addImagen(imageData);
            showAlert('Imagen agregada con éxito!', 'success');
        }

        // Reseteo el formulario, actualizo la galería y cierro el modal
        resetImageForm();
        displayImagenesAdmin();
        imageModal.hide();
    });

    // Event listener para el botón de cancelar
    imageCancelBtn.addEventListener('click', resetImageForm);
    // Event listener para el botón de "Añadir Imagen" para resetear el form al abrir el modal
    addImageBtn.addEventListener('click', () => {
        resetImageForm();
    });

    // Manejo clics en los botones de editar o eliminar en la galería
    imagesGallery.addEventListener('click', (event) => {
        const targetButton = event.target.closest('.edit-btn, .delete-btn');
        if (!targetButton) return; // Si no hice clic en un botón relevante, salgo

        const id = parseInt(targetButton.dataset.id); // Obtengo el ID de la imagen

        if (targetButton.classList.contains('edit-btn')) {
            editImagen(id); // Cargo los datos de la imagen para editar
            imageModal.show(); // Muestro el modal de edición
        } else if (targetButton.classList.contains('delete-btn')) {
            if (confirm('¿Estás seguro de que quieres eliminar esta imagen?')) {
                deleteImagen(id); // Elimino la imagen si confirmo
            }
        }
    });
}

// Muestra las imágenes en el panel de administración
function displayImagenesAdmin() {
    const images = getItems(IMAGENES_STORAGE_KEY);
    const galleryContainer = document.getElementById('image-gallery');
    const noImagesMessage = document.getElementById('no-images-message');

    if (!galleryContainer) return;

    galleryContainer.innerHTML = ''; // Limpio la galería antes de volver a renderizar

    // Muestro u oculto el mensaje de "no hay imágenes"
    if (images.length === 0) {
        if (noImagesMessage) noImagesMessage.classList.remove('d-none');
        return;
    } else {
        if (noImagesMessage) noImagesMessage.classList.add('d-none');
    }

    // Creo y añado las tarjetas de imagen a la galería
    images.forEach(img => {
        const col = document.createElement('div');
        col.className = 'col';
        col.innerHTML = `
            <div class="card h-100">
                <img src="${img.url}" class="card-img-top" alt="${img.title}" style="height: 180px; object-fit: cover;">
                <div class="card-body">
                    <h5 class="card-title">${img.title}</h5>
                    ${img.salonId ? `<p class="card-text"><small class="text-muted">Asociada al Salón ID: ${img.salonId}</small></p>` : ''}
                </div>
                <div class="card-footer d-flex justify-content-end gap-2">
                    <button class="btn btn-sm btn-warning edit-btn" data-id="${img.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-btn" data-id="${img.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        galleryContainer.appendChild(col);
    });
}

// Resetea el formulario de imagen y sus validaciones
function resetImageForm() {
    document.getElementById('image-id').value = '';
    document.getElementById('image-url').value = '';
    document.getElementById('image-title').value = '';
    document.getElementById('image-salon-id').value = '';
    const imageForm = document.getElementById('image-upload-form');
    imageForm.classList.remove('was-validated');
    document.getElementById('imageModalLabel').textContent = 'Añadir/Editar Imagen'; // Restablezco el título del modal
}

// Valida si una URL es de una imagen válida
function isValidImageUrl(url) {
    return (url.match(/\.(jpeg|jpg|gif|png|svg|webp)$/) != null);
}

// Agrega una nueva imagen al LocalStorage
function addImagen(imageData) {
    const imagenes = getItems(IMAGENES_STORAGE_KEY);
    const newImagen = { id: getNextId(IMAGENES_STORAGE_KEY), ...imageData };
    imagenes.push(newImagen);
    saveItems(IMAGENES_STORAGE_KEY, imagenes);
}

// Actualiza una imagen existente en LocalStorage
function updateImagen(updatedImagen) {
    const imagenes = getItems(IMAGENES_STORAGE_KEY);
    const updatedImages = imagenes.map(img => img.id === updatedImagen.id ? updatedImagen : img);
    saveItems(IMAGENES_STORAGE_KEY, updatedImages);
}

// Elimina una imagen de LocalStorage
function deleteImagen(id) {
    let imagenes = getItems(IMAGENES_STORAGE_KEY);
    imagenes = imagenes.filter(img => img.id !== id);
    saveItems(IMAGENES_STORAGE_KEY, imagenes);
    showAlert('Imagen eliminada con éxito!', 'success');
    displayImagenesAdmin(); // Refresca la galería
}

// Carga los datos de una imagen en el formulario para su edición
function editImagen(id) {
    const imagenes = getItems(IMAGENES_STORAGE_KEY);
    const imagen = imagenes.find(img => img.id === id);

    if (imagen) {
        document.getElementById('image-id').value = imagen.id;
        document.getElementById('image-url').value = imagen.url;
        document.getElementById('image-title').value = imagen.title;
        document.getElementById('image-salon-id').value = imagen.salonId || '';
        document.getElementById('imageModalLabel').textContent = 'Editar Imagen'; // Actualizo el título del modal
    }
}