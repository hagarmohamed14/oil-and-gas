/* Product pictures. Coordinates are pixels of the supplied 1344 x 756 picture; `off` rows were cropped from the top.
   items: [name, text, link, areas]. link 'photo:x' switches picture. flows: [colour, svg path] drawn as moving dashes. */
import fuels from './assets/fuels.jpg';
import lpg from './assets/lpg.jpg';
import bitumen from './assets/bitumen.jpg';
import lubricants from './assets/lubricants.jpg';
import other from './assets/other.jpg';

const it = (name, text, ...areas) => [name, text, null, areas];
const to = (id, name, ...areas) => [name, '', 'photo:' + id, areas];
const Y = '#FFE27A', O = '#FFB25C', B = '#8FE3FF', W = '#FFFFFF';
const pic = (title, src, off, items, flows) => ({ title, src, off, size: [1344, 756 - off], stages: {}, products: [], places: items, flows, product: true });

export const PRODUCT_PHOTOS = {
  fuels: pic('Fuels', fuels, 87, [
    it('Gasoline (petrol)', 'Light ends, about 40 to 120 °C. Used in cars, motorcycles and small vehicles.', [540, 140, 815, 262], [289, 147, 442, 198], [912, 147, 1328, 272]),
    it('Diesel (solar)', 'Middle distillates, about 180 to 240 °C. Used in trucks, heavy machinery and generators.', [540, 290, 815, 405], [289, 290, 442, 340], [912, 303, 1328, 425]),
    it('Jet fuel', 'Kerosene fraction, about 160 to 220 °C. Used in commercial aviation.', [530, 420, 815, 535], [289, 408, 442, 460], [912, 442, 1328, 546]),
    it('Distillation column', 'Splits crude into fractions by boiling range.', [10, 130, 165, 535]),
    it('Process details', 'Section temperature 40 to 240 °C, typical pressure 1 to 5 bar, flow controlled by valves and instruments.', [14, 572, 431, 728]),
    it('Key properties', 'High energy density, controlled volatility and stable quality.', [444, 572, 827, 728]),
    it('Importance', 'Powers transport, supports aviation and fuels industry.', [840, 572, 1093, 728]),
  ], [
    [Y, 'M150,262 L190,262 Q220,258 222,232 Q228,214 255,214 L538,214'], [O, 'M155,305 L195,310 Q222,318 228,340 Q236,358 262,358 L538,358'],
    [B, 'M165,380 Q198,385 204,412 L222,458 Q232,482 262,482 L528,482'], [B, 'M826,215 L888,215'], [B, 'M826,357 L888,357'], [B, 'M826,484 L888,484'],
  ]),
  lpg: pic('LPG', lpg, 80, [
    it('1. Separation', 'LPG fraction leaves the top section. Pressure 1 to 3 bar.', [346, 200, 488, 275], [345, 295, 440, 505], [30, 575, 135, 715]),
    it('2. Compression', 'Temperature 30 to 60 °C, pressure 6 to 10 bar.', [531, 200, 677, 275], [500, 350, 675, 495], [175, 575, 300, 715]),
    it('3. Purification', 'Temperature 20 to 40 °C, pressure 6 to 12 bar.', [730, 200, 871, 275], [718, 300, 840, 490], [340, 575, 445, 715]),
    it('4. Storage', 'Ambient temperature, pressure 1 to 3 bar.', [915, 200, 1059, 275], [883, 305, 1113, 500], [490, 575, 600, 715]),
    it('Distribution', 'Road tankers deliver LPG to customers.', [620, 575, 735, 715]),
    it('LPG overview', 'Mainly propane and butane. Storage pressure 1 to 10 bar, density about 0.5 to 0.6 kg/L.', [1126, 158, 1330, 515]),
    it('Residential', 'LPG tanks and cylinders for homes.', [765, 590, 838, 705]), it('Cooking', 'Gas stoves.', [853, 590, 925, 705]),
    it('Industrial', 'Process and space heating.', [942, 590, 1015, 705]), it('Automotive', 'LPG vehicles.', [1030, 590, 1105, 705]),
    to('petro1', 'Naphtha to petrochemicals', [219, 93, 433, 136]),
    to('fuels', 'Kerosene', [440, 93, 635, 136]), to('fuels', 'Diesel', [642, 93, 829, 136]), to('other', 'Fuel oil', [836, 93, 1025, 136]), to('bitumen', 'Residue', [1033, 93, 1220, 136]),
  ], [
    [Y, 'M150,262 L248,262 Q265,266 265,285 L265,368 Q268,388 288,388 L348,388'], [O, 'M255,470 L300,470 Q320,494 345,495 L900,495'],
    [B, 'M440,422 L498,422'], [B, 'M672,428 L716,428'], [B, 'M842,428 L893,428'],
  ]),
  bitumen: pic('Bitumen and asphalt', bitumen, 76, [
    it('1. Vacuum residue', 'From distillation. 350 to 420 °C, 1 to 3 bar.', [43, 99, 233, 258], [5, 395, 232, 535]),
    it('2. Heating (visbreaking)', '420 to 480 °C, 1 to 3 bar.', [285, 99, 476, 258]),
    it('3. Air blowing', '480 to 520 °C, 1 to 2 bar, as printed in the picture.', [525, 99, 703, 258]),
    it('4. Modification', 'Adjusted to specific grades at 150 to 200 °C.', [750, 99, 927, 258]),
    it('5. Storage and distribution', 'Stored in tanks and shipped by road tanker.', [978, 99, 1174, 258], [555, 320, 745, 505], [840, 445, 1060, 520]),
    it('Bitumen', 'For roads and waterproofing.', [1101, 318, 1332, 394]), it('Modified bitumen', 'For advanced applications.', [1101, 405, 1332, 478]), it('Asphalt', 'For construction.', [1101, 485, 1332, 550]),
    it('Key operating data', 'Blowing temperature 480 to 520 °C, pressure 1 to 2 bar, flow 50 to 200 t/h, as printed.', [12, 566, 414, 728]),
    it('Road construction', 'Paving and resurfacing.', [432, 602, 543, 725]), it('Roofing and waterproofing', 'Membranes and coatings.', [551, 602, 655, 725]),
    it('Airport runways', 'Runway and apron paving.', [662, 602, 805, 725]), it('Infrastructure projects', 'Bridges and civil works.', [815, 602, 960, 725]),
    it('Benefits', 'Durable, weather resistant and long lasting.', [978, 566, 1333, 728]),
  ], [
    [O, 'M232,465 L328,465 Q358,470 374,488 Q386,500 412,500 L580,498'], [B, 'M732,485 L848,485'],
    [B, 'M242,167 L276,167'], [B, 'M484,167 L516,167'], [B, 'M712,167 L742,167'], [B, 'M936,167 L968,167'],
  ]),
  lubricants: pic('Lubricants', lubricants, 75, [
    it('1. Base oil production', 'Base stocks made from vacuum residue.', [32, 110, 224, 243], [0, 375, 215, 530]),
    it('2. Solvent extraction or hydroprocessing', '200 to 400 °C, 10 to 40 bar.', [286, 110, 467, 243]),
    it('3. Dewaxing', 'Wax removal at -20 to 0 °C.', [531, 115, 681, 243]),
    it('4. Additive blending', '40 to 80 °C.', [739, 115, 897, 243], [722, 300, 915, 545]),
    it('5. Filtration and packaging', 'Ambient temperature.', [952, 115, 1118, 243], [920, 370, 1130, 520]),
    it('Engine oils', 'Cars and trucks.', [1150, 192, 1325, 282]), it('Industrial oils', 'Machines and industry.', [1150, 283, 1325, 365]),
    it('Greases', 'Heavy duty applications.', [1150, 370, 1325, 445]), it('Specialty lubricants', 'Aviation, marine and high performance.', [1150, 450, 1325, 528]),
    it('Key operating data', 'Blending at 40 to 80 °C, 1 to 10 bar, 10 to 100 t/h.', [10, 562, 416, 728]),
    it('Automotive', 'Engine and gear oils.', [434, 612, 538, 718]), it('Aviation', 'Turbine oils.', [548, 612, 656, 718]), it('Industry', 'Hydraulic and process oils.', [663, 612, 760, 718]),
    it('Construction', 'Heavy equipment oils and greases.', [769, 612, 867, 718]), it('Marine', 'Ship engine oils.', [877, 612, 975, 718]),
    it('Benefits', 'High performance, longer equipment life, less wear and better efficiency.', [992, 562, 1333, 728]),
  ], [
    [B, 'M228,443 L300,443'], [Y, 'M312,443 L722,443'], [B, 'M238,170 L270,170'], [B, 'M482,170 L515,170'], [O, 'M695,170 L724,170'], [O, 'M908,170 L938,170'], [B, 'M925,478 L1125,478'],
  ]),
  other: pic('Other products', other, 80, [
    it('Sulfur recovery', 'About 120 to 180 °C, 1 to 3 bar. Fertilizers, chemicals and industrial products.', [490, 100, 1328, 190]),
    it('Petroleum coke', 'About 450 to 700 °C, 1 to 5 bar. Cement, metallurgy and fuel.', [490, 208, 1328, 295]),
    it('Paraffin wax', 'About 60 to 90 °C, 1 to 3 bar. Candles, packaging and cosmetics.', [490, 308, 1328, 394]),
    it('Solvents', 'About 40 to 120 °C, 1 to 5 bar. Paints, cleaning products and chemicals.', [490, 404, 1328, 490]),
    it('Fuel oil', 'About 100 to 200 °C, 1 to 10 bar. Power generation, marine fuel and boilers.', [490, 498, 1328, 580]),
    it('Overview', 'By-products recovered from refining to serve other industries and reduce waste.', [14, 582, 410, 728]),
    it('Key benefits', 'Better resource use, lower environmental impact and added value.', [422, 585, 877, 728]),
    it('Applications', 'Agriculture, construction, industry, energy and consumer goods.', [889, 590, 1333, 728]),
    to('flow', 'Back to downstream', [21, 94, 186, 128]), to('fuels', 'Fuels', [22, 137, 185, 195]), to('lpg', 'LPG', [22, 199, 185, 259]), to('petro1', 'Petrochemicals', [22, 261, 185, 321]),
    to('lubricants', 'Lubricants', [22, 323, 185, 384]), to('bitumen', 'Bitumen and asphalt', [22, 386, 185, 445]),
  ], [
    [Y, 'M378,345 Q402,338 405,300 L405,172 Q410,145 438,142 L488,142'], [W, 'M390,348 Q422,342 425,300 L425,264 Q430,245 452,245 L488,245'],
    [W, 'M398,355 L488,353'], [B, 'M392,362 Q418,368 420,395 L420,424 Q425,444 452,445 L488,445'], [O, 'M380,370 Q398,378 398,410 L398,508 Q405,538 440,540 L488,540'],
  ]),
};
/* Product name in a picture -> its own picture. */
export const PRODUCT_PHOTO = { Fuels: 'fuels', Petrochemicals: 'petro1', LPG: 'lpg', Bitumen: 'bitumen', Lubricants: 'lubricants', Other: 'other' };
