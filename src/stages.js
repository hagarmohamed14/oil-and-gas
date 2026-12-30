export const STAGES = [
  ['feed', 'Refined feed', 'from upstream', 'Crude and condensate received and metered. Desalter removes salt and water.', [['Feed rate', 1, 'bbl/d'], ['API gravity', '33.4', ''], ['BS&W', '0.3', '%']]],
  ['sep', 'Separation', 'distillation', 'Atmospheric and vacuum distillation split crude into fractions.', [['Furnace outlet', '365', '°C'], ['Column pressure', '1.6', 'bar'], ['Unit load', '92', '%']]],
  ['conv', 'Conversion', 'cracking, reforming', 'Catalytic cracking and reforming upgrade heavy fractions.', [['Conversion', '74', '%'], ['Regenerator temp', '705', '°C'], ['Unit load', '97', '%']]],
  ['treat', 'Treatment', 'desulfurization', 'Hydrotreaters remove sulfur to meet product specification.', [['Product sulfur', '8', 'ppm'], ['H₂ consumption', '42', 't/d'], ['Unit load', '84', '%']]],
  ['blend', 'Blending', 'product specs', 'Components are blended to grade and certified.', [['Octane (RON)', '95.2', ''], ['Cetane', '52', ''], ['On-spec batches', '99.1', '%']]],
  ['dist', 'Storage and delivery', 'pipes, ports, trucks', 'Finished products move to tanks, pipelines, tankers and trucks.', [['Tank fill', '62', '%'], ['Export share', '72', '%'], ['Loading bays', 'Active', '']]],
];
export const END_USES = [['Fuels', 'Gasoline, diesel, jet', 'Road transport, aviation, marine'], ['LPG', 'Liquefied petroleum gas', 'Homes, industry'], ['Petrochemicals', 'Ethylene, propylene, aromatics', 'Plastics, chemicals, textiles, pharma'], ['Bitumen', 'Asphalt', 'Roads, airports, bridges'], ['Lubricants', 'Engine and industrial oils', 'Machinery and vehicles']];

