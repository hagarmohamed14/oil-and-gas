# Oil & Gas Enterprise Center

React + Vite dashboard with clickable site pictures and ECharts. **All data is simulated.**

## Run
    npm install
    npm run dev        # development server
    npm run build      # website in dist/ (used by Vercel)
    npm run build:single  # one self-contained dist/index.html

## Layout
    src/data.js        central data model: every module reads from it
    src/adapters.js    integration points (SCADA, DCS, PLC, Historian, MES, ERP, CMMS, OPC UA, MQTT, market data)
    src/App.jsx        header, filters, sub-tab bar, bottom navigation, routing
    src/nav.js         7 main tabs and their sub-tabs
    src/Drawer.jsx     KPI, facility, equipment, alert and incident detail
    src/Photos.jsx     supplied pictures with clickable areas (images in src/assets)
    src/flows.jsx      process flow diagrams and schematic site map
    src/views/         the 7 main tabs and 8 "More" modules

## Connecting real data
Replace `buildHistory()` in `src/data.js` with an adapter that returns the same daily record per facility.
Browsers cannot speak Modbus TCP or raw MQTT, so PLC and sensor data need an edge gateway exposing REST or WebSocket.
Add authentication, role-based access and a backend before using this with operational data.

## Not real
Prices, readings, incidents, forecasts and recommendations are generated or rule-based. Several reference figures
(supply and demand, investment projects, ESG governance, shipments, tank levels, permits) are fixed sample values
that do not change with the filters. Forecasts are trend projections, not trained models.
The map is schematic.

Petrochemical pictures: src/petro.js (4 views + 2 strips). The Global reach card draws an animated Egypt map (ReachMap in src/Photos.jsx).

Operations map: src/OpsMap.jsx with the simulated model in src/sim.js. Picture boards: src/boards.js and src/Board.jsx.
