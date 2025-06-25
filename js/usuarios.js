// js/usuarios.js

import { showAlert, getItems, saveItems, getNextId, LOCAL_STORAGE_KEYS } from './main.js';
import { isUserLoggedIn } from './login.js'; // Para control de sesión

const USERS_STORAGE_KEY = LOCAL_STORAGE_KEYS.USERS;

document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    if (currentPath.includes('admin/usuarios.html')) {
        if (!isUserLoggedIn()) {
            return; // La redirección ya es manejada por login.js si no está logueado
        }
        initAdminUsuarios();
    }
});

async function initAdminUsuarios() {
    const userForm = document.getElementById('user-form');
    const usersTableBody = document.getElementById('users-table-body');
    const userCancelBtn = document.getElementById('user-cancel-btn');
    const addUserBtn = document.getElementById('add-user-btn');
    const userModalElement = document.getElementById('userModal');
    const userModal = new bootstrap.Modal(userModalElement);


    displayUsersAdmin(); // Cargar la tabla de usuarios al iniciar

    userForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (!userForm.checkValidity()) {
            userForm.classList.add('was-validated');
            return;
        }

        const userData = getUserDataFromForm(userForm);

        if (userData.id) {
            // Actualizar usuario en LocalStorage
            updateUserLocal(userData);
            showAlert('Usuario actualizado con éxito!', 'success');
        } else {
            // Añadir usuario a LocalStorage
            addUserLocal(userData);
            showAlert('Usuario agregado con éxito!', 'success');
        }

        resetUserForm();
        displayUsersAdmin();
        userModal.hide();
    });

    userCancelBtn.addEventListener('click', resetUserForm);

    if (addUserBtn) {
        addUserBtn.addEventListener('click', () => {
            resetUserForm(); // Limpiar el formulario al hacer clic en "Añadir Nuevo Usuario"
            document.getElementById('userModalLabel').textContent = 'Añadir Nuevo Usuario';
        });
    }

    usersTableBody.addEventListener('click', async (event) => {
        const targetButton = event.target.closest('.edit-btn, .delete-btn');
        if (!targetButton) return;

        const id = parseInt(targetButton.dataset.id);

        if (targetButton.classList.contains('edit-btn')) {
            editUser(id); // Cargar datos en el formulario para editar
            userModal.show(); // Mostrar el modal para edición
        } else if (targetButton.classList.contains('delete-btn')) {
            if (confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
                deleteUserLocal(id);
            }
        }
    });
}

function getUserDataFromForm(form) {
    return {
        id: form.querySelector('#user-id').value ? parseInt(form.querySelector('#user-id').value) : null,
        username: form.querySelector('#user-username').value,
        password: form.querySelector('#user-password').value || undefined, // undefined si está vacío para no sobrescribir
        email: form.querySelector('#user-email').value,
        firstName: form.querySelector('#user-firstname').value,
        lastName: form.querySelector('#user-lastname').value,
        role: form.querySelector('#user-role').value
    };
}

function resetUserForm() {
    const form = document.getElementById('user-form');
    form.reset();
    form.classList.remove('was-validated');
    document.getElementById('user-id').value = '';
    document.getElementById('user-password').removeAttribute('required'); // No requerido en edición si no se cambia
    document.getElementById('userModalLabel').textContent = 'Añadir/Editar Usuario';
}

export function displayUsersAdmin() {
    const users = getItems(USERS_STORAGE_KEY);
    const tableBody = document.getElementById('users-table-body');
    const noUsersMessage = document.getElementById('no-users-message');

    if (!tableBody) return;

    tableBody.innerHTML = ''; // Limpiar

    if (users.length === 0) {
        if (noUsersMessage) noUsersMessage.classList.remove('d-none');
        return;
    } else {
        if (noUsersMessage) noUsersMessage.classList.add('d-none');
    }

    users.forEach(user => {
        const row = `
            <tr data-id="${user.id}">
                <td>${user.id}</td>
                <td>${user.username}</td>
                <td>${user.email || 'N/A'}</td>
                <td>${user.firstName || 'N/A'}</td>
                <td>${user.lastName || 'N/A'}</td>
                <td><span class="badge bg-${user.role === 'admin' ? 'primary' : 'secondary'}">${user.role}</span></td>
                <td>
                    <button class="btn btn-sm btn-warning me-1 edit-btn" data-id="${user.id}"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-danger delete-btn" data-id="${user.id}" ${user.role === 'admin' && user.username === 'integrador' ? 'disabled' : ''}><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });
}

// Funciones CRUD para LocalStorage
function addUserLocal(userData) {
    const users = getItems(USERS_STORAGE_KEY);
    const newUser = { id: getNextId(USERS_STORAGE_KEY), ...userData };
    // Asegurarse de que la contraseña esté presente para un nuevo usuario
    if (!newUser.password) {
        showAlert('Se requiere una contraseña para un nuevo usuario.', 'danger');
        return;
    }
    users.push(newUser);
    saveItems(USERS_STORAGE_KEY, users);
}

function updateUserLocal(userData) {
    let users = getItems(USERS_STORAGE_KEY);
    users = users.map(user => {
        if (user.id === userData.id) {
            // Si la contraseña no se cambia, mantener la existente
            const updatedUser = { ...user, ...userData };
            if (userData.password === undefined) {
                delete updatedUser.password; // No sobrescribir con undefined
            } else {
                updatedUser.password = userData.password;
            }
            return updatedUser;
        }
        return user;
    });
    saveItems(USERS_STORAGE_KEY, users);
}

function deleteUserLocal(id) {
    let users = getItems(USERS_STORAGE_KEY);
    const userToDelete = users.find(user => user.id === id);

    // Evitar eliminar el usuario administrador por defecto
    if (userToDelete && userToDelete.username === 'integrador' && userToDelete.role === 'admin') {
        showAlert('No se puede eliminar el usuario administrador por defecto.', 'danger');
        return;
    }

    users = users.filter(user => user.id !== id);
    saveItems(USERS_STORAGE_KEY, users);
    showAlert(`Usuario ID ${id} eliminado con éxito.`, 'success');
    displayUsersAdmin();
}

function editUser(id) {
    const users = getItems(USERS_STORAGE_KEY);
    const user = users.find(u => u.id === id);

    if (user) {
        document.getElementById('user-id').value = user.id;
        document.getElementById('user-username').value = user.username;
        document.getElementById('user-email').value = user.email;
        document.getElementById('user-firstname').value = user.firstName;
        document.getElementById('user-lastname').value = user.lastName;
        document.getElementById('user-role').value = user.role;
        document.getElementById('user-password').value = ''; // Siempre limpiar la contraseña por seguridad
        document.getElementById('user-password').removeAttribute('required'); // Contraseña no es obligatoria para editar
        document.getElementById('userModalLabel').textContent = 'Editar Usuario';
    }
}