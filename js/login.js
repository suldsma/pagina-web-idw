// js/login.js

import { showAlert, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';

const ADMIN_DASHBOARD_URL = '/admin/administracion.html';
const LOGIN_PAGE_URL = './login.html';

export async function loginUser(username, password) {
    if (!username || !password) {
        showAlert('Por favor, ingresa tu nombre de usuario y contraseña.', 'danger');
        return false;
    }

    try {
        const response = await fetch('https://dummyjson.com/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: username,
                password: password,
            })
        });

        if (response.ok) {
            const data = await response.json();
            const token = data.token;
            const currentUser = {
                id: data.id,
                username: data.username,
                email: data.email,
                firstName: data.firstName,
                lastName: data.lastName,
                role: 'admin'
            };

            sessionStorage.setItem('accessToken', token);
            sessionStorage.setItem('isAuthenticated', 'true');
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));

            showAlert('¡Acceso concedido! Redirigiendo...', 'success');
            return true;
        } else {
            const errorData = await response.json();
            showAlert(`Error con la API: ${errorData.message || 'Credenciales inválidas.'}`, 'danger');
            console.warn('Fallo el login con la API. Intentando con usuario local...');
            return await loginUserLocal(username, password);
        }
    } catch (error) {
        console.error('Error de red al intentar login con la API:', error);
        showAlert('Ocurrió un error de red. Intentando con usuario local.', 'warning');
        return await loginUserLocal(username, password);
    }
}

async function loginUserLocal(username, password) {
    const users = getItems(LOCAL_STORAGE_KEYS.USERS);
    const foundUser = users.find(u => u.username === username && u.password === password);

    if (foundUser) {
        sessionStorage.setItem('accessToken', 'local_dummy_token_123');
        sessionStorage.setItem('isAuthenticated', 'true');
        sessionStorage.setItem('currentUser', JSON.stringify({
            id: foundUser.id,
            username: foundUser.username,
            email: foundUser.email || '',
            firstName: foundUser.firstName || '',
            lastName: foundUser.lastName || '',
            role: foundUser.role || 'viewer'
        }));
        showAlert('Acceso concedido con usuario local.', 'success');
        return true;
    } else {
        showAlert('Credenciales incorrectas. Inténtalo de nuevo.', 'danger');
        return false;
    }
}

export function isUserLoggedIn() {
    return sessionStorage.getItem('isAuthenticated') === 'true';
}

export function getCurrentUser() {
    const user = sessionStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

export function redirectToAdminDashboard() {
    window.location.href = ADMIN_DASHBOARD_URL;
}

export function logout() {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('isAuthenticated');
    sessionStorage.removeItem('currentUser');
    showAlert('Sesión cerrada. Redirigiendo al inicio de sesión.', 'info');
    setTimeout(() => {
        window.location.href = LOGIN_PAGE_URL;
    }, 1000);
}

document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;

    if (path.includes('login.html') && isUserLoggedIn()) {
        showAlert('Ya estás logueado. Redirigiendo al panel de administración.', 'info', 1500);
        setTimeout(() => {
            redirectToAdminDashboard();
        }, 1000);
    }

    const navLoginItem = document.getElementById('nav-login-item');
    const navLogoutItem = document.getElementById('nav-logout-item');
    const navAdminLink = document.getElementById('nav-admin-link');

    if (isUserLoggedIn()) {
        if (navLoginItem) navLoginItem.classList.add('d-none');
        if (navLogoutItem) navLogoutItem.classList.remove('d-none');

        const currentUser = getCurrentUser();
        if (navAdminLink) {
            if (currentUser?.username) {
                navAdminLink.textContent = `Administración (${currentUser.username})`;
                navAdminLink.classList.remove('d-none');
            } else {
                navAdminLink.textContent = `Administración`;
                navAdminLink.classList.add('d-none');
            }
        }
    } else {
        if (navLoginItem) navLoginItem.classList.remove('d-none');
        if (navLogoutItem) navLogoutItem.classList.add('d-none');
        if (navAdminLink) navAdminLink.classList.add('d-none');
    }
});