// Event Detail Page JavaScript

document.addEventListener('DOMContentLoaded', async () => {
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');

    if (!eventId) {
        showError();
        return;
    }

    try {
        const events = await window.Utils.fetchEvents();
        const event = events.find(e => e.id === eventId);

        if (!event) {
            showError();
            return;
        }

        renderEventDetail(event);
    } catch (error) {
        console.error('Error loading event details:', error);
        showError();
    }
});

function renderEventDetail(event) {
    const loadingState = document.getElementById('loadingState');
    const content = document.getElementById('eventDetailContent');

    // Basic Info
    document.getElementById('eventTitle').textContent = event.title;
    document.getElementById('eventFullDate').textContent = `${event.day} ${event.month} 2026`;
    document.getElementById('eventDescription').textContent = event.description;
    document.getElementById('eventTime').textContent = event.time;
    document.getElementById('eventPrice').textContent = event.price;
    document.getElementById('eventCapacity').textContent = event.capacity;
    document.getElementById('eventMeetingPoint').textContent = event.meetingPoint;
    document.getElementById('eventAudience').textContent = event.audience;
    document.getElementById('eventTip').textContent = event.tips;

    // Badge
    const badgeContainer = document.getElementById('eventBadgeContainer');
    badgeContainer.innerHTML = `<span class="event-badge ${event.badge}">${event.badgeText}</span>`;

    // What to Bring List
    const bringList = document.getElementById('eventBringList');
    bringList.innerHTML = '';
    event.bring.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        bringList.appendChild(li);
    });

    // Update Page Title
    document.title = `${event.title} - Jacob Wildlife Centre`;

    loadingState.style.display = 'none';
    content.style.display = 'block';
}

function showError() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('errorState').style.display = 'block';
}
