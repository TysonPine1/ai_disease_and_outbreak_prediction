let map;
let outbreakLayer;

document.addEventListener("DOMContentLoaded", function () {

    map = L.map('map').setView([13.7563, 100.5018], 5);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Create a layer group for outbreaks
    outbreakLayer = L.layerGroup().addTo(map);

    addLegend();
});

function predictDisease() {

    let mode = document.getElementById("mode").value;
    let resultBox = document.getElementById("result-box");

    // Clear previous outbreaks safely
    outbreakLayer.clearLayers();

    // Fake AI loading effect
    resultBox.innerHTML = "<p>AI scanning epidemiological patterns...</p>";

    setTimeout(() => {

        if (mode === "global") {
            runGlobalMode(resultBox);
        } else {
            runLocalMode(resultBox);
        }

    }, 1000); // 1 second AI delay
}

/* ================= GLOBAL MODE ================= */

function runGlobalMode(resultBox) {

    let fever = document.getElementById("fever").checked;
    let cough = document.getElementById("cough").checked;
    let fatigue = document.getElementById("fatigue").checked;
    let headache = document.getElementById("headache").checked;
    let breath = document.getElementById("breath").checked;
    let vomit = document.getElementById("vomit").checked;
    let temp = parseFloat(document.getElementById("temp").value) || 36.5;

    // Base scoring
    let baseScore = 0;
    if (fever) baseScore += 2;
    if (cough) baseScore += 2;
    if (fatigue) baseScore += 1;
    if (headache) baseScore += 1;
    if (breath) baseScore += 3;
    if (vomit) baseScore += 1;
    if (temp > 38) baseScore += 2;

    let baseConfidence = Math.min(baseScore * 10, 95);

    const regions = [
        { city: "Bangkok", coords: [13.7563, 100.5018], multiplier: 1.2 },
        { city: "New York", coords: [40.7128, -74.0060], multiplier: 1.0 },
        { city: "London", coords: [51.5074, -0.1278], multiplier: 0.9 },
        { city: "Tokyo", coords: [35.6762, 139.6503], multiplier: 0.8 },
        { city: "Sydney", coords: [-33.8688, 151.2093], multiplier: 0.7 }
    ];

    regions.forEach(region => {

        let regionalRisk = baseConfidence * region.multiplier;

        let riskColor =
            regionalRisk > 70 ? "#e53935" :
            regionalRisk > 40 ? "#fb8c00" : "#43a047";

        let clusterCount =
            regionalRisk > 70 ? 7 :
            regionalRisk > 40 ? 4 : 2;

        generateClusters(
            region.coords,
            clusterCount,
            riskColor,
            region.city,
            "Regional Risk: " + Math.round(regionalRisk) + "%"
        );
    });

    map.setView([20, 0], 2);

    resultBox.innerHTML =
        "<h3>Global Surveillance Activated</h3>" +
        "<p>Base Risk Level: " + baseConfidence + "%</p>" +
        "<p>Regional variation modeling applied.</p>";
}

/* ================= LOCAL MODE ================= */

function runLocalMode(resultBox) {

    let fever = document.getElementById("fever").checked;
    let cough = document.getElementById("cough").checked;
    let fatigue = document.getElementById("fatigue").checked;
    let headache = document.getElementById("headache").checked;
    let breath = document.getElementById("breath").checked;
    let vomit = document.getElementById("vomit").checked;
    let temp = parseFloat(document.getElementById("temp").value) || 36.5;

    let baseCoords = [13.7563, 100.5018];

    // Disease scoring system
    let scores = {
        dengue: 0,
        flu: 0,
        covid: 0,
        malaria: 0
    };

    // Dengue scoring
    if (fever) scores.dengue += 2;
    if (headache) scores.dengue += 2;
    if (vomit) scores.dengue += 1;
    if (temp > 38) scores.dengue += 2;

    // Flu scoring
    if (fever) scores.flu += 2;
    if (cough) scores.flu += 2;
    if (fatigue) scores.flu += 1;
    if (temp > 37.5) scores.flu += 1;

    // COVID scoring
    if (fever) scores.covid += 2;
    if (cough) scores.covid += 2;
    if (breath) scores.covid += 3;
    if (fatigue) scores.covid += 1;

    // Malaria scoring
    if (fever) scores.malaria += 2;
    if (headache) scores.malaria += 1;
    if (vomit) scores.malaria += 2;
    if (temp > 38.5) scores.malaria += 2;

    // Find highest score
    let predictedDisease = Object.keys(scores).reduce((a, b) =>
        scores[a] > scores[b] ? a : b
    );

    let confidence = Math.min(scores[predictedDisease] * 12, 95);

    let riskColor =
        confidence > 70 ? "#e53935" :
        confidence > 40 ? "#fb8c00" : "#43a047";

    let clusterCount =
        confidence > 70 ? 8 :
        confidence > 40 ? 5 : 2;

    generateClusters(
        baseCoords,
        clusterCount,
        riskColor,
        "Bangkok",
        predictedDisease.toUpperCase()
    );

    map.setView(baseCoords, 7);

    resultBox.innerHTML =
        "<h3 style='color:" + riskColor + "'>" +
        predictedDisease.toUpperCase() + " Risk Detected</h3>" +
        "<p>Confidence Level: " + confidence + "%</p>" +
        "<p>Cluster Density: " + clusterCount + "</p>";
}

/* ================= CLUSTER GENERATOR ================= */

function generateClusters(baseCoords, count, color, city, disease) {

    for (let i = 0; i < count; i++) {

        let latOffset = (Math.random() - 0.5) * 2;
        let lngOffset = (Math.random() - 0.5) * 2;

        let newCoords = [
            baseCoords[0] + latOffset,
            baseCoords[1] + lngOffset
        ];

        let circle = L.circle(newCoords, {
            color: color,
            fillColor: color,
            fillOpacity: 0.4,
            radius: 40000
        }).addTo(outbreakLayer)
          .bindPopup(
            "<b>" + city + "</b><br>" +
            disease + "<br>" +
            "Cluster " + (i + 1)
          );

        pulseEffect(circle);
    }
}

/* ================= PULSE ANIMATION ================= */

function pulseEffect(circle) {

    let growing = true;

    setInterval(() => {
        let currentRadius = circle.getRadius();

        if (growing) {
            circle.setRadius(currentRadius + 2000);
            if (currentRadius > 50000) growing = false;
        } else {
            circle.setRadius(currentRadius - 2000);
            if (currentRadius < 35000) growing = true;
        }
    }, 200);
}

/* ================= LEGEND ================= */

function addLegend() {

    const legend = L.control({ position: "bottomright" });

    legend.onAdd = function () {
        const div = L.DomUtil.create("div", "legend");
        div.innerHTML = `
            <strong>Severity</strong><br>
            <span style="color:#e53935;">●</span> High<br>
            <span style="color:#fb8c00;">●</span> Medium<br>
            <span style="color:#43a047;">●</span> Low
        `;
        div.style.background = "white";
        div.style.padding = "10px";
        div.style.borderRadius = "8px";
        div.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)";
        return div;
    };

    legend.addTo(map);
}