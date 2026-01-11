// Animals Page JavaScript - Dynamic Rendering

document.addEventListener('DOMContentLoaded', async () => {
  const loadingState = document.getElementById('loadingState');
  const animalsGrid = document.getElementById('animalsGrid');
  const emptyState = document.getElementById('emptyState');

  try {
    // Fetch animals data
    const animals = await window.Utils.fetchAnimals();

    if (!animals || animals.length === 0) {
      showEmptyState();
      return;
    }

    // Render animals
    renderAnimals(animals);

  } catch (error) {
    console.error('Error loading animals:', error);
    showEmptyState();
  }
});

function renderAnimals(animals) {
  const loadingState = document.getElementById('loadingState');
  const animalsGrid = document.getElementById('animalsGrid');
  const emptyState = document.getElementById('emptyState');

  loadingState.style.display = 'none';
  emptyState.style.display = 'none';
  animalsGrid.style.display = 'grid';

  animalsGrid.innerHTML = '';

  animals.forEach(animal => {
    const card = createAnimalCard(animal);
    animalsGrid.appendChild(card);
  });
}

function createAnimalCard(animal) {
  const isFavourite = window.FavouritesManager.isFavourite(animal.id);
  const emoji = window.Utils.getAnimalEmoji(animal.id);

  const card = document.createElement('article');
  card.className = 'animal-card';
  card.setAttribute('role', 'article');
  card.setAttribute('aria-label', `${animal.name} - Click to learn more`);

  // Make card clickable (except for favourite button)
  card.addEventListener('click', (e) => {
    if (!e.target.closest('.favourite-btn')) {
      window.location.href = `animal-detail.html?id=${animal.id}`;
    }
  });

  card.innerHTML = `
    <div class="animal-card-image">
      <img src="${animal.image}" alt="${animal.name}" loading="lazy" />
      <div class="animal-icon-overlay" aria-hidden="true">${emoji}</div>
    </div>
    <div class="animal-card-content">
      <div class="animal-card-header">
        <h2 class="animal-card-title">${animal.name}</h2>
        <button 
          class="favourite-btn ${isFavourite ? 'active' : ''}" 
          data-animal-id="${animal.id}"
          aria-label="${isFavourite ? 'Remove from' : 'Add to'} favourites"
          aria-pressed="${isFavourite}"
        >
          <span>${isFavourite ? '❤️' : '🤍'}</span>
        </button>
      </div>
      <p class="animal-card-description">${animal.description}</p>
      <div class="animal-card-meta">
        <span class="animal-tag">🏡 ${animal.habitat.split(',')[0]}</span>
        <span class="animal-tag">🛡️ ${animal.conservation.split('-')[0].trim()}</span>
      </div>
    </div>
  `;

  // Add favourite button handler
  const favBtn = card.querySelector('.favourite-btn');
  favBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevent card click
    toggleFavourite(favBtn, animal.id);
  });

  return card;
}

function toggleFavourite(button, animalId) {
  const isFavourite = window.FavouritesManager.toggle(animalId);

  button.classList.toggle('active', isFavourite);
  button.querySelector('span').textContent = isFavourite ? '❤️' : '🤍';
  button.setAttribute('aria-label', `${isFavourite ? 'Remove from' : 'Add to'} favourites`);
  button.setAttribute('aria-pressed', isFavourite);

  // Trigger animation
  if (isFavourite) {
    button.classList.add('active');
    // Play animation
    button.style.animation = 'none';
    setTimeout(() => {
      button.style.animation = 'heartBeat 0.3s ease-in-out';
    }, 10);
  }
}

function showEmptyState() {
  const loadingState = document.getElementById('loadingState');
  const animalsGrid = document.getElementById('animalsGrid');
  const emptyState = document.getElementById('emptyState');

  loadingState.style.display = 'none';
  animalsGrid.style.display = 'none';
  emptyState.style.display = 'block';
}
