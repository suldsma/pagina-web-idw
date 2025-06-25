// js/initLocalStorage.js

import { saveItems } from './main.js';

// Defino las claves que usaré para guardar datos en LocalStorage
const SALONES_STORAGE_KEY = 'salones';
const SERVICIOS_STORAGE_KEY = 'servicios';
const IMAGENES_STORAGE_KEY = 'imagenes';
const PRESUPUESTO_STORAGE_KEY = 'presupuesto';
const USERS_STORAGE_KEY = 'users';

// Esta función se encarga de inicializar los datos por defecto en LocalStorage si no existen
export function initializeLocalStorage() {
    console.log('Verificando y/o inicializando LocalStorage...');

    // Si no existen salones, los creo con datos predefinidos
    if (!localStorage.getItem(SALONES_STORAGE_KEY)) {
        const defaultSalones = [
            {
                id: 1,
                title: "Salón Magico 1",
                description: "¡Un espacio lleno de acción y aventura para los pequeños héroes de la casa! Diseñado para celebrar fiestas épicas con tus personajes favoritos.",
                capacidadMin: 50,
                capacidadMax: 150,
                value: 150000,
                images: ["img/img10.jpg", ],
                status: "disponible",
                address: "Calle Ficticia 123, Barrio Alegre",
                tematica: "Superhéroes, Acción"
            },
            {
                id: 2,
                title: "Salón Fiesta Party",
                description: "Un espacio versátil y alegre, perfecto para cualquier tipo de celebración. Adaptable a diversas temáticas para crear momentos inolvidables.",
                capacidadMin: 30,
                capacidadMax: 100,
                value: 120000,
                images: ["img/salon_fiestaparty1.jpg", "img/salon_fiestaparty2.jpg"],
                status: "disponible",
                address: "Av. Central 456, Ciudad Nueva",
                tematica: "Versátil, General"
            },
            {
                id: 3,
                title: "Salón Princesas Encantadas",
                description: "Un reino mágico donde los sueños se hacen realidad. Decoración de ensueño para celebrar el cumpleaños de tu pequeña princesa.",
                capacidadMin: 40,
                capacidadMax: 120,
                value: 140000,
                images: ["img/salon_princesas1.jpg", "img/salon_princesas2.jpg"],
                status: "disponible",
                address: "Paseo del Bosque 789, Villa Encantada",
                tematica: "Princesas, Cuentos de Hadas"
            },
            {
                id: 4,
                title: "Salón Aventuras en la Selva",
                description: "Sumérgete en una jungla llena de diversión. Ideal para los exploradores y amantes de los animales.",
                capacidadMin: 60,
                capacidadMax: 180,
                value: 160000,
                images: ["img/salon_selva1.jpg", "img/salon_selva2.jpg"],
                status: "disponible",
                address: "Camino de la Selva 101, Pueblo Verde",
                tematica: "Selva, Animales, Exploración"
            },
            {
                id: 5,
                title: "Salón del Futuro",
                description: "Un espacio moderno y futurista con luces LED y tecnología. Para fiestas con temática espacial o de robots.",
                capacidadMin: 20,
                capacidadMax: 70,
                value: 110000,
                images: ["img/salon_futuro1.jpg", "img/salon_futuro2.jpg"],
                status: "mantenimiento",
                address: "Calle Innovación 202, Distrito Tech",
                tematica: "Espacio, Robots, Tecnología"
            }
        ];
        saveItems(SALONES_STORAGE_KEY, defaultSalones);
        console.log('Salones inicializados en LocalStorage.');
    }

    // Si no existen servicios, los creo con datos predefinidos
    if (!localStorage.getItem(SERVICIOS_STORAGE_KEY)) {
        const defaultServicios = [
            { id: 1, description: "Animación Infantil", value: 25000, details: "Juegos, música, y entretenimiento con personajes divertidos." },
            { id: 2, description: "Decoración Temática", value: 30000, details: "Decoraciones coloridas según la temática elegida." },
            { id: 3, description: "Catering Infantil", value: 35000, details: "Incluye sandwichitos, jugos y cupcakes." },
            { id: 4, description: "Show de Magia", value: 20000, details: "Un espectáculo mágico lleno de sorpresas y diversión." },
            { id: 5, description: "Pintura de Caritas", value: 15000, details: "Pintura artística para los niños con diseños creativos y seguros." },
            { id: 6, description: "Personajes Infantiles", value: 28000, details: "Visita de personajes animados como superhéroes o princesas." },
            { id: 7, description: "Alquiler de Inflables", value: 32000, details: "Diversión asegurada con castillos inflables para todas las edades." },
            { id: 8, description: "Fotografía Profesional", value: 40000, details: "Capturamos los mejores momentos con calidad profesional." },
            { id: 9, description: "Souvenirs Personalizados", value: 18000, details: "Recuerdos únicos y personalizados para cada invitado." }
        ];
        saveItems(SERVICIOS_STORAGE_KEY, defaultServicios);
        console.log('Servicios inicializados en LocalStorage.');
    }

    // Si no existen imágenes, las creo con datos predefinidos
    if (!localStorage.getItem(IMAGENES_STORAGE_KEY)) {
        const defaultImagenes = [
            { id: 1, url: "img/salon_superheroes1.jpg", title: "Salón Superhéroes", salonId: 1 },
            { id: 2, url: "img/salon_fiestaparty1.jpg", title: "Salón Fiesta Party", salonId: 2 },
            { id: 3, url: "img/salon_princesas1.jpg", title: "Salón Princesas", salonId: 3 },
            { id: 4, url: "img/salon_selva1.jpg", title: "Salón Selva", salonId: 4 },
            { id: 5, url: "img/salon_futuro1.jpg", title: "Salón Futuro", salonId: 5 },
            { id: 6, url: "img/catering_ejemplo.jpg", title: "Mesa de Catering", salonId: null },
            { id: 7, url: "img/animacion_ejemplo.jpg", title: "Animación infantil", salonId: null },
            { id: 8, url: "img/decoracion_ejemplo.jpg", title: "Decoración de globos", salonId: null }
        ];
        saveItems(IMAGENES_STORAGE_KEY, defaultImagenes);
        console.log('Imágenes inicializadas en LocalStorage.');
    }

    // Si no existen presupuestos, los creo con datos de ejemplo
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
                contactInfo: "juan.perez@example.com",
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
                contactInfo: "ana.garcia@example.com",
                status: "Procesado",
                createdAt: "2025-06-05T12:30:00Z"
            }
        ];
        saveItems(PRESUPUESTO_STORAGE_KEY, defaultPresupuesto);
        console.log('Presupuestos inicializados en LocalStorage.');
    }
    // No incluyo users aquí, ya que quiero que  LocalStorage esté vacío inicialmente o se maneje en login.js
}
initializeLocalStorage(); // Llamo a la función para que se ejecute al cargar el script