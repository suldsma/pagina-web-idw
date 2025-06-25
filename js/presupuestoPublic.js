// js/presupuestoPublic.js

// Importo funciones y claves necesarias para la gestión de datos en LocalStorage
import { showAlert, getNextId, getItems, saveItems, LOCAL_STORAGE_KEYS } from './main.js';

// Defino las claves de LocalStorage que utilizaré
const PRESUPUESTO_STORAGE_KEY = LOCAL_STORAGE_KEYS.PRESUPUESTOS;
const SALONES_STORAGE_KEY = LOCAL_STORAGE_KEYS.SALONES;
const SERVICIOS_STORAGE_KEY = LOCAL_STORAGE_KEYS.SERVICIOS;

// Al cargar el DOM, verifico la ruta para inicializar el formulario de presupuesto
document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;

    if (currentPath.includes('presupuesto.html')) {
        initPublicPresupuestoForm(); // Inicio el formulario público de presupuesto
    }
});

// Inicializo los elementos del formulario y sus listeners
function initPublicPresupuestoForm() {
    const presupuestoForm = document.getElementById('presupuesto-form');
    const salonSelect = document.getElementById('salon-select');
    const serviciosCheckboxesContainer = document.getElementById('servicios-checkboxes');
    const totalValueDisplay = document.getElementById('total-value-display');
    const childrenCountInput = document.getElementById('children-count');
    const adultsCountInput = document.getElementById('adults-count');

    if (presupuestoForm && salonSelect && serviciosCheckboxesContainer && totalValueDisplay) {
        populateSalonesSelect(salonSelect); // Relleno el select de salones
        populateServiciosCheckboxes(serviciosCheckboxesContainer); // Relleno los checkboxes de servicios

        totalValueDisplay.textContent = `$0`; // Establezco el valor inicial en 0

        // Agrego listeners para recalcular el total al cambiar inputs
        salonSelect.addEventListener('change', calculateTotalValue);
        serviciosCheckboxesContainer.addEventListener('change', calculateTotalValue);
        childrenCountInput.addEventListener('input', calculateTotalValue);
        adultsCountInput.addEventListener('input', calculateTotalValue);

        calculateTotalValue(); // Calculo el valor inicial

        presupuestoForm.addEventListener('submit', handlePresupuestoSubmit); // Manejo el envío del formulario

        // Verifico si hay un salón preseleccionado en la URL
        const urlParams = new URLSearchParams(window.location.search);
        const preselectedSalonId = urlParams.get('salonId');
        if (preselectedSalonId) {
            salonSelect.value = preselectedSalonId;
            calculateTotalValue(); // Recalculo con el salón preseleccionado
        }
    }
}

// Relleno el selector de salones con los datos de LocalStorage
function populateSalonesSelect(selectElement) {
    const salones = getItems(SALONES_STORAGE_KEY);
    const availableSalones = salones.filter(salon => salon.status === 'disponible'); // Filtro salones disponibles

    selectElement.innerHTML = '<option value="">Selecciona un salón</option>'; // Opción por defecto
    availableSalones.forEach(salon => {
        const option = document.createElement('option');
        option.value = salon.id;
        option.textContent = `${salon.title} ($${salon.value.toLocaleString('es-AR')})`;
        selectElement.appendChild(option);
    });
}

// Relleno los checkboxes de servicios con los datos de LocalStorage
function populateServiciosCheckboxes(containerElement) {
    const servicios = getItems(SERVICIOS_STORAGE_KEY);
    containerElement.innerHTML = ''; // Limpio el contenedor
    servicios.forEach(servicio => {
        const col = document.createElement('div');
        col.className = 'col-md-6 col-lg-4';
        col.innerHTML = `
            <div class="form-check">
                <input class="form-check-input" type="checkbox" value="${servicio.id}" id="service-${servicio.id}">
                <label class="form-check-label" for="service-${servicio.id}">
                    ${servicio.description} ($${servicio.value.toLocaleString('es-AR')})
                </label>
            </div>
        `;
        containerElement.appendChild(col);
    });
}

