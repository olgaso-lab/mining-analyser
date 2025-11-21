// Main Application
let map;
let currentMineralLayer;
let analyzedData = [];
let compositionChart = null;
let selectedMineral = 'gold'; // Default selection

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeMap();
    setupEventListeners();
    setupMineralSelector();
});

// Initialize Leaflet map
function initializeMap() {
    map = L.map('map').setView([39.8283, -98.5795], 4); // Center of USA

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18
    }).addTo(map);

    // Add legend
    addLegend();
}

// Setup event listeners
function setupEventListeners() {
    const analyzeBtn = document.getElementById('analyze-btn');
    const closeBtn = document.getElementById('close-panel');

    analyzeBtn.addEventListener('click', runAnalysis);
    closeBtn.addEventListener('click', closeDetailPanel);
}

// Setup mineral selector cards
function setupMineralSelector() {
    const mineralCards = document.querySelectorAll('.mineral-card');

    mineralCards.forEach(card => {
        card.addEventListener('click', () => {
            // Remove active class from all cards
            mineralCards.forEach(c => c.classList.remove('active'));

            // Add active class to clicked card
            card.classList.add('active');

            // Update selected mineral
            selectedMineral = card.dataset.mineral;
        });
    });
}

// Run mining site analysis
async function runAnalysis() {
    const loadingEl = document.getElementById('loading');
    const analyzeBtn = document.getElementById('analyze-btn');

    // Clear previous results
    if (currentMineralLayer) {
        map.removeLayer(currentMineralLayer);
    }
    closeDetailPanel();

    // Show loading state
    loadingEl.classList.remove('hidden');
    analyzeBtn.disabled = true;

    try {
        // Get map bounds
        const bounds = map.getBounds();

        // Run analysis
        analyzedData = await AnalysisEngine.analyzeMiningPotential(selectedMineral, bounds);

        // Display results on map
        displayResults(analyzedData);

    } catch (error) {
        console.error('Analysis error:', error);
        alert('Error running analysis. Please try again.');
    } finally {
        loadingEl.classList.add('hidden');
        analyzeBtn.disabled = false;
    }
}

// Display analysis results on map
function displayResults(sites) {
    currentMineralLayer = L.layerGroup().addTo(map);

    sites.forEach(site => {
        if (site.favorable) {
            // Create circular polygon for favorable area
            const areaCoords = AnalysisEngine.generateCircularArea(site.lat, site.lng, 25);

            const polygon = L.polygon(areaCoords, {
                color: '#1e8449',
                fillColor: '#27ae60',
                fillOpacity: 0.4,
                weight: 2
            }).addTo(currentMineralLayer);

            // Add click event
            polygon.on('click', () => showSiteDetails(site));

            // Add marker at center
            const marker = L.circleMarker([site.lat, site.lng], {
                radius: 6,
                fillColor: '#f39c12',
                color: '#d68910',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.9
            }).addTo(currentMineralLayer);

            marker.bindTooltip(`${site.state}<br>Score: ${(site.totalScore * 100).toFixed(0)}%`, {
                permanent: false,
                direction: 'top'
            });

            marker.on('click', () => showSiteDetails(site));
        }
    });

    // Fit map to show all results
    if (sites.length > 0) {
        const bounds = L.latLngBounds(sites.map(s => [s.lat, s.lng]));
        map.fitBounds(bounds, { padding: [50, 50] });
    }
}

