// Programa: plantillas, calendario semanal, fases, construcción de sesión y progresión.
import { EXERCISES, ALTERNATIVES, MAIN_LIFTS, SLOT_OF, optionsFor, zoneOf } from './exercises.js';
import { available, hasEquip, floorOf, floorIdx } from './gym.js';

export const MAX_MIN = 45;

export const TEMPLATES = {
  A: {
    name: 'Fuerza A', subtitle: 'Pecho, remo y hombro',
    blocks: [
      { g: 'warm', items: ['eliptica', 'gato_camello'] },
      { g: 'core', items: ['bird_dog', 'plancha_lateral', 'curl_up'] },
      { g: 'fuerza', items: ['press_pecho', 'remo_pecho', 'press_hombro', 'face_pull'] },
      { g: 'calma', items: ['caminar'] },
    ],
  },
  B: {
    name: 'Fuerza B', subtitle: 'Dorsal, pecho inclinado y remo',
    blocks: [
      { g: 'warm', items: ['eliptica', 'gato_camello'] },
      { g: 'core', items: ['dead_bug', 'pallof', 'puente'] },
      { g: 'fuerza', items: ['jalon', 'press_inclinado', 'remo_polea', 'pec_deck'] },
      { g: 'calma', items: ['caminar'] },
    ],
  },
  C: {
    name: 'Fuerza C', subtitle: 'Remo, pecho, hombro y brazos',
    blocks: [
      { g: 'warm', items: ['eliptica', 'gato_camello'] },
      { g: 'core', items: ['plancha_frontal', 'bird_dog', 'carry'] },
      { g: 'fuerza', items: ['remo_pecho', 'press_pecho', 'elev_laterales', 'curl_maquina', 'triceps_polea'] },
      { g: 'calma', items: ['caminar'] },
    ],
  },
  M: { // modo protección (dolor ≥5): solo movilidad y core suave
    name: 'Movilidad y core suave', subtitle: 'Día de protección de la espalda',
    blocks: [
      { g: 'warm', items: ['eliptica', 'gato_camello'] },
      { g: 'core', items: ['bird_dog', 'curl_up', 'puente'] },
      { g: 'calma', items: ['caminar'] },
    ],
  },
  // ── Calistenia militar: 3 días en rotación. Cada circuito se hace entero en un mismo sitio, para no dar vueltas por el gimnasio.
  // ladder: escalera de repeticiones (baja-media-alta y vuelta a empezar). rest: entre estaciones · roundRest: entre rondas.
  K1: {
    name: 'Militar 1 · Fuerza', short: 'Fuerza', subtitle: 'Escaleras de dominadas, fondos, remo y flexiones', military: true,
    circuits: [
      { id: 'barra', name: 'Escalera en la barra', g: 'fuerza', ladder: true, rest: 30, roundRest: 90, items: ['dominada_supina_asistida', 'fondos_asistidos'] },
      { id: 'smith', name: 'Escalera en el Smith', g: 'fuerza', ladder: true, rest: 20, roundRest: 75, items: ['remo_invertido', 'flexiones_inclinadas', 'curl_peso_corporal'] },
      { id: 'core', name: 'Core', g: 'core', rest: 10, roundRest: 40, items: ['plancha_frontal', 'plancha_lateral', 'dead_bug'] },
    ],
    bonus: { id: 'extra', name: 'Circuito extra de suelo', g: 'core', rest: 15, roundRest: 60, items: ['flexiones_militares', 'oso_andando', 'plancha_comando'] },
    noSmith: {
      subtitle: 'Escalera de dominadas y fondos, flexiones y core',
      circuits: [
        { id: 'barra', name: 'Escalera en la barra', g: 'fuerza', ladder: true, rest: 30, roundRest: 90, items: ['dominada_supina_asistida', 'fondos_asistidos'] },
        { id: 'agarre', name: 'Espalda y bíceps en la barra', g: 'fuerza', max: 2, rest: 40, roundRest: 75, items: ['dominada_asistida', 'isometrico_dominada'] }, // 2 rondas: los codos ya llevan la escalera
        { id: 'core', name: 'Flexiones y core', g: 'core', rest: 15, roundRest: 45, items: ['flexiones_militares', 'angeles_suelo', 'plancha_frontal', 'plancha_lateral'] }, // ángeles: espalda alta, compensa tanto empuje
      ],
      bonus: { id: 'extra', name: 'Circuito extra de suelo', g: 'core', rest: 15, roundRest: 60, items: ['oso_andando', 'plancha_comando', 'escalador_lento'] },
    },
  },
  K2: {
    name: 'Militar 2 · Circuito', short: 'Circuito', subtitle: 'Rondas sin parar: espalda, bíceps, pecho y core', military: true,
    circuits: [
      { id: 'smith', name: 'Circuito en el Smith', g: 'fuerza', rest: 15, roundRest: 75, items: ['remo_invertido_supino', 'flexiones_inclinadas', 'curl_peso_corporal'] },
      { id: 'suelo', name: 'Circuito de suelo', g: 'core', rest: 15, roundRest: 60, items: ['oso_andando', 'plancha_comando', 'plancha_lateral', 'dead_bug'] },
    ],
    bonus: { id: 'extra', name: 'Circuito extra en la barra', g: 'fuerza', rest: 30, roundRest: 75, items: ['dominada_asistida', 'fondos_asistidos'] },
    noSmith: {
      circuits: [
        { id: 'barra', name: 'Circuito en la barra', g: 'fuerza', rest: 40, roundRest: 75, items: ['dominada_asistida', 'isometrico_dominada'] },
        { id: 'suelo', name: 'Circuito de suelo', g: 'core', rest: 15, roundRest: 60, items: ['flexiones_militares', 'oso_andando', 'plancha_comando', 'plancha_lateral', 'dead_bug'] },
      ],
      bonus: { id: 'extra', name: 'Circuito extra en la barra', g: 'fuerza', rest: 30, roundRest: 75, items: ['fondos_asistidos', 'dominada_supina_asistida'] },
    },
    march: 8,
  },
  K3: {
    name: 'Militar 3 · Resistencia', short: 'Resistencia', subtitle: 'Dominadas negativas, suelo y marcha en cinta', military: true,
    circuits: [
      { id: 'barra', name: 'Circuito en la barra', g: 'fuerza', max: 3, rest: 30, roundRest: 75, items: ['dominada_negativa', 'fondos_asistidos', 'isometrico_dominada'] }, // frenar la bajada da muchas agujetas: 3 rondas como mucho
      { id: 'suelo', name: 'Circuito de suelo', g: 'core', rest: 15, roundRest: 60, items: ['flexiones_militares', 'escalador_lento', 'dead_bug', 'oso_andando'] },
    ],
    bonus: { id: 'extra', name: 'Circuito extra en el Smith', g: 'fuerza', rest: 20, roundRest: 75, items: ['remo_invertido', 'curl_peso_corporal'] },
    noSmith: { bonus: { id: 'extra', name: 'Circuito extra de suelo', g: 'core', rest: 15, roundRest: 60, items: ['plancha_alta_toques', 'angeles_suelo', 'plancha_lateral'] } },
    march: 10,
  },
  KT: { // test mensual: máximo con técnica limpia
    name: 'Test militar', short: 'Test', subtitle: 'Tres pruebas para medir tu progreso', military: true, test: true,
    circuits: [{ id: 'test', name: 'Test', g: 'fuerza', rest: 180, roundRest: 180, items: ['remo_invertido', 'flexiones_militares', 'plancha_frontal'] }],
    noSmith: { circuits: [{ id: 'test', name: 'Test', g: 'fuerza', rest: 180, roundRest: 180, items: ['dominada_supina_asistida', 'flexiones_militares', 'plancha_frontal'] }] },
  },
  K: { // calistenia: tu peso con asistencia o con la altura de la barra del Smith
    name: 'Calistenia clásica', short: 'Clásica', subtitle: 'Espalda, pecho, bíceps y core con tu peso',
    blocks: [
      { g: 'warm', items: ['eliptica', 'gato_camello'] },
      { g: 'core', items: ['bird_dog'] },
      { g: 'fuerza', items: ['dominada_supina_asistida', 'fondos_asistidos', 'remo_invertido', 'flexiones_inclinadas', 'curl_peso_corporal', 'isometrico_dominada'] },
      { g: 'core', items: ['plancha_alta_toques', 'plancha_lateral', 'dead_bug', 'oso'] },
      { g: 'calma', items: ['caminar'] },
    ],
    noSmith: {
      blocks: [
        { g: 'warm', items: ['eliptica', 'gato_camello'] },
        { g: 'core', items: ['bird_dog'] },
        { g: 'fuerza', items: ['dominada_supina_asistida', 'fondos_asistidos', 'dominada_asistida', 'flexiones_militares', 'isometrico_dominada'] },
        { g: 'core', items: ['plancha_alta_toques', 'plancha_lateral', 'dead_bug', 'oso'] },
        { g: 'calma', items: ['caminar'] },
      ],
    },
    // con tiempo de sobra: más de lo mismo (nada de máquinas guiadas)
    extras: ['dominada_asistida', 'flexiones_rodillas', 'plancha_frontal', 'angeles_suelo', 'heel_taps'],
  },
  L: { // rutina a medida: el usuario elige los ejercicios en la biblioteca
    name: 'Rutina a tu medida', subtitle: 'Ejercicios elegidos por ti',
    blocks: [],
  },
  X: { // core exprés para días de spinning
    name: 'Core exprés', subtitle: '6 minutos después del spinning',
    blocks: [{ g: 'core', items: ['bird_dog', 'curl_up', 'plancha_lateral'] }],
  },
};

