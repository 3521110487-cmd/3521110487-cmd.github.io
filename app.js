// Elementos del DOM
const alphaElement = document.getElementById('alpha');
const betaElement = document.getElementById('beta');
const gammaElement = document.getElementById('gamma');
const bubbleElement = document.getElementById('bubble');
const statusElement = document.getElementById('status');
const permissionButton = document.getElementById('requestPermission');

// 1. Verificar si el navegador soporta la API
if (!window.DeviceOrientationEvent) {
    statusElement.textContent = "❌ Tu navegador no soporta la API de Orientación del Dispositivo.";
    permissionButton.style.display = 'none';
} else {
    statusElement.textContent = "✅ API soportada. Haz clic en 'Activar Sensor'.";
}

// 2. Escuchar el clic para activar (necesario en iOS/Safari y otros)
permissionButton.addEventListener('click', () => {
    
    // El permiso puede variar entre navegadores
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        // iOS 13+ necesita una solicitud de permiso explícita
        DeviceOrientationEvent.requestPermission()
            .then(permissionState => {
                if (permissionState === 'granted') {
                    activateSensor();
                } else {
                    statusElement.textContent = "❌ Permiso denegado por el usuario.";
                }
            })
            .catch(error => {
                statusElement.textContent = `Error al solicitar permiso: ${error}`;
                console.error(error);
            });
    } else {
        // Para navegadores que no necesitan permiso explícito (Android/Desktop)
        activateSensor();
    }
});

function activateSensor() {
    statusElement.textContent = "Sensor activado. Gira tu dispositivo.";
    permissionButton.style.display = 'none';

    // 3. Escuchar el evento de orientación
    window.addEventListener('deviceorientation', (event) => {
        
        // Obtener los valores y redondearlos para la interfaz
        const alpha = Math.round(event.alpha || 0); // Rotación Z (0 a 360)
        const beta = Math.round(event.beta || 0);   // Inclinación X (-180 a 180)
        const gamma = Math.round(event.gamma || 0); // Inclinación Y (-90 a 90)

        // 4. Actualizar la interfaz
        alphaElement.textContent = `${alpha}°`;
        betaElement.textContent = `${beta}°`;
        gammaElement.textContent = `${gamma}°`;

        // 5. Mover la "burbuja"
        // Utilizamos Gamma (lateral) para el eje X y Beta (frontal) para el eje Y.
        // Limitamos el movimiento a 150px (radio útil del círculo de 300px)
        const maxTilt = 45; // Los grados de inclinación que corresponden al borde del nivel
        const maxOffset = 120; // Píxeles máximos de desplazamiento dentro del círculo (radio - borde)

        // Mapeo y limitación del valor de Gamma para la posición X
        // Usa Math.min/Math.max para evitar que el valor exceda [-maxOffset, maxOffset]
        const rawX = (gamma / maxTilt) * maxOffset;
        const posX = Math.max(Math.min(rawX, maxOffset), -maxOffset);

        // Mapeo y limitación del valor de Beta para la posición Y
        // Nota: El eje Y suele ser invertido en el diseño visual, por eso se puede invertir rawY
        const rawY = (beta / maxTilt) * maxOffset;
        const posY = Math.max(Math.min(rawY, maxOffset), -maxOffset);

        // Aplicar el desplazamiento a la burbuja
        // El primer translate(-50%, -50%) la centra, el segundo la mueve
        bubbleElement.style.transform = `translate(-50%, -50%) translate(${posX}px, ${posY}px)`;
    });
}

// (Opcional) Registrar Service Worker para hacerla una PWA completa
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
        .then(reg => {
            console.log('Service Worker registrado con éxito:', reg);
        })
        .catch(error => {
            console.log('Error al registrar el Service Worker:', error);
        });
}