// Show detailed information for a site
function showSiteDetails(site) {
    const panel = document.getElementById('detail-panel');

    // Location info
    document.getElementById('location-info').innerHTML = `
        <div class="info-item">
            <span class="info-label">State:</span>
            <span class="info-value">${site.state}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Coordinates:</span>
            <span class="info-value">${site.lat.toFixed(4)}, ${site.lng.toFixed(4)}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Deposit Type:</span>
            <span class="info-value">${site.deposits}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Overall Score:</span>
            <span class="info-value">${(site.totalScore * 100).toFixed(0)}%</span>
            <span class="score-badge ${AnalysisEngine.getScoreCategory(site.totalScore * 100).class}">
                ${AnalysisEngine.getScoreCategory(site.totalScore * 100).label}
            </span>
        </div>
    `;

    // Regulatory info
    const reg = site.regulatory;
    document.getElementById('regulatory-info').innerHTML = `
        <div class="info-item">
            <span class="info-label">Regulatory Score:</span>
            <span class="info-value">${site.scores.regulatory}%</span>
            <span class="score-badge ${AnalysisEngine.getScoreCategory(site.scores.regulatory).class}">
                ${AnalysisEngine.getScoreCategory(site.scores.regulatory).label}
            </span>
        </div>
        <div class="info-item">
            <span class="info-label">Permit Difficulty:</span>
            <span class="info-value">${reg.permits.difficulty}/10</span>
        </div>
        <div class="info-item">
            <span class="info-label">Avg. Permit Time:</span>
            <span class="info-value">${reg.permits.avgTimeMonths} months</span>
        </div>
        <div class="info-item">
            <span class="info-label">Annual Permit Fee:</span>
            <span class="info-value">${reg.regulations.fees}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Required Bond:</span>
            <span class="info-value">${reg.insurance.bonding}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Key Restrictions:</span>
            <ul style="margin: 5px 0 0 20px;">
                ${reg.regulations.restrictions.map(r => `<li>${r}</li>`).join('')}
            </ul>
        </div>
        <div class="info-item">
            <span class="info-label">Protected Areas Nearby:</span>
            <span class="info-value">${reg.environmental.protectedAreas}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Insurance Requirements:</span>
            <ul style="margin: 5px 0 0 20px;">
                <li>Liability: ${reg.insurance.liability}</li>
                <li>Workers' Comp: ${reg.insurance.workers_comp}</li>
            </ul>
        </div>
    `;

    // Infrastructure info
    const infra = site.infrastructure;
    document.getElementById('infrastructure-info').innerHTML = `
        <div class="info-item">
            <span class="info-label">Infrastructure Score:</span>
            <span class="info-value">${site.scores.infrastructure}%</span>
            <span class="score-badge ${AnalysisEngine.getScoreCategory(site.scores.infrastructure).class}">
                ${AnalysisEngine.getScoreCategory(site.scores.infrastructure).label}
            </span>
        </div>
        <div class="info-item">
            <span class="info-label">Nearest Highway:</span>
            <span class="info-value">${infra.roads.nearestHighway} (${infra.roads.distanceMiles} miles)</span>
        </div>
        <div class="info-item">
            <span class="info-label">Road Quality:</span>
            <span class="info-value">${infra.roads.quality}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Rail Access:</span>
            <span class="info-value">${infra.rail.nearestRailhead} - ${infra.rail.type}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Power Grid:</span>
            <span class="info-value">${infra.utilities.power}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Water Supply:</span>
            <span class="info-value">${infra.utilities.water}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Workforce Availability:</span>
            <span class="info-value">${infra.services.workforce}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Nearest Town:</span>
            <span class="info-value">${infra.services.nearestTown}</span>
        </div>
    `;

    // Nearby mines
    const minesHtml = site.nearbyMines.length > 0
        ? site.nearbyMines.map(mine => `
            <div class="mine-item">
                <div class="mine-header">
                    <div class="mine-name">${mine.name}</div>
                    <div class="mine-links">
                        ${mine.website ? `<a href="${mine.website}" target="_blank" rel="noopener noreferrer" class="mine-link" title="Mine Information">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                <polyline points="15 3 21 3 21 9"></polyline>
                                <line x1="10" y1="14" x2="21" y2="3"></line>
                            </svg>
                        </a>` : ''}
                        ${mine.companyWebsite ? `<a href="${mine.companyWebsite}" target="_blank" rel="noopener noreferrer" class="mine-link company-link" title="${mine.operator} Website">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="2" y1="12" x2="22" y2="12"></line>
                                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                            </svg>
                        </a>` : ''}
                    </div>
                </div>
                <div class="mine-details">
                    <span class="mine-operator">${mine.operator}</span>
                    <span class="mine-status">${mine.status}</span>
                    <span class="mine-distance">${mine.distance} mi</span>
                </div>
            </div>
        `).join('')
        : '<p class="no-mines">No major mining operations within 50 miles</p>';

    document.getElementById('nearby-mines').innerHTML = minesHtml;

    // Soil composition chart
    renderCompositionChart(site.soilComposition);

    // Show panel
    panel.classList.remove('hidden');
}

// Render soil composition chart
function renderCompositionChart(composition) {
    const ctx = document.getElementById('composition-chart').getContext('2d');

    // Destroy previous chart if exists
    if (compositionChart) {
        compositionChart.destroy();
    }

    compositionChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Top Soil', 'Clay', 'Sandstone', 'Limestone', 'Granite', 'Ore Bearing Rock', 'Other'],
            datasets: [{
                data: [
                    composition.topSoil,
                    composition.clay,
                    composition.sandstone,
                    composition.limestone,
                    composition.granite,
                    composition.ore_bearing,
                    composition.other
                ],
                backgroundColor: [
                    '#8B4513',
                    '#CD853F',
                    '#DEB887',
                    '#D3D3D3',
                    '#696969',
                    '#FFD700',
                    '#A9A9A9'
                ],
                borderWidth: 3,
                borderColor: '#1a2142',
                hoverOffset: 15,
                hoverBorderWidth: 4,
                hoverBorderColor: '#00f2ff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '60%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 15,
                        boxHeight: 15,
                        padding: 12,
                        font: {
                            size: 12,
                            family: 'Inter',
                            weight: '500'
                        },
                        color: '#a8b9d4',
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(20, 27, 61, 0.95)',
                    titleColor: '#00f2ff',
                    bodyColor: '#e8f0f8',
                    borderColor: '#00f2ff',
                    borderWidth: 1,
                    padding: 12,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                animateScale: true,
                duration: 1500,
                easing: 'easeInOutQuart'
            }
        }
    });
}

// Close detail panel
function closeDetailPanel() {
    document.getElementById('detail-panel').classList.add('hidden');
}

// Add legend to map
function addLegend() {
    const legend = L.control({ position: 'bottomright' });

    legend.onAdd = function() {
        const div = L.DomUtil.create('div', 'legend');
        div.innerHTML = `
            <h4>Site Favorability</h4>
            <div class="legend-item">
                <div class="legend-color" style="background: rgba(39, 174, 96, 0.4); border-color: #1e8449;"></div>
                <span>Favorable Mining Site</span>
            </div>
            <div class="legend-item">
                <div class="legend-color" style="background: #f39c12; border-color: #d68910;"></div>
                <span>Site Center Point</span>
            </div>
        `;
        return div;
    };

    legend.addTo(map);
}