// Plantilla con lo que hay: si no usas la Smith, los días militares cambian a circuitos de barra, máquinas y suelo.
export const tplOf = k => { const t = TEMPLATES[k]; return t?.noSmith && !hasEquip('multipower') ? { ...t, ...t.noSmith } : t; };

// getDay(): 0 domingo … 6 sábado
export const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const DAY_SHORT = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

// ───── fechas ─────
export const iso = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
export const todayISO = () => iso(new Date());
export const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export function mondayOf(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); const wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return x; }
export function weekDates(d = new Date()) { const m = mondayOf(d); return [...Array(7)].map((_, i) => { const x = new Date(m); x.setDate(m.getDate() + i); return x; }); }

// La fase del programa y la recomendación diaria están en coach.js (dependen del histórico real).

export function nextStrengthTemplate(sessions) {
  const done = Object.values(sessions).filter(s => s.type === 'fuerza' && s.status === 'done' && 'ABC'.includes(s.template))
    .sort((a, b) => (a.startedAt || '').localeCompare(b.startedAt || ''));
  const last = done.at(-1)?.template;
  return last === 'A' ? 'B' : last === 'B' ? 'C' : 'A';
}

// ───── calistenia militar ─────
export const MILITARY = ['K1', 'K2', 'K3'];
const militaryDone = sessions => Object.values(sessions).filter(s => s.status === 'done' && s.type === 'fuerza' && TEMPLATES[s.template]?.military)
  .sort((a, b) => (a.startedAt || '').localeCompare(b.startedAt || ''));
export function nextMilitary(sessions) {
  const last = militaryDone(sessions).filter(s => MILITARY.includes(s.template)).at(-1)?.template;
  return MILITARY[(MILITARY.indexOf(last) + 1) % 3];
}
// Resultados de los tests: [{ date, remo, flexiones, plancha, lv }]
export function militaryTests(sessions, sets) {
  const logs = Object.values(sets);
  return militaryDone(sessions).filter(s => s.template === 'KT').map(s => {
    const best = (id, k) => Math.max(0, ...logs.filter(l => l.sessionId === s.id && l.exId === id && !l.warmup).map(l => l[k] || 0)) || null;
    const dom = logs.find(l => l.sessionId === s.id && l.exId === 'dominada_supina_asistida' && !l.warmup);
    return { date: s.date, remo: best('remo_invertido', 'reps'), dom: dom ? { reps: dom.reps, kg: dom.kg } : null, flexiones: best('flexiones_militares', 'reps'), plancha: best('plancha_frontal', 'secs'), lv: Object.fromEntries((s.summary?.items || []).map(i => [i.id, i.lvl ?? 0])) };
  });
}
// Toca test: cada 4 semanas, y solo tras haber completado los 3 días al menos una vez (nunca en frío)
export function testDue(sessions, today) {
  const all = militaryDone(sessions), lastT = all.filter(s => s.template === 'KT').at(-1);
  const since = all.filter(s => MILITARY.includes(s.template) && (!lastT || s.date > lastT.date)).length;
  return since >= 3 && (!lastT || (parseISO(today) - parseISO(lastT.date)) / 864e5 >= 28);
}

// ───── estado por ejercicio ─────
export function defaultSetting(ex) {
  const lv = ex.levels?.[0];
  return {
    kg: ex.startKg ?? null,
    reps: ex.kind === 'holdreps' ? (lv?.reps ?? ex.reps) : Array.isArray(ex.reps) ? ex.reps[1] : ex.reps ?? null,
    hold: ex.kind === 'hold' || ex.kind === 'holdreps' ? (lv?.hold ?? ex.hold) : ex.kind === 'carry' ? ex.secs : null,
    level: 0, backFlags: 0, hardStreak: 0, note: '', disabled: false, swapTo: null, calibrated: false,
  };
}
export function getSetting(settings, id) {
  return { ...defaultSetting(EXERCISES[id]), ...(settings[id] || {}) };
}

