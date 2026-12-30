/* Petrochemical pictures. Coordinates are pixels of each supplied picture; `off` rows (header bar) were cropped from the top.
   items: [name, text, link, areas]. flows: [colour, svg path] drawn as moving dashes. seq: step order for the simulation. */
import petro1 from './assets/petro1.jpg';
import petro2 from './assets/petro2.jpg';
import petro3 from './assets/petro3.jpg';
import petro4 from './assets/petro4.jpg';
import flowStrip from './assets/petro-flow.jpg';
import unitStrip from './assets/petro-units.jpg';

const it = (name, text, ...areas) => [name, text, null, areas];
const O = '#FFB25C', B = '#8FE3FF', V = '#D9A6FF', Y = '#FFE27A';
/* Applications drawn as a row of equal boxes. */
const row = (list, y1, y2, half) => list.map(([name, text, x]) => it(name, text, [x - half, y1, x + half, y2]));

const FLOW = {
  title: 'Process flow overview', src: flowStrip, off: 0, size: [1344, 200],
  places: [
    it('Naphtha feed', 'Naphtha arrives from the refinery and is stored as cracker feed.', [25, 52, 137, 182]),
    it('Steam cracking', 'Naphtha is cracked with steam. The picture gives 800 to 900 °C and 1 to 3 bar.', [163, 52, 278, 182]),
    it('Separation and purification', 'Cracked gas is split into pure products.', [305, 52, 425, 182]),
    it('Storage', 'Products are held in tanks and spheres.', [445, 52, 548, 182]),
    it('Distribution', 'Products leave by road tanker.', [556, 52, 668, 182]),
    it('Operating conditions', 'Cracking temperature 800 to 900 °C, pressure 1 to 3 bar, flow varies by unit.', [682, 26, 972, 192]),
    ...row([['Plastics and packaging', 'Bottles, film and containers.', 1036], ['Synthetic fibers', 'Yarns and textiles.', 1120], ['Automotive industry', 'Vehicle parts.', 1205], ['Industrial products', 'Materials for industry.', 1294]], 58, 182, 42),
  ],
  flows: [[B, 'M134,100 L164,100'], [B, 'M276,100 L304,100'], [B, 'M420,100 L446,100'], [B, 'M536,100 L562,100']],
  seq: ['Naphtha feed', 'Steam cracking', 'Separation and purification', 'Storage', 'Distribution'],
};

const UNITS = {
  title: 'Process units', src: unitStrip, off: 0, size: [1344, 172],
  places: [
    it('Operating conditions', 'The picture gives 700 to 850 °C, 1 to 3 bar and variable flow.', [15, 8, 335, 165]),
    it('Furnace', 'Steam cracking of the feed.', [355, 40, 468, 162]),
    it('Fractionation', 'Distillation of the cracked gas into fractions.', [488, 40, 604, 162]),
    it('Treatment', 'Extraction and clean-up of each stream.', [625, 40, 742, 162]),
    it('Polymerization', 'Monomers are joined into polymers.', [755, 40, 885, 162]),
    ...row([['Packaging', 'Plastics.', 967], ['Automotive', 'Rubber and plastics.', 1072], ['Textiles', 'Fibers.', 1180], ['Industry', 'Chemicals.', 1280]], 40, 162, 45),
  ],
  flows: [[B, 'M462,88 L492,88'], [B, 'M600,88 L630,88'], [B, 'M740,88 L768,88']],
  seq: ['Furnace', 'Fractionation', 'Treatment', 'Polymerization'],
};

const pic = (title, src, off, strip, places, flows, seq) => ({ title, src, off, size: [1344, 756 - off], stages: {}, products: [], places, flows, seq, strip, product: true, group: 'petro' });

