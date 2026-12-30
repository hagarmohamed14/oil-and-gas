/* Integration points. Nothing here opens a connection: every source is "not connected".
   A browser cannot speak Modbus TCP or raw MQTT/TCP, so those go through an edge gateway
   that exposes REST or WebSocket. Implement read() per source and map tags into data.js. */
export const ADAPTERS = [
  ['SCADA', 'Supervisory control', 'Gateway: REST / WebSocket', 'Alerts, equipment state'],
  ['DCS', 'Process control', 'OPC UA via gateway', 'Unit temperatures, pressures'],
  ['PLC', 'Field controllers', 'Modbus TCP via gateway', 'Pump and valve status'],
  ['Historian', 'Time-series archive', 'REST API', 'Trends and daily totals'],
  ['MES', 'Manufacturing execution', 'REST API', 'Production vs plan'],
  ['ERP', 'Finance and supply', 'REST API', 'Cost, revenue, inventory'],
  ['CMMS', 'Maintenance system', 'REST API', 'Work orders, spares'],
  ['OPC UA', 'Protocol', 'Edge server', 'Tag subscription'],
  ['MQTT', 'Protocol', 'Broker over WebSocket', 'IoT sensor topics'],
  ['Market data', 'Licensed price vendor', 'REST / WebSocket', 'Commodity prices'],
].map(([name, role, via, feeds]) => ({ name, role, via, feeds, connected: false, read: async () => { throw new Error(`${name} is not connected`); } }));
