// js/initLocalStorage.js

import { saveItems } from './main.js';

// Defino las claves que usaré para guardar datos en LocalStorage.
const SALONES_STORAGE_KEY = 'salones';
const SERVICIOS_STORAGE_KEY = 'servicios';
const IMAGENES_STORAGE_KEY = 'imagenes';
const PRESUPUESTO_STORAGE_KEY = 'presupuesto';
const USERS_STORAGE_KEY = 'users'; // Clave para los usuarios.

// Función para inicializar datos por defecto en LocalStorage.
export function initializeLocalStorage() {
    console.log('Verificando y/o inicializando LocalStorage...');

    // Si no hay salones, los creo.
    if (!localStorage.getItem(SALONES_STORAGE_KEY)) {
        const defaultSalones = [
            {
                id: 1,
                title: "Salón Magico",
                description: "Ideal para cumpleaños pequeños y reuniones familiares.",
                capacidadMin: 50,
                capacidadMax: 150,
                value: 150000,
                images: ["img/img10.jpg"],
                status: "disponible",
                address: "Calle de la Aventura 123, Barrio Alegre",
            },
            {
                id: 2,
                title: "Salón Superheroes",
                description: "Ambiente colorido con temática de superhéroes.",
                capacidadMin: 30,
                capacidadMax: 100,
                value: 120000,
                images: ["img/img2.jpg"],
                status: "disponible",
                address: "Av. Central 456, Ciudad Nueva",
            },
            {
                id: 3,
                title: "Salón Princesas Encantadas",
                description: "Un reino mágico donde los sueños se hacen realidad. Decoración de ensueño para celebrar el cumpleaños de tu pequeña princesa.",
                capacidadMin: 40,
                capacidadMax: 120,
                value: 140000,
                images: ["img/img4.jpg"],
                status: "disponible",
                address: "Paseo del Bosque 789, Villa Encantada",
            },
            {
                id: 4,
                title: "Salón Aventura Libre",
                description: "Estilo rústico, ideal para fiestas campestres.",
                capacidadMin: 60,
                capacidadMax: 180,
                value: 160000,
                images: ["img/img12.jpg"],
                status: "disponible",
                address: "Sin especificar", // Agrego address por si faltaba.
            },
            {
                id: 5,
                title: "Salón del Futuro Digital",
                description: "Un espacio moderno y futurista con luces LED y tecnología.",
                capacidadMin: 20,
                capacidadMax: 70,
                value: 110000,
                images: ["img/img11.jpg"],
                status: "mantenimiento", // Estado 'mantenimiento'.
                address: "Calle Innovación 202, Distrito Tech",
            },
            {
                id: 6,
                title: "Salón Mundo Acuático",
                description: "Sumérgete en una experiencia bajo el mar. Decoración marina para los amantes de la vida acuática.",
                capacidadMin: 35,
                capacidadMax: 90,
                value: 130000,
                images: ["img/img18.jpg"],
                status: "disponible",
                address: "Boulevard del Océano 303, Ciudad Costera",
            },
            {
                id: 7,
                title: "Salón Divertido",
                description: "Espacio acogedor con pista de baile y sector de merienda.",
                capacidadMin: 45,
                capacidadMax: 130,
                value: 155000,
                images: ["img/img16.jpg"],
                status: "disponible",
                address: "Avenida del Circo 404, Pueblo Artístico",
            },
            {
                id: 8,
                title: "Salón Deportes",
                description: "Para los más activos y aventureros. Ideal para fiestas con temática deportiva o desafíos físicos.",
                capacidadMin: 60,
                capacidadMax: 170,
                value: 170000,
                images: ["img/img17.jpg"],
                status: "disponible",
                address: "Ruta del Deporte 505, Zona Olímpica",
                tematica: "Deportes, Aventura, Juegos"
            },
            {
                id: 9,
                title: "Salón Aventura",
                description: "Gran capacidad y zona verde para juegos al aire libre.",
                capacidadMin: 55,
                capacidadMax: 160,
                value: 165000,
                images: ["img/img14.jpg"],
                status: "disponible",
                address: "Camino del Castillo 606, Aldea Antigua",
            },
            {
                id: 10,
                title: "Salón Party",
                description: "Ambiente Coloridos, perfecto para eventos destacados.",
                capacidadMin: 55,
                capacidadMax: 160,
                value: 165000,
                images: ["img/img15.jpg"],
                status: "disponible",
                address: "Camino del Castillo 606, Aldea Antigua",
            }
        ];
        saveItems(SALONES_STORAGE_KEY, defaultSalones);
        console.log('Salones inicializados en LocalStorage.');
    }

    // Si no hay servicios, los creo.
    if (!localStorage.getItem(SERVICIOS_STORAGE_KEY)) {
        const defaultServicios = [
            { id: 1, description: "Animación Infantil", value: 25000, details: "Juegos interactivos, música y show de títeres con animadores profesionales.", image: "img/animacion_ejemplo.jpg" },
            { id: 2, description: "Decoración Temática Premium", value: 30000, details: "Decoraciones personalizadas con globos, centros de mesa y banners.", image: "img/decoracion_ejemplo.jpg" },
            { id: 3, description: "Catering Infantil Completo", value: 35000, details: "Menú variado con snacks, mini-pizzas, hamburguesas y mesa de dulces.", image: "img/catering_ejemplo.jpg" },
            { id: 4, description: "Show de Magia Profesional", value: 20000, details: "Un ilusionista experto que asombrará a grandes y chicos con trucos increíbles.", image: "img/magia_ejemplo.jpg" },
            { id: 5, description: "Pintura de Caritas y Tatuajes", value: 15000, details: "Artistas que transformarán a los niños en sus personajes favoritos con pinturas hipoalergénicas.", image: "img/caritas_ejemplo.jpg" },
            { id: 6, description: "Personajes Animados VIP", value: 28000, details: "Visita y show interactivo con personajes de películas y cuentos populares.", image: "img/personajes_ejemplo.jpg" },
            { id: 7, description: "Alquiler de Inflables Gigantes", value: 32000, details: "Castillos inflables de diferentes tamaños y temáticas para la máxima diversión.", image: "img/inflables_ejemplo.jpg" },
            { id: 8, description: "Fotografía y Video Profesional", value: 40000, details: "Cobertura completa del evento, con edición de fotos y video, entregables en digital.", image: "img/fotografia_ejemplo.jpg" },
            { id: 9, description: "Mesa Dulce Personalizada", value: 18000, details: "Diseño y montaje de una mesa dulce con postres, tortas y golosinas a elección.", image: "img/mesadulce_ejemplo.jpg" }
        ];
        saveItems(SERVICIOS_STORAGE_KEY, defaultServicios);
        console.log('Servicios inicializados en LocalStorage.');
    }

    // Si no hay imágenes, las creo.
    if (!localStorage.getItem(IMAGENES_STORAGE_KEY)) {
        const defaultImagenes = [
            // Imágenes para salones.
            { id: 1, url: "img/img10.jpg", title: "Salón Mágico", idSalon: 1 },
            { id: 2, url: "img/img2.jpg", title: "Salón Superheroes", idSalon: 2 },
            { id: 3, url: "img/img4.jpg", title: "Salón Princesas Encantadas", idSalon: 3 },
            { id: 4, url: "img/img12.jpg", title: "Salón Aventura Libre", idSalon: 4 },
            { id: 5, url: "img/img11.jpg", title: "Salón del Futuro Digital", idSalon: 5 },
            { id: 6, url: "img/img18.jpg", title: "Salón Mundo Acuático", idSalon: 6 },
            { id: 7, url: "img/img16.jpg", title: "Salón Divertido", idSalon: 7 },
            { id: 8, url: "img/img17.jpg", title: "Salón Deportes", idSalon: 8 },
            { id: 9, url: "img/img14.jpg", title: "Salón Aventura", idSalon: 9 },
            { id: 10, url: "img/img15.jpg", title: "Salón Party", idSalon: 10 },

            // Imágenes para servicios o generales (idSalon: null).
            
            { id: 19, url: "img/animacion_ejemplo.jpg", title: "Animación Infantil", idSalon: null },
            { id: 20, url: "img/decoracion_ejemplo.jpg", title: "Decoración Temática", idSalon: null },
            { id: 21, url: "img/catering_ejemplo.jpg", title: "Catering Infantil", idSalon: null },
            { id: 22, url: "img/magia_ejemplo.jpg", title: "Show de Magia", idSalon: null },
            { id: 23, url: "img/caritas_ejemplo.jpg", title: "Pintura de Caritas", idSalon: null },
            { id: 24, url: "img/personajes_ejemplo.jpg", title: "Personajes Infantiles", idSalon: null },
            { id: 25, url: "img/inflable_ejemplo.jpg", title: "Alquiler de Inflables", idSalon: null },
            { id: 26, url: "img/fotografia_ejemplo.jpg", title: "Fotografía Profesional", idSalon: null },
            { id: 27, url: "img/mesadulce_ejemplo.jpg", title: "Mesa Dulce Personalizada", idSalon: null }
        ];
        saveItems(IMAGENES_STORAGE_KEY, defaultImagenes);
        console.log('Imágenes inicializadas en LocalStorage.');
    }

    // Si no hay presupuestos, los creo.
    if (!localStorage.getItem(PRESUPUESTO_STORAGE_KEY)) {
        const defaultPresupuesto = [
            {
                id: 1,
                fullName: "Juan Perez",
                eventDate: "2025-07-15",
                eventType: "Cumpleaños",
                childrenCount: 20,
                adultsCount: 15,
                salonId: 1,
                selectedServices: [1, 3],
                totalValue: 150000 + 25000 + 35000,
                contactInfo: "juan.perez@ejemplo.com",
                status: "Pendiente",
                createdAt: "2025-06-10T10:00:00Z"
            },
            {
                id: 2,
                fullName: "Ana García",
                eventDate: "2025-08-01",
                eventType: "Bautismo",
                childrenCount: 10,
                adultsCount: 20,
                salonId: 2,
                selectedServices: [2],
                totalValue: 120000 + 30000,
                contactInfo: "ana.garcia@ejemplo.com",
                status: "Procesado",
                createdAt: "2025-06-05T12:30:00Z"
            }
        ];
        saveItems(PRESUPUESTO_STORAGE_KEY, defaultPresupuesto);
        console.log('Presupuestos inicializados en LocalStorage.');
    }
    // No inicializo 'users' aquí porque quiero que se maneje en `login.js`.
}

// Llamo a la función para que se ejecute y configure LocalStorage al cargar el script.
initializeLocalStorage();