const roundTo = (v, step) => Math.round(v / step) * step;

// ───── variantes ─────
// block 0 = semanas 1-8 (máquinas base), luego cambia cada 6 semanas.
// Principales cambian cada 2 bloques; accesorios, cada bloque. Una variante fijada por el usuario (swapTo) manda.
export function variantFor(slot, block = 0, settings = {}, used = new Set()) {
  const pinned = settings[slot]?.swapTo;
  if (pinned && EXERCISES[pinned] && !used.has(pinned) && available(pinned)) return pinned;
  const opts = optionsFor(slot).filter(id => !EXERCISES[id].swapOnly && !settings[id]?.disabled && available(id)); // swapOnly: solo como recambio
  if (!opts.length) return optionsFor(slot).find(id => available(id) && !used.has(id)) || slot;
  const step = MAIN_LIFTS.has(slot) ? Math.floor(block / 2) : block;
  for (let i = 0; i < opts.length; i++) {
    const id = opts[(step + i) % opts.length];
    if (!used.has(id)) return id;
  }
  return slot;
}
export const hasAlternatives = slot => !!ALTERNATIVES[slot];

// ───── construcción de sesión ─────
// mode: normal | suave (dolor 3-4) | proteccion (≥5)
// adj: ajuste del entrenador según días sin entrenar { load, maxSets }. Los recortes no se multiplican: manda el más prudente.
export function buildSession(tplKey, { phase, settings, mode = 'normal', adj = null, budgetMin = MAX_MIN }) {
  const tpl = tplOf(mode === 'proteccion' ? 'M' : tplKey);
  if (tpl.circuits) return buildMilitary(tplKey, { phase, settings, mode, adj, budgetMin });
  const items = [];
  const used = new Set(), mainZones = new Set();
  for (const b of tpl.blocks) {
    for (const slot of b.items) {
      let id = ALTERNATIVES[slot] ? variantFor(slot, phase.block || 0, settings, used) : (settings[slot]?.swapTo && EXERCISES[settings[slot].swapTo] ? settings[slot].swapTo : slot);
      // complementarios: si la variante del bloque está en otra zona, se busca una equivalente en la zona de los principales
      if (ALTERNATIVES[slot] && !MAIN_LIFTS.has(slot) && !settings[slot]?.swapTo && mainZones.size && !mainZones.has(zoneOf(id))) {
        const opts = optionsFor(slot), k = opts.indexOf(id);
        const alt = [...opts.slice(k), ...opts.slice(0, k)].find(o => !EXERCISES[o].swapOnly && !used.has(o) && !settings[o]?.disabled && mainZones.has(zoneOf(o)));
        if (alt) id = alt;
      }
      if (!available(id)) { // esa máquina no está en tu gimnasio: busco el recambio más parecido
        const opts = optionsFor(SLOT_OF[id] || id);
        id = opts.find(o => o !== id && available(o) && !used.has(o) && !settings[o]?.disabled && zoneOf(o) === zoneOf(id)) || opts.find(o => available(o) && !used.has(o) && !settings[o]?.disabled);
        if (!id) continue;
      }
      if (MAIN_LIFTS.has(slot)) mainZones.add(zoneOf(id));
      const st = getSetting(settings, id);
      if (st.disabled) continue;
      used.add(id);
      if (mode === 'suave' && st.backFlags >= 2) continue;
      const first = EXERCISES[id].group === 'fuerza' && !items.some(i => EXERCISES[i.id].group === 'fuerza');
      items.push(buildItem(id, { slot, g: b.g, phase, settings, mode, adj, first }));
    }
  }
  const lim = (budgetMin - 1) * 60, ctx = { phase, settings, mode, adj, extras: tpl.extras };
  if (budgetMin > MAX_MIN) adaptToTime(items, lim, ctx); // con más tiempo se amplía; con 45' o menos solo se recorta
  else if (remainingEstimate(items) > lim) fitToTime(items, lim);
  const out = orderByZone(items.filter(it => !it.trimmed));
  return { template: mode === 'proteccion' ? 'M' : tplKey, items: out };
}

