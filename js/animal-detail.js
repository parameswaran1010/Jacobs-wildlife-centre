// Animal Detail Page JavaScript

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const animalId = urlParams.get('id');

    if (!animalId) {
        showErrorState();
        return;
    }

    try {
        const animals = await window.Utils.fetchAnimals();
        if (!animals) {
            showErrorState();
            return;
        }

        const animal = animals.find(a => a.id === animalId);
        if (!animal) {
            showErrorState();
            return;
        }

        renderAnimalDetail(animal);

    } catch (error) {
        console.error('Error loading animal details:', error);
        showErrorState();
    }
});

function renderAnimalDetail(animal) {
    const loadingState = document.getElementById('loadingState');
    const animalDetail = document.getElementById('animalDetail');
    const errorState = document.getElementById('errorState');

    loadingState.style.display = 'none';
    errorState.style.display = 'none';
    animalDetail.style.display = 'block';

    // Set page title
    document.title = `${animal.name} - Jacob Wildlife Centre`;

    // Render hero image
    const emoji = window.Utils.getAnimalEmoji(animal.id);
    const heroElement = document.getElementById('animalHero');
    heroElement.innerHTML = `<img src="${animal.image}" alt="${animal.name}" />`;

    // Render name
    document.getElementById('animalName').textContent = animal.name;

    // Render description
    document.getElementById('animalDescription').textContent = animal.description;

    // Render information
    document.getElementById('animalHabitat').textContent = animal.habitat;
    document.getElementById('animalDiet').textContent = animal.diet;
    document.getElementById('animalConservation').textContent = animal.conservation;

    // Render fun facts
    renderFunFacts(animal.funFacts);

    // Render kids' tips
    renderKidsTips(animal.kidsTips);

    // Setup favourite button
    setupFavouriteButton(animal.id);
}

function renderFunFacts(funFacts) {
    const funFactsList = document.getElementById('funFactsList');
    funFactsList.innerHTML = '';

    funFacts.forEach(fact => {
        const li = document.createElement('li');
        li.className = 'fun-fact-item';
        li.innerHTML = `
      <span class="fun-fact-icon" aria-hidden="true">✨</span>
      <span>${fact}</span>
    `;
        funFactsList.appendChild(li);
    });
}

function renderKidsTips(kidsTips) {
    const kidsTipsList = document.getElementById('kidsTipsList');
    kidsTipsList.innerHTML = '';

    kidsTips.forEach(tip => {
        const li = document.createElement('li');
        li.className = 'kids-tip-item';
        li.textContent = tip;
        li.setAttribute('tabindex', '0');
        li.setAttribute('role', 'listitem');
        kidsTipsList.appendChild(li);
    });
}

function setupFavouriteButton(animalId) {
    const favBtn = document.getElementById('detailFavBtn');
    const favIcon = document.getElementById('detailFavIcon');

    const updateButton = () => {
        const isFavourite = window.FavouritesManager.isFavourite(animalId);
        favIcon.textContent = isFavourite ? '❤️' : '🤍';
        favBtn.setAttribute('aria-label', `${isFavourite ? 'Remove from' : 'Add to'} favourites`);
        favBtn.setAttribute('aria-pressed', isFavourite);
    };

    updateButton();

    favBtn.addEventListener('click', () => {
        window.FavouritesManager.toggle(animalId);
        updateButton();

        // Animate
        favBtn.style.animation = 'none';
        setTimeout(() => {
            favBtn.style.animation = 'heartBeat 0.3s ease-in-out';
        }, 10);
    });
}

function showErrorState() {
    const loadingState = document.getElementById('loadingState');
    const animalDetail = document.getElementById('animalDetail');
    const errorState = document.getElementById('errorState');

    loadingState.style.display = 'none';
    animalDetail.style.display = 'none';
    errorState.style.display = 'block';
}
