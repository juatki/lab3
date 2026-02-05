// Create the big global variables first
var map;
var minValue;

// Function to make the map
function createMap() {

    // Setting up the map with L for leaflet
    map = L.map('map', {
        center: [40, -97],
        zoom: 5
    });

    // Setting and adding OSM basemap/tile
    L.tileLayer('http://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Calling getdata function which is defined later
    getData();
}

// Calculate the minimum population value from the GeoJSON
function calculateMinValue(data) {
    return Math.min(
        ...data.features.map(f => f.properties.POPULATION)
    );
}

// Calculate proportional symbol radius based on attribute value
function calcPropRadius(value) {
    const scaleFactor = 3;
    const maxRadius = 30;

    return Math.min(
        Math.pow(value / minValue, 0.55) * scaleFactor,
        maxRadius
    );
}

// Create proportional circle markers from GeoJSON data
function createPropSymbols(data) {

    // Attribute used for proportional symbols
    const attribute = "POPULATION";

    // Base styling options for circle markers
    const geojsonMarkerOptions = {
        fillColor: "#ff5900ff",
        color: "#ff0000ff",
        weight: 0.5,
        opacity: 1,
        fillOpacity: 0.8
    };

    // Create GeoJSON layer with symbology
    L.geoJson(data, {
        pointToLayer: function (feature, latlng) {

            const name = feature.properties.NAME;
            const population = feature.properties.POPULATION;

            // Sets what's in the popup
            const popupContent = `
                <strong>${name}</strong><br>
                Population: ${population.toLocaleString()}
            `;

            // Create points w calculated radius and bound popup
            return L.circleMarker(latlng, {
                ...geojsonMarkerOptions,
                radius: calcPropRadius(population)
            }).bindPopup(popupContent);
        }
    }).addTo(map);
}



// Fetch GeoJSON data from file and create symbols
function getData() {
    fetch('USA_Major_Cities/USA_Major_Cities.geojson')
        .then(r => r.json())
        .then(json => {
            minValue = calculateMinValue(json);
            createPropSymbols(json);
        });
}

// Create the map at the end...
document.addEventListener('DOMContentLoaded', createMap);
