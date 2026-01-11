// Favourites Page JavaScript

document.addEventListener('DOMContentLoaded', async () => {
    await loadFavourites();
    setupClearAllButton();
});

async function loadFavourites() {
    const loadingState = document.getElementById('loadingState');
    const favouritesGrid = document.getElementById('favouritesGrid');
    const emptyState = document.getElementById('emptyState');
    const clearAllContainer = document.getElementById('clearAllContainer');

    try {
        const favouriteIds = window.FavouritesManager.getAll();

        if (favouriteIds.length === 0) {
            showEmptyState();
            return;
        }

        const animals = await window.Utils.fetchAnimals();
        if (!animals) {
            showEmptyState();
            return;
        }

        const favouriteAnimals = animals.filter(animal => favouriteIds.includes(animal.id));

        if (favouriteAnimals.length === 0) {
            showEmptyState();
            return;
        }

        renderFavourites(favouriteAnimals);

    } catch (error) {
        console.error('Error loading favourites:', error);
        showEmptyState();
    }
}

function renderFavourites(animals) {
    const loadingState = document.getElementById('loadingState');
    const favouritesGrid = document.getElementById('favouritesGrid');
    const emptyState = document.getElementById('emptyState');
    const clearAllContainer = document.getElementById('clearAllContainer');

    loadingState.style.display = 'none';
    emptyState.style.display = 'none';
    favouritesGrid.style.display = 'grid';
    clearAllContainer.style.display = 'flex';

    favouritesGrid.innerHTML = '';

    animals.forEach(animal => {
        const card = createFavouriteCard(animal);
        favouritesGrid.appendChild(card);
    });
}

function createFavouriteCard(animal) {
    const emoji = window.Utils.getAnimalEmoji(animal.id);

    const card = document.createElement('article');
    card.className = 'favourite-card';
    card.setAttribute('data-animal-id', animal.id);
    card.setAttribute('role', 'article');
    card.setAttribute('aria-label', `${animal.name} favourite`);

    card.innerHTML = `
    <div class="favourite-card-image" aria-hidden="true">
      ${emoji}
    </div>
    <div class="favourite-card-content">
      <div class="favourite-card-header">
        <h2 class="favourite-card-title">${animal.name}</h2>
        <button 
          class="remove-btn" 
          data-animal-id="${animal.id}"
          aria-label="Remove ${animal.name} from favourites"
        >
          <span>❌</span>
        </button>
      </div>
      <p class="favourite-card-description">${animal.description}</p>
      <a href="animal-detail.html?id=${animal.id}" class="btn btn-primary view-detail-btn">
        View Details →
      </a>
    </div>
  `;

    // Add remove button handler
    const removeBtn = card.querySelector('.remove-btn');
    removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeFavourite(card, animal.id);
    });

    // Make card clickable
    card.addEventListener('click', (e) => {
        if (!e.target.closest('.remove-btn') && !e.target.closest('.view-detail-btn')) {
            window.location.href = `animal-detail.html?id=${animal.id}`;
        }
    });

    return card;
}

function removeFavourite(card, animalId) {
    // Animate removal
    card.style.transition = 'all 0.3s ease-out';
    card.style.transform = 'translateX(-100%)';
    card.style.opacity = '0';

    setTimeout(() => {
        window.FavouritesManager.remove(animalId);
        card.remove();

        // Check if there are any favourites left
        const remainingCards = document.querySelectorAll('.favourite-card');
        if (remainingCards.length === 0) {
            showEmptyState();
        }
    }, 300);
}

function showEmptyState() {
    const loadingState = document.getElementById('loadingState');
    const favouritesGrid = document.getElementById('favouritesGrid');
    const emptyState = document.getElementById('emptyState');
    const clearAllContainer = document.getElementById('clearAllContainer');

    loadingState.style.display = 'none';
    favouritesGrid.style.display = 'none';
    clearAllContainer.style.display = 'none';
    emptyState.style.display = 'block';
}

function setupClearAllButton() {
    const clearAllBtn = document.getElementById('clearAllBtn');

    clearAllBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to remove all favourites?')) {
            const cards = document.querySelectorAll('.favourite-card');

            // Animate all cards
            cards.forEach((card, index) => {
                card.style.transition = 'all 0.3s ease-out';
                card.style.transitionDelay = `${index * 0.05}s`;
                card.style.transform = 'translateY(20px)';
                card.style.opacity = '0';
            });

            setTimeout(() => {
                window.FavouritesManager.clearAll();
                showEmptyState();
            }, 300 + (cards.length * 50));
        }
    });
}

// Listen for storage events to update in real-time
window.addEventListener('storage', (e) => {
    if (e.key === 'jwc_favourites') {
        loadFavourites();
    }
});
