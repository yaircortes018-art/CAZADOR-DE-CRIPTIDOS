// Datos de ubicaciones
const locations = {
    'zona-abduccion': {
        name: 'ZONA DE ABDUCCIÓN',
        description: 'Un área misteriosa marcada por fenómenos paranormales inexplicables. Luces extrañas iluminan el cielo nocturno.',
        creatures: ['Extraterrestres', 'Entidades Aéreas', 'Seres de Otro Mundo']
    },
    'la-cripta': {
        name: 'LA CRIPTA',
        description: 'Ruinas subterráneas antiguas con una arquitectura desconcertante. Se rumatea que alberga los secretos del pasado perdido.',
        creatures: ['Kraken Antiguo', 'Guardianes Ancestrales', 'Espíritus Encadenados']
    },
    'punto-desconocido': {
        name: 'PUNTO DESCONOCIDO',
        description: 'Una zona cubierta de bruma permanente. Los mapas antiguos marcan este lugar con una calavera. Nadie ha regresado para confirmar qué hay.',
        creatures: ['Bestia Desconocida', 'Viajero Errante', 'Entidad de la Niebla']
    },
    'bosque-oscuro': {
        name: 'BOSQUE OSCURO',
        description: 'Un bosque antiguo donde la luz del sol apenas penetra. Los árboles susurran historias de criaturas legendarias.',
        creatures: ['Sasquatch', 'Depredador de las Sombras', 'Guardián del Bosque']
    },
    'asentamiento': {
        name: 'ASENTAMIENTO',
        description: 'Una pequeña comunidad humana aparentemente abandonada. Los edificios muestran señales de evacuación apresurada.',
        creatures: ['Residentes Transformados', 'Vigía del Asentamiento', 'Mensajero Perdido']
    },
    'lago-sin-fondo': {
        name: 'LAGO SIN FONDO',
        description: 'Un lago de aguas oscuras y profundas. Las leyendas hablan de una criatura colosal que habita en sus profundidades.',
        creatures: ['Nessie', 'Leviatán', 'Criatura de las Profundidades']
    },
    'ruinas-antiguas': {
        name: 'RUINAS ANTIGUAS',
        description: 'Estructuras de piedra erosionadas por los siglos. Artefactos extraños permanecen intactos entre los escombros.',
        creatures: ['Centinela Antiguo', 'Criatura Petrificada', 'Guardián de las Ruinas']
    }
};

let selectedLocation = null;
const hotspots = document.querySelectorAll('.hotspot');
const locationInfoPanel = document.querySelector('.location-info-panel');
const closeLocationBtn = document.getElementById('close-location');
const exploreBtn = document.getElementById('explore-btn');
const selectedLocationDisplay = document.getElementById('selected-location');
const backButton = document.getElementById('back-button');
const transitionOverlay = document.getElementById('transition-overlay');

// Configurar hotspots
hotspots.forEach(hotspot => {
    hotspot.addEventListener('click', (e) => {
        e.stopPropagation();
        const locationId = hotspot.dataset.location;
        openLocationPanel(locationId);
    });
});

// Abrir panel de información
function openLocationPanel(locationId) {
    selectedLocation = locationId;
    const location = locations[locationId];
    
    if (!location) return;

    // Actualizar contenido
    document.getElementById('location-name').textContent = location.name;
    document.getElementById('location-description').textContent = location.description;
    
    // Llenar criaturas
    const creaturesList = document.getElementById('creatures-list');
    creaturesList.innerHTML = location.creatures
        .map(creature => `<div class="creature-item">${creature}</div>`)
        .join('');
    
    // Actualizar display de ubicación seleccionada
    selectedLocationDisplay.textContent = `Ubicación: ${location.name}`;
    
    // Mostrar panel
    locationInfoPanel.classList.remove('hidden');
    locationInfoPanel.classList.add('visible');
}

// Cerrar panel de información
function closeLocationPanel() {
    locationInfoPanel.classList.remove('visible');
    locationInfoPanel.classList.add('hidden');
    selectedLocation = null;
}