// Calcula y muestra el valor total del presupuesto
function calculateTotalValue() {
    const salonSelect = document.getElementById('salon-select');
    const serviciosCheckboxesContainer = document.getElementById('servicios-checkboxes');
    const totalValueDisplay = document.getElementById('total-value-display');

    let totalValue = 0;

    // Sumo el valor del salón seleccionado
    const selectedSalonId = parseInt(salonSelect.value);
    if (selectedSalonId) {
        const salones = getItems(SALONES_STORAGE_KEY);
        const selectedSalon = salones.find(s => s.id === selectedSalonId);
        if (selectedSalon) {
            totalValue += selectedSalon.value;
        }
    }

    // Sumo el valor de los servicios seleccionados
    const servicios = getItems(SERVICIOS_STORAGE_KEY);
    const selectedServicesCheckboxes = serviciosCheckboxesContainer.querySelectorAll('input[type="checkbox"]:checked');
    selectedServicesCheckboxes.forEach(checkbox => {
        const serviceId = parseInt(checkbox.value);
        const selectedServicio = servicios.find(s => s.id === serviceId);
        if (selectedServicio) {
            totalValue += selectedServicio.value;
        }
    });

    totalValueDisplay.textContent = `$${totalValue.toLocaleString('es-AR')}`; // Actualizo el display
}

// Maneja el envío del formulario de presupuesto
function handlePresupuestoSubmit(event) {
    event.preventDefault();
    event.stopPropagation();

    const form = event.target;

    if (!form.checkValidity()) {
        form.classList.add('was-validated');
        showAlert('Por favor, completa todos los campos requeridos.', 'danger');
        return;
    }

    // Obtengo los datos del formulario
    const fullName = document.getElementById('full-name').value;
    const eventDate = document.getElementById('event-date').value;
    const eventType = document.getElementById('event-type').value;
    const childrenCount = parseInt(document.getElementById('children-count').value);
    const adultsCount = parseInt(document.getElementById('adults-count').value);
    const salonId = parseInt(document.getElementById('salon-select').value);
    const contactInfo = document.getElementById('contact-info').value;

    const selectedServices = Array.from(document.querySelectorAll('#servicios-checkboxes input[type="checkbox"]:checked'))
                                 .map(checkbox => parseInt(checkbox.value));

    if (!contactInfo) {
        showAlert('Por favor, ingresa tu información de contacto.', 'danger');
        return;
    }

    // Recalculo el valor total para el presupuesto a guardar
    let totalValue = 0;
    const salones = getItems(SALONES_STORAGE_KEY);
    const servicios = getItems(SERVICIOS_STORAGE_KEY);

    const selectedSalon = salones.find(s => s.id === salonId);
    if (selectedSalon) {
        totalValue += selectedSalon.value;
    }

    selectedServices.forEach(serviceId => {
        const selectedServicio = servicios.find(s => s.id === serviceId);
        if (selectedServicio) {
            totalValue += selectedServicio.value;
        }
    });

    // Creo el nuevo objeto de presupuesto
    const newPresupuesto = {
        id: getNextId(PRESUPUESTO_STORAGE_KEY),
        fullName,
        eventDate,
        eventType,
        childrenCount,
        adultsCount,
        salonId,
        selectedServices,
        totalValue,
        contactInfo,
        status: 'Pendiente', // Estado inicial
        createdAt: new Date().toISOString()
    };

    // Guardo el nuevo presupuesto en LocalStorage
    const presupuestos = getItems(PRESUPUESTO_STORAGE_KEY);
    presupuestos.push(newPresupuesto);
    saveItems(PRESUPUESTO_STORAGE_KEY, presupuestos);

    showAlert('✅ ¡Tu presupuesto ha sido enviado con éxito! Nos contactaremos pronto.', 'success', 7000);

    // Reseteo el formulario y el display de valor
    form.reset();
    form.classList.remove('was-validated');
    document.getElementById('total-value-display').textContent = `$0`;
    populateSalonesSelect(document.getElementById('salon-select')); // Vuelvo a poblar para resetear selección
    populateServiciosCheckboxes(document.getElementById('servicios-checkboxes')); // Vuelvo a poblar para desmarcar
}