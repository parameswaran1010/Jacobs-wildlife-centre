// Events Page JavaScript - Dynamic Rendering

document.addEventListener('DOMContentLoaded', async () => {
    const eventsContainer = document.getElementById('eventsGrid');
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');

    try {
        // Fetch events data
        const events = await window.Utils.fetchEvents();

        if (!events || events.length === 0) {
            showEmptyState();
            return;
        }

        // Render events
        renderEvents(events);

    } catch (error) {
        console.error('Error loading events:', error);
        showEmptyState();
    }
});

function renderEvents(events) {
    const eventsContainer = document.getElementById('eventsGrid');
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');

    loadingState.style.display = 'none';
    emptyState.style.display = 'none';
    eventsContainer.style.display = 'grid';

    eventsContainer.innerHTML = '';

    events.forEach(event => {
        const card = createEventCard(event);
        eventsContainer.appendChild(card);
    });
}

function createEventCard(event) {
    const article = document.createElement('article');
    article.className = 'event-card';
    article.style.cursor = 'pointer';

    // Make card clickable to navigate to detail page
    article.addEventListener('click', () => {
        window.location.href = `event-detail.html?id=${event.id}`;
    });

    article.innerHTML = `
        <div class="event-header">
            <div class="event-date">
                <div class="event-day">${event.day}</div>
                <div class="event-month">${event.month}</div>
            </div>
            <div class="event-content">
                <h2 class="event-title">${event.title}</h2>
                <div class="event-meta">
                    <span class="event-meta-item">
                        <span aria-hidden="true">🕐</span>
                        <span>${event.time}</span>
                    </span>
                    <span class="event-meta-item">
                        <span aria-hidden="true">👥</span>
                        <span>${event.audience}</span>
                    </span>
                </div>
                <p class="event-description">
                    ${event.description}
                </p>
                <span class="event-badge ${event.badge}">${event.badgeText}</span>
            </div>
        </div>
    `;

    return article;
}

function showEmptyState() {
    const loadingState = document.getElementById('loadingState');
    const eventsContainer = document.getElementById('eventsGrid');
    const emptyState = document.getElementById('emptyState');

    loadingState.style.display = 'none';
    eventsContainer.style.display = 'none';
    emptyState.style.display = 'block';
}
