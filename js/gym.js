// Mi gimnasio: qué máquinas hay y en qué planta está cada una.
// Con esto la app no propone máquinas que no existen y ordena la sesión para cambiar de planta lo mínimo.
// Se guarda en prefs.gym = { equip: { [clave]: { has: bool, floor: 'baja' | 'intermedia' | 'primera' | null } } }.

export const FLOORS = {
  baja: { name: 'Planta baja', short: 'Baja' },
  intermedia: { name: 'Planta intermedia', short: 'Intermedia' },
  primera: { name: 'Primera planta', short: '1ª planta' },
};
export const FLOOR_ORDER = ['baja', 'intermedia', 'primera'];

export const EQUIP_CATS = [
  { name: 'Cardio', keys: ['synchro', 'recline', 'run', 'ciclo'] },
  { name: 'Máquinas de pecho y hombro', keys: ['chest_press', 'incline_chest_press', 'pectoral', 'shoulder_press', 'delts'] },
  { name: 'Máquinas de espalda', keys: ['low_row', 'lat_machine', 'vertical_traction', 'upper_back', 'chin_dip'] },
  { name: 'Máquinas de brazos', keys: ['arm_curl', 'arm_extension'] },
  { name: 'Poleas y Smith', keys: ['crossover', 'low_pulley', 'multipower'] },
  { name: 'Peso libre y suelo', keys: ['bancos', 'esterilla'] },
];

export const EQUIPMENT = {
  synchro: { name: 'Synchro / Vario', what: 'elíptica' },
  recline: { name: 'Recline / Bike', what: 'bici estática (con respaldo o sin él)' },
  run: { name: 'Run', what: 'cinta de correr' },
  ciclo: { name: 'Group Cycle', what: 'sala de ciclo (spinning)' },
  chest_press: { name: 'Chest Press', what: 'press de pecho sentado' },
  incline_chest_press: { name: 'Incline Chest Press', what: 'press inclinado' },
  pectoral: { name: 'Pectoral', what: 'contractor de pecho (o Dual Pectoral / Reverse Fly)' },
  shoulder_press: { name: 'Shoulder Press', what: 'press de hombro sentado' },
  delts: { name: 'Delts Machine', what: 'elevaciones laterales' },
  low_row: { name: 'Low Row', what: 'remo sentado con apoyo de pecho' },
  lat_machine: { name: 'Lat Machine', what: 'jalón al pecho' },
  vertical_traction: { name: 'Vertical Traction', what: 'jalón con agarres paralelos' },
  upper_back: { name: 'Upper Back', what: 'hombro posterior (pájaros)' },
  chin_dip: { name: 'Kneeling Easy Chin Dip', what: 'dominadas y fondos asistidos' },
  arm_curl: { name: 'Arm Curl', what: 'curl de bíceps' },
  arm_extension: { name: 'Arm Extension', what: 'extensión de tríceps' },
  crossover: { name: 'Crossover / Dual Adjustable Pulley', what: 'poleas regulables' },
  low_pulley: { name: 'Low Pulley', what: 'polea baja con banco' },
  multipower: { name: 'Multipower (Smith)', what: 'barra guiada' },
  bancos: { name: 'Bancos y mancuernas', what: 'zona de peso libre' },
  esterilla: { name: 'Esterillas', what: 'zona de suelo o funcional' },
};

// Qué necesita cada ejercicio (vale cualquiera de la lista; la primera es la preferida)
const MAT = ['esterilla'];
const BENCH = ['bancos'];
const CABLE = ['crossover'];
const NEEDS = {
  eliptica: ['synchro'], spinning: ['ciclo'], cardio_z2: ['recline', 'synchro', 'run'], caminar: [],
  press_pecho: ['chest_press'], press_pecho_unilateral: ['chest_press'], press_inclinado: ['incline_chest_press'],
  pec_deck: ['pectoral'], pajaros_maquina: ['upper_back', 'pectoral'], press_hombro: ['shoulder_press'], laterales_maquina: ['delts'],
  remo_pecho: ['low_row'], jalon: ['lat_machine'], jalon_neutro: ['vertical_traction', 'lat_machine'],
  dominada_asistida: ['chin_dip'], dominada_supina_asistida: ['chin_dip'], fondos_asistidos: ['chin_dip'], isometrico_dominada: ['chin_dip'], dominada_negativa: ['chin_dip'],
  curl_maquina: ['arm_curl'], triceps_maquina: ['arm_extension'],
  remo_polea: ['low_pulley', 'crossover'], remo_polea_unilateral: ['low_pulley', 'crossover'], pullover_polea: ['crossover', 'lat_machine'],
  marcha_cinta: ['run'], remo_invertido_supino: ['multipower'], remo_invertido: ['multipower'], curl_peso_corporal: ['multipower'], flexiones_inclinadas: ['multipower', 'bancos'],
};
for (const id of ['pallof', 'pallof_rodillas', 'face_pull', 'triceps_polea', 'triceps_unilateral', 'curl_polea', 'curl_martillo_polea', 'laterales_polea',
  'rotacion_externa_polea', 'cruce_poleas', 'cruce_poleas_bajo', 'pajaros_polea']) NEEDS[id] = CABLE;
for (const id of ['elev_laterales', 'press_mancuernas', 'remo_mancuerna', 'press_hombro_mancuernas', 'y_inclinado', 'press_inclinado_mancuernas',
  'curl_mancuernas_inclinado', 'aperturas_mancuernas', 'remo_banco_inclinado', 'curl_martillo_sentado', 'triceps_tumbado', 'patada_triceps',
  'encogimientos', 'carry', 'press_suelo_mancuernas']) NEEDS[id] = BENCH;
export const needsOf = id => NEEDS[id] || MAT; // lo que no aparece arriba se hace en la esterilla

// off: plantas que no quieres usar (todo lo que haya en ellas queda fuera de las sesiones)
let CFG = {}, OFF = new Set();
export const setGym = g => { CFG = g?.equip || {}; OFF = new Set(g?.off || []); };
export const floorOff = f => OFF.has(f);
export const equipCfg = k => ({ has: CFG[k]?.has !== false, floor: CFG[k]?.floor || null });
export const hasEquip = k => CFG[k]?.has !== false && !(CFG[k]?.floor && OFF.has(CFG[k].floor));
export const available = id => { const n = needsOf(id); return !n.length || n.some(hasEquip); };
export const equipOf = id => needsOf(id).find(hasEquip) || null;
export const floorOf = id => { const k = equipOf(id); return k ? CFG[k]?.floor || null : null; };
export const floorsInUse = () => FLOOR_ORDER.filter(f => !OFF.has(f) && Object.values(CFG).some(v => v.has !== false && v.floor === f));
export const gymSummary = () => {
  const keys = Object.keys(EQUIPMENT);
  return { total: keys.length, has: keys.filter(hasEquip).length, placed: keys.filter(k => hasEquip(k) && CFG[k]?.floor).length };
};
// Para ordenar: índice de planta (las desconocidas no penalizan)
export const floorIdx = f => f ? FLOOR_ORDER.indexOf(f) : -1;
