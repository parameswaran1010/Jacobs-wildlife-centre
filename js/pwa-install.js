// PWA Install Prompt Handler

let deferredPrompt = null;

// Listen for beforeinstallprompt event
window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();

    // Store the event so it can be triggered later
    deferredPrompt = e;

    // Show the custom install button
    showInstallButton();

    console.log('PWA install prompt is available');
});

// Show install button
function showInstallButton() {
    const installBtns = document.querySelectorAll('#installBtn');

    installBtns.forEach(btn => {
        btn.classList.add('show');

        // Add click event listener
        btn.addEventListener('click', installPWA);
    });
}

// Hide install button
function hideInstallButton() {
    const installBtns = document.querySelectorAll('#installBtn');

    installBtns.forEach(btn => {
        btn.classList.remove('show');
    });
}

// Handle install button click
async function installPWA() {
    if (!deferredPrompt) {
        console.log('Install prompt not available');
        return;
    }

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;

    console.log(`User response to install prompt: ${outcome}`);

    if (outcome === 'accepted') {
        console.log('User accepted the install prompt');
        showNotification('App is being installed! 🎉');
    } else {
        console.log('User dismissed the install prompt');
    }

    // Clear the deferredPrompt
    deferredPrompt = null;

    // Hide the install button
    hideInstallButton();
}

// Listen for app installed event
window.addEventListener('appinstalled', (e) => {
    console.log('PWA was installed successfully');
    showNotification('App installed successfully! You can now use it offline. ✅');

    // Hide install button
    hideInstallButton();

    // Clear the deferredPrompt
    deferredPrompt = null;

    // Track installation (you could send analytics here)
    trackInstallation();
});

// Check if app is already installed (running in standalone mode)
function isAppInstalled() {
    // Check if running in standalone mode
    if (window.matchMedia('(display-mode: standalone)').matches) {
        return true;
    }

    // Check for iOS standalone mode
    if (window.navigator.standalone === true) {
        return true;
    }

    // Check for Android TWA
    if (document.referrer.includes('android-app://')) {
        return true;
    }

    return false;
}

// Hide install button if app is already installed
if (isAppInstalled()) {
    console.log('App is running in standalone mode');
    hideInstallButton();

    // Add a class to body for styling purposes
    document.body.classList.add('standalone-mode');
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
    position: fixed;
    top: 80px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--color-success);
    color: white;
    padding: 16px 24px;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    z-index: 10000;
    font-weight: 600;
    max-width: 90%;
    text-align: center;
    animation: slideDown 0.3s ease-out;
  `;
    notification.textContent = message;
    notification.setAttribute('role', 'alert');
    notification.setAttribute('aria-live', 'polite');

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// Track installation (placeholder for analytics)
function trackInstallation() {
    const installTime = new Date().toISOString();
    localStorage.setItem('jwc_install_time', installTime);

    // You could send this to analytics service
    console.log('Installation tracked:', installTime);
}

// Add animation styles
if (!document.getElementById('pwa-animations')) {
    const style = document.createElement('style');
    style.id = 'pwa-animations';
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
  `;
    document.head.appendChild(style);
}

// For iOS: Show instructions to add to home screen
function showIOSInstructions() {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isStandalone = window.navigator.standalone === true;

    if (isIOS && !isStandalone) {
        console.log('iOS device detected - Install via Share menu');

        // You could show custom instructions here
        const iosHint = document.createElement('div');
        iosHint.style.cssText = `
      position: fixed;
      bottom: 80px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--color-info);
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      z-index: 9999;
      font-size: 14px;
      max-width: 90%;
      text-align: center;
    `;
        iosHint.innerHTML = 'Tip: Tap <strong>Share</strong> → <strong>Add to Home Screen</strong> to install';
        iosHint.setAttribute('role', 'status');

        document.body.appendChild(iosHint);

        setTimeout(() => {
            iosHint.style.animation = 'slideUp 0.3s ease-out';
            setTimeout(() => iosHint.remove(), 300);
        }, 8000);
    }
}

// Show iOS instructions after a delay
setTimeout(showIOSInstructions, 3000);