export const PETRO_PHOTOS = {
  petro1: pic('High-value products', petro1, 80, FLOW, [
    it('Naphtha (from refinery)', 'Feed for the petrochemical plant.', [18, 105, 153, 226], [45, 378, 143, 432]),
    it('Steam cracking', 'High temperature cracking. 750 to 900 °C, 1 to 3 bar.', [213, 104, 381, 246]),
    it('Separation (distillation)', '40 to 200 °C, 1 to 5 bar.', [430, 104, 588, 247]),
    it('Polymerization and processing', '150 to 250 °C, 5 to 20 bar.', [644, 104, 817, 247]),
    it('Final products', 'Polymer pellets and chemicals.', [874, 104, 1023, 236]),
    it('Plastics', 'Polyethylene and polypropylene for packaging and consumer goods.', [1058, 155, 1315, 235]),
    it('Synthetic fibers', 'Polyester and nylon for textiles and fabrics.', [1058, 243, 1315, 322]),
    it('Rubber', 'Synthetic rubber for tires and industrial products.', [1058, 332, 1315, 412]),
    it('Chemicals', 'Solvents and detergents.', [1058, 420, 1315, 498]),
    it('Other products', 'Adhesives, resins and more.', [1058, 505, 1315, 562]),
    it('Operating conditions (typical)', '150 to 450 °C, 1 to 30 bar.', [18, 592, 345, 728]),
    it('Process highlights', 'High conversion efficiency, wide product range and optimized energy use.', [363, 592, 643, 728]),
    ...row([['Automotive', 'Vehicle parts and tires.', 722], ['Textile', 'Fabrics and clothing.', 806], ['Packaging', 'Bottles and film.', 890], ['Industry', 'Industrial materials.', 973]], 627, 718, 38),
  ], [[O, 'M155,157 L206,157'], [B, 'M383,158 L428,158'], [B, 'M590,158 L640,158'], [B, 'M820,158 L868,158'], [B, 'M15,372 L70,376 Q105,384 130,402 Q165,434 245,433']],
  ['Naphtha (from refinery)', 'Steam cracking', 'Separation (distillation)', 'Polymerization and processing', 'Final products']),

  petro2: pic('Storage and export', petro2, 86, FLOW, [
    it('1. Feed (naphtha)', '40 to 120 °C, 1 to 3 bar.', [33, 123, 207, 233], [10, 406, 152, 466]),
    it('2. Steam cracking', 'Cracking or reforming. 700 to 850 °C, 1 to 5 bar.', [255, 122, 432, 230]),
    it('3. Separation', '30 to 150 °C, 1 to 10 bar.', [480, 122, 627, 230]),
    it('4. Purification', '20 to 80 °C, 1 to 5 bar.', [672, 122, 820, 230]),
    it('5. Storage and export', 'Ambient temperature, 1 to 2 bar.', [865, 122, 1026, 243]),
    it('Ethylene', 'Plastics and packaging.', [1060, 178, 1318, 255]),
    it('Propylene', 'Plastics and automotive.', [1060, 262, 1318, 338]),
    it('BTX', 'Benzene, toluene and xylene for chemicals and solvents.', [1060, 345, 1318, 435]),
    it('Other chemicals', 'Detergents, fibers and more.', [1060, 442, 1318, 532]),
    it('Cracking temperature', '700 to 850 °C.', [22, 600, 180, 725]), it('Pressure', '1 to 5 bar.', [195, 600, 325, 725]), it('Flow rate', '50 to 200 t/h.', [338, 600, 478, 725]),
    ...row([['Plastics and packaging', 'Bottles and containers.', 555], ['Automotive industry', 'Vehicle parts.', 657], ['Textiles and fibers', 'Fabrics.', 757], ['Detergents and cleaners', 'Household and industrial cleaners.', 857], ['Construction materials', 'Pipes, insulation and fittings.', 960]], 598, 718, 48),
  ], [[B, 'M212,164 L248,164'], [B, 'M438,164 L472,164'], [B, 'M632,164 L666,164'], [B, 'M825,164 L859,164'], [B, 'M155,435 L245,435']],
  ['1. Feed (naphtha)', '2. Steam cracking', '3. Separation', '4. Purification', '5. Storage and export']),

  petro3: pic('Polymers and fibers', petro3, 78, UNITS, [
    it('1. Naphtha feed', 'From distillation. 30 to 120 °C, 1 to 5 bar.', [60, 107, 257, 201], [40, 385, 222, 505]),
    it('2. Steam cracking', 'Cracking or reforming. 700 to 850 °C, 1 to 3 bar.', [307, 107, 475, 201], [438, 345, 542, 422]),
    it('3. Separation', 'Distillation. 40 to 200 °C, 1 to 5 bar.', [529, 107, 685, 201], [745, 355, 836, 434]),
    it('4. Polymerization', 'For plastics and rubbers. 50 to 300 °C, 1 to 10 bar.', [737, 107, 912, 201]),
    it('5. Storage and dispatch', 'Ambient temperature, 1 to 3 bar.', [971, 107, 1138, 201]),
    it('Plastics', 'Polyethylene, polypropylene and others.', [1055, 255, 1318, 320]),
    it('Rubber', 'Synthetic rubber.', [1055, 322, 1318, 380]),
    it('Chemicals', 'Propene, benzene, styrene and others.', [1055, 382, 1318, 446]),
    it('Synthetic fibers', 'Polyester, nylon and others.', [1055, 449, 1318, 511]),
    it('Solvents', 'Industrial solvents.', [1055, 515, 1318, 576]),
    it('Key benefits', 'High-value products that support many industries.', [890, 595, 1138, 728]),
    ...row([['Automotive', 'Plastics and rubber.', 109], ['Aviation', 'Polymers and fuels.', 287], ['Construction', 'Plastics and fibers.', 458], ['Consumer goods', 'Plastics and chemicals.', 622], ['Industry', 'Chemicals and materials.', 786]], 600, 725, 80),
  ], [
    [B, 'M265,151 L298,151'], [B, 'M486,151 L520,151'], [B, 'M696,151 L728,151'], [B, 'M924,151 L960,151'], [B, 'M228,445 L322,445'],
    [B, 'M874,413 L925,413 L925,290 Q928,278 942,278 L1042,278'], [V, 'M874,427 L938,427 L938,355 Q942,345 955,345 L1042,345'], [V, 'M874,440 L950,440 L950,414 Q954,405 966,405 L1042,405'], [V, 'M874,453 L950,453 Q955,465 968,465 L1042,465'], [B, 'M874,468 L925,468 L925,520 Q928,531 942,531 L1042,531'],
  ], ['1. Naphtha feed', '2. Steam cracking', '3. Separation', '4. Polymerization', '5. Storage and dispatch']),

  petro4: pic('Metrics and derivatives', petro4, 82, UNITS, [
    it('Feedstock', 'Naphtha from the refinery.', [20, 118, 175, 222]),
    it('Steam cracking (or reforming)', '480 to 750 °C, 1 to 3 bar.', [258, 88, 397, 187]),
    it('Separation (distillation)', '30 to 200 °C, 1 to 2 bar.', [481, 90, 613, 190]),
    it('Purification (extraction)', '20 to 100 °C, 1 to 2 bar.', [702, 93, 830, 196]),
    it('Chemical products', 'Finished chemicals to storage.', [933, 111, 1050, 166]),
    it('Production rate', '1200 t/day.', [1130, 160, 1315, 218]), it('Purity', 'Above 99%.', [1130, 222, 1315, 282]), it('Operating pressure', '1 to 3 bar.', [1130, 287, 1315, 346]), it('Operating temperature', '20 to 750 °C.', [1130, 350, 1315, 420]),
    ...row([['Ethylene and propylene', 'Building blocks for many chemicals.', 79], ['Plastics', 'PE, PP and PVC.', 202], ['Synthetic fibers', 'Polyester and nylon.', 330], ['Rubber', 'Synthetic rubber.', 456], ['Detergents and surfactants', 'Cleaning products.', 580], ['Solvents', 'Industrial solvents.', 704]], 497, 642, 56),
    ...row([['Automotive and transportation', 'Vehicle parts and tires.', 863], ['Textiles and fashion', 'Fabrics and clothing.', 995], ['Packaging and consumer goods', 'Bottles and containers.', 1124], ['Industry and manufacturing', 'Industrial materials.', 1252]], 497, 645, 60),
  ], [[B, 'M388,308 L442,308'], [B, 'M616,308 L670,308'], [B, 'M840,308 L896,308'], [Y, 'M135,365 L275,365'], [B, 'M420,408 L535,408 Q548,405 550,390'], [B, 'M845,406 L985,406 Q1000,404 1003,388 Q1007,372 1022,372 L1075,372']],
  ['Feedstock', 'Steam cracking (or reforming)', 'Separation (distillation)', 'Purification (extraction)', 'Chemical products']),
};
