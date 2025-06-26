// js/imagenes.js

import { showAlert, getNextId, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn } from './login.js';

const IMAGENES_STORAGE_KEY = LOCAL_STORAGE_KEYS.IMAGENES;

document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    if (currentPath.includes('admin/imagenes.html')) {
        if (!isUserLoggedIn()) {
            return;
        }
        initAdminImagenes();
    }
});

function initAdminImagenes() {
    const imageForm = document.getElementById('image-upload-form');
    const imagesGallery = document.getElementById('image-gallery');
    const imageCancelBtn = document.getElementById('image-cancel-btn');
    const addImageBtn = document.getElementById('add-image-btn');
    const imageModal = new bootstrap.Modal(document.getElementById('imageModal'));

    displayImagenesAdmin();

    imageForm.addEventListener('submit', function(event) {
        event.preventDefault();
        event.stopPropagation();

        if (!imageForm.checkValidity()) {
            imageForm.classList.add('was-validated');
            return;
        }

        const id = document.getElementById('image-id')?.value;
        const imageUrl = document.getElementById('image-url').value;
        const imageTitle = document.getElementById('image-title').value;
        const imageSalonId = document.getElementById('image-salon-id').value;

        if (!imageUrl || !isValidImageUrl(imageUrl)) {
            showAlert('Por favor, ingresa una URL de imagen válida (jpeg, jpg, gif, png, svg).', 'danger');
            return;
        }

        const imageData = {
            url: imageUrl,
            title: imageTitle,
            salonId: imageSalonId ? parseInt(imageSalonId) : null
        };

        if (id) {
            imageData.id = parseInt(id);
            updateImagen(imageData);
            showAlert('Imagen actualizada con éxito!', 'success');
        } else {
            addImagen(imageData);
            showAlert('Imagen agregada con éxito!', 'success');
        }

        resetImageForm();
        displayImagenesAdmin();
        imageModal.hide();
    });

    imageCancelBtn.addEventListener('click', resetImageForm);
    addImageBtn.addEventListener('click', () => {
        resetImageForm();
    });

    imagesGallery.addEventListener('click', (event) => {
        const targetButton = event.target.closest('.edit-btn, .delete-btn');
        if (!targetButton) return;

        const id = parseInt(targetButton.dataset.id);

        if (targetButton.classList.contains('edit-btn')) {
            editImagen(id);
            imageModal.show();
        } else if (targetButton.classList.contains('delete-btn')) {
            if (confirm('¿Estás seguro de que quieres eliminar esta imagen?')) {
                deleteImagen(id);
            }
        }
    });
}

function displayImagenesAdmin() {
    const images = getItems(IMAGENES_STORAGE_KEY);
    const galleryContainer = document.getElementById('image-gallery');
    const noImagesMessage = document.getElementById('no-images-message');

    if (!galleryContainer) return;

    galleryContainer.innerHTML = '';

    if (images.length === 0) {
        if (noImagesMessage) noImagesMessage.classList.remove('d-none');
        return;
    } else {
        if (noImagesMessage) noImagesMessage.classList.add('d-none');
    }

    images.forEach(img => {
        const col = document.createElement('div');
        col.className = 'col';
        
        // Corrijo la URL para el contexto de admin/
        const correctedImageUrl = `../${img.url}`; 

        col.innerHTML = `
            <div class="card h-100">
                <img src="${correctedImageUrl}" class="card-img-top" alt="${img.title}" style="height: 180px; object-fit: cover;">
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

function resetImageForm() {
    document.getElementById('image-id').value = '';
    document.getElementById('image-url').value = '';
    document.getElementById('image-title').value = '';
    document.getElementById('image-salon-id').value = '';
    const imageForm = document.getElementById('image-upload-form');
    imageForm.classList.remove('was-validated');
    document.getElementById('imageModalLabel').textContent = 'Añadir/Editar Imagen';
}

function isValidImageUrl(url) {
    return (url.match(/\.(jpeg|jpg|gif|png|svg|webp)$/) != null);
}

function addImagen(imageData) {
    const imagenes = getItems(IMAGENES_STORAGE_KEY);
    const newImagen = { id: getNextId(IMAGENES_STORAGE_KEY), ...imageData };
    imagenes.push(newImagen);
    saveItems(IMAGENES_STORAGE_KEY, imagenes);
}

function updateImagen(updatedImagen) {
    const imagenes = getItems(IMAGENES_STORAGE_KEY);
    const updatedImages = imagenes.map(img => img.id === updatedImagen.id ? updatedImagen : img);
    saveItems(IMAGENES_STORAGE_KEY, updatedImages);
}

function deleteImagen(id) {
    let imagenes = getItems(IMAGENES_STORAGE_KEY);
    imagenes = imagenes.filter(img => img.id !== id);
    saveItems(IMAGENES_STORAGE_KEY, imagenes);
    showAlert('Imagen eliminada con éxito!', 'success');
    displayImagenesAdmin();
}

function editImagen(id) {
    const imagenes = getItems(IMAGENES_STORAGE_KEY);
    const imagen = imagenes.find(img => img.id === id);

    if (imagen) {
        document.getElementById('image-id').value = imagen.id;
        document.getElementById('image-url').value = imagen.url;
        document.getElementById('image-title').value = imagen.title;
        document.getElementById('image-salon-id').value = imagen.salonId || '';
        document.getElementById('imageModalLabel').textContent = 'Editar Imagen';
    }
}