// ───── sesión militar por circuitos ─────
// El tiempo disponible decide las rondas (todas las estaciones hacen las mismas), no series sueltas.
// Tope de rondas: 3 en adaptación, 2 en descarga o días ajustados; en construcción 4, y 5 desde la semana 6.
// Con más de una hora se añade un circuito extra y la marcha se alarga.
const NOT_IF_SORE = new Set(['escalador_lento', 'plancha_comando', 'oso_andando']); // fuera en sesión suave
export function applyLadder(it, from = 0) { // peldaños: bajo, medio, alto y vuelta a empezar
  const r = EXERCISES[it.id].reps;
  if (!Array.isArray(r)) return;
  const steps = [r[0], Math.round((r[0] + r[1]) / 2), r[1]];
  it.sets.filter(s => !s.warmup).forEach((s, i) => { s.reps = s.target = steps[(i + from) % 3]; });
}
function circuitItems(tplKey, { phase, settings, mode, adj }, rounds) {
  const tpl = tplOf(tplKey), used = new Set(), out = [];
  const list = rounds.only ? tpl.circuits.slice(0, 1) : [...tpl.circuits]; // con 15-20 minutos, solo el circuito principal
  if (rounds.bonus && tpl.bonus) list.splice(tpl.bonus.g === 'core' ? list.length : list.findIndex(c => c.g === 'core'), 0, tpl.bonus);
  for (const c of list) {
    const members = [];
    for (const slot of c.items) {
      const ok = o => !used.has(o) && available(o) && !settings[o]?.disabled && !(mode === 'suave' && (NOT_IF_SORE.has(o) || getSetting(settings, o).backFlags >= 2));
      const pinned = settings[slot]?.swapTo;
      let id = pinned && EXERCISES[pinned] && ok(pinned) ? pinned : slot;
      if (!ok(id)) { // sin esa máquina: primero otra opción con tu peso, luego el recambio más parecido
        const opts = optionsFor(SLOT_OF[slot] || slot).filter(ok);
        id = tpl.test ? null : opts.find(o => EXERCISES[o].bodyweight || EXERCISES[o].assist) || opts[0];
      }
      if (!id) continue;
      used.add(id);
      const n = tpl.test ? 1 : c === tpl.bonus ? 3 : c.g === 'core' ? Math.min(rounds.core, rounds.main) : Math.min(rounds.main, c.max || 9);
      const it = buildItem(id, { slot, g: c.g, phase, settings, mode, adj, nSets: n });
      const ex = EXERCISES[id];
      if (tpl.test) { it.test = true; if (ex.kind === 'hold') it.sets[0].hold = 90; }
      else if (c.ladder) applyLadder(it);
      members.push(it);
    }
    members.forEach((it, i) => { it.circ = { id: c.id, name: c.name, ladder: !!c.ladder, rest: c.rest, roundRest: c.roundRest }; it.rest = i === members.length - 1 ? c.roundRest : c.rest; });
    out.push(members);
  }
  return out.filter(m => m.length);
}
export function buildMilitary(tplKey, { phase, settings, mode = 'normal', adj = null, budgetMin = MAX_MIN }) {
  const tpl = tplOf(tplKey), ctx = { phase, settings, mode, adj }, lim = (budgetMin - 1) * 60;
  const cap = Math.min(phase.key === 'build' ? (phase.week >= 6 ? 5 : 4) : phase.key === 'adapt' ? 3 : 2, mode === 'suave' || adj?.maxSets ? 2 : 5);
  const item = (id, g, extra) => ({ ...buildItem(id, { g, ...ctx }), ...extra });
  const make = ({ main, core, march, short, bonus, only }) => {
    const warm = [];
    if (available('eliptica')) { const e = item('eliptica', 'warm'); if (short) e.sets[0].mins = 3; warm.push(e); }
    if (!short) warm.push(item('gato_camello', 'warm'));
    const act = buildItem('bird_dog', { g: 'core', ...ctx, nSets: 1 });
    const tail = [];
    if (march && available('marcha_cinta')) { const m = item('marcha_cinta', 'cardio', { extra: true }); m.sets[0].mins = march; tail.push(m); }
    const walk = item('caminar', 'calma'); if (short) walk.sets[0].mins = 1; tail.push(walk);
    return orderCircuits([...warm, act], circuitItems(tplKey, ctx, { main, core, bonus, only }), tail);
  };
  let best = null;
  if (tpl.test) best = make({ main: 1, core: 1, march: 0, short: false });
  else {
    const tries = phase.key === 'build' && cap > 2 && budgetMin > 60 ? [{ main: cap, core: 3, march: 8, bonus: true }, { main: cap, core: 3, march: 0, bonus: true }] : [];
    for (let main = cap; main >= 2; main--) for (const march of tpl.march ? [tpl.march, 0] : [0]) for (const core of [3, 2]) if (core <= main) tries.push({ main, core, march }); // antes rondas que marcha
    tries.push({ main: 2, core: 2, march: 0, short: true }, { main: 2, core: 1, march: 0 }, { main: 2, core: 1, march: 0, short: true }, { main: 2, core: 1, march: 0, short: true, only: true });
    let pick = tries.at(-1);
    for (const t of tries) { const its = make(t); if (remainingEstimate(its) <= lim) { pick = t; best = its; break; } }
    best = best || make(pick);
    if (remainingEstimate(best) > lim) fitToTime(best, lim);
    // lo que sobra, a la marcha (hasta 20'): suma resistencia sin cansar más los brazos
    const spare = Math.floor((lim - remainingEstimate(best)) / 60), m = best.find(it => it.id === 'marcha_cinta');
    if (m && spare >= 1) m.sets[0].mins = Math.min(20, m.sets[0].mins + spare);
    else if (!m && spare >= 8 && available('marcha_cinta')) { const it = item('marcha_cinta', 'cardio', { extra: true }); it.sets[0].mins = Math.min(20, spare - 1); best.splice(best.length - 1, 0, it); }
    // y si quedan unos minutos, estiramientos que descargan la zona lumbar
    for (const id of ['estiramiento_flexor', 'estiramiento_pectoral']) if (lim - remainingEstimate(best) >= 170) best.splice(best.length - 1, 0, item(id, 'calma', { extra: true }));
    // aproximación en el primer ejercicio con ayuda de la máquina
    const a = best.find(it => EXERCISES[it.id].assist);
    if (a) a.sets.unshift({ warmup: true, kg: roundTo(a.sets[0].kg * 1.4, EXERCISES[a.id].incKg || 5), reps: 6, done: false });
  }
  return { template: tplKey, items: best.filter(it => !it.trimmed) };
}
// Los circuitos no se rompen: se elige el orden con menos cambios de planta. El de core o suelo cierra siempre.
function orderCircuits(head, circuits, tail) {
  const fl = its => its.map(it => floorOf(it.id)).find(Boolean) || null;
  const main = circuits.filter(c => c[0].g === 'fuerza'), last = circuits.filter(c => c[0].g !== 'fuerza');
  const cost = order => { let cur = fl([...head].reverse()), n = 0; for (const c of [...order, ...last]) { const f = fl(c); if (!f) continue; if (cur && f !== cur) n++; cur = f; } return n; };
  const alt = [...main].reverse();
  return [...head, ...(main.length > 1 && cost(alt) < cost(main) ? alt : main).flat(), ...last.flat(), ...tail];
}

// Siguiente estación de un circuito: las rondas se hacen completas, en orden.
export function nextStation(items, idx) {
  const c = items[idx].circ;
  if (!c) return null;
  const left = it => it.sets.filter(s => !s.done && !s.skipped && !s.warmup).length;
  const mem = items.map((it, k) => ({ it, k })).filter(x => x.it.circ?.id === c.id && x.it.status === 'todo' && left(x.it) > 0);
  if (!mem.length) return null;
  const max = Math.max(...mem.map(x => left(x.it)));
  const cand = mem.filter(x => left(x.it) === max); // los que van por detrás en rondas
  const nx = cand.find(x => x.k > idx) || cand[0];
  return { k: nx.k, newRound: nx.k <= idx };
}

// ───── rutina a medida ─────
// Lo elegido en la biblioteca + (opcional) calentamiento, activación lumbar y paseo final. Mismas reglas de
// seguridad que el programa: con dolor ≥5 solo queda lo que no carga la columna; con 3-4, sesión suave.
export const SAFE_ON_PAIN = new Set(['gato_camello', 'bird_dog', 'curl_up', 'dead_bug', 'puente', 'heel_taps', 'bracing', 'retraccion_cervical', 'angeles_suelo', 'estiramiento_flexor', 'estiramiento_pectoral', 'caminar', 'eliptica']);
export function buildCustom(ids, { phase, settings, mode = 'normal', adj = null, budgetMin = MAX_MIN, warm = true }) {
  let chosen = ids.filter(id => EXERCISES[id] && available(id));
  if (mode === 'proteccion') chosen = chosen.filter(id => SAFE_ON_PAIN.has(id));
  const list = [];
  const add = (id, g) => { if (!list.some(x => x.id === id)) list.push({ id, g }); };
  if (warm || mode === 'proteccion') {
    if (available('eliptica')) add('eliptica', 'warm');
    add('gato_camello', 'warm');
    if (!chosen.some(id => ['bird_dog', 'dead_bug', 'curl_up'].includes(id))) add('bird_dog', 'core');
  }
  for (const id of chosen) { const g = EXERCISES[id].group; add(id, g === 'cardio' ? 'cardio' : g); }
  if (mode === 'proteccion' && !list.some(x => x.g === 'core')) { add('curl_up', 'core'); add('puente', 'core'); }
  if (warm || mode === 'proteccion') add('caminar', 'calma');
  const items = list.filter(x => !(mode === 'suave' && getSetting(settings, x.id).backFlags >= 2))
    .map(x => buildItem(x.id, { slot: SLOT_OF[x.id] || x.id, g: x.g, phase, settings, mode, adj }));
  const lim = (budgetMin - 1) * 60;
  if (remainingEstimate(items) > lim) fitToTime(items, lim);
  const out = orderByZone(items.filter(it => !it.trimmed));
  // serie de aproximación en el primer ejercicio con carga
  const first = out.find(it => EXERCISES[it.id].group === 'fuerza' && it.sets[0]?.kg);
  if (first) out[out.indexOf(first)] = buildItem(first.id, { slot: first.slot, g: first.g, phase, settings, mode, adj, first: true, nSets: first.sets.filter(s => !s.warmup && !s.skipped).length });
  return { template: 'L', items: out, dropped: ids.filter(id => !chosen.includes(id)) };
}

