// Network Information API - Connection Quality Detection

document.addEventListener('DOMContentLoaded', () => {
    checkNetworkQuality();

    // Listen for connection changes
    if (navigator.connection) {
        navigator.connection.addEventListener('change', checkNetworkQuality);
    }

    // Also listen for online/offline events
    window.addEventListener('online', () => updateNetworkStatus(true));
    window.addEventListener('offline', () => updateNetworkStatus(false));
});

let lastConnectionState = 'unknown';

function checkNetworkQuality() {
    const networkWarning = document.getElementById('networkWarning');

    if (!networkWarning) return;

    // Check if Network Information API is supported
    if (!navigator.connection && !navigator.mozConnection && !navigator.webkitConnection) {
        // API not supported - assume good connection
        networkWarning.classList.remove('show');
        return;
    }

    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    // Get effective connection type
    const effectiveType = connection.effectiveType;
    const downlink = connection.downlink; // Download speed in Mbps
    const rtt = connection.rtt; // Round-trip time in ms

    // Determine if connection is slow
    const isSlowConnection =
        effectiveType === '2g' ||
        effectiveType === 'slow-2g' ||
        (downlink && downlink < 1) ||
        (rtt && rtt > 500);

    if (isSlowConnection) {
        showNetworkWarning(effectiveType, downlink, rtt);
        lastConnectionState = 'slow';
    } else {
        // If it was previously slow or offline, or if this is the first check, show good connection
        if (lastConnectionState === 'slow' || lastConnectionState === 'offline' || lastConnectionState === 'unknown') {
            showGoodConnection(effectiveType);
        }
        lastConnectionState = 'good';
    }

    // Log connection info for debugging
    console.log('Network Information:', {
        effectiveType,
        downlink: downlink ? `${downlink} Mbps` : 'unknown',
        rtt: rtt ? `${rtt} ms` : 'unknown',
        saveData: connection.saveData || false
    });
}

function showGoodConnection(effectiveType) {
    const networkWarning = document.getElementById('networkWarning');
    if (!networkWarning) return;

    const message = effectiveType === '4g' ? 'High-speed connection detected' : 'Good connection detected';

    networkWarning.innerHTML = `
        <span>✅</span>
        <span>${message}</span>
    `;

    networkWarning.classList.add('show', 'success');
    networkWarning.style.background = ''; // Use CSS gradient

    // Hide after 3 seconds
    setTimeout(() => {
        if (lastConnectionState === 'good') {
            networkWarning.classList.remove('show', 'success');
        }
    }, 3000);
}

function showNetworkWarning(effectiveType, downlink, rtt) {
    const networkWarning = document.getElementById('networkWarning');

    if (!networkWarning) return;

    let message = 'Slow connection detected';

    if (effectiveType) {
        const connectionTypeNames = {
            'slow-2g': 'Very Slow (2G)',
            '2g': 'Slow (2G)',
            '3g': 'Moderate (3G)',
            '4g': 'Fast (4G)'
        };

        const typeName = connectionTypeNames[effectiveType] || effectiveType;
        message = `${typeName} connection - Images may load slowly`;
    }

    networkWarning.innerHTML = `
    <span>⚠️</span>
    <span>${message}</span>
  `;

    networkWarning.classList.add('show');
    networkWarning.classList.remove('success');
    networkWarning.style.background = ''; // Use CSS default
    networkWarning.setAttribute('role', 'alert');
    networkWarning.setAttribute('aria-live', 'polite');
}

function hideNetworkWarning() {
    const networkWarning = document.getElementById('networkWarning');

    if (!networkWarning) return;

    networkWarning.classList.remove('show');
}

function updateNetworkStatus(isOnline) {
    const networkWarning = document.getElementById('networkWarning');

    if (!networkWarning) return;

    if (!isOnline) {
        lastConnectionState = 'offline';
        networkWarning.innerHTML = `
      <span>📡</span>
      <span>You are offline - Some features may not work</span>
    `;
        networkWarning.classList.add('show');
        networkWarning.classList.remove('success');
        networkWarning.style.background = 'linear-gradient(135deg, #e63946, #d62828)';
    } else {
        // Back online - check quality
        networkWarning.style.background = 'linear-gradient(135deg, #f4a261, #e76f51)';
        setTimeout(checkNetworkQuality, 1000);
    }
}

// Provide connection info to other scripts
window.getNetworkInfo = function () {
    if (!navigator.connection) {
        return {
            supported: false,
            effectiveType: 'unknown',
            downlink: null,
            rtt: null
        };
    }

    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    return {
        supported: true,
        effectiveType: connection.effectiveType || 'unknown',
        downlink: connection.downlink || null,
        rtt: connection.rtt || null,
        saveData: connection.saveData || false,
        type: connection.type || 'unknown'
    };
};

// Optimize image loading based on connection
window.shouldLoadHighResImages = function () {
    const networkInfo = window.getNetworkInfo();

    if (!networkInfo.supported) {
        return true; // Assume good connection if API not supported
    }

    // Don't load high-res images on slow connections
    if (networkInfo.effectiveType === 'slow-2g' || networkInfo.effectiveType === '2g') {
        return false;
    }

    // Check save data preference
    if (networkInfo.saveData) {
        return false;
    }

    return true;
};
