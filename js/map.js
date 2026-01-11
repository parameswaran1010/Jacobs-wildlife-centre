// Map Page JavaScript - Leaflet with OpenStreetMap

let map;
let userMarker;
let centreMarker;
let distanceLine;

// Wildlife Centre coordinates - Jacob Wildlife Centre, Liverpool
const centreCoords = {
    lat: 53.4084,  // Liverpool coordinates
    lng: -2.9916
};

// Initialize Leaflet Map
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    setupGeolocation();
});

function initMap() {
    // Create map centered on wildlife centre
    map = L.map('mapDisplay').setView([centreCoords.lat, centreCoords.lng], 15);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);

    // Create custom icon for centre marker
    const centreIcon = L.divIcon({
        className: 'custom-marker-icon',
        html: `
            <div style="
                width: 40px;
                height: 40px;
                background: #2d6a4f;
                border: 3px solid white;
                border-radius: 50% 50% 50% 0;
                transform: rotate(-45deg);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
                display: flex;
                align-items: center;
                justify-content: center;
            ">
                <span style="transform: rotate(45deg); font-size: 20px;">📍</span>
            </div>
        `,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -40]
    });

    // Add centre marker
    centreMarker = L.marker([centreCoords.lat, centreCoords.lng], { icon: centreIcon })
        .addTo(map)
        .bindPopup(`
            <div style="padding: 5px;">
                <h3 style="margin: 0 0 8px 0; color: #2d6a4f;">Jacob Wildlife Centre</h3>
                <p style="margin: 0; color: #666; font-size: 14px;">Welcome to our wildlife sanctuary!</p>
            </div>
        `);
}

function setupGeolocation() {
    const getLocationBtn = document.getElementById('getLocationBtn');
    const coordinatesDisplay = document.getElementById('coordinatesDisplay');
    const errorMessage = document.getElementById('errorMessage');

    if (!getLocationBtn) return;

    getLocationBtn.addEventListener('click', () => {
        getLocationBtn.disabled = true;
        getLocationBtn.innerHTML = '<span>📍</span><span>Locating...</span>';

        if (!navigator.geolocation) {
            showError('Geolocation is not supported by your browser');
            resetButton();
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                handleSuccess(position);
                resetButton();
            },
            (error) => {
                handleError(error);
                resetButton();
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    });

    function resetButton() {
        getLocationBtn.disabled = false;
        getLocationBtn.innerHTML = '<span>📍</span><span>Find My Location</span>';
    }
}

function handleSuccess(position) {
    const { latitude, longitude, accuracy } = position.coords;
    const userPosition = [latitude, longitude];

    const coordinatesDisplay = document.getElementById('coordinatesDisplay');
    const errorMessage = document.getElementById('errorMessage');

    // Hide error if any
    errorMessage.classList.remove('show');

    // Show coordinates
    coordinatesDisplay.style.display = 'grid';
    document.getElementById('latitude').textContent = latitude.toFixed(6);
    document.getElementById('longitude').textContent = longitude.toFixed(6);
    document.getElementById('accuracy').textContent = `±${Math.round(accuracy)}m`;

    // Calculate and display distance
    const distance = calculateDistance(latitude, longitude, centreCoords.lat, centreCoords.lng);
    document.getElementById('distance').textContent = `${distance.toFixed(2)} km`;

    // Remove existing user marker if any
    if (userMarker) {
        map.removeLayer(userMarker);
    }

    // Remove existing distance line if any
    if (distanceLine) {
        map.removeLayer(distanceLine);
    }

    // Create custom icon for user marker
    const userIcon = L.divIcon({
        className: 'custom-marker-icon',
        html: `
            <div style="
                width: 30px;
                height: 30px;
                background: #1976d2;
                border: 3px solid white;
                border-radius: 50%;
                box-shadow: 0 0 0 0 rgba(25, 118, 210, 0.7);
                animation: pulse 2s ease-in-out infinite;
                display: flex;
                align-items: center;
                justify-content: center;
            ">
                <span style="font-size: 16px;">👤</span>
            </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -15]
    });

    // Add user marker
    userMarker = L.marker(userPosition, { icon: userIcon })
        .addTo(map)
        .bindPopup(`
            <div style="padding: 5px;">
                <h3 style="margin: 0 0 8px 0; color: #1976d2;">Your Location</h3>
                <p style="margin: 0; color: #666; font-size: 14px;">Distance from centre: ${distance.toFixed(2)} km</p>
            </div>
        `)
        .openPopup();

    // Draw a line between user and centre
    distanceLine = L.polyline(
        [userPosition, [centreCoords.lat, centreCoords.lng]],
        {
            color: '#2d6a4f',
            weight: 3,
            opacity: 0.7
        }
    ).addTo(map);

    // Adjust map bounds to show both markers
    const bounds = L.latLngBounds([userPosition, [centreCoords.lat, centreCoords.lng]]);
    map.fitBounds(bounds, { padding: [50, 50] });

    // Show success notification
    showNotification(`Location found! You are ${distance.toFixed(2)}km from the centre.`);
}

function handleError(error) {
    const errorMessage = document.getElementById('errorMessage');

    let message = '';
    switch (error.code) {
        case error.PERMISSION_DENIED:
            message = 'Location access denied. Please enable location permissions in your browser settings.';
            break;
        case error.POSITION_UNAVAILABLE:
            message = 'Location information is unavailable. Please try again.';
            break;
        case error.TIMEOUT:
            message = 'Location request timed out. Please try again.';
            break;
        default:
            message = 'An unknown error occurred while getting your location.';
            break;
    }

    showError(message);
}

function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorMessage.classList.add('show');

    setTimeout(() => {
        errorMessage.classList.remove('show');
    }, 5000);
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    // Haversine formula to calculate distance between two points
    const R = 6371; // Earth's radius in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
}

function toRad(degrees) {
    return degrees * (Math.PI / 180);
}

function showNotification(message) {
    // Create temporary notification
    const notification = document.createElement('div');
    notification.style.cssText = `
    position: fixed;
    top: 100px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--color-success);
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    z-index: 10000;
    animation: slideDown 0.3s ease-out;
  `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
if (!document.getElementById('map-animations')) {
    const style = document.createElement('style');
    style.id = 'map-animations';
    style.textContent = `
    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateX(-50%) translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    }
    
    @keyframes slideUp {
      from {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
      to {
        opacity: 0;
        transform: translateX(-50%) translateY(-20px);
      }
    }
    
    @keyframes pulse {
      0%, 100% {
        box-shadow: 0 0 0 0 rgba(25, 118, 210, 0.7);
      }
      50% {
        box-shadow: 0 0 0 15px rgba(25, 118, 210, 0);
      }
    }
  `;
    document.head.appendChild(style);
}