// ───── orden por zonas ─────
// cardio (elíptica) → esterilla: gato-camello + 1 ejercicio de activación lumbar (bird-dog o dead bug)
// → máquinas y poleas → peso libre → esterilla: resto del core → cardio extra y paseo final.
// Si con ese orden un ejercicio principal quedara detrás de complementarios, se empieza por el peso libre.
// El core que no es de esterilla (Pallof en polea, paseo con mancuerna) se hace al final de su zona.
const ACTIVATION = ['bird_dog', 'dead_bug', 'curl_up'];
const ZONE_PREF = ['maquinas', 'libre', 'suelo', 'cardio'];
export function orderByZone(items) {
  const isMain = it => MAIN_LIFTS.has(it.slot || it.id);
  const warm = items.filter(it => it.g === 'warm');
  const coreFloor = items.filter(it => it.g === 'core' && zoneOf(it.id) === 'suelo');
  const actId = ACTIVATION.find(id => coreFloor.some(it => it.id === id));
  const activation = coreFloor.filter(it => it.id === actId);
  const coreRest = coreFloor.filter(it => it.id !== actId);
  const strength = items.filter(it => it.g === 'fuerza' || (it.g === 'core' && zoneOf(it.id) !== 'suelo'));
  const tail = items.filter(it => !warm.includes(it) && !coreFloor.includes(it) && !strength.includes(it));
  // Lugar = planta (si la conoces) + zona. Se agrupa por lugar para no ir y volver.
  const place = it => (floorOf(it.id) || '') + '|' + zoneOf(it.id);
  const zIdx = k => ZONE_PREF.indexOf(k.split('|')[1]), fIdx = k => floorIdx(k.split('|')[0] || null);
  const places = [...new Set(strength.map(place))].sort((a, b) => zIdx(a) - zIdx(b) || fIdx(a) - fIdx(b));
  const groupOf = k => {
    const g = strength.filter(it => place(it) === k);
    return [...g.filter(it => it.g === 'fuerza' && isMain(it)), ...g.filter(it => it.g === 'fuerza' && !isMain(it)), ...g.filter(it => it.g === 'core')];
  };
  // Coste: cada cambio de planta pesa 3 (escaleras); cada principal detrás de un accesorio, 2.
  const before = [...warm, ...activation].map(it => floorOf(it.id)).filter(Boolean).at(-1) || null;
  const after = coreRest.map(it => floorOf(it.id)).find(Boolean) || null;
  const cost = pz => {
    let pen = 0, seenAcc = false;
    for (const it of pz.flatMap(groupOf)) { if (!isMain(it)) seenAcc = true; else if (seenAcc) pen++; }
    let changes = 0, cur = before;
    for (const f of [...pz.map(k => k.split('|')[0] || null), after]) { if (!f) continue; if (cur && f !== cur) changes++; cur = f; }
    return changes * 3 + pen * 2;
  };
  let best = places;
  if (places.length <= 7) {
    const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]));
    let bestCost = Infinity;
    for (const pz of perms(places)) { const c = cost(pz); if (c < bestCost) { bestCost = c; best = pz; } } // en empate gana el orden máquinas → libre
  } else best = [...places].sort((a, b) => fIdx(a) - fIdx(b) || zIdx(a) - zIdx(b));
  // sin fuerza (movilidad, core exprés): el core va seguido tras la activación
  return [...warm, ...activation, ...best.flatMap(groupOf), ...coreRest, ...tail];
}

// Dónde insertar un ejercicio extra: al final de su zona dentro de la fuerza; si no hay, antes del cardio/calma final
export function insertIndexFor(items, id) {
  const z = zoneOf(id);
  let k = -1;
  items.forEach((it, i) => { if (it.status === 'todo' && (it.g === 'fuerza' || it.g === 'core') && zoneOf(it.id) === z) k = i; });
  if (k >= 0) return k + 1;
  const c = items.findIndex(it => (it.g === 'calma' || it.g === 'cardio') && it.status === 'todo');
  return c < 0 ? items.length : c;
}

// Un ejercicio con sus series. nSets fuerza el número de series de trabajo (al cambiar de ejercicio a mitad de sesión).
export function buildItem(id, { slot = id, g, phase, settings, mode = 'normal', adj = null, first = false, nSets: forced = null }) {
  const ex = EXERCISES[id];
  const st = getSetting(settings, id);
  let nSets = ex.kind === 'time' ? 1 : ex.group === 'fuerza' ? Math.min(ex.sets ?? 3, phase.sets) : (ex.sets ?? 2);
  if (mode !== 'normal') nSets = Math.min(nSets, 2);
  if (adj?.maxSets && ex.group === 'fuerza') nSets = Math.min(nSets, adj.maxSets);
  if (forced) nSets = forced;
  let kg = st.kg;
  if (kg != null && ex.kind === 'reps') {
    const mul = Math.min(phase.load, mode === 'suave' ? 0.8 : 1, adj?.load ?? 1);
    kg = roundTo(ex.assist ? kg / mul : kg * mul, ex.incKg || 2.5); // en asistida, más ayuda = más fácil
  }
  const rest = ex.kind === 'time' ? 0 : (ex.rest ?? 60);
  const sets = [];
  // serie de aproximación en el primer ejercicio de fuerza (en asistida: con más ayuda)
  if (first && kg) sets.push({ warmup: true, kg: roundTo(kg * (ex.assist ? 1.4 : 0.5), ex.incKg || 2.5), reps: 10, done: false });
  for (let i = 0; i < nSets; i++) {
    sets.push({ kg, reps: ex.kind === 'reps' ? (Array.isArray(ex.reps) ? ex.reps[1] : ex.reps) : st.reps, hold: st.hold, done: false });
  }
  return { id, slot, g: g || ex.group, sets, rest: mode === 'normal' && phase.key === 'adapt' && rest > 60 ? 60 : rest, status: 'todo' };
}

