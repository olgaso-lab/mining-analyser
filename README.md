# USA Mining Site Analyzer

A comprehensive web application for analyzing potential mining sites across the United States based on geological, regulatory, infrastructure, and economic factors.

## Features

- **Interactive Map Visualization**: Displays the USA with real-time site analysis results
- **Multi-Mineral Analysis**: Supports Gold, Iron, Coal, and Copper mining site evaluation
- **Comprehensive Data Integration**:
  - Geological data (mineral deposits, rock composition)
  - Regulatory and governance information (permits, restrictions, insurance requirements)
  - Infrastructure data (roads, rail, utilities)
  - Existing mine locations and operators
- **Visual Analytics**:
  - Green-shaded favorable areas on map
  - Interactive detail panels with regulatory insights
  - Soil composition diagrams
- **Weighted Scoring System**: Evaluates sites based on multiple factors with appropriate weights

## Project Structure

```
mining-site-analyzer/
├── index.html           # Main HTML structure
├── styles.css           # Application styling
├── app.js              # Main application logic and UI
├── analysis.js         # Analysis engine and scoring algorithms
├── data-sources.js     # Data fetching and API integration
└── README.md           # This file
```

## Data Sources

The application integrates with the following public data sources:

### Geological Data
- **USGS Mineral Resources Data System (MRDS)**: https://mrdata.usgs.gov/mrds/
- **USGS Geology Data**: https://mrdata.usgs.gov/geology/state/
- Provides mineral deposit locations, types, and geological composition

### Regulatory & Governance
- **EPA Environmental Data**: https://www.epa.gov/enviro/web-services
- **Bureau of Land Management (BLM)**: Federal land management data
- State mining boards and regulatory agencies
- Permit requirements and timelines
- Environmental protection zones
- Insurance and bonding requirements

### Infrastructure
- **OpenStreetMap API**: Road networks and transportation
- **US DOT**: Infrastructure quality and accessibility data
- Railway network information
- Utility grid availability
- Municipal services proximity

### Mining Operations
- **USGS Active Mines Database**: Current mining operations
- Operator information
- Production status

## How It Works

### 1. Data Collection
When you click "Go", the application:
- Fetches geological data for the selected mineral
- Retrieves regulatory information by state
- Gathers infrastructure accessibility data
- Identifies nearby existing mining operations
- Collects soil and rock composition data

### 2. Analysis Algorithm
Each site is scored based on weighted factors:
- **Geological (35%)**: Deposit quality and type
- **Infrastructure (25%)**: Road, rail, power, and water access
- **Regulatory (25%)**: Permit difficulty, timeline, and restrictions
- **Economic (15%)**: Competition from nearby mines

### 3. Visualization
- Sites with scores ≥65% are marked as "favorable" with green shading
- Click on green areas to view detailed analysis
- Interactive charts show soil composition
- Regulatory insights and infrastructure details displayed in side panel

## Usage

1. **Open the Application**: Open `index.html` in a modern web browser
2. **Select Mineral**: Choose from Gold, Iron, Coal, or Copper
3. **Run Analysis**: Click the "Go" button
4. **View Results**: Green-shaded areas indicate favorable mining sites
5. **Explore Details**: Click on any green area or marker to see comprehensive site information

## Scoring System

### Score Categories
- **Excellent (75-100%)**: Highly favorable conditions
- **Good (60-74%)**: Strong potential with minor concerns
- **Fair (40-59%)**: Moderate potential, significant considerations
- **Poor (<40%)**: Challenging conditions

### Factors Evaluated

**Infrastructure Score:**
- Highway proximity and quality
- Rail access and capacity
- Power grid availability
- Water supply sources
- Workforce availability

**Regulatory Score:**
- Permit difficulty (1-10 scale)
- Average permit approval timeline
- Environmental review requirements
- Protected areas proximity
- Water rights availability
- Required fees and bonds

**Economic Score:**
- Nearby mining operations (competition vs. proven reserves)
- Market access
- Supply chain proximity

## Implementation Notes

### Current Implementation
The current version uses realistic mock data to demonstrate functionality. The data structure and API calls are designed to easily integrate with real public data sources.

### Production Deployment

To connect to real data sources:

1. **USGS Geological Data**:
   ```javascript
   // In data-sources.js, replace simulateUSGSData() with:
   const response = await fetch(
     `https://mrdata.usgs.gov/mrds/api/data?commodity=${mineral}`
   );
   ```

2. **EPA Environmental Data**:
   ```javascript
   const response = await fetch(
     `https://data.epa.gov/efservice/[endpoint]/STATE/${state}/JSON`
   );
   ```

3. **OpenStreetMap Infrastructure**:
   ```javascript
   const response = await fetch(
     `https://overpass-api.de/api/interpreter?data=[query]`
   );
   ```

### API Keys
Some data sources may require API keys:
- EPA Envirofacts: Generally no key required for basic access
- USGS APIs: Mostly open access
- Commercial data sources: May require registration

### Rate Limiting
Implement caching and rate limiting for production:
```javascript
const cache = new Map();
const CACHE_DURATION = 3600000; // 1 hour

async function fetchWithCache(url) {
  const cached = cache.get(url);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  const data = await fetch(url).then(r => r.json());
  cache.set(url, { data, timestamp: Date.now() });
  return data;
}
```

## Browser Compatibility

Tested and working on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Dependencies

- **Leaflet.js 1.9.4**: Interactive mapping library
- **Chart.js 4.4.0**: Data visualization for composition charts
- No build tools required - runs directly in browser

## Future Enhancements

1. **Real-time API Integration**: Connect to live USGS, EPA, and infrastructure APIs
2. **Custom Area Selection**: Allow users to draw custom regions for analysis
3. **Historical Data**: Show mining trends over time
4. **Environmental Impact**: Add detailed environmental impact assessments
5. **Cost Estimation**: Integrate development cost models
6. **Export Reports**: Generate PDF reports of site analyses
7. **Multi-site Comparison**: Compare multiple sites side-by-side
8. **Mobile Optimization**: Enhanced mobile interface

## License

This project is provided as-is for educational and research purposes.

## Data Attribution

Data sources should be properly attributed when using real APIs:
- USGS: U.S. Geological Survey
- EPA: U.S. Environmental Protection Agency
- OpenStreetMap: © OpenStreetMap contributors
- State and local data sources as applicable

## Disclaimer

This tool provides preliminary analysis based on publicly available data. Any mining operation requires:
- Professional geological surveys
- Legal consultation on regulations
- Environmental impact assessments
- Detailed feasibility studies
- Proper permits and licenses

Always consult with qualified professionals before making mining-related decisions.
