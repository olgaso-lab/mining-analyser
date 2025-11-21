// Analysis Engine
// Scores and analyzes potential mining sites based on multiple factors

const AnalysisEngine = {
    // Main analysis function
    async analyzeMiningPotential(mineral, bounds) {
        const geologicalData = await DataSources.fetchGeologicalData(mineral, bounds);

        const analyzedSites = [];

        for (const site of geologicalData) {
            const infrastructure = await DataSources.fetchInfrastructureData(site.lat, site.lng);
            const regulatory = await DataSources.fetchRegulatoryData(site.state, null);
            const nearbyMines = await DataSources.fetchExistingMines(mineral, site.lat, site.lng);
            const soilComp = await DataSources.fetchSoilComposition(site.lat, site.lng);

            const scores = this.calculateScores({
                geological: site.score,
                infrastructure: infrastructure,
                regulatory: regulatory,
                competition: nearbyMines.length
            });

            analyzedSites.push({
                lat: site.lat,
                lng: site.lng,
                state: site.state,
                deposits: site.deposits,
                totalScore: scores.total,
                scores: scores,
                infrastructure: infrastructure,
                regulatory: regulatory,
                nearbyMines: nearbyMines,
                soilComposition: soilComp,
                favorable: scores.total >= 0.65
            });
        }

        return analyzedSites.sort((a, b) => b.totalScore - a.totalScore);
    },

    // Calculate weighted scores for each factor
    calculateScores(data) {
        const weights = {
            geological: 0.35,
            infrastructure: 0.25,
            regulatory: 0.25,
            economic: 0.15
        };

        const infraScore = this.scoreInfrastructure(data.infrastructure);
        const regScore = this.scoreRegulatory(data.regulatory);
        const economicScore = this.scoreEconomic(data.competition);

        const total = (
            data.geological * weights.geological +
            infraScore * weights.infrastructure +
            regScore * weights.regulatory +
            economicScore * weights.economic
        );

        return {
            total: parseFloat(total.toFixed(2)),
            geological: parseFloat((data.geological * 100).toFixed(0)),
            infrastructure: parseFloat((infraScore * 100).toFixed(0)),
            regulatory: parseFloat((regScore * 100).toFixed(0)),
            economic: parseFloat((economicScore * 100).toFixed(0))
        };
    },

    // Score infrastructure accessibility
    scoreInfrastructure(infra) {
        let score = 0;

        // Roads
        if (infra.roads.distanceMiles < 20) score += 0.3;
        else if (infra.roads.distanceMiles < 50) score += 0.2;
        else score += 0.1;

        // Rail access
        const railDist = parseInt(infra.rail.nearestRailhead);
        if (railDist < 30) score += 0.25;
        else if (railDist < 60) score += 0.15;
        else score += 0.05;

        // Power
        if (infra.utilities.power === 'Grid accessible') score += 0.25;
        else if (infra.utilities.power.includes('10-25')) score += 0.15;
        else score += 0.05;

        // Water
        if (infra.utilities.water === 'On-site aquifer') score += 0.2;
        else if (infra.utilities.water.includes('Municipal')) score += 0.15;
        else score += 0.05;

        return Math.min(score, 1.0);
    },

    // Score regulatory environment
    scoreRegulatory(reg) {
        let score = 0.5;

        // Permit difficulty (inverse relationship - easier is better)
        score += (10 - reg.permits.difficulty) / 20;

        // Time to permit (inverse - faster is better)
        score += (24 - reg.permits.avgTimeMonths) / 48;

        // Environmental review score
        score += reg.permits.environmentalReview / 20;

        // Protected areas (fewer is better)
        score -= reg.environmental.protectedAreas * 0.05;

        // Water rights availability
        score += reg.environmental.waterRights / 20;

        return Math.max(0, Math.min(score, 1.0));
    },

    // Score economic factors
    scoreEconomic(nearbyMinesCount) {
        // Some competition is good (proven reserves), too much is bad
        if (nearbyMinesCount === 0) return 0.5; // Unproven area
        if (nearbyMinesCount <= 2) return 0.9; // Optimal
        if (nearbyMinesCount <= 4) return 0.7; // Some competition
        return 0.4; // Too crowded
    },

    // Get score category for display
    getScoreCategory(score) {
        if (score >= 75) return { label: 'Excellent', class: 'score-high' };
        if (score >= 60) return { label: 'Good', class: 'score-medium' };
        if (score >= 40) return { label: 'Fair', class: 'score-medium' };
        return { label: 'Poor', class: 'score-low' };
    },

    // Generate circular area polygon around point
    generateCircularArea(lat, lng, radiusKm = 30) {
        const points = 32;
        const coordinates = [];

        for (let i = 0; i < points; i++) {
            const angle = (i / points) * 2 * Math.PI;
            const dx = radiusKm / 111; // rough conversion to degrees
            const dy = radiusKm / (111 * Math.cos(lat * Math.PI / 180));

            coordinates.push([
                lat + (dx * Math.cos(angle)),
                lng + (dy * Math.sin(angle))
            ]);
        }

        coordinates.push(coordinates[0]); // close the polygon
        return coordinates;
    }
};