export function estimateItem(it) {
  const ex = EXERCISES[it.id];
  const sets = it.sets.filter(s => !s.skipped);
  const n = sets.length;
  const side = ex.perSide ? 2 : 1;
  let work = 0;
  for (const s of sets) {
    if (ex.kind === 'time') work += (s.mins || ex.minutes || 2) * 60;
    else if (ex.kind === 'hold') work += (s.hold || 20) * side + (side > 1 ? 5 : 0);
    else if (ex.kind === 'holdreps') work += (s.reps || 5) * ((s.hold || 8) + 2) * side + (side > 1 ? 5 : 0);
    else if (ex.kind === 'carry') work += (s.hold || 30) * 2 + 10;
    else work += (s.reps || 10) * 3.5 * side;
  }
  if (it.circ) return work + n * ((it.rest || 0) + 8) + 15; // circuito: descanso y cambio de estación tras cada serie
  const rests = Math.max(0, n - 1) * (it.rest || 0);
  return work + rests + 35; // 35 s de transición/ajuste de máquina
}

// ───── ajuste al tiempo disponible ─────
// Trabaja sobre la lista completa de la sesión: solo toca lo pendiente (status 'todo' y series sin hacer).
// Sirve para preparar la sesión y para recalcular en vivo según el ritmo real.
const pendingSets = it => it.sets.filter(s => !s.done && !s.skipped);
export function remainingEstimate(items) {
  return items.filter(it => it.status === 'todo').reduce((a, it) => {
    const left = { ...it, sets: pendingSets(it) };
    return a + (left.sets.length ? estimateItem(left) : 0);
  }, 0);
}
export const estimateTotal = items => items.reduce((a, it) => a + estimateItem(it), 0);
const isMainSlot = it => MAIN_LIFTS.has(it.slot || it.id);
const workLeft = it => it.sets.filter(s => !s.warmup && !s.done && !s.skipped);
const workAll = it => it.sets.filter(s => !s.warmup && !s.skipped);

export function adaptToTime(items, limitSec, ctx, pace = 1) {
  const need = () => remainingEstimate(items) * pace;
  if (need() > limitSec) return fitToTime(items, limitSec, pace);
  return expandToTime(items, limitSec, ctx, pace);
}

// Recorta por prioridades: 1) lo añadido por tener tiempo extra, 2) series hasta el mínimo eficaz,
// 3) accesorios enteros (desde el final), 4) calentamiento y vuelta a la calma más cortos. Lo principal y el core McGill se mantienen.
export function fitToTime(items, limitSec, pace = 1) {
  const need = () => remainingEstimate(items) * pace;
  const log = { sets: 0, items: [] };
  const todo = () => items.filter(it => it.status === 'todo');
  const dropItem = it => { it.status = 'skipped'; it.trimmed = true; log.items.push(it.id); };
  const dropSet = it => { const s = [...it.sets].reverse().find(s => !s.warmup && !s.done && !s.skipped); if (!s) return false; s.skipped = true; s.trimmed = true; log.sets++; return true; };
  let g = 0;
  // 1) extras: cardio final más corto o fuera, luego ejercicios extra y series extra
  for (const it of [...todo()].reverse()) {
    if (need() <= limitSec) break;
    if (!it.extra) continue;
    const ex = EXERCISES[it.id];
    if (ex.kind === 'time' && !it.sets.some(s => s.done)) {
      const over = Math.ceil((need() - limitSec) / 60 / pace);
      const s0 = it.sets[0], m = (s0.mins || ex.minutes) - over;
      if (m >= 6) { s0.mins = m; continue; }
    }
    if (!it.sets.some(s => s.done)) dropItem(it);
  }
  while (need() > limitSec && g++ < 60) { const c = [...todo()].reverse().find(it => it.sets.some(s => s.added && !s.done && !s.skipped)); if (!c) break; const s = [...c.sets].reverse().find(s => s.added && !s.done && !s.skipped); s.skipped = true; s.trimmed = true; log.sets++; }
  // 2a) circuitos: se quitan rondas enteras, empezando por el de core (mínimo 2 rondas de fuerza y 1 de core)
  const circs = () => [...new Set(todo().filter(it => it.circ).map(it => it.circ.id))].map(id => todo().filter(it => it.circ?.id === id));
  while (need() > limitSec && g++ < 40) {
    const c = circs().reverse().sort((a, b) => (a[0].g === 'fuerza') - (b[0].g === 'fuerza'))
      .find(m => { const top = Math.max(...m.map(it => workAll(it).length)); return top > (m[0].g === 'core' ? 1 : 2) && m.some(it => workAll(it).length === top && workLeft(it).length); });
    if (!c) break;
    const top = Math.max(...c.map(it => workAll(it).length));
    let cut = false;
    for (const it of c) if (workAll(it).length === top) cut = dropSet(it) || cut;
    if (!cut) break;
  }
  // 2) series hasta el mínimo (fuerza 2, core 1); accesorios primero
  const order = () => [...todo()].reverse().sort((a, b) => isMainSlot(a) - isMainSlot(b));
  while (need() > limitSec && g++ < 120) {
    const c = order().find(it => (it.g === 'fuerza' || it.g === 'core') && workLeft(it).length && workAll(it).length > (it.g === 'core' ? 1 : 2));
    if (!c || !dropSet(c)) break;
  }
  // 3) accesorios enteros
  for (const it of [...todo()].reverse()) {
    if (need() <= limitSec) break;
    if (it.g === 'fuerza' && !isMainSlot(it) && !it.sets.some(s => s.done)) dropItem(it);
  }
  // 4) calentamiento y calma más cortos
  for (const it of todo()) {
    if (need() <= limitSec) break;
    const ex = EXERCISES[it.id];
    if (ex.kind === 'time' && (it.g === 'warm' || it.g === 'calma') && !it.sets[0].done) { const s0 = it.sets[0]; s0.mins = Math.max(it.g === 'warm' ? 2 : 1, (s0.mins || ex.minutes) - 2); }
  }
  // 5) principales a 2 series y core a 1 (último recurso)
  while (need() > limitSec && g++ < 160) {
    const c = [...todo()].reverse().find(it => (it.g === 'fuerza' || it.g === 'core') && workLeft(it).length && workAll(it).length > 1 && (it.g === 'core' || workAll(it).length > 2));
    if (!c || !dropSet(c)) break;
  }
  for (const it of items) it.sets = it.sets.filter(s => !s.trimmed || s.done);
  const changed = log.sets > 0 || log.items.length > 0;
  return { changed, dir: 'down', text: [log.sets ? `−${log.sets} ${log.sets > 1 ? 'series' : 'serie'}` : '', namesText(log.items, 'quito')].filter(Boolean).join(' y ') };
}

