document.addEventListener('DOMContentLoaded', () => {
    console.log("Initializing map...");
    console.log("Coordinates:", coordinates);

    if (!coordinates || coordinates.length < 2) {
        console.error("Invalid coordinates provided");
        return;
    }

    // Initialize the map
    const map = L.map('map').setView([coordinates[1], coordinates[0]], 13);

    // Add OpenStreetMap tiles (using {s} for subdomains)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    // Add a marker
    const marker = L.marker([coordinates[1], coordinates[0]]).addTo(map);

    // Add a popup to the marker
    marker.bindPopup(`<b>${listingTitle}</b><br>Location centered on listing.`).openPopup();

    // Force recalculate size after a short delay
    setTimeout(() => {
        map.invalidateSize();
    }, 500);

    // Handle responsiveness
    window.addEventListener('resize', () => {
        map.invalidateSize();
    });
});
