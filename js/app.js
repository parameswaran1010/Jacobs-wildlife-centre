// Main Application JavaScript

// Register Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('Service Worker registered successfully:', registration.scope);
            })
            .catch((error) => {
                console.log('Service Worker registration failed:', error);
            });
    });
}

// Favourites Management
const FavouritesManager = {
    STORAGE_KEY: 'jwc_favourites',

    // Get all favourites
    getAll() {
        const favourites = localStorage.getItem(this.STORAGE_KEY);
        return favourites ? JSON.parse(favourites) : [];
    },

    // Add to favourites
    add(animalId) {
        const favourites = this.getAll();
        if (!favourites.includes(animalId)) {
            favourites.push(animalId);
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favourites));
            this.updateCount();
            return true;
        }
        return false;
    },

    // Remove from favourites
    remove(animalId) {
        let favourites = this.getAll();
        favourites = favourites.filter(id => id !== animalId);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favourites));
        this.updateCount();
        return true;
    },

    // Check if animal is favourite
    isFavourite(animalId) {
        return this.getAll().includes(animalId);
    },

    // Toggle favourite status
    toggle(animalId) {
        if (this.isFavourite(animalId)) {
            this.remove(animalId);
            return false;
        } else {
            this.add(animalId);
            return true;
        }
    },

    // Update count on all pages
    updateCount() {
        const count = this.getAll().length;
        const countElements = document.querySelectorAll('#favCount');
        countElements.forEach(el => {
            el.textContent = count;
            el.setAttribute('aria-label', `${count} favourite${count !== 1 ? 's' : ''}`);
        });
    },

    // Clear all favourites
    clearAll() {
        localStorage.removeItem(this.STORAGE_KEY);
        this.updateCount();
    }
};

// Initialize favourites count on page load
document.addEventListener('DOMContentLoaded', () => {
    FavouritesManager.updateCount();
});

// Theme Management
const ThemeManager = {
    STORAGE_KEY: 'jwc_theme',

    // Get current theme
    getTheme() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            return stored;
        }
        // Check system preference
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    },

    // Set theme
    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(this.STORAGE_KEY, theme);
        this.updateIcon(theme);
    },

    // Toggle theme
    toggle() {
        const current = this.getTheme();
        const newTheme = current === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    },

    // Update theme icon
    updateIcon(theme) {
        const icons = document.querySelectorAll('.theme-icon');
        icons.forEach(icon => {
            icon.textContent = theme === 'light' ? '🌙' : '☀️';
        });
    },

    // Initialize theme
    init() {
        const theme = this.getTheme();
        this.setTheme(theme);

        // Add toggle listeners
        const toggleBtns = document.querySelectorAll('#themeToggle');
        toggleBtns.forEach(btn => {
            btn.addEventListener('click', () => this.toggle());
        });

        // Listen for system theme changes
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
                if (!localStorage.getItem(this.STORAGE_KEY)) {
                    this.setTheme(e.matches ? 'dark' : 'light');
                }
            });
        }
    }
};

// Initialize theme on DOM load
document.addEventListener('DOMContentLoaded', () => {
    ThemeManager.init();
});

// Utility Functions
const Utils = {
    // Fetch JSON data
    async fetchAnimals() {
        try {
            const response = await fetch('data/animals.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching animals:', error);
            return null;
        }
    },

    // Fetch Events JSON data
    async fetchEvents() {
        try {
            const response = await fetch('data/events.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error fetching events:', error);
            return null;
        }
    },

    // Get animal emojis mapping
    getAnimalEmoji(animalId) {
        const emojiMap = {
            'hedgehog': '🦔',
            'badger': '🦡',
            'barn-owl': '🦉',
            'red-squirrel': '🐿️',
            'red-deer': '🦌',
            'red-fox': '🦊'
        };
        return emojiMap[animalId] || '🐾';
    },

    // Format date
    formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-GB', options);
    },

    // Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

// Export for use in other scripts
window.FavouritesManager = FavouritesManager;
window.ThemeManager = ThemeManager;
window.Utils = Utils;