// Amplía con criterio cuando sobra tiempo: 1) una serie más en los principales (máx. 4),
// 2) accesorios que equilibran (hombro posterior, brazos, laterales, core), 3) cardio suave en zona 2 al final.
const namesText = (ids, verb) => !ids.length ? '' : ids.length <= 2 ? `${verb} ${ids.map(id => EXERCISES[id].name.toLowerCase()).join(' y ')}` : `${verb} ${ids.length} ejercicios`;
const EXTRA_POOL = ['face_pull', 'curl_maquina', 'triceps_polea', 'elev_laterales', 'pec_deck', 'pallof'];
export function expandToTime(items, limitSec, { phase, settings, mode = 'normal', adj = null, onlyRestore = false, extras = null }, pace = 1, maxAdds = Infinity) {
  const need = () => remainingEstimate(items) * pace;
  const log = { sets: 0, items: [], back: [] };
  let adds = 0;
  const fits = extra => adds < maxAdds && need() + extra * pace <= limitSec;
  // 0) recupera lo que se quitó antes por ir justo
  for (const it of items) {
    if (!(it.trimmed && it.status === 'skipped' && !it.sets.some(s => s.done))) continue;
    if (!fits(estimateItem(it))) continue;
    it.status = 'todo'; it.trimmed = false; adds++; log.back.push(it.id);
  }
  const strengthOk = mode === 'normal' && !adj?.hold && !phase.hold && !onlyRestore;
  const insertAt = () => { const k = items.findIndex(it => it.g === 'calma' && it.status === 'todo'); return k < 0 ? items.length : k; };
  if (strengthOk) {
    // 1) series extra en principales
    for (const it of items.filter(it => it.status === 'todo' && it.g === 'fuerza' && isMainSlot(it))) {
      const ex = EXERCISES[it.id];
      if (workAll(it).length >= (phase.key === 'adapt' ? 3 : 4)) continue;
      const proto = workAll(it).at(-1) || it.sets.at(-1);
      const cost = (Array.isArray(ex.reps) ? ex.reps[1] : ex.reps || 10) * 3.5 * (ex.perSide ? 2 : 1) + (it.rest || 60);
      if (!proto || !fits(cost + 60)) continue;
      it.sets.push({ ...proto, done: false, skipped: false, trimmed: false, added: true, warmup: false });
      log.sets++; adds++;
    }
    // 2) accesorios
    const used = new Set(items.map(it => it.id));
    let added = 0;
    for (const slot of extras || EXTRA_POOL) {
      if (added >= 3) break;
      const ex0 = EXERCISES[slot];
      if (items.some(it => (it.slot || it.id) === slot)) continue;
      const zonesHere = new Set(items.filter(x => x.status === 'todo' && (x.g === 'fuerza' || x.g === 'core')).map(x => zoneOf(x.id)));
      const rot = ALTERNATIVES[slot] ? variantFor(slot, phase.block || 0, settings, used) : slot;
      const sameZone = optionsFor(slot).filter(o => !EXERCISES[o].swapOnly && !used.has(o) && !settings[o]?.disabled && zonesHere.has(zoneOf(o)));
      const id = settings[slot]?.swapTo ? rot : zonesHere.has(zoneOf(rot)) ? rot : sameZone[0] || rot; // mejor en una zona donde ya estás
      if (used.has(id) || settings[id]?.disabled || !available(id)) continue;
      const it = buildItem(id, { slot, g: ex0.group === 'core' ? 'core' : 'fuerza', phase, settings, mode, adj, nSets: Math.min(phase.sets, 3) });
      if (!fits(estimateItem(it) + 90)) continue;
      it.extra = true; items.splice(insertIndexFor(items, id), 0, it); used.add(id); added++; adds++; log.items.push(id);
    }
  }
  // 3) cardio suave al final (también en días suaves)
  if (!onlyRestore && available('cardio_z2') && !items.some(it => it.id === 'cardio_z2')) {
    const spare = (limitSec - need()) / pace / 60;
    if (spare >= 8 && adds < maxAdds) {
      const mins = Math.min(30, Math.floor(spare - 1.5));
      const it = buildItem('cardio_z2', { g: 'cardio', phase, settings, mode });
      it.sets[0].mins = mins; it.extra = true;
      items.splice(insertAt(), 0, it); log.items.push('cardio_z2');
    }
  }
  const changed = log.sets > 0 || log.items.length > 0 || log.back.length > 0;
  return { changed, dir: 'up', text: [namesText(log.back, 'recupero'), log.sets ? `+${log.sets} ${log.sets > 1 ? 'series' : 'serie'} en los principales` : '', namesText(log.items, 'añado')].filter(Boolean).join(' y ') };
}