// Event listeners para cerrar panel
closeLocationBtn.addEventListener('click', closeLocationPanel);

// Cerrar panel al hacer clic fuera
locationInfoPanel.addEventListener('click', (e) => {
    if (e.target === locationInfoPanel) {
        closeLocationPanel();
    }
});

// Explorar zona
exploreBtn.addEventListener('click', () => {
    if (selectedLocation) {
        const location = locations[selectedLocation];
        alert(`Explorando ${location.name}...\n\nPreparando la expedición...`);
        closeLocationPanel();
    }
});

// Navegación
function hideSceneTransition() {
    transitionOverlay.classList.remove('visible');
}

function navigateBack() {
    transitionOverlay.addEventListener('transitionend', (event) => {
        if (event.propertyName !== 'opacity') return;
        window.location.href = '../index.html';
    }, { once: true });
    transitionOverlay.classList.add('visible');
}

// Al cargar la página
window.addEventListener('load', () => {
    requestAnimationFrame(() => {
        requestAnimationFrame(hideSceneTransition);
    });
});

// Botón de volver
backButton.addEventListener('click', navigateBack);

// ===== FUNCIONALIDAD DE DRAG/PAN DEL MAPA MEJORADA =====
const mapContainer = document.querySelector('.map-container');
const mapBackground = document.querySelector('.map-background');
let isDragging = false;
let startX = 0;
let startY = 0;
let translateX = 0;
let translateY = 0;
let velocity = { x: 0, y: 0 };
let lastX = 0;
let lastY = 0;
let lastTime = 0;

// Restricciones suaves del mapa
const mapConstraints = {
    minX: -1200,
    maxX: 1200,
    minY: -1000,
    maxY: 1000
};

// Aplicar restricciones
function constrainPosition(x, y) {
    x = Math.max(mapConstraints.minX, Math.min(mapConstraints.maxX, x));
    y = Math.max(mapConstraints.minY, Math.min(mapConstraints.maxY, y));
    return { x, y };
}

// Actualizar posición del mapa
function updateMapPosition() {
    const hotspots = document.querySelector('.hotspots');
    mapBackground.style.transform = `translate(${translateX}px, ${translateY}px)`;
    // Los hotspots se mueven junto con el mapa
    hotspots.style.transform = `translate(${translateX}px, ${translateY}px)`;
}

// Cursor feedback
mapContainer.style.cursor = 'grab';

// Inicio del arrastre
mapContainer.addEventListener('mousedown', (e) => {
    // No iniciar drag si hace click en un botón hotspot o en el panel
    if (e.target.closest('.hotspot') || e.target.closest('.location-info-panel')) {
        return;
    }
    
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    lastX = startX;
    lastY = startY;
    lastTime = Date.now();
    velocity = { x: 0, y: 0 };
    mapContainer.style.cursor = 'grabbing';
    mapBackground.style.transition = 'none';
});

// Movimiento del mapa - Suave y responsivo
document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    
    const currentTime = Date.now();
    const deltaTime = Math.max(currentTime - lastTime, 16); // Min 16ms
    
    const deltaX = e.clientX - lastX;
    const deltaY = e.clientY - lastY;
    
    // Calcular velocidad (para efecto inercial)
    velocity.x = deltaX / (deltaTime / 16);
    velocity.y = deltaY / (deltaTime / 16);
    
    // Aplicar movimiento
    translateX += deltaX;
    translateY += deltaY;
    
    // Aplicar restricciones suaves
    const constrained = constrainPosition(translateX, translateY);
    translateX = constrained.x;
    translateY = constrained.y;
    
    updateMapPosition();
    
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = currentTime;
});

// Fin del arrastre - Se detiene al soltar
document.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    mapContainer.style.cursor = 'grab';
    
    // Aplicar restricciones finales y quedarse en la posición
    const constrained = constrainPosition(translateX, translateY);
    translateX = constrained.x;
    translateY = constrained.y;
    
    updateMapPosition();
});
