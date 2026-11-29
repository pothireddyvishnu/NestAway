(() => {
    const container = document.getElementById("map");
    const status = document.getElementById("stay-map-status");
    const coordinates = mapListing.coordinates;
    const validCoordinates = Array.isArray(coordinates) && coordinates.length === 2
        && coordinates.every(Number.isFinite)
        && Math.abs(coordinates[0]) <= 180 && Math.abs(coordinates[1]) <= 90;

    if (!window.mapboxgl || !mapToken || !validCoordinates) return;

    let map;
    const showFallback = () => {
        map?.remove();
        container.hidden = true;
        status.hidden = false;
    };

    try {
        container.hidden = false;
        status.hidden = true;
        map = new mapboxgl.Map({
            container,
            accessToken: mapToken,
            style: "mapbox://styles/mapbox/streets-v12",
            center: coordinates,
            zoom: mapListing.precise ? 16 : 10,
            cooperativeGestures: true,
        });

        map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
        new mapboxgl.Marker({ color: "#cb493c" })
            .setLngLat(coordinates)
            .setPopup(new mapboxgl.Popup({ offset: 25 }).setText(mapListing.location))
            .addTo(map);

        // Keep the fallback for startup failures, including unavailable map styles.
        map.on("error", () => {
            if (!map.isStyleLoaded()) showFallback();
        });
    } catch {
        showFallback();
    }
})();