// ───── progresión ─────
// feel: facil | bien | duro · back: true si hubo molestia lumbar
export function progress(id, st, sets, feel, back, phase) {
  const ex = EXERCISES[id];
  const s = { ...st };
  const work = sets.filter(x => x.done && !x.warmup);
  const msg = [];
  if (!work.length) return { st: s, msg: '' };
  s.calibrated = true;
  if (ex.kind === 'reps' && !ex.bodyweight) {
    const used = work.at(-1).kg ?? s.kg;
    if (used != null && !phase.hold) s.kg = used;
  }
  if (back) {
    s.backFlags = (s.backFlags || 0) + 1;
    if (s.kg) { s.kg = roundTo(s.kg * 0.9, ex.incKg || 2.5); }
    msg.push(s.backFlags >= 2 ? 'Molestia repetida: este ejercicio queda en vigilancia y en días suaves se salta.' : 'Bajamos un 10 % por la molestia. Vigila la técnica.');
    s.hardStreak = 0;
    return { st: s, msg: msg.join(' '), dir: 'down' };
  }
  s.backFlags = Math.max(0, (s.backFlags || 0) - 1);
  if (phase.hold) return { st: s, msg: phase.key === 'deload' ? 'Semana de descarga: mantenemos tus pesos.' : 'Sesión ajustada: tus pesos de referencia se mantienen.' };

  if (ex.kind === 'reps') {
    const [lo, hi] = Array.isArray(ex.reps) ? ex.reps : [ex.reps, ex.reps];
    const allTop = work.every(x => (x.reps ?? 0) >= (x.target ?? hi)) && (!work[0].target || work.some(x => x.target >= hi)); // escalera: cumplir cada peldaño, incluido el más alto
    const anyLow = work.some(x => (x.reps ?? 0) < (x.target ? x.target - 2 : lo));
    if (ex.bodyweight) {
      if (allTop && feel !== 'duro' && ex.levels && (s.level || 0) < ex.levels.length - 1) {
        s.level = (s.level || 0) + 1;
        return { st: s, msg: `¡Subes de nivel! Próxima vez: ${ex.levels[s.level].name}`, dir: 'up' };
      }
      if (allTop && feel !== 'duro') msg.push('Muy bien. Próxima vez, más lento y controlado.');
      return { st: s, msg: msg.join(' ') };
    }
    if (ex.assist) { // el peso es ayuda: progresar = quitar kilos
      if (allTop && feel !== 'duro') { s.kg = Math.max(0, +(s.kg - ex.incKg).toFixed(2)); s.hardStreak = 0; return { st: s, msg: `Próxima vez: ${fmtKg(s.kg)} kg de ayuda 💪`, dir: 'up' }; }
      if (anyLow || feel === 'duro') {
        s.hardStreak = (s.hardStreak || 0) + 1;
        if (s.hardStreak >= 2 && anyLow) { s.kg = +(s.kg + ex.incKg).toFixed(2); s.hardStreak = 0; return { st: s, msg: `Subimos la ayuda a ${fmtKg(s.kg)} kg para hacerlo con técnica limpia.`, dir: 'down' }; }
        return { st: s, msg: `Mantenemos ${fmtKg(s.kg)} kg de ayuda.` };
      }
      s.hardStreak = 0;
      return { st: s, msg: `Mantén ${fmtKg(s.kg)} kg de ayuda y busca ${hi} reps en todas las series.` };
    }
    if (allTop && feel !== 'duro') {
      s.kg = +(s.kg + (ex.incKg || 2.5)).toFixed(2); s.hardStreak = 0;
      return { st: s, msg: `Próxima vez: ${fmtKg(s.kg)} kg 💪`, dir: 'up' };
    }
    if (anyLow || feel === 'duro') {
      s.hardStreak = (s.hardStreak || 0) + 1;
      if (s.hardStreak >= 2 && anyLow) { s.kg = Math.max(0, +(s.kg - (ex.incKg || 2.5)).toFixed(2)); s.hardStreak = 0; return { st: s, msg: `Bajamos a ${fmtKg(s.kg)} kg para hacerlo con técnica limpia.`, dir: 'down' }; }
      return { st: s, msg: `Mantenemos ${fmtKg(s.kg)} kg.` };
    }
    s.hardStreak = 0;
    return { st: s, msg: `Mantén ${fmtKg(s.kg)} kg y busca ${hi} reps en todas las series.` };
  }
  if (ex.kind === 'hold') {
    const ok = work.every(x => (x.hold ?? 0) >= (s.hold ?? 0));
    if (ok && feel === 'facil') {
      const max = ex.maxHold || 40;
      if (s.hold + 5 <= max) { s.hold += 5; return { st: s, msg: `Próxima vez: ${s.hold} s`, dir: 'up' }; }
      if (ex.levels && s.level < ex.levels.length - 1) { s.level++; s.hold = ex.levels[s.level].hold; return { st: s, msg: `¡Subes de nivel! ${ex.levels[s.level].name}`, dir: 'up' }; }
    }
    return { st: s, msg: `Mantenemos ${s.hold} s.` };
  }
  if (ex.kind === 'holdreps') {
    if (feel === 'facil' && ex.levels && s.level < ex.levels.length - 1) {
      s.level++; s.reps = ex.levels[s.level].reps; s.hold = ex.levels[s.level].hold;
      return { st: s, msg: `¡Subes de nivel! ${ex.levels[s.level].name}: ${s.reps} × ${s.hold} s`, dir: 'up' };
    }
    return { st: s, msg: 'Mantenemos. Calidad antes que cantidad.' };
  }
  if (ex.kind === 'carry') {
    if (feel === 'facil') { s.kg = +((s.kg || 0) + (ex.incKg || 2)).toFixed(1); return { st: s, msg: `Próxima vez: ${fmtKg(s.kg)} kg`, dir: 'up' }; }
    return { st: s, msg: `Mantenemos ${fmtKg(s.kg)} kg.` };
  }
  return { st: s, msg: '' };
}

export const fmtKg = v => v == null ? '–' : (Math.round(v * 10) / 10).toString().replace('.', ',');
export const fmtMin = sec => `${Math.round(sec / 60)} min`;
export function fmtClock(sec) { sec = Math.max(0, Math.round(sec)); const m = Math.floor(sec / 60), s = sec % 60; return `${m}:${String(s).padStart(2, '0')}`; }

export function targetText(id, set) {
  const ex = EXERCISES[id];
  const side = ex.perSide ? ' por lado' : '';
  if (ex.kind === 'time') return `${set?.mins || ex.minutes} min`;
  if (ex.kind === 'hold') return `${set.hold} s${side}`;
  if (ex.kind === 'holdreps') return `${set.reps} × ${set.hold} s${side}`;
  if (ex.kind === 'carry') return `${set.hold} s por mano`;
  const r = Array.isArray(ex.reps) ? (ex.reps[0] === ex.reps[1] ? ex.reps[0] : `${ex.reps[0]}-${ex.reps[1]}`) : ex.reps;
  return `${r} reps${side}`;
}

// Secuencia guiada (temporizador con voz) para ejercicios de tiempo
export function guidedSteps(id, set) {
  const ex = EXERCISES[id];
  const sides = ex.perSide || ex.kind === 'carry' ? (ex.sideLabels || ['Lado derecho', 'Lado izquierdo']) : [null];
  const steps = [];
  if (ex.kind === 'time') return [{ label: ex.name, sub: ex.group === 'cardio' ? 'Zona 2: puedes hablar' : 'Ritmo suave', secs: (set?.mins || ex.minutes || 2) * 60, work: true }];
  sides.forEach((side, si) => {
    if (si > 0) steps.push({ label: 'Cambia de lado', sub: side, secs: 5, work: false, say: 'Cambia de lado' });
    if (ex.kind === 'hold' || ex.kind === 'carry') steps.push({ label: side || 'Aguanta', sub: ex.kind === 'carry' ? 'Camina erguido' : 'Aguanta', secs: set.hold, work: true, say: si === 0 ? 'Empezamos' : null });
    if (ex.kind === 'holdreps') {
      for (let r = 1; r <= set.reps; r++) {
        const rl = ex.repLabels?.[(r - 1) % ex.repLabels.length];
        steps.push({ label: `Rep ${r} de ${set.reps}`, sub: rl || side || 'Aguanta arriba', secs: set.hold, work: true, say: rl || (r === 1 ? (side || 'Empezamos') : String(r)) });
        if (r < set.reps) steps.push({ label: 'Baja y respira', sub: side || '', secs: 2, work: false });
      }
    }
  });
  return steps;
}

// Unidad del peso según el ejercicio
export const kgUnit = ex => ex.assist ? 'kg ayuda' : ex.perHand ? 'kg c/u' : 'kg';
