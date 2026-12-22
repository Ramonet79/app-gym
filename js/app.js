import { EXERCISES, GROUPS, ALTERNATIVES, SLOT_OF, optionsFor, ZONES, zoneOf, setZoneOverrides, TECHNOGYM, AREAS, areasOf } from './exercises.js';
import * as LB from './library.js';
import * as G from './gym.js';
import { artSVG, animate, stopAnim } from './art.js';
import * as P from './program.js';
import * as C from './coach.js';
import * as M from './monitor.js';
import { S, save, uid, enqueue, initCloud, cloud, onCloud, user, sync, signIn, signUp, signOut, resetPassword, updatePassword, hasCloud } from './store.js';

const app = document.getElementById('app');
const ui = { tab: 'hoy', sheet: null, ex: null, inSession: !!S.active, summary: null, chartEx: 'press_pecho', toast: null, busy: false, q: '', libArea: 'all', gen: null };
// Rutina a medida: lo elegido en la biblioteca se guarda en el móvil (no hace falta subirlo)
const LS = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } } };
ui.pick = LS.get('gymapp.pick', []).filter(id => EXERCISES[id]);
ui.libZone = LS.get('gymapp.libZone', 'maquinas');
const savePick = () => LS.set('gymapp.pick', ui.pick);
S.dayType = S.dayType || {};
S.checkins = S.checkins || {};
setZoneOverrides(S.prefs.zones);
G.setGym(S.prefs.gym);

// ───────── utilidades ─────────
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const dfLong = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const dfShort = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtDate = iso => cap(dfShort.format(P.parseISO(iso)));
const sessionsOn = d => Object.values(S.sessions).filter(s => s.date === d && s.status === 'done');
const icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-6M2 20h20"/>',
  dumbbell: '<path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.1 9.2 4.5 4.5 0 0 0 7 18z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  bike: '<circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17l4-8h5l3 8M10 9l-1.5-3H6M15 9l-2 8"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  warn: '<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  shuffle: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  pullup: '<path d="M3 4h18M8 4v5M16 4v5M8 9l4 3 4-3M12 12v4M9 21l3-5 3 5"/><circle cx="12" cy="8" r="0" />',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
};

function toast(msg, kind = '') {
  ui.toast = { msg, kind, id: Date.now() };
  const id = ui.toast.id;
  render();
  setTimeout(() => { if (ui.toast?.id === id) { ui.toast = null; render(); } }, 2600);
}

// ───────── audio, voz, pantalla encendida ─────────
// En iPhone, una web que activa audio se convierte en "reproductor" y para la música de fondo.
// Con la sesión de audio en modo 'ambient' los pitidos se MEZCLAN con tu música (iOS 16.4+).
// La voz del sistema sí puede pausar la música, así que con "Escucho música" se cambia por pitidos.
const musicMode = () => S.prefs.music !== false;
function setAudioSession() { try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { /* no soportado */ } }
setAudioSession();
let ac = null;
function unlockAudio() {
  setAudioSession();
  if (S.prefs.sound) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { /* sin audio */ } }
  if (S.prefs.voice && !musicMode()) { try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(''); speechSynthesis.speak(u); } } catch (e) { /* sin voz */ } }
}
// Al salir de la sesión se libera el audio para no retener la sesión de sonido del móvil
function releaseAudio() { try { ac?.close(); } catch (e) { /* nada */ } ac = null; try { window.speechSynthesis?.cancel(); } catch (e) { /* nada */ } }
function beep(freq = 880, dur = 0.15, vol = 0.35) {
  if (!S.prefs.sound || !ac) return;
  try {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.03);
  } catch (e) { /* sin audio */ }
}
function say(text) {
  if (!text) return;
  if (musicMode()) { beep(740, 0.12); setTimeout(() => beep(990, 0.12), 150); return; } // pitido doble en vez de voz
  if (!S.prefs.voice || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'es-ES'; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) { /* sin voz */ }
}
let wakeLock = null;
async function acquireWake() { try { if (navigator.wakeLock && S.active) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { /* no soportado */ } }
function releaseWake() { try { wakeLock?.release(); } catch (e) { /* nada */ } wakeLock = null; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.active && ui.inSession) acquireWake(); });

// ───────── lógica de día ─────────
// Sin calendario fijo: cada mañana eliges y el entrenador (coach.js) recomienda y ajusta según el histórico.
function todayInfo() {
  const now = new Date(), d = P.todayISO();
  const plan = C.planToday({ sessions: S.sessions, profile: S.profile, prefs: S.prefs, today: d, checkin: M.latestCheckin(S, d) });
  const legacy = S.dayType[d] === 'calistenia'; // elección guardada con la versión anterior
  const picked = legacy ? 'K' : S.dayTpl?.date === d && P.TEMPLATES[S.dayTpl.tpl] ? S.dayTpl.tpl : null;
  return { d, now, plan, phase: plan.phase, tpl: picked || plan.tpl, picked, choice: legacy ? 'fuerza' : S.dayType[d] || null, done: sessionsOn(d) };
}
// ───────── tiempo disponible ─────────
const pad2 = n => String(n).padStart(2, '0');
const hhmm = d => `${d.getHours()}:${pad2(d.getMinutes())}`;
function defaultUntil() { const d = new Date(Date.now() + 45 * 6e4); d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
function untilDate(v) { const [h, m] = (v || '').split(':').map(Number); const d = new Date(); d.setHours(h || 0, m || 0, 0, 0); return d; }
function budget() {
  const mode = S.prefs.timeMode || 'dur';
  if (mode === 'until') {
    let u = S.prefs.until;
    if (!u || untilDate(u) - Date.now() < 15 * 6e4) u = defaultUntil();
    const min = Math.max(15, Math.min(120, Math.floor((untilDate(u) - Date.now()) / 6e4)));
    return { mode, min, until: u };
  }
  return { mode, min: S.prefs.budgetMin || P.MAX_MIN };
}
const fmtDur = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + pad2(m % 60) : ''}` : `${m} min`;

const REC_LABEL = { fuerza: 'Fuerza', spinning: 'Spinning', movilidad: 'Movilidad y core', descanso: 'Descanso' };
function nextPlanned() {
  const gd = C.gymDaysOf(S.prefs);
  for (let i = 1; i <= 7; i++) {
    const d = new Date(); d.setDate(d.getDate() + i);
    if (!gd.includes(d.getDay())) continue;
    const p = C.planToday({ sessions: S.sessions, profile: S.profile, prefs: S.prefs, today: P.iso(d) });
    return { date: d, type: p.rec, tpl: p.tpl };
  }
  return null;
}
const plannedLabel = nx => nx.type === 'fuerza' ? P.TEMPLATES[nx.tpl].name : REC_LABEL[nx.type];

// ───────── render ─────────
function render() {
  stopAnim();
  setZoneOverrides(S.prefs.zones); // por si llegan cambios desde la nube
  G.setGym(S.prefs.gym);
  let html;
  if (cloud.recovery) html = viewRecovery();
  else if (!S.profile) html = viewOnboarding();
  else if (ui.summary) html = viewSummary();
  else if (S.active && ui.inSession) html = viewRunner();
  else if (ui.ex) html = viewExercise(ui.ex);
  else if (ui.gymCfg) html = viewGym();
  else html = shell();
  app.innerHTML = html + (ui.sheet ? viewSheet() : '') + (ui.toast ? `<div class="toast ${ui.toast.kind}" role="status">${ui.toast.msg}</div>` : '');
  const chip = app.querySelector('.achip.on'); // que se vea la zona del cuerpo elegida
  if (chip) chip.parentElement.scrollLeft = chip.offsetLeft - chip.parentElement.clientWidth / 2 + chip.offsetWidth / 2;
  const a = app.querySelector('[data-anim]');
  if (a && !ui.sheet) animate(a.querySelector('svg'), EXERCISES[a.dataset.anim].art, { slow: !!ui.slow });
  document.body.classList.toggle('lock', !!ui.sheet);
}

function syncPill() {
  if (!hasCloud()) return '';
  const st = !user ? 'local' : cloud.status;
  const label = { local: 'Solo en el móvil', syncing: 'Sincronizando…', ok: 'Guardado en la nube', pending: 'Pendiente de subir', offline: 'Sin conexión', error: 'Error al sincronizar' }[st] || '';
  return `<button class="pill sync-${st}" data-a="${user ? 'syncNow' : 'goProfile'}">${icon('cloud')}<span>${label}</span></button>`;
}

function shell() {
  const tabs = [['hoy', 'Hoy', 'home'], ['hist', 'Progreso', 'chart'], ['lib', 'Ejercicios', 'dumbbell'], ['perfil', 'Perfil', 'user']];
  const body = ui.tab === 'hist' ? viewHistory() : ui.tab === 'lib' ? viewLibrary() : ui.tab === 'perfil' ? viewProfile() : viewToday();
  return `<main class="page">${body}</main>
  <nav class="tabbar">${tabs.map(([k, l, i]) => `<button class="${ui.tab === k ? 'on' : ''}" data-a="tab" data-t="${k}">${icon(i)}<span>${l}</span></button>`).join('')}</nav>`;
}

// ───────── HOY ─────────
function viewToday() {
  const T = todayInfo();
  const hour = T.now.getHours();
  const hello = hour < 13 ? 'Buenos días' : hour < 20 ? 'Buenas tardes' : 'Buenas noches';
  const proj = C.projectWeek({ sessions: S.sessions, profile: S.profile, prefs: S.prefs, today: T.d, todayChoice: T.choice, todayTpl: T.picked });
  const strip = P.weekDates().map(d => {
    const iso = P.iso(d), done = sessionsOn(iso).filter(s => s.type !== 'core');
    const isToday = iso === T.d, past = iso < T.d;
    let t, ok = false;
    if (done.length) { ok = true; t = done.some(s => s.type === 'fuerza') ? 'fuerza' : done.some(s => s.type === 'spinning') ? 'spinning' : 'movilidad'; }
    else t = past ? 'none' : proj[iso] || 'descanso';
    const lbl = { fuerza: 'F', spinning: 'S', movilidad: 'M' }[t] || '·';
    return `<div class="day ${isToday ? 'today' : ''} ${ok ? 'ok' : ''} ${!ok && !past ? 'plan' : ''} t-${t}"><span>${P.DAY_SHORT[d.getDay()]}</span><b>${ok ? icon('check') : lbl}</b></div>`;
  }).join('');
  const W = T.plan.week, TG = T.plan.targets;
  return `
  <header class="top">
    <div><p class="muted">${cap(dfLong.format(T.now))}</p><h1>${hello}, ${esc(S.profile.name || '')}</h1></div>
    ${syncPill()}
  </header>
  <section class="phase-card">
    <div class="phase-row"><span class="chip ph-${T.phase.key}">Semana ${T.phase.week} · ${T.phase.name}</span><span class="muted small">Fuerza <b class="${W.fuerza >= TG.fuerza ? 'met' : ''}">${W.fuerza}/${TG.fuerza}</b> · Spinning <b class="${W.spinning >= TG.spinning ? 'met' : ''}">${W.spinning}/${TG.spinning}</b></span></div>
    <div class="strip">${strip}</div>
    <p class="strip-legend">${icon('check')} hecho · letra tenue = previsión si sigues mis recomendaciones</p>
  </section>
  ${S.active ? '' : checkinCard()}
  ${S.active ? resumeCard() : todayCard(T)}
  ${S.active ? '' : reviewCard(T)}
  ${notesCards()}
  ${lastWins()}
  `;
}

function resumeCard() {
  const A = S.active;
  const done = A.items.filter(i => i.status !== 'todo').length;
  return `<section class="hero t-fuerza">
    <p class="eyebrow">Sesión en curso</p>
    <h2>${P.TEMPLATES[A.template]?.name || 'Sesión'}</h2>
    <p class="muted">${done} de ${A.items.length} ejercicios hechos</p>
    <button class="btn primary xl" data-a="resume">${icon('play')} Continuar</button>
  </section>`;
}

function todayCard(T) {
  const doneToday = T.done;
  if (doneToday.length && !ui.another) {
    const s = doneToday.at(-1);
    const nx = nextPlanned();
    return `<section class="hero done">
      <p class="eyebrow">${icon('check')} Hecho hoy</p>
      <h2>${s.type === 'spinning' ? 'Spinning' : P.TEMPLATES[s.template]?.name || cap(s.type)}</h2>
      <p class="muted">${s.durationMin ? Math.round(s.durationMin) + ' min' : ''}${s.painAfter != null ? ` · Espalda al terminar: ${s.painAfter}/10` : ''}</p>
      ${s.type === 'spinning' && !doneToday.some(x => x.type === 'core') ? `<button class="btn core" data-a="startCore">${icon('spark')} Core exprés (6 min)</button>` : ''}
      ${nx ? `<p class="next-line">Próximo día de gimnasio (${P.DAY_NAMES[nx.date.getDay()].toLowerCase()}): <b>${plannedLabel(nx)}</b></p>` : ''}
      <button class="btn ghost" data-a="another">Hacer otra cosa hoy</button>
    </section>`;
  }
  const c = T.choice;
  if (!c) return choiceCard(T);
  if (c === 'fuerza' || c === 'movilidad') return strengthCard(T, c);
  if (c === 'spinning') return spinCard(T);
  return `<section class="hero t-rest">
    <p class="eyebrow">${icon('moon')} Descanso</p>
    <h2>Hoy toca recuperar</h2>
    <ul class="tips"><li>Camina 20-30 minutos: el disco se nutre con movimiento suave</li><li>No estés más de 45 min seguidos sentado: levántate y muévete</li><li>Si te apetece: bird-dog y curl-up en casa (5 min)</li></ul>
    <button class="btn ghost" data-a="choose" data-v="">Cambiar: sí voy al gimnasio</button>
  </section>`;
}

function checkinCard() {
  const due = M.checkinDue(S);
  if (!due || S.prefs.ciLater === P.todayISO()) return '';
  const m = due === 'month';
  return `<section class="card ci-card">
    <p class="eyebrow">${icon('spark')} ${m ? 'Revisión de 4 semanas' : 'Revisión semanal'}</p>
    <h3>${m ? '¿Cómo vas este mes?' : '¿Cómo vas esta semana?'}</h3>
    <p class="small muted">${m ? '2 minutos. Preparo tu informe del mes y reviso si el programa necesita cambios.' : '1 minuto: espalda, energía, sueño y agujetas. Con esto ajusto la carga.'}</p>
    <div class="row2"><button class="btn primary" data-a="ciOpen" data-v="${due}">Responder</button><button class="btn ghost" data-a="ciLater">Luego</button></div>
  </section>`;
}

function reviewCard(T) {
  const rv = M.programReview(S, { phase: T.phase, targets: T.plan.targets });
  if (!rv.length) return '';
  const warn = rv.some(r => r.level === 'warn');
  return `<section class="card note ${warn ? 'k-warning' : 'k-plan'} review">
    <p class="eyebrow">${icon(warn ? 'warn' : 'up')} ${warn ? 'Atención' : 'Tu programa está listo para evolucionar'}</p>
    ${rv.map(r => `<div class="rv"><b>${r.title}</b><p>${r.text}</p></div>`).join('')}
    <p class="small muted">Esto lo actualizo yo: copia la petición y pégamela en una conversación con Claude. Leeré tu histórico y adaptaré fases, sesiones o máquinas.</p>
    <button class="btn primary" data-a="reviewCopy">${icon('copy')} Copiar petición para Claude</button>
    <button class="btn ghost sm" data-a="reviewSnooze">Ya se lo he pedido (ocultar 14 días)</button>
  </section>`;
}

function coachPanel() {
  const T = todayInfo();
  const adh = M.adherence(S, T.plan.targets);
  const sets7 = M.weeklySets(S);
  const trends = M.strengthTrends(S).slice(0, 8);
  const back = M.backTrend(S);
  const rpe = M.rpeTrend(S);
  const ci = M.latestCheckin(S, P.todayISO(), 14);
  const ready = M.readiness(ci);
  const f1 = v => v == null ? '–' : (Math.round(v * 10) / 10).toString().replace('.', ',');
  const bars = Object.entries(M.MUSCLE_GROUPS).map(([k, g]) => {
    const v = sets7[k], [lo, hi] = g.range, max = hi * 1.4;
    const st = v < lo ? 'low' : v > hi ? 'high' : 'ok';
    return `<div class="mg"><span class="mg-n">${g.name}</span>
      <span class="mg-bar"><i class="zone" style="left:${lo / max * 100}%;width:${(hi - lo) / max * 100}%"></i><i class="val ${st}" style="width:${Math.min(100, v / max * 100)}%"></i></span>
      <b class="mg-v ${st}">${f1(v)}</b></div>`;
  }).join('');
  const backArrow = back.recent == null || back.prev == null ? '' : back.recent > back.prev + 0.4 ? ' ↑' : back.recent < back.prev - 0.4 ? ' ↓' : ' =';
  return `<section class="card panel">
    <p class="eyebrow">${icon('chart')} Panel del entrenador</p>
    <div class="tiles four">
      <div class="tile"><b>${adh.pct ?? '–'}${adh.pct != null ? '%' : ''}</b><span>constancia 4 sem</span></div>
      <div class="tile"><b>${ready ?? '–'}</b><span>disponibilidad</span></div>
      <div class="tile"><b>${f1(back.recent)}${backArrow}</b><span>espalda (2 sem)</span></div>
      <div class="tile"><b>${f1(rpe)}</b><span>esfuerzo medio</span></div>
    </div>
    <div class="wk-adh">${adh.weeks.map(w => `<div><i style="height:${Math.min(100, w.fuerza / T.plan.targets.fuerza * 100)}%"></i><small>${w.fuerza}/${T.plan.targets.fuerza}</small></div>`).join('')}</div>
    <p class="small muted center">Sesiones de fuerza en las 4 últimas semanas completas</p>
    <h4 class="pn-h">Series efectivas por grupo · últimos 7 días</h4>
    <div class="mgs">${bars}</div>
    <p class="small muted">La franja marca el rango recomendado para tu nivel. Por debajo: falta estímulo. Por encima: cuidado con la recuperación.</p>
    <h4 class="pn-h">Fuerza estimada (1RM) · último mes</h4>
    ${trends.length ? `<div class="trends">${trends.map(t => `<div class="tr"><span>${t.name}</span><b>${t.assist ? P.fmtKg(t.last.kg) + ' kg ayuda' : P.fmtKg(Math.round(t.last.v)) + ' kg'}</b>
      <em class="${t.stalled ? 'st' : t.change > 0.5 ? 'up' : t.change < -0.5 ? 'dn' : ''}">${t.stalled ? 'Estancado' : t.assist ? (t.change > 0 ? '−' + P.fmtKg(t.change) + ' kg' : '=') : (t.change > 0 ? '+' : '') + Math.round(t.change) + ' %'}</em></div>`).join('')}</div>
      <p class="small muted">1RM estimado = el peso que podrías mover una vez, calculado con tus series (fórmula de Epley). Sirve para ver la tendencia; nunca lo pruebes de verdad.</p>`
      : '<p class="small muted">Aparecerá cuando hayas repetido cada ejercicio al menos 2 veces.</p>'}
  </section>`;
}

function choiceCard(T) {
  const p = T.plan;
  const sp = sessionPlan({ ...T, tpl: p.tpl }, 'fuerza');
  const mil = C.planOf(S.prefs) === 'militar';
  const opts = [
    { v: 'fuerza', ic: P.TEMPLATES[p.tpl].military ? 'pullup' : 'dumbbell', title: P.TEMPLATES[p.tpl].name, sub: P.tplOf(p.tpl).subtitle, meta: `${Math.round(sp.est / 60)} min`, tag: p.adj.tag },
    { v: 'spinning', ic: 'bike', title: 'Spinning', sub: p.spin.title, meta: '45 min', tag: null },
  ];
  const recTxt = { fuerza: mil ? 'calistenia militar' : 'fuerza', spinning: 'spinning', movilidad: 'movilidad y core', descanso: 'descansar' }[p.rec];
  return `<section class="choose">
    <p class="eyebrow">${icon('spark')} ¿Qué haces hoy?</p>
    <h2>Te recomiendo <span class="hl">${recTxt}</span></h2>
    <ul class="reasons">${p.why.map(w => `<li>${w}</li>`).join('')}</ul>
    <div class="choices">${opts.map(o => `<button class="choice c-${o.v} ${p.rec === o.v ? 'rec' : ''}" data-a="choose" data-v="${o.v}">
      ${p.rec === o.v ? '<span class="badge">Recomendado</span>' : ''}
      ${icon(o.ic)}<b>${o.title}</b><small>${o.sub}</small><span class="meta">${o.meta}${o.tag ? ` · <em>${o.tag}</em>` : ''}</span>
    </button>`).join('')}</div>
    <div class="choice-alt">
      <button class="btn sm ${p.rec === 'movilidad' ? 'rec' : ''}" data-a="choose" data-v="movilidad">${icon('spark')} Movilidad</button>
      <button class="btn sm ${p.rec === 'descanso' ? 'rec' : ''}" data-a="choose" data-v="descanso">${icon('moon')} Descanso</button>
    </div>
    <button class="btn ghost pick-own" data-a="chooseTpl" data-v="${mil ? P.nextStrengthTemplate(S.sessions) : P.nextMilitary(S.sessions)}">${icon(mil ? 'dumbbell' : 'pullup')} ${mil ? 'Hoy prefiero máquinas' : 'Hoy prefiero calistenia militar'}</button>
    <button class="btn ghost pick-own" data-a="tab" data-t="lib">${icon('list')} ${ui.pick.length ? `Mi rutina a medida (${ui.pick.length})` : 'Prefiero elegir yo los ejercicios'}</button>
  </section>`;
}

function sessionPlan(T, kind) {
  const tpl = kind === 'movilidad' ? 'M' : T.tpl;
  const plan = P.buildSession(tpl, { phase: T.phase, settings: S.settings, mode: 'normal', adj: kind === 'fuerza' ? T.plan.adj : null, budgetMin: budget().min });
  return { tpl, plan, est: P.estimateTotal(plan.items) };
}

// Lugar de un ejercicio = planta (si la has indicado en Mi gimnasio) + zona
const placeKey = id => (G.floorOf(id) || '') + '|' + zoneOf(id);
const placeShort = id => { const f = G.floorOf(id); return (f ? G.FLOORS[f].short + ' · ' : '') + ZONES[zoneOf(id)].short; };
const placeName = id => { const f = G.floorOf(id); return (f ? G.FLOORS[f].name + ' · ' : '') + ZONES[zoneOf(id)].name; };
// Ruta por lugares de una lista de ejercicios: [{z, f, items}]
function zoneRuns(items) {
  const runs = [];
  for (const it of items) { const k = placeKey(it.id); if (!runs.length || runs.at(-1).k !== k) runs.push({ k, z: zoneOf(it.id), f: G.floorOf(it.id), id: it.id, items: [] }); runs.at(-1).items.push(it); }
  return runs;
}
const zoneRoute = items => `<div class="zroute">${zoneRuns(items).map(r => `<span class="zr z-${r.z}">${placeShort(r.id)}</span>`).join('<i>→</i>')}</div>`;

function timeBox(est = 0, T = null, custom = false) {
  const b = budget();
  const spare = Math.round(b.min - est / 60);
  return `<div class="timebox">
    <div class="tb-tabs"><button class="${b.mode === 'dur' ? 'on' : ''}" data-a="tmode" data-v="dur">${icon('clock')} Tengo…</button><button class="${b.mode === 'until' ? 'on' : ''}" data-a="tmode" data-v="until">${icon('clock')} Hasta las…</button></div>
    ${b.mode === 'dur'
      ? `<div class="tb-dur"><b data-budget-label>${fmtDur(b.min)}</b><input type="range" min="30" max="90" step="5" value="${b.min}" data-live="budget" aria-label="Tiempo disponible"><div class="tb-scale"><span>30'</span><span>45'</span><span>1 h</span><span>1:15</span><span>1:30</span></div></div>`
      : `<div class="tb-until"><input type="time" value="${b.until}" data-live="until" aria-label="Hora de salida"><span>${fmtDur(b.min)} desde ahora</span></div>`}
    ${custom === 'spin' ? '<p class="small muted">Si vas por libre, reparto así tu tiempo. En clase dirigida (45 min), sigue sus bloques con tus pulsaciones.</p>' : custom ? `<p class="small muted">Durante la sesión recalculo según tu ritmo real: si vas justo, quito series; nunca añado ejercicios que no hayas elegido.</p>${spare >= 8 ? `<p class="small tb-spare">Te sobran ${spare}': puedes añadir más ejercicios.</p>` : ''}` : `<p class="small muted">${P.TEMPLATES[T?.tpl]?.military && T.choice === 'fuerza' ? 'El tiempo decide las rondas: con menos, rondas de menos; con más, rondas extra, otro circuito y marcha en cinta.' : b.min < 45 ? 'Menos tiempo: quito series y complementarios; lo principal y el core se mantienen.' : b.min > 45 ? 'Más tiempo: series extra en los principales, complementarios y cardio suave al final.' : 'Sesión estándar.'} Durante la sesión recalculo según tu ritmo real.</p>
    ${spare >= 8 ? `<p class="small tb-spare">Te sobran ${spare}'. ${T?.phase?.key === 'adapt' || T?.phase?.key === 'deload' || T?.plan?.adj?.hold ? `En ${T?.plan?.adj?.hold ? 'una sesión ajustada' : 'fase de ' + T.phase.name.toLowerCase()} no conviene más volumen de fuerza:` : 'Ya está al máximo de volumen útil:'} úsalos para caminar o movilidad.</p>` : ''}`}
  </div>`;
}

// Cambiar de sesión sin salir de la tarjeta: los 3 días militares, la clásica, las máquinas o el test
function tplPicker(T) {
  const opts = [...P.MILITARY, 'KT', P.nextStrengthTemplate(S.sessions)];
  const lbl = k => P.MILITARY.includes(k) ? `${P.MILITARY.indexOf(k) + 1} · ${P.TEMPLATES[k].short}` : 'ABC'.includes(k) ? 'Máquinas ' + k : P.TEMPLATES[k].short;
  const due = P.testDue(S.sessions, T.d);
  return `<div class="chips scroll tpl-pick">${opts.map(k => `<button class="achip ${T.tpl === k ? 'on' : ''}" data-a="chooseTpl" data-v="${k}">${lbl(k)}${k === T.plan.tpl ? '<i>toca</i>' : ''}</button>`).join('')}</div>
  ${due && T.tpl !== 'KT' && !T.plan.adj.hold ? `<button class="link-btn" data-a="chooseTpl" data-v="KT">${icon('up')} Toca test: mide tus máximos (25 minutos)${P.militaryTests(S.sessions, S.sets).length ? ' y compáralos con el anterior' : ' y tendrás tu punto de partida'}</button>` : ''}`;
}
// Circuitos de la sesión con sus dibujos: qué, cuánto y en qué sitio
function circuitCards(items) {
  const ids = [...new Set(items.filter(i => i.circ).map(i => i.circ.id))];
  return ids.map((id, n) => {
    const m = items.filter(i => i.circ?.id === id), c = m[0].circ, r = Math.max(...m.map(i => i.sets.filter(s => !s.warmup).length));
    return `<div class="circ-card z-${zoneOf(m[0].id)}"><div class="cc-head"><b>${n + 1}. ${c.name}</b><small>${m[0].test ? `descanso ${P.fmtClock(c.rest)}` : `${r} ${r === 1 ? 'ronda' : 'rondas'} · ${c.roundRest} s entre rondas`} · ${placeShort(m[0].id)}</small></div>
      ${m.map(i => `<button class="cc-row" data-a="openEx" data-id="${i.id}"><span class="thumb">${artSVG(EXERCISES[i.id].art, 1)}</span><span><b>${EXERCISES[i.id].name}</b><small>${stationText(i)}</small></span></button>`).join('')}</div>`;
  }).join('');
}
// Lo que toca en cada ronda de una estación (en las escaleras cambia de ronda en ronda)
function stationText(it, s = null) {
  const ex = EXERCISES[it.id], w = it.sets.filter(x => !x.warmup), x = s || w[0], kg = x.kg != null && !ex.bodyweight ? ` · ${P.fmtKg(x.kg)} ${P.kgUnit(ex)}` : '';
  if (it.test) return ex.kind === 'hold' ? 'aguanta todo lo que puedas (máx. 90 s)' : 'máximas repeticiones' + kg;
  if (ex.kind === 'reps' && x.target) return (s ? `${x.target} reps` : `${w.map(y => y.target).join(' · ')} reps`) + kg;
  return P.targetText(it.id, x) + kg;
}

function strengthCard(T, kind) {
  const { tpl, plan, est } = sessionPlan(T, kind);
  const t = P.tplOf(tpl);
  const blocks = [...new Set(plan.items.map(i => i.g))].map(g => ({ g })).map(b => {
    const its = plan.items.filter(i => i.g === b.g);
    return { g: b.g, sec: its.reduce((a, i) => a + P.estimateItem(i), 0) };
  }).filter(b => b.sec > 0);
  const notes = [];
  if (t.test) notes.push('Máximas repeticiones con técnica limpia, 3 minutos de descanso entre pruebas. Para en cuanto la cadera se hunda: esa ya no cuenta.');
  else if (t.military) notes.push('Todo con tu peso: solo necesitas una esterilla y un poste o columna fija para los remos y el curl. Ninguna máquina.');
  if (t.military && !t.test) notes.push(t.circuits.some(c => c.ladder) ? 'Haces una ronda completa, descansas y repites. En las <b>escaleras</b> las repeticiones suben en cada ronda: la app te dice cuántas tocan.' : 'Haces una ronda completa, descansas y repites. La app te va diciendo estación, ronda y descanso.');
  if (tpl === 'K') notes.push('Tu peso, sin cargar la columna: dominadas y fondos con ayuda en la máquina, remo y flexiones en la barra del Smith, y core al final. Progresas quitando kilos de ayuda o bajando la barra un agujero cuando completes todas las series.');
  if (kind === 'fuerza') {
    if (T.plan.adj.note) notes.push(T.plan.adj.note);
    if (T.phase.key !== 'build') notes.push(`<b>${T.phase.name}.</b> ${T.phase.info}`);
    if (!t.military && T.phase.block > 0 && T.phase.week === 3 + 6 * T.phase.block) notes.push(`<b>Bloque nuevo.</b> ${T.phase.block % 2 === 0 ? 'Cambian los ejercicios principales y los accesorios' : 'Cambian los accesorios'} para seguir progresando. Los primeros días, pesos prudentes hasta calibrar.`);
  } else notes.push('Movilidad, core McGill y glúteo, sin carga para la columna. Para días con la espalda cargada o cuando no toca fuerza.');
  return `<section class="hero t-fuerza ${kind === 'movilidad' ? 't-mob' : ''}">
    <p class="eyebrow">Hoy · ${kind === 'movilidad' ? 'Movilidad' : t.military ? 'Militar' : 'Fuerza'}${kind !== 'movilidad' && T.plan.adj.tag ? ` · <span class="tag">${T.plan.adj.tag}</span>` : ''}</p>
    <h2>${t.name}</h2>
    <p class="muted">${t.subtitle}</p>
    ${notes.length ? `<div class="adj">${notes.map(n => `<p>${n}</p>`).join('')}</div>` : ''}
    ${kind === 'fuerza' ? tplPicker(T) : ''}
    <div class="timeline">${blocks.map(b => `<i style="flex:${b.sec};--c:${GROUPS[b.g].color}"></i>`).join('')}</div>
    <div class="tl-legend">${blocks.map(b => `<span style="--c:${GROUPS[b.g].color}"><i></i>${GROUPS[b.g].short} ${Math.round(b.sec / 60)}'</span>`).join('')}</div>
    ${timeBox(est, T)}
    <button class="btn primary xl" data-a="sheet" data-s="pain">${icon('play')} Empezar · ${Math.round(est / 60)}' · fin ${hhmm(new Date(Date.now() + est * 1000))}</button>
    <p class="small muted zr-lbl">${icon('pin')} Recorrido por zonas del gimnasio</p>
    ${zoneRoute(plan.items)}
    ${G.floorsInUse().length ? '' : `<button class="link-btn" data-a="gymOpen">${icon('pin')} Dime en qué planta está cada máquina y ordeno la ruta por plantas</button>`}
    ${t.military ? circuitCards(plan.items) : ''}
    <details class="preview"><summary>Ver los ${plan.items.length} ejercicios</summary>
      <ol>${zoneRuns(plan.items).map(r => `<li class="zone-h z-${r.z}">${placeName(r.id)}</li>` + r.items.map(i => `<li style="--c:${GROUPS[i.g].color}"><b>${EXERCISES[i.id].name}</b><span>${setsSummary(i)}</span></li>`).join('')).join('')}</ol>
    </details>
    <button class="btn ghost" data-a="choose" data-v="">Cambiar: elegir otra cosa</button>
  </section>`;
}

// Reparto de la sesión de bici según el tiempo disponible (si vas por libre; en clase mandan sus tiempos)
function spinSteps(min, sp) {
  const core = min >= 51 ? 6 : 0, ride = min - core, warm = ride >= 45 ? 8 : 5, cool = 5, main = ride - warm - cool;
  const out = [[warm, 'Calentamiento: sube poco a poco la resistencia']];
  if (sp.kind === 'intenso') { const n = Math.min(8, Math.max(3, Math.floor((main * 0.7) / 4))), rest = main - n * 4; out.push([n * 4, `${n} intervalos de 2' fuertes (7-8 de 10) + 2' suaves, sentado`]); if (rest > 0) out.push([rest, 'Rodaje en zona 2: debes poder hablar']); }
  else out.push([main, 'Rodaje continuo en zona 2: debes poder hablar']);
  out.push([cool, 'Vuelta a la calma, sin resistencia']);
  if (core) out.push([core, 'Core exprés al bajar de la bici (bird-dog, curl-up y plancha lateral)']);
  return out;
}

function spinCard(T) {
  const sp = T.plan.spin;
  return `<section class="hero t-spin">
    <p class="eyebrow">Hoy · Spinning ${fmtDur(budget().min)}</p>
    <h2>${sp.title}</h2>
    <p class="muted">${sp.why}</p>
    <div class="zone"><div><b>${sp.zone}</b><small>pulsaciones (FC máx ≈ ${sp.fcmax})</small></div><div><b>${sp.rpe}</b><small>esfuerzo percibido</small></div></div>
    <div class="art-wrap small" data-anim="spinning">${artSVG(EXERCISES.spinning.art)}</div>
    ${timeBox(0, null, 'spin')}
    <ol class="spin-steps">${spinSteps(budget().min, sp).map(([m, t]) => `<li><b>${m}'</b><span>${t}</span></li>`).join('')}</ol>
    <ul class="tips">${sp.tips.concat(EXERCISES.spinning.setup.slice(0, 2)).map(t => `<li>${t}</li>`).join('')}</ul>
    <button class="btn primary xl" data-a="spinSheet">${icon('check')} He hecho spinning</button>
    <p class="muted small center">Después: core exprés de 6 minutos. El multífido mejora con estímulo casi diario.</p>
    <button class="btn ghost" data-a="choose" data-v="">Cambiar: elegir otra cosa</button>
  </section>`;
}

function setsSummary(it) {
  const ex = EXERCISES[it.id];
  const work = it.sets.filter(s => !s.warmup);
  if (ex.kind === 'time') return `${work[0]?.mins || ex.minutes} min`;
  const s = work[0];
  if (it.test || (it.circ?.ladder && s?.target)) return stationText(it);
  if (!s) return '';
  const t = P.targetText(it.id, s);
  return `${work.length} × ${t}${s.kg != null && !ex.bodyweight ? ' · ' + P.fmtKg(s.kg) + ' ' + P.kgUnit(ex) : ''}`;
}

function notesCards() {
  const notes = S.notes.filter(n => n.active && !n.readAt);
  const intro = !Object.keys(S.sessions).length ? [{ id: 'intro', kind: 'plan', title: 'Cómo funciona tu plan', body: 'Cada mañana eliges fuerza o spinning y te digo qué conviene más según lo que llevas de semana. Objetivo: 3 de calistenia militar (fuerza, circuito y resistencia en rotación, nunca dos días seguidos) y 2 de spinning. Si prefieres máquinas, cámbialo en Perfil → Tu semana. Si llevas días sin venir, la sesión vuelve con menos peso para que te reenganches sin riesgo. Cada sesión va por zonas para que no vayas y vuelvas: elíptica, 4 minutos de activación lumbar en la esterilla, máquinas, peso libre y, al final, el resto del core en la esterilla. Antes de empezar te pregunto cómo está tu espalda y adapto la sesión.' }] : [];
  return [...intro, ...notes].map(n => `<section class="card note k-${n.kind}">
    <p class="eyebrow">${n.kind === 'warning' ? icon('warn') : icon('spark')} ${n.id === 'intro' ? 'Bienvenido' : 'Nota de tu entrenador'}</p>
    <h3>${esc(n.title)}</h3><p>${esc(n.body || '').replace(/\n/g, '<br>')}</p>
    ${n.id !== 'intro' ? `<button class="btn ghost sm" data-a="readNote" data-id="${n.id}">Entendido</button>` : ''}
  </section>`).join('');
}

function lastWins() {
  const last = Object.values(S.sessions).filter(s => s.status === 'done' && s.summary?.results).sort((a, b) => (b.finishedAt || '').localeCompare(a.finishedAt || ''))[0];
  if (!last) return '';
  const ups = Object.entries(last.summary.results).filter(([, r]) => r.dir === 'up');
  if (!ups.length) return '';
  return `<section class="card wins"><p class="eyebrow">${icon('up')} Lo que sube la próxima vez</p>
    ${ups.map(([id, r]) => `<div class="win"><b>${EXERCISES[id]?.name || id}</b><span>${esc(r.msg)}</span></div>`).join('')}</section>`;
}

// ───────── SESIÓN (pantalla de gimnasio) ─────────
function curSetIdx(it) { return it.sets.findIndex(s => !s.done); }

function viewRunner() {
  const A = S.active;
  const it = A.items[A.idx];
  const ex = EXERCISES[it.id];
  const g = GROUPS[it.g];
  const st = P.getSetting(S.settings, it.id);
  const blockItems = A.items.filter(i => i.g === it.g);
  const segs = A.items.map((i, k) => `<i class="seg s-${i.status} ${k === A.idx ? 'cur' : ''}" style="--c:${GROUPS[i.g].color}"></i>`).join('');
  const k = curSetIdx(it);
  const proj = projection();
  const guided = A.guided && A.guided.item === A.idx;
  return `<div class="runner g-${it.g}" style="--gc:${g.color}">
    <header class="r-top">
      <button class="icon-btn" data-a="sheet" data-s="exit" aria-label="Salir">${icon('x')}</button>
      <div class="r-clock"><b data-clock>${P.fmtClock((Date.now() - Date.parse(A.startedAt)) / 1000)}</b><span>${A.until ? 'hasta las ' + A.until.replace(/^0/, '') : 'de ' + P.fmtClock((A.budgetMin || P.MAX_MIN) * 60)}</span></div>
      <button class="icon-btn" data-a="sheet" data-s="map" aria-label="Lista">${icon('list')}</button>
    </header>
    <div class="segs">${segs}</div>
    ${A.mode !== 'normal' ? `<div class="mode-banner">${icon('warn')} ${A.mode === 'suave' ? 'Sesión suave: menos peso y series' : 'Día de protección: solo movilidad y core suave'}</div>` : ''}
    ${proj.over > 60 ? `<button class="mode-banner warn" data-a="express">${icon('clock')} A este ritmo acabas en ${Math.round(proj.total / 60)}' (tienes ${Math.round(proj.budgetSec / 60)}'). Toca para ajustar ya</button>` : proj.pace !== 1 ? `<div class="mode-banner info">${icon('clock')} Tu ritmo: ${proj.pace > 1 ? '+' : ''}${Math.round((proj.pace - 1) * 100)} % sobre lo previsto · acabas ≈ ${hhmm(new Date(Date.now() + proj.remaining * 1000))}</div>` : ''}
    <div class="r-body">
      <div class="r-head">
        <span class="block-chip">${it.circ ? it.circ.name : `${g.name} · ${blockItems.indexOf(it) + 1}/${blockItems.length}`}</span>
        <span class="zone-chip z-${zoneOf(it.id)}">${icon('pin')} ${placeShort(it.id)}</span>
        ${ex.levels ? `<span class="lvl">Nivel ${st.level + 1}: ${ex.levels[st.level].name}</span>` : ''}
      </div>
      ${zoneChange(A, it)}
      ${circuitBar(A, it)}
      <div class="art-wrap" data-anim="${it.id}" data-a="slowmo">${artSVG(ex.art, 0, 'big')}${slowBadge(ex)}</div>
      <h1 class="ex-name">${ex.name}</h1>
      ${whereBox(it.id)}
      <button class="mynote ${st.note ? '' : 'empty'}" data-a="sheet" data-s="note" data-id="${it.id}">${icon('gear')} ${st.note ? 'Mi ajuste: ' + esc(st.note) : 'Apunta tu ajuste (asiento, altura, agarre…)'}</button>
      ${guided ? guidedPanel(it) : setsPanel(it, ex, k)}
      <details class="tech" ${A.techOpen ? 'open' : ''}><summary data-a="techToggle">Técnica y seguridad</summary>
        <div class="tech-body">
          <h4>Colócate</h4><ul>${ex.setup.map(x => `<li>${x}</li>`).join('')}</ul>
          <h4>Mientras lo haces</h4><ul class="ok">${ex.cues.map(x => `<li>${x}</li>`).join('')}</ul>
          <h4>Evita (protege tu zona lumbar)</h4><ul class="no">${ex.avoid.map(x => `<li>${x}</li>`).join('')}</ul>
          <p class="why">${ex.why}</p>
        </div>
      </details>
      <div class="r-actions">
        <button class="btn ghost" data-a="sheet" data-s="swap">Ocupada / cambiar</button>
        <button class="btn ghost" data-a="skipEx">Saltar</button>
      </div>
    </div>
    ${A.rest ? restPanel(it) : ''}
  </div>`;
}

// Dónde estás dentro del circuito: ronda y estaciones
function circuitBar(A, it) {
  if (!it.circ) return '';
  const m = A.items.filter(x => x.circ?.id === it.circ.id && x.status !== 'skipped');
  const done = x => x.sets.filter(s => !s.warmup && s.done).length;
  const total = Math.max(...m.map(x => x.sets.filter(s => !s.warmup).length)), round = Math.min(total, done(it) + 1);
  return `<div class="circ-bar"><div class="cb-top"><b>${it.test ? 'Prueba ' + (m.indexOf(it) + 1) : 'Ronda ' + round}<small> de ${it.test ? m.length : total}</small></b>${it.test ? '' : `<span>${[...Array(total)].map((_, i) => `<i class="${i + 1 < round ? 'ok' : i + 1 === round ? 'cur' : ''}"></i>`).join('')}</span>`}</div>
    <div class="cb-st">${m.map(x => `<span class="${x === it ? 'cur' : done(x) >= (it.test ? 1 : round) ? 'ok' : ''}">${artSVG(EXERCISES[x.id].art, 1)}<small>${EXERCISES[x.id].name.replace(/ (asistid[oa]s?|en Smith|en la barra|con tu peso.*|con palmas.*|arriba de.*)/g, '')}</small></span>`).join('')}</div></div>`;
}

function setsPanel(it, ex, k) {
  const timed = ['hold', 'holdreps', 'time', 'carry'].includes(ex.kind);
  const rows = it.sets.map((s, i) => {
    const cur = i === k;
    const label = s.warmup ? 'Aprox.' : ex.kind === 'time' ? 'Tiempo' : it.test ? 'Máximo' : `${it.circ ? 'Ronda' : 'Serie'} ${it.sets.filter((x, j) => !x.warmup && j <= i).length}`;
    let mid = '';
    if (ex.kind === 'reps') {
      mid = `${ex.bodyweight ? '' : stepper('kg', i, P.fmtKg(s.kg), P.kgUnit(ex), s.done)}${stepper('reps', i, s.reps, ex.perSide ? 'por lado' : 'reps', s.done)}`;
    } else if (ex.kind === 'carry') {
      mid = `${stepper('kg', i, P.fmtKg(s.kg), 'kg', s.done)}<div class="tgt">${s.hold} s/mano</div>`;
    } else {
      mid = `<div class="tgt">${P.targetText(it.id, s)}</div>`;
    }
    const btn = timed && !s.done
      ? `<button class="check play ${cur ? 'cur' : ''}" data-a="startGuided" data-i="${i}" aria-label="Empezar">${icon('play')}</button>`
      : `<button class="check ${s.done ? 'on' : ''}" data-a="toggleSet" data-i="${i}" aria-label="Marcar serie">${icon('check')}</button>`;
    return `<div class="set ${s.done ? 'done' : ''} ${cur ? 'cur' : ''} ${s.warmup ? 'wu' : ''}"><span class="n">${label}</span>${mid}${btn}</div>`;
  }).join('');
  const hint = k >= 0 && it.sets[k].warmup ? '<p class="hint">Serie de aproximación: 50 % del peso, para calentar la articulación.</p>' : '';
  const restTxt = it.rest && !it.circ ? `<span>Descanso ${it.rest} s</span>` : '';
  const testHint = it.test ? `<p class="hint">${ex.kind === 'hold' ? 'Pulsa play y, cuando pierdas la línea, «Terminar serie»: guardo los segundos.' : 'Haz todas las que puedas con técnica limpia y apunta el número con + y −.'}</p>` : '';
  return testHint + `<div class="target"><b>${setsSummary(it)}</b>${restTxt}</div>${hint}<div class="sets">${rows}</div>`;
}

function stepper(field, i, val, unit, disabled) {
  return `<div class="stepper ${disabled ? 'dis' : ''}">
    <button data-a="step" data-f="${field}" data-i="${i}" data-d="-1" ${disabled ? 'disabled' : ''} aria-label="menos">−</button>
    <b>${val ?? '–'}<small>${unit}</small></b>
    <button data-a="step" data-f="${field}" data-i="${i}" data-d="1" ${disabled ? 'disabled' : ''} aria-label="más">+</button>
  </div>`;
}

function guidedPanel(it) {
  const G = S.active.guided;
  const step = G.steps[G.i];
  const rem = G.paused ? G.pausedRem : Math.max(0, (G.stepEnd - Date.now()) / 1000);
  const next = G.steps[G.i + 1];
  return `<div class="guided ${step.work ? 'work' : 'rest'}">
    <div class="ring" style="--p:${1 - rem / step.secs}"><div><b data-g-secs>${Math.ceil(rem)}</b><span>${step.label}</span></div></div>
    <p class="g-sub">${step.sub || ''}</p>
    <p class="muted small">${next ? 'Después: ' + next.label : 'Último tramo'}</p>
    <div class="row2">
      <button class="btn ghost" data-a="gPause">${G.paused ? icon('play') + ' Seguir' : icon('pause') + ' Pausa'}</button>
      <button class="btn" data-a="gStop">Terminar serie</button>
    </div>
  </div>`;
}

function restPanel(it) {
  const R = S.active.rest;
  const rem = Math.max(0, (R.endAt - Date.now()) / 1000);
  const k = curSetIdx(it);
  const nxt = k >= 0 ? it.sets[k] : null;
  const ex = EXERCISES[it.id];
  const enter = !R.seen; R.seen = true;
  return `<div class="rest-panel ${enter ? 'enter' : ''}">
    <div class="ring rest" style="--p:${1 - rem / R.total}"><div><b data-rest>${P.fmtClock(rem)}</b><span>Descansa</span></div></div>
    <div class="rest-info">
      <p class="muted small">Siguiente</p>
      ${it.circ ? `<p class="big-line">${EXERCISES[it.id].name}</p><p class="muted small">${it.test ? '' : `Ronda ${it.sets.filter((x, j) => !x.warmup && j <= k).length} · `}${nxt ? stationText(it, nxt) : ''}</p>` : ''}
      <p class="big-line" ${it.circ ? 'hidden' : ''}>${nxt ? `Serie ${it.sets.filter((x, j) => !x.warmup && j <= k).length}${nxt.kg != null && !ex.bodyweight ? ' · ' + P.fmtKg(nxt.kg) + ' ' + P.kgUnit(ex) : ''}` : 'Siguiente ejercicio'}</p>
      <div class="row3">
        <button class="btn ghost sm" data-a="restAdd" data-d="-15">−15</button>
        <button class="btn primary sm" data-a="restSkip">Listo</button>
        <button class="btn ghost sm" data-a="restAdd" data-d="15">+15</button>
      </div>
    </div>
  </div>`;
}

function projection() {
  const A = S.active;
  const elapsed = (Date.now() - Date.parse(A.startedAt)) / 1000;
  const pace = sessionPace(A);
  const remaining = P.remainingEstimate(A.items) * pace;
  const total = elapsed + remaining;
  const budgetSec = (A.budgetMin || P.MAX_MIN) * 60;
  return { elapsed, remaining, total, pace, budgetSec, over: total - budgetSec };
}
// Ritmo real frente al estimado (1 = como previsto; 1,2 = un 20 % más lento)
function sessionPace(A) { return A.paceEst >= 180 ? Math.max(0.8, Math.min(1.5, A.paceAct / A.paceEst)) : 1; }

// Recalcula lo que queda al terminar cada ejercicio
function replan(doneItem) {
  const A = S.active;
  if (!A || A.type === 'core') return;
  const now = Date.now();
  if (doneItem && A.mark) {
    const doneOnly = [].concat(doneItem).map(x => ({ ...x, sets: x.sets.filter(s => s.done) })).filter(x => x.sets.length);
    if (doneOnly.length) { A.paceAct += (now - A.mark) / 1000; A.paceEst += doneOnly.reduce((a, x) => a + P.estimateItem(x), 0); }
  }
  A.mark = now;
  const p = projection();
  const left = p.budgetSec - p.elapsed - 20;
  const ctx = { phase: A.phase, settings: S.settings, mode: A.mode, adj: A.adj, onlyRestore: A.template === 'L' || !!P.TEMPLATES[A.template]?.military, extras: P.TEMPLATES[A.template]?.extras }; // a medida: no añado lo que no elegiste
  let r = null;
  if (p.remaining > left + 45) r = P.fitToTime(A.items, left, p.pace);
  else if (left - p.remaining > 300) r = P.expandToTime(A.items, left, ctx, p.pace, 2); // en vivo, como mucho 2 añadidos cada vez
  if (r?.changed) {
    A.lastReplan = { dir: r.dir, text: r.text, at: now };
    const msg = r.dir === 'down' ? `Vas justo de tiempo: ${r.text}` : `Vas sobrado de tiempo: ${r.text}`;
    if (ui.toast) setTimeout(() => toast(msg, r.dir), 2700); else toast(msg, r.dir); // no pisar el aviso de progresión
  }
}

// ───────── acciones de sesión ─────────
function startSession(tplKey, pain, type = 'fuerza', adj = null) {
  unlockAudio();
  const d = P.todayISO();
  const phase = C.programPhase(S.sessions, S.profile.startDate, d);
  let mode = type === 'core' ? 'normal' : pain >= 5 ? 'proteccion' : pain >= 3 ? 'suave' : 'normal';
  if (type === 'movilidad' && mode === 'suave') mode = 'normal'; // la sesión de movilidad ya es suave
  const custom = tplKey === 'L';
  const useAdj = (type === 'fuerza' || custom) && mode !== 'proteccion' && adj && adj.key !== 'normal' ? adj : null;
  const B = type === 'core' ? { min: P.MAX_MIN } : budget();
  const plan = custom
    ? P.buildCustom(ui.pick, { phase, settings: S.settings, mode, adj: useAdj, budgetMin: B.min, warm: S.prefs.pickWarm !== false })
    : P.buildSession(tplKey, { phase, settings: S.settings, mode, adj: useAdj, budgetMin: B.min });
  if (custom) type = plan.items.some(it => EXERCISES[it.id].group === 'fuerza') ? 'fuerza' : 'movilidad';
  const id = uid();
  const sType = mode === 'proteccion' || type === 'movilidad' ? 'movilidad' : type;
  const hold = !!(phase.hold || mode !== 'normal' || useAdj?.hold);
  const adjInfo = useAdj ? { key: useAdj.key, tag: useAdj.tag, load: useAdj.load, maxSets: useAdj.maxSets } : null;
  S.active = { sessionId: id, type: sType, template: plan.template, mode, phase: { ...phase, hold }, adj: adjInfo, items: plan.items, idx: 0, budgetMin: B.min, until: B.until || null, mark: Date.now(), paceAct: 0, paceEst: 0, startedAt: new Date().toISOString(), painBefore: pain, rest: null, guided: null, results: {} };
  S.sessions[id] = { id, date: d, type: sType, template: plan.template, phase: phase.key, mode, status: 'active', painBefore: pain, startedAt: S.active.startedAt, summary: { adj: adjInfo } };
  enqueue('session', id);
  save();
  ui.inSession = true; ui.sheet = null; ui.another = false;
  acquireWake();
  say(mode === 'proteccion' ? 'Hoy cuidamos la espalda' : 'Vamos allá');
  if (custom) { LS.set('gymapp.lastPick', ui.pick); ui.pick = []; ui.gen = null; savePick(); }
  render();
  scrollTo(0, 0);
  if (custom && plan.dropped.length) toast(`Con la espalda en ${pain}/10 quito lo que carga la columna: ${plan.dropped.length} ${plan.dropped.length > 1 ? 'ejercicios' : 'ejercicio'}. Hoy, movilidad y core suave.`, 'down');
}

// Rutinas generadas (desde una máquina o una zona del gimnasio)
let genCount = 0;
const genSeed = () => Math.floor(Date.now() / 864e5) * 10 + genCount++;
function makeGen() {
  const g = ui.gen;
  const ids = g.kind === 'mach' ? LB.machineRoutine(LB.MACHINES.find(x => x.name === g.m), { settings: S.settings, seed: g.seed }) : LB.areaRoutine(g.z, 'all', { settings: S.settings, seed: g.seed });
  if (!ids.length) { ui.gen = null; toast('No he podido generar la rutina'); return; }
  const had = ui.pick.length && !ui.pick.every(id => ids.includes(id)) && !g.label;
  g.label = (g.kind === 'mach' ? `Rutina alrededor de la ${g.m}: el mismo músculo, su antagonista y core, casi todo en la misma zona.` : `Rutina completa en ${LB.SECTIONS.find(x => x.z === g.z).name.toLowerCase()}: empuje, tirón, hombro, brazos y core.`) + (had ? ' Sustituye a la que tenías.' : '');
  ui.pick = ids; savePick();
  ui.q = ''; ui.sheet = { type: 'mine' }; render();
}

function logSet(it, k) {
  const s = it.sets[k];
  const ex = EXERCISES[it.id];
  s.done = true; s.doneAt = new Date().toISOString();
  const id = s.logId || (s.logId = uid());
  S.sets[id] = {
    id, sessionId: S.active.sessionId, exId: it.id, setNo: k + 1, warmup: !!s.warmup,
    kg: ex.bodyweight || ex.kind === 'time' || ex.kind === 'hold' || ex.kind === 'holdreps' ? null : s.kg,
    reps: ex.kind === 'reps' || ex.kind === 'holdreps' ? s.reps : null,
    secs: ex.kind === 'time' ? (s.secs ?? ex.minutes * 60) : (ex.kind === 'hold' || ex.kind === 'holdreps' || ex.kind === 'carry') ? s.hold : null,
    targetReps: s.target ? s.target : ex.kind === 'reps' ? (Array.isArray(ex.reps) ? ex.reps[1] : ex.reps) : ex.kind === 'holdreps' ? s.reps : null,
    targetSecs: ex.kind === 'time' ? ex.minutes * 60 : s.targetHold ?? s.hold ?? null,
    doneAt: s.doneAt,
  };
  enqueue('set', id);
}

// Circuito: tras cada serie se pasa a la siguiente estación; al acabar todas las rondas, una sola valoración.
function afterStation(it) {
  const A = S.active, warmOnly = it.sets.some(s => s.warmup && s.done) && !it.sets.some(s => !s.warmup && s.done);
  if (warmOnly) { A.rest = { endAt: Date.now() + 45e3, total: 45 }; save(); render(); return; }
  const nx = P.nextStation(A.items, A.idx);
  if (!nx) return circuitDone(it.circ.id);
  const secs = nx.newRound ? it.circ.roundRest : it.circ.rest;
  A.idx = nx.k; A.techOpen = false;
  A.rest = { endAt: Date.now() + secs * 1000, total: secs };
  save(); render(); scrollTo({ top: 0, behavior: 'smooth' });
}
const circMembers = id => S.active.items.filter(x => x.circ?.id === id && x.status === 'todo' && x.sets.some(s => s.done && !s.warmup));
// Recambios de un ejercicio: sus variantes o, si no tiene, otros de la misma zona del cuerpo. Primero los de aquí mismo.
function altsFor(it) {
  const inSession = new Set(S.active.items.map(i => i.id)), slot = it.slot || SLOT_OF[it.id] || it.id, p = placeKey(it.id), z = zoneOf(it.id);
  const base = ALTERNATIVES[slot] ? slot : SLOT_OF[slot], ex = EXERCISES[it.id];
  const sameArea = () => Object.keys(EXERCISES).filter(id => EXERCISES[id].group === ex.group && areasOf(id)[0] && areasOf(id)[0] === areasOf(it.id)[0]);
  const mil = !!P.TEMPLATES[S.active.template]?.military; // en la militar, los recambios también son con tu peso
  const pool = (mil ? sameArea() : base ? optionsFor(base) : it.circ || ex.group === 'fuerza' ? sameArea() : [])
    .filter(id => !mil || EXERCISES[id].bodyweight || ['hold', 'holdreps'].includes(EXERCISES[id].kind));
  return pool.filter(id => id !== it.id && !inSession.has(id) && G.available(id) && !S.settings[id]?.disabled)
    .sort((a, b) => (placeKey(a) !== p) - (placeKey(b) !== p) || (zoneOf(a) !== z) - (zoneOf(b) !== z));
}
// Cambia un ejercicio de la sesión por otro conservando rondas, escalera y lo ya hecho
function swapItem(k, id) {
  const A = S.active, it = A.items[k], slot = it.slot || SLOT_OF[it.id] || it.id;
  const work = it.sets.filter(x => !x.warmup), doneWork = work.filter(x => x.done).length;
  const nw = P.buildItem(id, { slot, g: it.g, phase: A.phase, settings: S.settings, mode: A.mode, adj: A.adj, nSets: Math.max(1, work.length - doneWork), first: it.sets.some(x => x.warmup && !x.done) });
  if (it.circ) { nw.circ = it.circ; nw.rest = it.rest; if (it.circ.ladder) P.applyLadder(nw, doneWork); }
  if (it.sets.some(x => x.done)) { it.status = 'done'; it.sets = it.sets.filter(x => x.done); A.items.splice(k + 1, 0, nw); return k + 1; } // lo hecho se queda guardado
  A.items[k] = nw; return k;
}
// Sesión olvidada abierta (más de 8 horas): si había trabajo hecho se guarda; si no, se descarta
function closeStale() {
  const A = S.active;
  if (!A || Date.now() - Date.parse(A.startedAt) < 8 * 36e5) return;
  const done = A.items.filter(i => i.g !== 'warm').flatMap(i => i.sets).filter(s => s.done), ses = S.sessions[A.sessionId];
  if (!done.length || !ses) { discardSession(); return; }
  const end = done.map(s => s.doneAt).filter(Boolean).sort().at(-1) || A.startedAt;
  Object.assign(ses, { status: 'done', finishedAt: end, durationMin: Math.round((Date.parse(end) - Date.parse(A.startedAt)) / 6e4), summary: { results: A.results || {}, adj: A.adj || null, items: A.items.map(i => ({ id: i.id, status: i.sets.some(s => s.done) ? 'done' : 'skipped', sets: i.sets.filter(s => s.done).length })) } });
  enqueue('session', ses.id); S.active = null; ui.inSession = false; save();
}
// Punto de partida de las flexiones militares según lo que ya has demostrado: 2 series de 12 con rodillas = cuerpo entero
function seedMilitary() {
  if (S.settings.flexiones_militares || Object.values(S.sets).filter(x => x.exId === 'flexiones_rodillas' && x.reps >= 12).length < 2) return;
  updateSetting('flexiones_militares', { level: 1 }); save();
}
function circuitDone(id) {
  const A = S.active, m = circMembers(id);
  A.rest = null; A.guided = null;
  if (!m.length) return advance();
  if (m[0].test) { m.forEach(x => { x.status = 'done'; }); return advance(m); } // el test no cambia tus niveles
  ui.sheet = { type: 'feel', circ: id }; save(); render();
}
// Si se cerró la app justo al terminar un ejercicio o una ronda, retoma donde tocaba
function unstick() {
  const A = S.active;
  if (!A || ui.sheet) return;
  const it = A.items[A.idx];
  if (it.status !== 'todo') { if (A.items.some(x => x.status === 'todo')) advance(null); else { ui.sheet = { type: 'finish' }; render(); } return; }
  if (curSetIdx(it) >= 0) return;
  if (!it.circ) return itemComplete(it);
  const nx = P.nextStation(A.items, A.idx);
  if (nx) { A.idx = nx.k; save(); render(); } else circuitDone(it.circ.id);
}

function afterSet(it) {
  if (it.circ) return afterStation(it);
  const A = S.active;
  const k = curSetIdx(it);
  if (k >= 0) {
    if (it.rest) { A.rest = { endAt: Date.now() + it.rest * 1000, total: it.rest }; }
    save(); render();
    return;
  }
  itemComplete(it);
}

function itemComplete(it) {
  const ex = EXERCISES[it.id];
  const needsFeel = (it.g === 'core' || it.g === 'fuerza') && ex.kind !== 'time';
  S.active.rest = null;
  if (needsFeel) { ui.sheet = { type: 'feel' }; save(); render(); return; }
  it.status = 'done';
  advance();
}

function advance(done = S.active.items[S.active.idx]) {
  const A = S.active;
  replan(done);
  const n = A.items.length;
  for (let j = 1; j <= n; j++) {
    const k = (A.idx + j) % n;
    if (A.items[k].status === 'todo') { A.idx = k; A.techOpen = false; save(); render(); scrollTo({ top: 0, behavior: 'smooth' }); unstick(); return; }
  }
  ui.sheet = { type: 'finish' }; save(); render();
}

function finishSession(painAfter, rpe, notes) {
  const A = S.active;
  const s = S.sessions[A.sessionId];
  const finishedAt = new Date().toISOString();
  let volume = 0;
  for (const it of A.items) for (const x of it.sets) if (x.done && !x.warmup && x.kg && EXERCISES[it.id].kind === 'reps') { const e = EXERCISES[it.id]; if (!e.assist) volume += x.kg * (x.reps || 0) * (e.perSide || e.perHand ? 2 : 1); }
  Object.assign(s, {
    status: 'done', finishedAt, painAfter, rpe, notes,
    durationMin: Math.round((Date.parse(finishedAt) - Date.parse(A.startedAt)) / 600) / 100,
    summary: {
      results: A.results, volume: Math.round(volume), adj: A.adj || null,
      items: A.items.map(i => ({ id: i.id, status: i.status, sets: i.sets.filter(x => x.done).length, ...(EXERCISES[i.id].levels ? { lvl: P.getSetting(S.settings, i.id).level || 0 } : {}) })),
    },
  });
  enqueue('session', s.id);
  S.active = null;
  save();
  releaseWake();
  ui.inSession = false; ui.sheet = null; ui.summary = s.id;
  beep(660, 0.12); setTimeout(() => beep(990, 0.25), 140);
  if (!musicMode()) say('Sesión terminada. Buen trabajo');
  setTimeout(releaseAudio, 4000);
  render(); scrollTo(0, 0);
}

function discardSession() {
  const A = S.active;
  for (const it of A.items) for (const x of it.sets) if (x.logId && S.sets[x.logId]) { delete S.sets[x.logId]; enqueue('set', x.logId, 'delete'); }
  delete S.sessions[A.sessionId]; enqueue('session', A.sessionId, 'delete');
  S.active = null; save(); releaseWake(); releaseAudio();
  ui.inSession = false; ui.sheet = null; render();
}

// temporizador guiado
function startGuided(i) {
  unlockAudio();
  const A = S.active, it = A.items[A.idx];
  const s = it.sets[i];
  const steps = P.guidedSteps(it.id, s);
  const sides = Math.max(1, steps.filter(x => x.label === 'Cambia de lado').length + 1);
  A.rest = null;
  A.guided = { item: A.idx, set: i, steps, i: 0, stepEnd: Date.now() + steps[0].secs * 1000, paused: false, work: 0, sides };
  beep(880, 0.12);
  say(steps[0].say || steps[0].label);
  save(); render();
  app.querySelector('.guided')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function guidedNext() {
  const G = S.active.guided;
  const cur = G.steps[G.i];
  if (cur.work) G.work += cur.secs;
  G.i++;
  if (G.i >= G.steps.length) return guidedDone(false);
  const st = G.steps[G.i];
  G.stepEnd = Date.now() + st.secs * 1000;
  if (st.work) { beep(880, 0.12); } else beep(520, 0.1);
  if (st.say) say(st.say);
  save(); render();
}
function guidedDone(early) {
  const A = S.active, G = A.guided, it = A.items[G.item], s = it.sets[G.set];
  const ex = EXERCISES[it.id];
  if (early) {
    const cur = G.steps[G.i];
    if (cur.work) G.work += G.paused ? cur.secs - G.pausedRem : cur.secs - Math.max(0, (G.stepEnd - Date.now()) / 1000);
    s.targetHold = s.hold;
    if (ex.kind === 'hold' || ex.kind === 'carry') s.hold = Math.round(G.work / G.sides);
    if (ex.kind === 'holdreps') s.reps = Math.max(1, Math.round(G.work / G.sides / s.hold));
    if (ex.kind === 'time') s.secs = Math.round(G.work);
  }
  A.guided = null;
  beep(990, 0.3);
  if (!early) say(curSetIdx(it) === G.set && it.sets.length - 1 > G.set ? 'Descansa' : 'Hecho');
  logSet(it, G.set);
  afterSet(it);
}

// ticker
let lastBeep = 0;
setInterval(() => {
  const A = S.active;
  if (!A || !ui.inSession || ui.summary) return;
  const now = Date.now();
  const clock = app.querySelector('[data-clock]');
  if (clock) clock.textContent = P.fmtClock((now - Date.parse(A.startedAt)) / 1000);
  if (A.rest) {
    const rem = (A.rest.endAt - now) / 1000;
    if (rem <= 0) { A.rest = null; beep(990, 0.35); say('Vamos'); save(); if (!ui.sheet) render(); return; }
    const c = Math.ceil(rem);
    if (rem <= 3.2 && c !== lastBeep) { lastBeep = c; beep(660, 0.08); }
    const el = app.querySelector('[data-rest]');
    if (el) { el.textContent = P.fmtClock(rem); el.closest('.ring').style.setProperty('--p', 1 - rem / A.rest.total); }
  }
  if (A.guided && !A.guided.paused) {
    const G = A.guided, st = G.steps[G.i];
    const rem = (G.stepEnd - now) / 1000;
    if (rem <= 0) { guidedNext(); return; }
    const c = Math.ceil(rem);
    if (st.work && rem <= 3.2 && c !== lastBeep && st.secs > 5) { lastBeep = c; beep(660, 0.06, 0.2); }
    const el = app.querySelector('[data-g-secs]');
    if (el) { el.textContent = c; el.closest('.ring').style.setProperty('--p', 1 - rem / st.secs); }
  }
}, 200);

// ───────── RESUMEN ─────────
function viewSummary() {
  const s = S.sessions[ui.summary];
  if (!s) { ui.summary = null; return shell(); }
  const res = Object.entries(s.summary?.results || {});
  const nx = nextPlanned();
  const items = s.summary?.items || [];
  return `<main class="page summary">
    <div class="confetti">${icon('check')}</div>
    <h1 class="center">¡Sesión completada!</h1>
    <p class="center muted">${P.TEMPLATES[s.template]?.name || cap(s.type)} · ${fmtDate(s.date)}</p>
    <div class="tiles">
      <div class="tile"><b>${Math.round(s.durationMin || 0)}'</b><span>duración</span></div>
      <div class="tile"><b>${items.filter(i => i.status === 'done').length}/${items.length}</b><span>ejercicios</span></div>
      <div class="tile"><b>${(s.summary?.volume || 0).toLocaleString('es-ES')}</b><span>kg movidos</span></div>
    </div>
    <div class="tiles two">
      <div class="tile"><b>${s.painBefore ?? '–'} → ${s.painAfter ?? '–'}</b><span>espalda (0-10)</span></div>
      <div class="tile"><b>${s.rpe ?? '–'}/10</b><span>esfuerzo</span></div>
    </div>
    ${s.template === 'KT' ? `<section class="card"><p class="eyebrow">Tu test</p>${testTable(P.militaryTests(S.sessions, S.sets))}</section>` : ''}
    ${res.length ? `<section class="card"><p class="eyebrow">${icon('up')} Ajustes para la próxima vez</p>${res.map(([id, r]) => `<div class="win ${r.dir || ''}"><b>${EXERCISES[id]?.name || id}</b><span>${esc(r.msg)}</span></div>`).join('')}</section>` : ''}
    ${s.painAfter != null && s.painBefore != null && s.painAfter - s.painBefore >= 2 ? `<section class="card note k-warning"><p class="eyebrow">${icon('warn')} Atención</p><p>Tu espalda ha empeorado durante la sesión. La próxima vez la app te propondrá una sesión suave. Si el dolor baja por la pierna o aparece hormigueo, consulta con tu médico.</p></section>` : ''}
    ${nx ? `<section class="card subtle"><p class="muted small">Próximo día de gimnasio · recomendación</p><p class="big-line">${cap(P.DAY_NAMES[nx.date.getDay()])} · ${plannedLabel(nx)}</p></section>` : ''}
    <button class="btn primary xl" data-a="closeSummary">Volver al inicio</button>
  </main>`;
}

// ───────── PROGRESO ─────────
// Progreso de la calistenia militar: niveles, ayuda que te queda y tests
function militaryPanel() {
  const done = Object.values(S.sessions).filter(s => s.status === 'done' && P.TEMPLATES[s.template]?.military);
  if (!done.length && C.planOf(S.prefs) !== 'militar') return '';
  const bar = (id, pct, txt, goal) => `<button class="mil-row" data-a="openEx" data-id="${id}"><span class="mr-top"><b>${EXERCISES[id].name}</b><em>${txt}</em></span><span class="mr-bar"><i style="width:${Math.round(Math.max(3, Math.min(100, pct)))}%"></i></span><small>${goal}</small></button>`;
  const used = new Set(Object.values(S.sets).map(x => x.exId));
  const assist = ['dominada_supina_asistida', 'fondos_asistidos', 'dominada_negativa'].filter(id => G.available(id) && used.has(id)).map(id => {
    const ex = EXERCISES[id], kg = P.getSetting(S.settings, id).kg ?? ex.startKg, from = Math.max(ex.startKg, kg);
    return bar(id, (1 - kg / from) * 100, kg > 0 ? `${P.fmtKg(kg)} kg de ayuda` : 'sin ayuda', kg > 0 ? `Meta: 0 kg. Punto de partida: ${P.fmtKg(from)} kg` : '¡Conseguido!');
  });
  const lv = ['flexiones_militares', 'remo_poste', 'curl_poste', 'flexiones_diamante', 'flexiones_abiertas', 'flexiones_inclinadas', 'remo_invertido', 'remo_invertido_supino', 'curl_peso_corporal'].filter(id => G.available(id) && (EXERCISES[id].zone === 'suelo' || used.has(id))).map(id => {
    const ex = EXERCISES[id], l = Math.min(P.getSetting(S.settings, id).level || 0, ex.levels.length - 1);
    return bar(id, (l + 1) / ex.levels.length * 100, `Nivel ${l + 1} de ${ex.levels.length}`, ex.levels[l + 1] ? `Ahora: ${ex.levels[l].name}. Siguiente: ${ex.levels[l + 1].name.toLowerCase()}` : ex.levels[l].name);
  });
  const tests = P.militaryTests(S.sessions, S.sets), n = k => done.filter(s => s.template === k).length;
  return `<section class="card mil"><p class="eyebrow">${icon('pullup')} Calistenia militar</p>
    <div class="tiles">${P.MILITARY.map((k, i) => `<div class="tile"><b>${n(k)}</b><span>día ${i + 1} · ${P.TEMPLATES[k].short.toLowerCase()}</span></div>`).join('')}</div>
    ${assist.length ? `<h4>Camino a hacerlo sin ayuda</h4>${assist.join('')}` : ''}
    <h4>Nivel con tu peso</h4>${lv.join('')}
    <h4>Test de máximos</h4>${testTable(tests)}
  </section>`;
}
function testTable(tests) {
  if (!tests.length) return '<p class="small muted">Cuando completes los tres días te propondré el primer test: tirón (remo o dominada), flexiones y plancha al máximo. Se repite cada 4 semanas.</p>';
  const rows = tests.slice(-4), base = tests[0];
  const cell = (t, k, id, u = '') => `${t[k] ?? '–'}${t[k] != null ? u : ''}${id && (t.lv[id] || 0) !== (base.lv[id] || 0) ? ` <em>niv. ${(t.lv[id] || 0) + 1}</em>` : ''}`;
  return `<table class="tests"><tr><th></th><th>Tirón</th><th>Flexiones</th><th>Plancha</th></tr>${rows.map(t => `<tr><td>${fmtDate(t.date).replace(/^\S+ /, '')}</td><td>${t.poste != null ? `${t.poste} remos` : t.dom ? `${t.dom.reps} dom.<em>${P.fmtKg(t.dom.kg)} kg ayuda</em>` : cell(t, 'remo', 'remo_invertido')}</td><td>${cell(t, 'flexiones', 'flexiones_militares')}</td><td>${cell(t, 'plancha', null, ' s')}</td></tr>`).join('')}</table>`;
}

function viewHistory() {
  const all = Object.values(S.sessions).filter(s => s.status === 'done').sort((a, b) => (b.startedAt || b.date).localeCompare(a.startedAt || a.date));
  const month = P.todayISO().slice(0, 7);
  const inMonth = all.filter(s => s.date.startsWith(month));
  const painPts = all.filter(s => s.painBefore != null).slice(0, 30).reverse().map(s => ({ x: s.date, y: s.painBefore }));
  const logged = new Set(Object.values(S.sets).map(x => x.exId));
  const strengthIds = Object.keys(EXERCISES).filter(id => EXERCISES[id].group === 'fuerza' && !EXERCISES[id].bodyweight && (!SLOT_OF[id] || SLOT_OF[id] === id || logged.has(id))).concat(['pallof', 'carry']);
  const exPts = exerciseSeries(ui.chartEx);
  const wkStreak = weekStreak();
  return `
  <header class="top"><div><h1>Tu progreso</h1></div>${syncPill()}</header>
  ${militaryPanel()}
  ${coachPanel()}
  <div class="tiles">
    <div class="tile"><b>${inMonth.filter(s => s.type === 'fuerza').length}</b><span>fuerza este mes</span></div>
    <div class="tile"><b>${inMonth.filter(s => s.type === 'spinning').length}</b><span>spinning este mes</span></div>
    <div class="tile"><b>${wkStreak}</b><span>semanas cumpliendo</span></div>
  </div>
  <section class="card">
    <p class="eyebrow">Peso de trabajo por ejercicio</p>
    <div class="chips scroll">${strengthIds.map(id => `<button class="chip-btn ${ui.chartEx === id ? 'on' : ''}" data-a="chartEx" data-id="${id}">${EXERCISES[id].name.replace(/ en (máquina|polea)$/, '')}</button>`).join('')}</div>
    ${lineChart(exPts, { unit: 'kg', color: 'var(--c-fuerza)' })}
  </section>
  <section class="card">
    <p class="eyebrow">Espalda antes de entrenar (0-10)</p>
    ${lineChart(painPts, { unit: '', color: 'var(--c-warm)', yMin: 0, yMax: 10 })}
  </section>
  <section class="card">
    <p class="eyebrow">Para revisar con Claude</p>
    <p class="small muted">Copia un resumen de tus últimas 4 semanas y pégalo en una conversación con Claude para ajustar el plan. Si tienes la copia en la nube activada, Claude también puede leer tu histórico directamente desde la base de datos.</p>
    <button class="btn ghost" data-a="copyReport">${icon('copy')} Copiar resumen</button>
  </section>
  <h2 class="sec-title">Historial</h2>
  ${all.length ? `<div class="hist">${all.slice(0, 60).map(s => `<button class="hist-row t-${s.type}" data-a="sheet" data-s="session" data-id="${s.id}">
      <span class="dot"></span>
      <span class="h-main"><b>${s.type === 'spinning' ? 'Spinning' : P.TEMPLATES[s.template]?.name || cap(s.type)}</b><small>${fmtDate(s.date)}${s.durationMin ? ' · ' + Math.round(s.durationMin) + ' min' : ''}</small></span>
      <span class="h-pain">${s.painBefore ?? '–'}→${s.painAfter ?? '–'}</span>
    </button>`).join('')}</div>` : '<p class="empty">Aquí aparecerán tus sesiones.</p>'}
  `;
}

function exerciseSeries(id) {
  const ex = EXERCISES[id];
  const bySes = {};
  for (const x of Object.values(S.sets)) {
    if (x.exId !== id || x.warmup) continue;
    const ses = S.sessions[x.sessionId];
    if (!ses || ses.status !== 'done') continue;
    const v = ex.kind === 'reps' || ex.kind === 'carry' ? x.kg : x.secs;
    if (v == null) continue;
    bySes[ses.date] = Math.max(bySes[ses.date] ?? 0, v);
  }
  return Object.entries(bySes).sort(([a], [b]) => a.localeCompare(b)).slice(-30).map(([x, y]) => ({ x, y }));
}

function weekStreak() {
  let n = 0;
  const m = P.mondayOf(new Date());
  for (let w = 1; w < 52; w++) {
    const start = new Date(m); start.setDate(m.getDate() - 7 * w);
    const days = [...Array(7)].map((_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return P.iso(d); });
    const c = Object.values(S.sessions).filter(s => s.status === 'done' && days.includes(s.date) && (s.type === 'fuerza' || s.type === 'movilidad')).length;
    if (c >= 2) n++; else break;
  }
  return n;
}

function lineChart(pts, { unit = '', color = 'var(--accent)', yMin, yMax } = {}) {
  if (pts.length < 2) return `<p class="empty">${pts.length === 1 ? `Primer registro: ${P.fmtKg(pts[0].y)}${unit ? ' ' + unit : ''}. Con una sesión más verás la gráfica.` : 'Aún no hay datos. Aparecerán al completar sesiones.'}</p>`;
  const W = 320, H = 150, pl = 30, pr = 12, pt = 12, pb = 24;
  const ys = pts.map(p => p.y);
  let y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (yMin != null) y0 = Math.min(y0, yMin);
  if (yMax != null) y1 = Math.max(y1, yMax);
  if (y1 === y0) { y1 += 1; y0 = Math.max(0, y0 - 1); }
  const X = i => pl + (W - pl - pr) * i / (pts.length - 1);
  const Y = v => pt + (H - pt - pb) * (1 - (v - y0) / (y1 - y0));
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
  const area = `${d} L${X(pts.length - 1).toFixed(1)},${H - pb} L${pl},${H - pb} Z`;
  const ticks = [y0, (y0 + y1) / 2, y1];
  const last = pts.at(-1);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" style="--lc:${color}">
    ${ticks.map(t => `<line x1="${pl}" x2="${W - pr}" y1="${Y(t)}" y2="${Y(t)}" class="grid"/><text x="${pl - 6}" y="${Y(t) + 3}" class="ax" text-anchor="end">${P.fmtKg(t)}</text>`).join('')}
    <path d="${area}" class="area"/><path d="${d}" class="line"/>
    ${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="${i === pts.length - 1 ? 4.5 : 2.5}" class="pt"/>`).join('')}
    <text x="${pl}" y="${H - 6}" class="ax">${fmtDate(pts[0].x)}</text>
    <text x="${W - pr}" y="${H - 6}" class="ax" text-anchor="end">${fmtDate(last.x)}</text>
  </svg>
  <p class="chart-last">Último: <b>${P.fmtKg(last.y)} ${unit}</b>${pts.length > 1 ? ` · inicio ${P.fmtKg(pts[0].y)} ${unit}` : ''}</p>`;
}

function buildReport() {
  const since = new Date(Date.now() - 28 * 864e5).toISOString().slice(0, 10);
  const ses = Object.values(S.sessions).filter(s => s.status === 'done' && s.date >= since).sort((a, b) => a.date.localeCompare(b.date));
  const p = S.profile;
  const phase = C.programPhase(S.sessions, p.startDate, P.todayISO());
  let t = `RESUMEN APP GYM (últimas 4 semanas)\nPerfil: ${p.birthYear ? new Date().getFullYear() - p.birthYear + ' años, ' : ''}${p.weightKg || '?'} kg, ${p.heightCm || '?'} cm. Programa: semana ${phase.week} (${phase.name}).\nCondición: ${p.backNotes || 'columna lumbar sensible'}\n\n`;
  for (const s of ses) {
    t += `${s.date} · ${s.type}${s.spinKind ? ' ' + s.spinKind : ''}${s.summary?.adj?.tag ? ' [' + s.summary.adj.tag + ']' : ''}${s.template && s.type !== 'spinning' ? ' ' + s.template : ''}${s.mode && s.mode !== 'normal' ? ' (' + s.mode + ')' : ''} · ${Math.round(s.durationMin || 0)} min · espalda ${s.painBefore ?? '-'}→${s.painAfter ?? '-'} · RPE ${s.rpe ?? '-'}${s.notes ? ' · nota: ' + s.notes : ''}\n`;
    const sets = Object.values(S.sets).filter(x => x.sessionId === s.id && !x.warmup);
    const byEx = {};
    for (const x of sets) (byEx[x.exId] = byEx[x.exId] || []).push(x);
    for (const [id, xs] of Object.entries(byEx)) {
      t += `   - ${EXERCISES[id]?.name || id}: ${xs.map(x => x.kg != null ? `${P.fmtKg(x.kg)}kg×${x.reps ?? x.secs + 's'}` : x.reps != null ? `${x.reps}${x.secs ? '×' + x.secs + 's' : ''}` : `${x.secs}s`).join(', ')}${s.summary?.results?.[id]?.msg ? ' → ' + s.summary.results[id].msg : ''}\n`;
    }
  }
  const cis = Object.values(S.checkins || {}).filter(c => c.date >= since).sort((a, b) => a.date.localeCompare(b.date));
  if (cis.length) {
    t += `\nRevisiones:\n`;
    for (const c of cis) t += `${c.date} · ${c.kind === 'month' ? 'mensual' : 'semanal'} · disponibilidad ${c.readiness ?? '-'} · ${Object.entries(c.answers || {}).map(([k, v]) => k + '=' + v).join(', ')}\n`;
  }
  t += `\nAjustes actuales:\n`;
  for (const [id, st] of Object.entries(S.settings)) {
    const e = EXERCISES[id]; if (!e) continue;
    t += `- ${e.name}: ${st.kg != null ? P.fmtKg(st.kg) + ' ' + P.kgUnit(e) : ''}${st.swapTo ? ' · fijado: ' + st.swapTo : ''}${st.hold ? ' ' + st.hold + ' s' : ''}${e.levels ? ' nivel ' + ((st.level || 0) + 1) : ''}${st.backFlags ? ' · molestias: ' + st.backFlags : ''}${st.note ? ' · ajuste: ' + st.note : ''}\n`;
  }
  return t;
}

// ───────── EJERCICIOS (biblioteca por zonas + buscador + rutina a medida) ─────────
function viewLibrary() {
  const total = Object.values(EXERCISES).filter(e => e.zone !== 'cardio').length;
  return `<header class="top"><div><h1>Ejercicios</h1><p class="muted small">${total} ejercicios · elige los tuyos o busca una máquina</p></div></header>
  <label class="search">${icon('search')}<input type="search" data-live="q" value="${esc(ui.q)}" placeholder="Chest Press, abdomen, polea…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Buscar máquina o ejercicio"><button type="button" data-a="qClear" aria-label="Borrar búsqueda">${icon('x')}</button></label>
  ${!ui.pick.length && LS.get('gymapp.lastPick', []).length ? `<button class="btn sm ghost" data-a="pickLast">${icon('list')} Repetir mi última rutina a medida</button>` : ''}
  <div id="libBody">${libBody()}</div>
  ${ui.pick.length ? '<div class="tray-space"></div>' + pickTray() : ''}`;
}
const libBody = () => ui.q.trim().length >= 2 ? searchView() : sectionView();

function libRow(e) {
  const on = ui.pick.includes(e.id), tg = TECHNOGYM[e.id], has = G.available(e.id), f = G.floorOf(e.id);
  const flag = P.getSetting(S.settings, e.id).backFlags >= 2;
  const meta = !has ? 'No la usas (Perfil → Mi gimnasio)' : [f ? G.FLOORS[f].short : null, tg && !/^Esterilla$/.test(tg.name) ? tg.name : null, e.muscles.slice(0, 2).join(', ')].filter(Boolean).join(' · ');
  if (!has) return `<div class="lrow off"><button class="lr-main" data-a="openEx" data-id="${e.id}"><span class="thumb">${artSVG(e.art, 1)}</span><span class="lr-txt"><b>${e.name}</b><small>${meta}</small></span></button></div>`;
  return `<div class="lrow ${on ? 'on' : ''}">
    <button class="lr-main" data-a="openEx" data-id="${e.id}"><span class="thumb">${artSVG(e.art, 1)}</span><span class="lr-txt"><b>${e.name}</b><small>${esc(meta)}</small>${flag ? '<em>Te ha molestado la espalda</em>' : ''}</span></button>
    ${e.zone === 'cardio' ? '' : `<button class="lr-add" data-a="pick" data-id="${e.id}" aria-pressed="${on}" aria-label="${on ? 'Quitar de' : 'Añadir a'} mi rutina">${icon(on ? 'check' : 'plus')}</button>`}
  </div>`;
}

// Filtro por planta (solo si has indicado plantas): lo que no tienes va al final
const floorOk = e => !ui.libFloor || ui.libFloor === 'all' || G.floorOf(e.id) === ui.libFloor;
const libSort = list => [...list].sort((a, b) => G.available(b.id) - G.available(a.id));
const secList = z => libSort(LB.inSection(z).filter(floorOk));
const areaList = (z, a) => libSort(LB.inArea(z, a).filter(floorOk));
function sectionView() {
  const z = ui.libZone, list = secList(z);
  const floors = G.floorsInUse();
  const floorBar = floors.length ? `<div class="chips scroll floor-chips">${[['all', 'Todas las plantas'], ...floors.map(f => [f, G.FLOORS[f].name])].map(([k, n]) => `<button class="achip fl ${(ui.libFloor || 'all') === k ? 'on' : ''}" data-a="libFloor" data-v="${k}">${n}</button>`).join('')}</div>` : '';
  const areas = Object.keys(AREAS).filter(k => list.some(e => areasOf(e.id).includes(k)));
  if (ui.libArea !== 'all' && !areas.includes(ui.libArea)) ui.libArea = 'all';
  const a = ui.libArea, sec = LB.SECTIONS.find(x => x.z === z);
  const tabs = LB.SECTIONS.map(x => `<button class="sec-tab z-${x.z} ${x.z === z ? 'on' : ''}" data-a="libZone" data-v="${x.z}"><b>${x.name}</b><small>${x.sub}</small><i>${secList(x.z).length}</i></button>`).join('');
  const chips = [['all', 'Todo', list.length], ...areas.map(k => [k, AREAS[k].name, areaList(z, k).length])]
    .map(([k, n, c]) => `<button class="achip ${a === k ? 'on' : ''}" data-a="libArea" data-v="${k}">${n}<i>${c}</i></button>`).join('');
  let body;
  if (a === 'all') {
    body = areas.map(k => { const its = areaList(z, k); return `<details class="lib-group"><summary><span>${AREAS[k].name}</span><i>${its.length}</i></summary><div class="lrows">${its.map(libRow).join('')}</div></details>`; }).join('')
      + `<button class="btn gen" data-a="areaRoutine">${icon('spark')} Hazme una rutina completa de ${sec.name.toLowerCase()}</button>
      <p class="small muted center">Empuje, tirón, hombro, brazos y core de esta zona del gimnasio. Cada vez, una combinación distinta.</p>`;
  } else {
    const its = areaList(z, a), n = Math.min(its.filter(e => G.available(e.id)).length, a === 'abdomen' ? 5 : 3);
    body = `<div class="lrows">${its.map(libRow).join('')}</div>
      ${its.length > 1 ? `<button class="btn gen" data-a="areaRoutine">${icon('spark')} ${n === its.length ? `Añade los ${n}` : `Añade ${n} variados`} de ${AREAS[a].name.toLowerCase()}</button>` : ''}`;
  }
  const hint = a === 'all' && z === 'suelo' && !areas.includes('brazos') ? '<p class="small muted">Para brazos, mira <b>Máquinas</b> o <b>Peso libre</b>.</p>' : '';
  const empty = !list.length ? `<p class="empty">No has marcado nada de esta sección en la ${G.FLOORS[ui.libFloor]?.name.toLowerCase() || 'planta elegida'}.</p>` : '';
  return `${floorBar}<div class="sec-tabs">${tabs}</div><div class="chips scroll area-chips">${chips}</div>${hint}${empty || body}`;
}

function searchView() {
  const r = LB.search(ui.q);
  const empty = `<p class="empty">No encuentro «${esc(ui.q)}». Prueba con el nombre de la placa de la máquina (Chest Press, Low Row, Lat Machine…), un músculo (pecho, abdomen, cuello) o el material (polea, mancuernas, esterilla, Smith).</p>`;
  if (!r || (!r.machines.length && !r.warn.length && !r.exs.length)) return empty;
  const shown = new Set();
  const mach = r.machines.slice(0, 3).map(m => {
    const ids = m.ids.filter(id => EXERCISES[id]);
    const z = zoneOf(ids[0]);
    ids.forEach(id => shown.add(id));
    return `<section class="mach z-${z}">
      <div class="m-head">${icon('pin')}<div><b>${m.name}</b><small>${ids.some(id => G.available(id)) ? (m.cardio ? 'Cardio' : ids.length + (ids.length === 1 ? ' ejercicio' : ' ejercicios')) + ' · ' + placeName(ids.find(id => G.available(id))) : 'Marcada como que no la usas (Perfil → Mi gimnasio)'}</small></div></div>
      <div class="lrows">${ids.slice(0, 8).map(id => libRow(EXERCISES[id])).join('')}</div>
      ${ids.length > 8 ? `<p class="small muted">Y ${ids.length - 8} más en la sección ${LB.SECTIONS.find(x => x.z === z)?.name || ''}.</p>` : ''}
      ${m.cardio || !ids.some(id => G.available(id)) ? '' : `<button class="btn primary gen" data-a="machRoutine" data-m="${esc(m.name)}">${icon('spark')} Generar rutina con ${m.zone ? 'esta zona' : 'esta máquina'}</button>`}
    </section>`;
  }).join('');
  const warn = r.warn.map(w => `<section class="mach warn ${w.neutral ? 'neutral' : ''}">
      <div class="m-head">${icon('warn')}<div><b>${w.name}</b><small>${w.neutral ? 'Fuera de tu programa' : 'No recomendada para tu espalda'}</small></div></div>
      <p class="small">${w.why}</p>
      ${w.alt.length ? `<p class="eyebrow">Haz mejor</p><div class="lrows">${w.alt.map(id => libRow(EXERCISES[id])).join('')}</div>` : ''}
    </section>`).join('');
  const rest = r.exs.filter(e => !shown.has(e.id) && e.zone !== 'cardio');
  const exs = rest.length ? `<h2 class="sec-title"><i style="--c:var(--accent)"></i>${r.machines.length || r.warn.length ? 'Otros ejercicios' : 'Ejercicios'} (${rest.length})</h2><div class="lrows">${rest.slice(0, 30).map(libRow).join('')}</div>` : '';
  return warn + mach + exs;
}

// Plan de la rutina a medida con el tiempo disponible (o sin límite, para estimar)
function customPlan(budgetMin = 90, mode = 'normal') {
  const phase = C.programPhase(S.sessions, S.profile.startDate, P.todayISO());
  return P.buildCustom(ui.pick, { phase, settings: S.settings, mode, budgetMin, warm: S.prefs.pickWarm !== false });
}
function pickTray() {
  const plan = customPlan(), n = ui.pick.length, est = Math.round(P.estimateTotal(plan.items) / 60);
  return `<div class="tray">
    <button class="tray-main" data-a="sheet" data-s="mine"><b>Mi rutina · ${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}</b><small>≈ ${est}' · ${zoneRuns(plan.items).filter(r => r.z !== 'cardio').map(r => placeShort(r.id)).join(' → ')}</small></button>
    <button class="btn primary sm" data-a="sheet" data-s="mine">Ver y empezar</button>
  </div>`;
}

// Consejos del entrenador sobre lo elegido
function pickTips(plan, B) {
  const tips = [];
  const bal = LB.balance(ui.pick);
  if (bal.push > bal.pull + 1) tips.push(`Llevas ${bal.push} ejercicios de empuje y ${bal.pull} de tirón. Para unos hombros sanos, añade un remo o un jalón.`);
  else if (bal.pull > bal.push + 2) tips.push(`Mucho tirón (${bal.pull}) y poco empuje (${bal.push}): si quieres equilibrar, añade un press.`);
  if (!ui.pick.some(id => areasOf(id).some(a => a === 'abdomen' || a === 'lumbar'))) tips.push('Tu informe pide potenciar el core: añade al menos un ejercicio de abdomen o lumbar.');
  const flagged = ui.pick.filter(id => P.getSetting(S.settings, id).backFlags >= 2);
  if (flagged.length) tips.push(`${flagged.map(id => EXERCISES[id].name).join(', ')}: te ${flagged.length > 1 ? 'han' : 'ha'} molestado la espalda últimamente. Si notas algo, cámbialo.`);
  const big = ui.pick.filter(id => EXERCISES[id].group === 'fuerza').length;
  if (big > 7) tips.push(`${big} ejercicios de fuerza es mucho para un día: mejor repártelos en dos sesiones.`);
  const full = Math.round(P.estimateTotal(customPlan(90).items) / 60);
  if (full > B.min) tips.push(`Con ${fmtDur(B.min)} no cabe todo (${full}'): quitaré series y, si hace falta, lo último que no sea principal ni core.`);
  return tips;
}

function mineSheet() {
  const B = budget();
  if (!ui.pick.length) return `<h2>Mi rutina a medida</h2><p class="muted">Aún no has elegido ejercicios. En <b>Ejercicios</b> pulsa <b>+</b> en los que quieras o genera una rutina desde una máquina.</p><button class="btn" data-a="closeSheet">Cerrar</button>`;
  const plan = customPlan(B.min);
  const est = P.estimateTotal(plan.items);
  const mine = new Set(ui.pick);
  const tips = pickTips(plan, B);
  const cut = ui.pick.filter(id => !plan.items.some(i => i.id === id));
  return `<h2>Mi rutina a medida</h2>
    ${ui.gen ? `<p class="muted small">${esc(ui.gen.label)}</p>` : '<p class="muted small">La ordeno por zonas para que no vayas y vuelvas.</p>'}
    ${zoneRoute(plan.items)}
    <ol class="mine-list">${zoneRuns(plan.items).map(r => `<li class="zone-h z-${r.z}">${placeName(r.id)}</li>` + r.items.map(i => `<li style="--c:${GROUPS[i.g].color}">
      <span class="ml-txt"><b>${EXERCISES[i.id].name}</b><small>${setsSummary(i)}${mine.has(i.id) ? '' : ' · <em>lo añado yo</em>'}</small></span>
      ${mine.has(i.id) ? `<button class="icon-btn sm" data-a="pick" data-id="${i.id}" aria-label="Quitar ${esc(EXERCISES[i.id].name)}">${icon('x')}</button>` : ''}
    </li>`).join('')).join('')}</ol>
    ${cut.length ? `<p class="small warn-line">${icon('clock')} No caben con este tiempo: ${cut.map(id => EXERCISES[id].name).join(', ')}.</p>` : ''}
    <label class="toggle"><input type="checkbox" data-a="pref" data-k="pickWarm" ${S.prefs.pickWarm !== false ? 'checked' : ''}><span>Calentamiento, activación lumbar y paseo final (recomendado)</span></label>
    ${tips.length ? `<div class="adj">${tips.map(t => `<p>${t}</p>`).join('')}</div>` : ''}
    ${timeBox(est, null, true)}
    <button class="btn primary xl" data-a="pickStart">${icon('play')} Empezar · ${Math.round(est / 60)}' · fin ${hhmm(new Date(Date.now() + est * 1000))}</button>
    <div class="row2">
      ${ui.gen ? `<button class="btn sm" data-a="regen">${icon('shuffle')} Otra combinación</button>` : ''}
      <button class="btn sm ghost" data-a="pickClear">Vaciar</button>
    </div>`;
}

// Aviso al llegar a un ejercicio de otra zona (antes de empezarlo)
function zoneChange(A, it) {
  if (it.sets.some(s => s.done)) return '';
  const prev = A.items.filter((x, k) => k !== A.idx && x.status === 'done').at(-1) || A.items[A.idx - 1];
  if (!prev) return '';
  const z = zoneOf(it.id), k = placeKey(it.id);
  if (placeKey(prev.id) === k) return '';
  const here = A.items.filter(x => x.status === 'todo' && placeKey(x.id) === k).length;
  const f = G.floorOf(it.id), f0 = G.floorOf(prev.id);
  const go = f && f0 && f !== f0 ? `${G.floorIdx(f) > G.floorIdx(f0) ? 'Sube' : 'Baja'} a la ${G.FLOORS[f].name.toLowerCase()} · ${ZONES[z].short.toLowerCase()}` : `Cambia a la ${ZONES[z].name.toLowerCase()}${f ? ' (' + G.FLOORS[f].name.toLowerCase() + ')' : ''}`;
  return `<div class="mode-banner zbanner z-${z}">${icon('pin')}<span>${go} · ${here} ${here === 1 ? 'ejercicio' : 'ejercicios'} aquí</span></div>`;
}

// Dónde se hace: máquina Technogym (nombre de la placa) + zona
function whereBox(id) {
  const ex = EXERCISES[id], tg = TECHNOGYM[id], z = zoneOf(id);
  return `<div class="where-box z-${z}">
    <div class="wb-main">${icon('pin')}<div><b>${tg ? tg.name : ex.machine}</b><small>${tg ? tg.what : ''}</small></div></div>
    <p class="wb-sub">${placeName(id)}${tg && !/Esterilla|mancuerna|Banco/i.test(tg.name) ? ' · busca este nombre en la placa de la máquina' : ''}</p>
  </div>`;
}

const slowBadge = ex => ex.art?.B && !ex.art.at && !(ex.art.dur < 2000) ? `<span class="slow-badge ${ui.slow ? 'on' : ''}">${ui.slow ? 'Cámara lenta' : 'Toca: cámara lenta'}</span>` : '';

function swapBtn(id, action, note = '', extra = '') {
  const e = EXERCISES[id];
  return `<button class="swap ${extra}" data-a="${action}" data-id="${id}"><span class="thumb">${artSVG(e.art, 1)}</span><span class="sw-txt"><b>${e.name}</b><small>${TECHNOGYM[id] ? TECHNOGYM[id].name + ' · ' : ''}${e.machine}</small>${note ? `<em>${note}</em>` : ''}</span></button>`;
}

function altSection(id, slot) {
  const pinned = S.settings[slot]?.swapTo;
  return `<section class="card"><p class="eyebrow">Variantes de este movimiento</p>
    <p class="small muted">${pinned ? `Fijado: siempre <b>${EXERCISES[pinned].name}</b>.` : 'La app las rota sola: los accesorios cada 6 semanas y los ejercicios principales cada 12. Durante la sesión puedes cambiar a cualquiera si la máquina está ocupada.'}</p>
    <div class="swaps">${optionsFor(slot).map(o => swapBtn(o, 'openEx', [o === slot ? 'Base' : EXERCISES[o].swapOnly ? 'Solo como recambio' : 'Alternativa', pinned === o ? 'fijado' : ''].filter(Boolean).join(' · '), o === id ? 'cur' : '')).join('')}</div>
    ${pinned === id ? `<button class="btn ghost sm" data-a="unpin" data-id="${slot}">Volver a la rotación automática</button>` : EXERCISES[id].swapOnly ? '' : `<button class="btn ghost sm" data-a="pin" data-slot="${slot}" data-id="${id}">Usar siempre este</button>`}
  </section>`;
}

function viewExercise(id) {
  const ex = EXERCISES[id];
  const st = P.getSetting(S.settings, id);
  const pts = exerciseSeries(id);
  return `<main class="page exd" style="--gc:${GROUPS[ex.group].color}">
    <header class="r-top"><button class="icon-btn" data-a="closeEx" aria-label="Volver">${icon('back')}</button><span class="block-chip">${GROUPS[ex.group].name}</span><span></span></header>
    <div class="art-wrap" data-anim="${id}" data-a="slowmo">${artSVG(ex.art, 0, 'big')}${slowBadge(ex)}</div>
    <h1 class="ex-name">${ex.name}</h1>
    ${whereBox(id)}
    ${ex.zone !== 'cardio' && !S.active ? `<button class="btn ${ui.pick.includes(id) ? '' : 'primary'} sm" data-a="pick" data-id="${id}">${icon(ui.pick.includes(id) ? 'check' : 'plus')} ${ui.pick.includes(id) ? 'En mi rutina a medida (quitar)' : 'Añadir a mi rutina a medida'}</button>` : ''}
    <div class="chips">${ex.muscles.map(m => `<span class="chip">${m}</span>`).join('')}</div>
    <p class="why">${ex.why}</p>
    <section class="card">
      <p class="eyebrow">Tu objetivo actual</p>
      <p class="big-line">${ex.kind === 'reps' ? `${P.targetText(id, st)}${!ex.bodyweight && st.kg != null ? ' · ' + P.fmtKg(st.kg) + ' ' + P.kgUnit(ex) : ''}` : ex.kind === 'time' ? ex.minutes + ' min' : P.targetText(id, st) + (ex.kind === 'carry' ? ' · ' + P.fmtKg(st.kg) + ' kg' : '')}</p>
      ${ex.levels ? `<p class="small muted">Nivel ${st.level + 1} de ${ex.levels.length}: ${ex.levels[st.level].name}</p>` : ''}
      <button class="mynote ${st.note ? '' : 'empty'}" data-a="sheet" data-s="note" data-id="${id}">${icon('gear')} ${st.note ? 'Mi ajuste: ' + esc(st.note) : 'Apunta tu ajuste de máquina'}</button>
      ${!ex.bodyweight && (ex.kind === 'reps' || ex.kind === 'carry') ? `<button class="btn ghost sm" data-a="sheet" data-s="kg" data-id="${id}">Cambiar peso de trabajo</button>` : ''}
    </section>
    <section class="card">
      <p class="eyebrow">${icon('pin')} Zona en tu gimnasio</p>
      <div class="seg-pick wrap zpick">${Object.entries(ZONES).filter(([z]) => z !== 'cardio' || ex.group === 'cardio').map(([z, Z]) => `<button class="${zoneOf(id) === z ? 'on' : ''}" data-a="setZone" data-id="${id}" data-v="${z}">${Z.short}</button>`).join('')}</div>
      <p class="small muted">La sesión se ordena por zonas para que no vayas y vuelvas. Si en tu gimnasio este ejercicio está en otra zona, márcala aquí.</p>
    </section>
    <section class="card tech-body">
      <h4>Colócate</h4><ul>${ex.setup.map(x => `<li>${x}</li>`).join('')}</ul>
      <h4>Mientras lo haces</h4><ul class="ok">${ex.cues.map(x => `<li>${x}</li>`).join('')}</ul>
      <h4>Evita</h4><ul class="no">${ex.avoid.map(x => `<li>${x}</li>`).join('')}</ul>
    </section>
    ${ex.kind === 'reps' && !ex.bodyweight || ex.kind === 'carry' ? `<section class="card"><p class="eyebrow">Evolución</p>${lineChart(pts, { unit: P.kgUnit(ex), color: 'var(--c-fuerza)' })}</section>` : ''}
    ${SLOT_OF[id] ? altSection(id, SLOT_OF[id]) : ''}
  </main>`;
}

// ───────── MI GIMNASIO: máquinas y plantas ─────────
function gymCard() {
  const g = G.gymSummary(), fl = G.floorsInUse();
  return `<section class="card">
    <p class="eyebrow">${icon('pin')} Mi gimnasio</p>
    <p><b>${g.has}</b> de ${g.total} máquinas o zonas · <b>${g.placed}</b> con planta${fl.length ? ' (' + fl.map(f => G.FLOORS[f].short).join(', ') + ')' : ''}</p>
    <p class="small muted">Dime qué máquinas hay y en qué planta está cada una: ordeno las sesiones para que cambies de planta lo mínimo y no te mando a máquinas que no existen.</p>
    <button class="btn" data-a="gymOpen">${icon('gear')} Configurar máquinas y plantas</button>
  </section>`;
}
function viewGym() {
  const count = f => Object.keys(G.EQUIPMENT).filter(k => G.hasEquip(k) && G.equipCfg(k).floor === f).length;
  const none = Object.keys(G.EQUIPMENT).filter(k => G.hasEquip(k) && !G.equipCfg(k).floor).length;
  const off = Object.keys(G.EQUIPMENT).filter(k => !G.hasEquip(k)).length;
  return `<main class="page gym">
    <header class="r-top"><button class="icon-btn" data-a="gymClose" aria-label="Volver">${icon('back')}</button><span class="block-chip">Perfil</span><span></span></header>
    <h1>Mi gimnasio</h1>
    <p class="muted">Deja marcadas las máquinas que usas y di en qué planta están. Las que desmarques no salen en tus sesiones: las cambio por la alternativa más parecida.</p>
    <section class="card"><p class="eyebrow">Plantas por las que te mueves</p><div class="seg-pick">${G.FLOOR_ORDER.map(f => `<button class="${G.floorOff(f) ? '' : 'on'}" data-a="gymFloorUse" data-v="${f}">${G.FLOORS[f].short}</button>`).join('')}</div><p class="small muted">Si apagas una planta, dejo fuera todo lo que hayas situado en ella.</p></section>
    <div class="gym-sum">${G.FLOOR_ORDER.map(f => `<span><b>${count(f)}</b>${G.FLOORS[f].name}</span>`).join('')}<span class="${none ? 'warn' : ''}"><b>${none}</b>Sin planta</span><span><b>${off}</b>No las uso</span></div>
    ${G.EQUIP_CATS.map((c, ci) => `<section class="card gym-cat">
      <div class="gc-head"><p class="eyebrow">${c.name}</p><div class="gc-all"><small>Todas en</small>${G.FLOOR_ORDER.map(f => `<button data-a="gymFloorAll" data-c="${ci}" data-v="${f}">${G.FLOORS[f].short}</button>`).join('')}</div></div>
      ${c.keys.map(k => { const q = G.EQUIPMENT[k], cfg = G.equipCfg(k); return `<div class="gym-row ${G.hasEquip(k) ? '' : 'off'}">
        <label class="gr-has"><input type="checkbox" data-a="gymHas" data-k="${k}" ${cfg.has ? 'checked' : ''}><span><b>${q.name}</b><small>${q.what}${!cfg.has ? ' · no la uso' : G.hasEquip(k) ? '' : ' · en una planta que no usas'}</small></span></label>
        <div class="seg-pick gr-floor">${G.FLOOR_ORDER.map(f => `<button class="${cfg.floor === f ? 'on' : ''}" data-a="gymFloor" data-k="${k}" data-v="${f}" ${cfg.has ? '' : 'disabled'}>${G.FLOORS[f].short}</button>`).join('')}</div>
      </div>`; }).join('')}
    </section>`).join('')}
    <p class="small muted center">Se guarda al momento y se copia en la nube con tu perfil, así Claude también lo tiene en cuenta cuando revise tu programa.</p>
    <button class="btn primary" data-a="gymClose">${icon('check')} Listo</button>
  </main>`;
}
function setEquip(k, patch) {
  const equip = { ...(S.prefs.gym?.equip || {}) };
  equip[k] = { ...G.equipCfg(k), ...patch };
  S.prefs.gym = { ...(S.prefs.gym || {}), equip };
  G.setGym(S.prefs.gym); save(); enqueue('profile', 'me');
}

// ───────── PERFIL ─────────
function viewProfile() {
  const p = S.profile;
  const phase = C.programPhase(S.sessions, p.startDate, P.todayISO());
  const mets = Object.values(S.metrics).sort((a, b) => a.date.localeCompare(b.date));
  return `<header class="top"><div><h1>Perfil</h1></div>${syncPill()}</header>
  <section class="card">
    <p class="eyebrow">Tus datos</p>
    <div class="form">
      <label>Nombre<input data-f="name" value="${esc(p.name)}" autocomplete="given-name"></label>
      <div class="row2">
        <label>Año de nacimiento<input data-f="birthYear" inputmode="numeric" value="${esc(p.birthYear)}"></label>
        <label>Altura (cm)<input data-f="heightCm" inputmode="numeric" value="${esc(p.heightCm)}"></label>
      </div>
      <label>Zona a proteger / notas médicas<input data-f="backNotes" value="${esc(p.backNotes)}" placeholder="Ej.: protrusión lumbar"></label>
      <button class="btn" data-a="saveProfile">Guardar</button>
    </div>
  </section>
  <section class="card">
    <p class="eyebrow">Peso corporal</p>
    <div class="row2 end">
      <label>Hoy (kg)<input data-f="todayKg" inputmode="decimal" placeholder="${esc(p.weightKg)}"></label>
      <button class="btn" data-a="saveWeight">Registrar</button>
    </div>
    ${lineChart(mets.map(m => ({ x: m.date, y: m.kg })), { unit: 'kg', color: 'var(--c-core)' })}
  </section>
  ${weekPrefsCard()}
  ${gymCard()}
  <section class="card">
    <p class="eyebrow">Copia en la nube y conexión con Claude</p>
    ${cloudBlock()}
  </section>
  <section class="card">
    <p class="eyebrow">Programa</p>
    <p>Semana <b>${phase.week}</b> entrenada · ${phase.name}</p><p class="small muted">${phase.info}</p>
    <p class="small muted">Las semanas cuentan solo si haces fuerza. Una semana sin venir funciona como descarga, y un parón de 4 semanas reinicia la adaptación.</p>
    <p class="small muted">Inicio: ${fmtDate(p.startDate)}</p>
    <button class="btn ghost sm" data-a="sheet" data-s="restart">Reiniciar el programa desde hoy</button>
  </section>
  <section class="card">
    <p class="eyebrow">Durante la sesión</p>
    <label class="toggle"><input type="checkbox" data-a="pref" data-k="music" ${musicMode() ? 'checked' : ''}><span>Escucho música mientras entreno: no cortarla (pitidos en vez de voz)</span></label>
    <label class="toggle"><input type="checkbox" data-a="pref" data-k="voice" ${S.prefs.voice ? 'checked' : ''} ${musicMode() ? 'disabled' : ''}><span>Voz que te guía (cambios de lado, descansos)${musicMode() ? ' · desactivada con música' : ''}</span></label>
    <label class="toggle"><input type="checkbox" data-a="pref" data-k="sound" ${S.prefs.sound ? 'checked' : ''}><span>Pitidos de temporizador</span></label>
  </section>
  <section class="card note k-warning">
    <p class="eyebrow">${icon('warn')} Señales para parar</p>
    <p>Para y consulta con tu médico si notas dolor que baja por la pierna, hormigueo, pérdida de fuerza o dolor que empeora durante la sesión. La app no sustituye a tu médico ni a tu fisioterapeuta.</p>
  </section>
  <button class="btn ghost sm" data-a="export">Exportar mis datos (JSON)</button>
  <p class="muted small center ver">App Gym · v1.10</p>`;
}

function weekPrefsCard() {
  const t = C.targetsOf(S.prefs), gd = C.gymDaysOf(S.prefs);
  const pick = (k, arr) => `<div class="seg-pick">${arr.map(n => `<button class="${t[k] === n ? 'on' : ''}" data-a="target" data-k="${k}" data-v="${n}">${n}</button>`).join('')}</div>`;
  return `<section class="card">
    <p class="eyebrow">Tu semana</p>
    <p class="small muted">Plan de fuerza</p>
    <div class="seg-pick">${[['militar', 'Calistenia militar'], ['maquinas', 'Máquinas A/B/C']].map(([v, l]) => `<button class="${C.planOf(S.prefs) === v ? 'on' : ''}" data-a="plan" data-v="${v}">${l}</button>`).join('')}</div>
    <p class="small muted">Cada mañana eliges qué haces; con esto la app reparte lo que falta.</p>
    <div class="pick-row"><span>Fuerza por semana</span>${pick('fuerza', [2, 3, 4])}</div>
    <div class="pick-row"><span>Spinning por semana</span>${pick('spinning', [0, 1, 2, 3])}</div>
    <p class="small muted">Días que sueles poder ir</p>
    <div class="seg-pick days">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="${gd.includes(d) ? 'on' : ''}" data-a="gymDay" data-v="${d}">${P.DAY_SHORT[d]}</button>`).join('')}</div>
    <p class="small muted">Lo recomendable: 3 de fuerza (2 como mínimo para mantener) y nunca dos días seguidos de fuerza.</p>
  </section>`;
}

function cloudBlock() {
  if (!hasCloud()) return '<p class="small muted">La copia en la nube no está disponible en este momento (sin conexión al cargar). Tus datos se guardan en el móvil.</p>';
  if (!user) {
    return `<p class="small muted">Crea una cuenta (o entra) para guardar todo en la base de datos, no perder nada si cambias de móvil y que Claude pueda analizar tu histórico y dejarte notas aquí.</p>
    <div class="form">
      <label>Email<input data-f="email" type="email" autocomplete="email" inputmode="email"></label>
      <label>Contraseña<input data-f="pw" type="password" autocomplete="current-password"></label>
      <div class="row2"><button class="btn primary" data-a="login">Entrar</button><button class="btn" data-a="signup">Crear cuenta</button></div>
      <button class="link" data-a="forgot">¿Olvidaste la contraseña?</button>
    </div>`;
  }
  return `<p>Conectado como <b>${esc(user.email)}</b></p>
    <p class="small muted">${{ ok: 'Todo guardado.', syncing: 'Sincronizando…', pending: `${S.queue.length} cambios pendientes de subir.`, offline: 'Sin conexión: se subirá solo al recuperarla.', error: 'Error: ' + esc(cloud.error || '') }[cloud.status] || ''}${S.lastSync ? ' Última sincronización: ' + new Date(S.lastSync).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }) : ''}</p>
    <div class="row2"><button class="btn" data-a="syncNow">Sincronizar ahora</button><button class="btn ghost" data-a="logout">Cerrar sesión</button></div>`;
}

// ───────── ONBOARDING / RECUPERACIÓN ─────────
function viewOnboarding() {
  return `<main class="page onboard">
    <div class="art-wrap" data-anim="bird_dog">${artSVG(EXERCISES.bird_dog.art, 0, 'big')}</div>
    <h1>Tu plan de fuerza,<br><span class="accent">pensado para tu espalda</span></h1>
    <p class="muted">Sesiones de máximo 45 minutos. La app te dice qué toca, en qué máquina, con qué peso y cuánto descansar. Y va subiendo la carga según cómo te va.</p>
    <ol class="how">
      <li><b>Cada mañana eliges</b> fuerza o spinning. Te digo qué conviene según lo que llevas de semana.</li>
      <li><b>La sesión se adapta</b> a los días que llevas sin venir, a si ayer hiciste fuerza y a cómo está tu espalda.</li>
      <li><b>Objetivo semanal:</b> 3 de fuerza y 2 de spinning, 45 minutos como máximo.</li>
    </ol>
    <section class="card">
      <div class="form">
        <label>¿Cómo te llamas?<input data-f="name" autocomplete="given-name"></label>
        <div class="row2">
          <label>Año de nacimiento<input data-f="birthYear" inputmode="numeric"></label>
          <label>Altura (cm)<input data-f="heightCm" inputmode="numeric"></label>
        </div>
        <div class="row2">
          <label>Peso (kg)<input data-f="weightKg" inputmode="decimal"></label>
          <label>Zona a proteger<input data-f="backNotes" placeholder="Ej.: zona lumbar"></label>
        </div>
        <button class="btn primary xl" data-a="onboard">Empezar</button>
      </div>
    </section>
    ${hasCloud() ? `<button class="link center" data-a="sheet" data-s="login">Ya tengo cuenta: recuperar mis datos</button>` : ''}
  </main>`;
}
function viewRecovery() {
  return `<main class="page"><h1>Nueva contraseña</h1><section class="card"><div class="form">
    <label>Contraseña nueva<input data-f="newpw" type="password" autocomplete="new-password"></label>
    <button class="btn primary" data-a="setPw">Guardar</button></div></section></main>`;
}

// ───────── HOJAS (bottom sheets) ─────────
function viewSheet() {
  const s = typeof ui.sheet === 'string' ? { type: ui.sheet } : ui.sheet;
  let body = '';
  const T = S.profile ? todayInfo() : null;
  switch (s.type) {
    case 'mine':
      body = mineSheet();
      break;
    case 'pain':
      body = `<h2>¿Cómo está tu espalda ahora?</h2><p class="muted">0 = nada · 10 = dolor máximo. Con esto adapto la sesión.</p>
      <div class="painpad">${[...Array(11)].map((_, i) => `<button class="pain p${i}" data-a="painGo" data-v="${i}">${i}</button>`).join('')}</div>
      <div class="legend3"><span>0-2 normal</span><span>3-4 sesión suave</span><span>5+ solo movilidad</span></div>
      <p class="small muted">Si notas dolor que baja por la pierna, hormigueo o pérdida de fuerza, hoy no entrenes y consulta a tu médico.</p>`;
      break;
    case 'feel': {
      const it = S.active.items[S.active.idx], cm = s.circ ? circMembers(s.circ) : null;
      body = `<h2>${cm ? cm[0].circ.name + ' terminado' : EXERCISES[it.id].name}</h2>
      ${cm ? `<p class="muted small">¿Alguno te ha molestado en la espalda? Márcalo (si no, no toques nada).</p><div class="back-list">${cm.map(x => `<label class="toggle back"><input type="checkbox" data-back="${x.id}"><span>${EXERCISES[x.id].name}</span></label>`).join('')}</div>`
        : '<label class="toggle back"><input type="checkbox" id="backFlag"><span>He notado molestia en la espalda</span></label>'}
      <p class="muted">${cm ? '¿Cómo han ido las rondas?' : '¿Cómo ha ido?'}</p>
      <div class="feel">
        <button data-a="feel" data-v="facil" class="f-facil"><b>😌</b>Fácil<small>me sobraban reps</small></button>
        <button data-a="feel" data-v="bien" class="f-bien"><b>💪</b>Justo<small>exigente pero bien</small></button>
        <button data-a="feel" data-v="duro" class="f-duro"><b>😣</b>Duro<small>al límite / técnica peor</small></button>
      </div>
      ${(() => { const A = S.active, free = x => x.status === 'todo' && !(cm && x.circ?.id === s.circ), nx = A.items.find((x, k) => k > A.idx && free(x)) || A.items.find((x, k) => k !== A.idx && free(x)); if (!nx) return ''; const moves = placeKey(nx.id) !== placeKey(it.id); return `<p class="next-ex ${moves ? 'moves' : ''}">${icon('pin')} Siguiente: <b>${EXERCISES[nx.id].name}</b> · ${moves ? 'cambia a ' : ''}${placeShort(nx.id).toLowerCase()}</p>`; })()}`;
      break;
    }
    case 'finish':
      body = `<h2>Última pregunta</h2>
      <p class="muted">¿Cómo está tu espalda ahora? (0-10)</p>
      <div class="painpad sm">${[...Array(11)].map((_, i) => `<button class="pain p${i} ${s.pain === i ? 'on' : ''}" data-a="finPain" data-v="${i}">${i}</button>`).join('')}</div>
      <p class="muted">¿Cómo de dura ha sido la sesión? (1-10)</p>
      <div class="painpad sm rpe">${[...Array(10)].map((_, i) => `<button class="pain ${s.rpe === i + 1 ? 'on' : ''}" data-a="finRpe" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>
      <label class="note-in">Notas (opcional)<textarea data-f="notes" rows="2" placeholder="Ej.: la máquina de remo estaba ocupada…">${esc(s.notes || '')}</textarea></label>
      <button class="btn primary xl" data-a="finish" ${s.pain == null || s.rpe == null ? 'disabled' : ''}>Guardar sesión</button>`;
      break;
    case 'exit':
      body = `<h2>¿Qué hacemos?</h2>
      <button class="btn xl" data-a="pauseSession">Salir y continuar luego</button>
      <button class="btn xl" data-a="endNow">Terminar ya (guardar lo hecho)</button>
      <button class="btn danger" data-a="discard">Descartar sesión</button>`;
      break;
    case 'map':
      body = `<h2>Sesión de hoy</h2><p class="muted small">Toca un ejercicio para ir a él.</p><ol class="map">${S.active.items.map((it, k) => `${k === 0 || placeKey(S.active.items[k - 1].id) !== placeKey(it.id) ? `<li class="zone-h z-${zoneOf(it.id)}">${placeName(it.id)}</li>` : ''}<li><button class="s-${it.status} ${k === S.active.idx ? 'cur' : ''}" data-a="jump" data-i="${k}" style="--c:${GROUPS[it.g].color}">
        <i></i><b>${EXERCISES[it.id].name}</b><small>${it.status === 'done' ? 'Hecho' : it.status === 'skipped' ? (it.trimmed ? 'Quitado por tiempo' : 'Saltado') : (it.extra ? 'Extra · ' : '') + setsSummary(it)}</small></button></li>`).join('')}</ol>`;
      break;
    case 'note': {
      const st = P.getSetting(S.settings, s.id);
      body = `<h2>Tu ajuste de máquina</h2><p class="muted">${EXERCISES[s.id].name}. Apunta lo que te sirva para colocarte rápido la próxima vez.</p>
      <label class="note-in"><input data-f="mnote" value="${esc(st.note)}" placeholder="Ej.: asiento 4, respaldo 2, agarre neutro"></label>
      <button class="btn primary" data-a="saveNote" data-id="${s.id}">Guardar</button>`;
      break;
    }
    case 'kg': {
      const st = P.getSetting(S.settings, s.id);
      body = `<h2>Peso de trabajo</h2><p class="muted">${EXERCISES[s.id].name}</p>
      <label class="note-in"><input data-f="kgset" inputmode="decimal" value="${st.kg ?? ''}"></label>
      <button class="btn primary" data-a="saveKg" data-id="${s.id}">Guardar</button>`;
      break;
    }
    case 'checkin': {
      const qs = { ...M.CHECKIN_Q, ...(s.kind === 'month' ? M.CHECKIN_MONTH_Q : {}) };
      const ok = M.requiredKeys(s.kind).every(k => s.a[k] != null);
      body = `<h2>${s.kind === 'month' ? 'Revisión de 4 semanas' : 'Revisión semanal'}</h2>
      <p class="muted small">${s.kind === 'month' ? 'Con esto preparo tu informe del mes y decido si el programa necesita cambios.' : 'Con esto ajusto la carga de esta semana.'}</p>
      ${Object.entries(qs).map(([k, q]) => `<div class="ci-q"><p>${q.q}</p>${q.hint ? `<small>${q.hint}</small>` : ''}
        <div class="seg-pick wrap">${q.opts.map(([v, l]) => `<button class="${String(s.a[k]) === String(v) ? 'on' : ''}" data-a="ci" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div></div>`).join('')}
      ${s.a.legs === 'si' ? '<div class="adj"><p><b>Importante:</b> dolor que baja por la pierna, hormigueo o pérdida de fuerza son señales para consultar a tu médico. Mientras tanto la app solo te propondrá movilidad y core suave.</p></div>' : ''}
      <div class="row2"><label class="note-in">Peso hoy (kg)<input data-f="ciKg" inputmode="decimal" value="${esc(s.kg ?? '')}" placeholder="opcional"></label>${s.kind === 'month' ? `<label class="note-in">Cintura (cm)<input data-f="ciWaist" inputmode="decimal" value="${esc(s.waist ?? '')}" placeholder="a la altura del ombligo"></label>` : ''}</div>
      <label class="note-in">¿Algo que deba saber? (opcional)<textarea data-f="ciNote" rows="2">${esc(s.note || '')}</textarea></label>
      <button class="btn primary xl" data-a="ciSave" ${ok ? '' : 'disabled'}>Guardar revisión</button>`;
      break;
    }
    case 'swap': {
      const A = S.active, it = A.items[A.idx];
      const slot = it.slot || SLOT_OF[it.id] || it.id;
      const pNow = placeKey(it.id), opts = altsFor(it), eq = G.equipOf(it.id);
      const later = A.items.some((x, k) => k > A.idx && x.status === 'todo');
      body = `<h2>${EXERCISES[it.id].name}</h2>
      ${later ? `<button class="btn xl" data-a="busy">${icon('clock')} Está ocupada: lo hago después</button>` : '<p class="muted small">Es el último ejercicio: si la máquina está ocupada, cámbialo por otro.</p>'}
      ${eq && eq !== 'esterilla' ? `<button class="btn" data-a="noHay" data-k="${eq}">${icon('x')} No uso ${esc(G.EQUIPMENT[eq].name)}: no la hay o está en otra planta</button>` : ''}
      ${opts.length ? `<p class="eyebrow sw-title">O cámbialo por</p>
      <div class="swaps">${opts.slice(0, 8).map(id => swapBtn(id, 'swapTo', [placeKey(id) === pNow ? 'Aquí mismo' : placeShort(id), id === slot ? 'el de base' : EXERCISES[id].swapOnly ? 'con tu peso' : ''].filter(Boolean).join(' · '))).join('')}</div>
      <label class="toggle"><input type="checkbox" id="pinSwap"><span>Usar siempre el que elija (no rotar)</span></label>`
      : '<p class="muted small">Este ejercicio no tiene alternativas: forma parte de tu base de core y progresa por niveles.</p>'}`;
      break;
    }
    case 'spin':
      body = `<h2>Spinning hecho 🚴</h2>
      <p class="muted">¿Cómo ha sido?</p>
      <div class="seg-pick">${[['suave', 'Suave (zona 2)'], ['intenso', 'Intenso / intervalos']].map(([k, l]) => `<button class="${s.kind === k ? 'on' : ''}" data-a="spinKind" data-v="${k}">${l}</button>`).join('')}</div>
      <p class="muted">¿Cómo está tu espalda? (0-10)</p>
      <div class="painpad sm">${[...Array(11)].map((_, i) => `<button class="pain p${i} ${s.pain === i ? 'on' : ''}" data-a="spinPain" data-v="${i}">${i}</button>`).join('')}</div>
      <p class="muted">Esfuerzo (1-10)</p>
      <div class="painpad sm rpe">${[...Array(10)].map((_, i) => `<button class="pain ${s.rpe === i + 1 ? 'on' : ''}" data-a="spinRpe" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>
      <label class="note-in">Minutos<input data-f="spinMin" inputmode="numeric" value="${s.min || 45}"></label>
      <button class="btn primary xl" data-a="saveSpin" ${s.pain == null || s.rpe == null ? 'disabled' : ''}>Guardar</button>`;
      break;
    case 'session': {
      const ses = S.sessions[s.id];
      const sets = Object.values(S.sets).filter(x => x.sessionId === s.id).sort((a, b) => (a.doneAt || '').localeCompare(b.doneAt || ''));
      const byEx = {};
      for (const x of sets) (byEx[x.exId] = byEx[x.exId] || []).push(x);
      body = `<h2>${ses.type === 'spinning' ? 'Spinning' : P.TEMPLATES[ses.template]?.name || cap(ses.type)}</h2>
      <p class="muted">${fmtDate(ses.date)} · ${Math.round(ses.durationMin || 0)} min · espalda ${ses.painBefore ?? '–'}→${ses.painAfter ?? '–'} · esfuerzo ${ses.rpe ?? '–'}</p>
      ${ses.notes ? `<p>“${esc(ses.notes)}”</p>` : ''}
      <div class="detail">${Object.entries(byEx).map(([id, xs]) => `<div><b>${EXERCISES[id]?.name || id}</b><span>${xs.map(x => x.warmup ? `<i>aprox ${P.fmtKg(x.kg)}</i>` : x.kg != null ? `${P.fmtKg(x.kg)}×${x.reps ?? x.secs + 's'}` : x.reps != null ? `${x.reps}${x.secs ? '×' + x.secs + 's' : ''}` : `${x.secs}s`).join(' · ')}</span></div>`).join('') || '<p class="muted">Sin series registradas.</p>'}</div>
      <button class="btn danger sm" data-a="delSession" data-id="${s.id}">Borrar esta sesión</button>`;
      break;
    }
    case 'restart':
      body = `<h2>¿Reiniciar el programa?</h2><p class="muted">Vuelves a la semana 1 (adaptación). Tu historial y tus pesos se mantienen.</p>
      <button class="btn primary" data-a="restart">Sí, empezar desde hoy</button>`;
      break;
    case 'login':
      body = `<h2>Entrar</h2>${cloudBlock()}`;
      break;
  }
  const still = s.touched ? 'still' : '';
  return `<div class="sheet-bg ${still}" data-a="closeSheet"></div><div class="sheet ${still}" role="dialog" aria-modal="true"><div class="grab"></div>${body}</div>`;
}

// ───────── manejadores ─────────
const val = f => app.querySelector(`[data-f="${f}"]`)?.value?.trim() ?? '';
const num = f => { const v = parseFloat(val(f).replace(',', '.')); return Number.isFinite(v) ? v : null; };

function updateSetting(id, patch) {
  S.settings[id] = { ...P.getSetting(S.settings, id), ...patch, updatedAt: new Date().toISOString(), updatedBy: 'app' };
  enqueue('setting', id);
}

const actions = {
  tab: d => { ui.tab = d.t; render(); scrollTo(0, 0); },
  goProfile: () => { ui.tab = 'perfil'; render(); },
  sheet: d => { ui.sheet = { type: d.s, id: d.id }; render(); },
  closeSheet: () => {
    if (ui.sheet?.type === 'feel' || ui.sheet?.type === 'finish') return; // obligatorio
    ui.sheet = null; render();
  },
  resume: () => { ui.inSession = true; unlockAudio(); acquireWake(); render(); unstick(); },
  painGo: d => {
    const v = +d.v;
    const T = todayInfo();
    if (ui.sheet?.custom) return startSession('L', v, 'custom', T.plan.adj);
    if (T.choice === 'movilidad') startSession('M', v, 'movilidad');
    else startSession(T.tpl, v, 'fuerza', T.plan.adj);
  },
  choose: d => {
    const k = P.todayISO();
    if (d.v) S.dayType[k] = d.v; else delete S.dayType[k];
    S.dayTpl = null;
    save(); render(); scrollTo(0, 0);
  },
  chooseTpl: d => {
    const k = P.todayISO(), inCard = S.dayType[k] === 'fuerza';
    S.dayType[k] = 'fuerza'; S.dayTpl = { date: k, tpl: d.v };
    save(); render(); if (!inCard) scrollTo(0, 0);
  },
  plan: d => { S.prefs.plan = d.v; S.dayTpl = null; save(); enqueue('profile', 'me'); toast(d.v === 'militar' ? 'Plan: calistenia militar, 3 días en rotación' : 'Plan: máquinas, rutinas A, B y C'); render(); },
  another: () => { ui.another = true; delete S.dayType[P.todayISO()]; save(); render(); },
  spinSheet: () => { ui.sheet = { type: 'spin', kind: todayInfo().plan.spin.kind }; render(); },
  spinKind: d => { ui.sheet.kind = d.v; ui.sheet.min = val('spinMin'); render(); },
  target: d => { S.prefs.targets = { ...C.targetsOf(S.prefs), [d.k]: +d.v }; save(); enqueue('profile', 'me'); render(); },
  gymDay: d => {
    const v = +d.v, cur = C.gymDaysOf(S.prefs);
    const next = cur.includes(v) ? cur.filter(x => x !== v) : [...cur, v];
    if (!next.length) { toast('Deja al menos un día'); return; }
    S.prefs.gymDays = next; save(); enqueue('profile', 'me'); render();
  },
  startCore: () => { unlockAudio(); startSession('X', null, 'core'); },
  toggleSet: d => {
    const A = S.active, it = A.items[A.idx], i = +d.i, s = it.sets[i];
    unlockAudio();
    if (s.done) { // deshacer
      s.done = false;
      if (s.logId) { delete S.sets[s.logId]; enqueue('set', s.logId, 'delete'); s.logId = null; }
      A.rest = null; save(); render(); return;
    }
    // marcar también las anteriores pendientes
    for (let j = 0; j < i; j++) if (!it.sets[j].done) logSet(it, j);
    logSet(it, i);
    beep(760, 0.08);
    afterSet(it);
  },
  step: d => {
    const A = S.active, it = A.items[A.idx], i = +d.i, s = it.sets[i], ex = EXERCISES[it.id];
    const dir = +d.d;
    if (d.f === 'kg') {
      const inc = ex.incKg || 2.5;
      const nv = Math.max(0, +((s.kg ?? 0) + dir * inc).toFixed(2));
      // propaga a las series siguientes no hechas (no a la aproximación)
      it.sets.forEach((x, j) => { if (j >= i && !x.done && !!x.warmup === !!s.warmup) x.kg = nv; });
    } else {
      s.reps = Math.max(0, (s.reps ?? 0) + dir);
    }
    save(); render();
  },
  startGuided: d => startGuided(+d.i),
  gPause: () => {
    const G = S.active.guided;
    if (G.paused) { G.stepEnd = Date.now() + G.pausedRem * 1000; G.paused = false; }
    else { G.pausedRem = Math.max(0, (G.stepEnd - Date.now()) / 1000); G.paused = true; }
    save(); render();
  },
  gStop: () => guidedDone(true),
  restAdd: d => { const R = S.active.rest; R.endAt += +d.d * 1000; R.total = Math.max(5, R.total + +d.d); save(); render(); },
  restSkip: () => { S.active.rest = null; save(); render(); },
  feel: d => {
    const A = S.active, it = A.items[A.idx];
    if (ui.sheet?.circ) {
      const m = circMembers(ui.sheet.circ), ups = [], backs = new Set([...document.querySelectorAll('[data-back]:checked')].map(x => x.dataset.back));
      for (const x of m) {
        const r = P.progress(x.id, P.getSetting(S.settings, x.id), x.sets, d.v, backs.has(x.id), A.phase);
        S.settings[x.id] = { ...r.st, updatedAt: new Date().toISOString(), updatedBy: 'app' };
        enqueue('setting', x.id);
        A.results[x.id] = { msg: r.msg, dir: r.dir || null, feel: d.v, back: backs.has(x.id) };
        x.status = 'done';
        if (r.dir === 'up') ups.push(EXERCISES[x.id].name);
      }
      ui.sheet = null; save();
      if (ups.length) toast(`Subes en: ${ups.join(', ')} 💪`, 'up');
      else if (backs.size) toast('Anotado: aflojo ese ejercicio la próxima vez', 'down');
      return advance(m);
    }
    const back = document.getElementById('backFlag')?.checked;
    const st = P.getSetting(S.settings, it.id);
    const r = P.progress(it.id, st, it.sets, d.v, back, A.phase);
    S.settings[it.id] = { ...r.st, updatedAt: new Date().toISOString(), updatedBy: 'app' };
    enqueue('setting', it.id);
    A.results[it.id] = { msg: r.msg, dir: r.dir || null, feel: d.v, back: !!back };
    it.status = 'done';
    ui.sheet = null;
    save();
    if (r.msg) { ui.toast = { msg: r.msg, kind: r.dir || '', id: Date.now() }; const id = ui.toast.id; setTimeout(() => { if (ui.toast?.id === id) { ui.toast = null; render(); } }, 2600); }
    advance();
  },
  swapTo: d => {
    const A = S.active, it = A.items[A.idx], slot = it.slot || SLOT_OF[it.id] || it.id;
    const pin = document.getElementById('pinSwap')?.checked;
    A.idx = swapItem(A.idx, d.id);
    if (pin) updateSetting(slot, { swapTo: d.id });
    A.rest = null; A.guided = null; ui.sheet = null; save();
    toast(pin ? `Cambiado y fijado: ${EXERCISES[d.id].name}` : `Cambiado: ${EXERCISES[d.id].name}`);
    render(); scrollTo(0, 0);
  },
  noHay: d => { // esa máquina no está: se apunta en Mi gimnasio y se cambia todo lo que la necesitaba
    const A = S.active, cur = A.items[A.idx];
    setEquip(d.k, { has: false });
    let target = cur, n = 0;
    for (const it of [...A.items]) {
      if (it.status !== 'todo' || G.available(it.id)) continue;
      const alt = altsFor(it)[0], k = A.items.indexOf(it);
      if (alt) { const nk = swapItem(k, alt); n++; if (it === cur) target = A.items[nk]; }
      else { it.status = it.circ && it.sets.some(s => s.done && !s.warmup) ? 'todo' : 'skipped'; it.sets = it.sets.filter(s => s.done); }
    }
    A.idx = A.items.indexOf(target); A.rest = null; A.guided = null; ui.sheet = null; save();
    toast(`Apuntado. ${n ? `He cambiado ${n} ${n > 1 ? 'ejercicios' : 'ejercicio'} por otros que sí puedes hacer.` : ''} Para volver a usarla: Perfil → Mi gimnasio.`);
    unstick(); scrollTo(0, 0);
  },
  pin: d => { updateSetting(d.slot, { swapTo: d.id }); save(); toast('Fijado: la app usará siempre este'); render(); },
  unpin: d => { updateSetting(d.id, { swapTo: null }); save(); toast('Vuelve a la rotación automática'); render(); },
  setZone: d => {
    const def = EXERCISES[d.id].zone;
    S.prefs.zones = { ...(S.prefs.zones || {}) };
    if (d.v === def) delete S.prefs.zones[d.id]; else S.prefs.zones[d.id] = d.v;
    setZoneOverrides(S.prefs.zones); save(); enqueue('profile', 'me'); toast('Zona guardada'); render();
  },
  slowmo: () => { ui.slow = !ui.slow; render(); },
  ciOpen: d => { ui.sheet = { type: 'checkin', kind: d.v, a: {} }; render(); },
  ciLater: () => { S.prefs.ciLater = P.todayISO(); save(); render(); },
  ci: d => {
    const sh = ui.sheet, el = document.querySelector('.sheet'), top = el?.scrollTop || 0;
    Object.assign(sh, { kg: val('ciKg'), waist: val('ciWaist'), note: val('ciNote'), touched: true });
    sh.a[d.k] = d.v !== '' && !isNaN(+d.v) ? +d.v : d.v;
    render();
    const el2 = document.querySelector('.sheet'); if (el2) el2.scrollTop = top;
  },
  ciSave: () => {
    const sh = ui.sheet, d = P.todayISO(), id = uid();
    const note = val('ciNote');
    const c = { id, date: d, kind: sh.kind, answers: { ...sh.a, ...(note ? { note } : {}) } };
    c.readiness = M.readiness(c);
    S.checkins[id] = c; enqueue('checkin', id);
    const kg = num('ciKg'), waist = num('ciWaist');
    if (kg || waist) {
      let m = Object.values(S.metrics).find(x => x.date === d);
      if (!m) { m = { id: uid(), date: d }; S.metrics[m.id] = m; }
      if (kg) { m.kg = kg; S.profile.weightKg = kg; enqueue('profile', 'me'); }
      if (waist) m.waist = waist;
      enqueue('metric', m.id);
    }
    ui.sheet = null; save();
    if (sh.kind === 'month') { ui.tab = 'hist'; toast('Revisión guardada. Aquí tienes tu informe del mes'); scrollTo(0, 0); }
    else toast(c.answers.legs === 'si' ? 'Guardado. Consulta con tu médico; mientras, movilidad y core suave' : 'Revisión guardada: plan de la semana ajustado');
    render();
  },
  reviewCopy: async () => {
    const T = todayInfo();
    const t = M.updateRequest(M.programReview(S, { phase: T.phase, targets: T.plan.targets })) + '\n' + buildReport();
    try { await navigator.clipboard.writeText(t); toast('Petición copiada. Pégamela en Claude.'); }
    catch (e) { prompt('Copia este texto:', t); }
  },
  reviewSnooze: () => {
    const T = todayInfo(), until = P.iso(new Date(Date.now() + 14 * 864e5));
    S.prefs.reviewSnooze = { ...(S.prefs.reviewSnooze || {}) };
    for (const r of M.programReview(S, { phase: T.phase, targets: T.plan.targets })) if (r.level !== 'warn') S.prefs.reviewSnooze[r.id] = until;
    save(); enqueue('profile', 'me'); toast('Oculto 14 días'); render();
  },
  busy: () => {
    ui.sheet = null;
    const A = S.active;
    const cur = A.items[A.idx];
    if (cur.circ) { // máquina ocupada en un circuito: se adelanta otra estación y luego se vuelve a esta
      const k = A.items.findIndex((x, j) => j !== A.idx && x.circ?.id === cur.circ.id && x.status === 'todo' && x.sets.some(s => !s.done));
      if (k < 0) { render(); toast('Es lo último del circuito: espera un poco o sáltalo'); return; }
      A.idx = k; A.rest = null; A.guided = null; save(); toast(`Primero ${EXERCISES[A.items[k].id].name.toLowerCase()}; luego vuelves a este`); return;
    }
    const nextTodo = A.items.findIndex((x, k) => k > A.idx && x.status === 'todo');
    if (nextTodo < 0) { toast('Es el último: espera un poco o sáltalo'); return; }
    A.items.splice(A.idx, 1);
    A.items.splice(nextTodo, 0, cur); // queda justo después del siguiente
    A.rest = null; A.guided = null;
    save(); toast('Lo hacemos en cuanto se libere');
  },
  skipEx: () => {
    const A = S.active, it = A.items[A.idx];
    A.rest = null; A.guided = null;
    if (it.circ) { // en un circuito se salta esa estación y se sigue con la ronda
      it.status = it.sets.some(s => s.done && !s.warmup) ? 'todo' : 'skipped';
      it.sets = it.sets.filter(s => s.done);
      const nx = P.nextStation(A.items, A.idx);
      if (nx) { A.idx = nx.k; save(); render(); scrollTo(0, 0); } else circuitDone(it.circ.id);
      return;
    }
    it.status = 'skipped'; advance();
  },
  jump: d => { const A = S.active; const k = +d.i; if (A.items[k].status !== 'todo') A.items[k].status = 'todo'; A.idx = k; A.rest = null; A.guided = null; ui.sheet = null; save(); render(); scrollTo(0, 0); },
  express: () => {
    const A = S.active, p = projection();
    const r = P.fitToTime(A.items, p.budgetSec - p.elapsed - 30, p.pace);
    save(); toast(r.changed ? `Ajustado: ${r.text}` : 'Ya está ajustado a tu tiempo'); render(); unstick();
  },
  tmode: d => { S.prefs.timeMode = d.v; if (d.v === 'until' && (!S.prefs.until || untilDate(S.prefs.until) - Date.now() < 15 * 6e4)) S.prefs.until = defaultUntil(); save(); render(); },
  techToggle: (d, el, e) => { e.preventDefault(); S.active.techOpen = !S.active.techOpen; save(); render(); },
  pauseSession: () => { ui.inSession = false; ui.sheet = null; releaseWake(); releaseAudio(); render(); },
  endNow: () => { ui.sheet = { type: 'finish' }; render(); },
  discard: () => { if (confirm('¿Seguro? Se borrará esta sesión.')) discardSession(); },
  finPain: d => { ui.sheet.pain = +d.v; ui.sheet.notes = val('notes'); render(); },
  finRpe: d => { ui.sheet.rpe = +d.v; ui.sheet.notes = val('notes'); render(); },
  finish: () => { const s = ui.sheet; finishSession(s.pain, s.rpe, val('notes')); },
  closeSummary: () => { ui.summary = null; ui.another = false; ui.tab = 'hoy'; render(); scrollTo(0, 0); },
  saveNote: d => { updateSetting(d.id, { note: val('mnote') }); ui.sheet = null; save(); toast('Ajuste guardado'); },
  saveKg: d => { const v = num('kgset'); if (v == null) return; updateSetting(d.id, { kg: v }); ui.sheet = null; save(); toast('Peso actualizado'); },
  spinPain: d => { ui.sheet.pain = +d.v; ui.sheet.min = val('spinMin'); render(); },
  spinRpe: d => { ui.sheet.rpe = +d.v; ui.sheet.min = val('spinMin'); render(); },
  saveSpin: () => {
    const s = ui.sheet, id = uid(), now = new Date();
    const min = num('spinMin') || 45;
    S.sessions[id] = { id, date: P.todayISO(), type: 'spinning', spinKind: s.kind || 'suave', status: 'done', painBefore: s.pain, painAfter: s.pain, rpe: s.rpe, startedAt: new Date(now - min * 6e4).toISOString(), finishedAt: now.toISOString(), durationMin: min, summary: { spinKind: s.kind || 'suave' } };
    enqueue('session', id); save(); ui.sheet = null; ui.another = false; toast('Spinning guardado 🚴'); render();
  },
  chartEx: d => { ui.chartEx = d.id; render(); },
  copyReport: async () => {
    const t = buildReport();
    try { await navigator.clipboard.writeText(t); toast('Resumen copiado. Pégalo en Claude.'); }
    catch (e) { prompt('Copia este texto:', t); }
  },
  openEx: d => { ui.ex = d.id; render(); scrollTo(0, 0); },
  libZone: d => { ui.libZone = d.v; ui.libArea = 'all'; LS.set('gymapp.libZone', d.v); render(); },
  libArea: d => { ui.libArea = d.v; render(); },
  libFloor: d => { ui.libFloor = d.v; render(); },
  gymOpen: () => { ui.gymCfg = true; ui.sheet = null; render(); scrollTo(0, 0); },
  gymClose: () => { ui.gymCfg = false; render(); scrollTo(0, 0); },
  gymHas: (d, el) => { setEquip(d.k, { has: el.checked }); render(); },
  gymFloor: d => { setEquip(d.k, { floor: G.equipCfg(d.k).floor === d.v ? null : d.v }); render(); },
  gymFloorUse: d => {
    const off = new Set(S.prefs.gym?.off || []);
    if (off.has(d.v)) off.delete(d.v); else if (off.size >= G.FLOOR_ORDER.length - 1) { toast('Deja al menos una planta'); return; } else off.add(d.v);
    S.prefs.gym = { ...(S.prefs.gym || {}), off: [...off] };
    G.setGym(S.prefs.gym); save(); enqueue('profile', 'me'); render();
  },
  gymFloorAll: d => { for (const k of G.EQUIP_CATS[+d.c].keys) if (G.hasEquip(k)) setEquip(k, { floor: d.v }); render(); toast(`${G.EQUIP_CATS[+d.c].name}: ${G.FLOORS[d.v].name.toLowerCase()}`); },
  qClear: () => { ui.q = ''; render(); app.querySelector('[data-live="q"]')?.focus(); },
  pick: d => {
    const on = ui.pick.includes(d.id);
    ui.pick = on ? ui.pick.filter(x => x !== d.id) : [...ui.pick, d.id];
    if (on && ui.gen) ui.gen = { ...ui.gen, edited: true };
    savePick();
    if (!ui.sheet && !ui.ex) toast(on ? `Quitado: ${EXERCISES[d.id].name}` : `Añadido a tu rutina (${ui.pick.length})`);
    else render();
  },
  pickLast: () => { ui.pick = LS.get('gymapp.lastPick', []).filter(id => EXERCISES[id]); ui.gen = null; savePick(); ui.sheet = { type: 'mine' }; render(); },
  pickClear: () => { ui.pick = []; ui.gen = null; savePick(); ui.sheet = null; render(); },
  pickStart: () => { ui.sheet = { type: 'pain', custom: true }; render(); },
  machRoutine: d => {
    const m = LB.MACHINES.find(x => x.name === d.m);
    if (!m) return;
    ui.gen = { kind: 'mach', m: m.name, seed: genSeed(), label: '' };
    makeGen();
  },
  areaRoutine: () => {
    const z = ui.libZone, a = ui.libArea;
    if (a === 'all') { ui.gen = { kind: 'zone', z, seed: genSeed(), label: '' }; makeGen(); return; }
    const ids = LB.areaRoutine(z, a, { settings: S.settings, seed: genSeed(), n: a === 'abdomen' ? 5 : 3 });
    const added = ids.filter(id => !ui.pick.includes(id));
    ui.pick = [...ui.pick, ...added]; savePick();
    toast(added.length ? `Añadidos ${added.length} de ${AREAS[a].name.toLowerCase()} (${LB.SECTIONS.find(x => x.z === z).name.toLowerCase()})` : 'Ya los tenías todos');
  },
  regen: () => { if (!ui.gen) return; ui.gen.seed++; makeGen(); },
  closeEx: () => { ui.ex = null; render(); },
  delSession: d => {
    if (!confirm('¿Borrar esta sesión del historial?')) return;
    for (const x of Object.values(S.sets)) if (x.sessionId === d.id) { delete S.sets[x.id]; }
    delete S.sessions[d.id]; enqueue('session', d.id, 'delete'); // las series se borran en cascada
    S.queue = S.queue.filter(q => !(q.kind === 'set' && !S.sets[q.key] && q.op !== 'delete'));
    save(); ui.sheet = null; render();
  },
  readNote: d => { const n = S.notes.find(x => x.id === d.id); if (n) { n.readAt = new Date().toISOString(); enqueue('note', n.id); save(); render(); } },
  onboard: () => {
    const name = val('name');
    if (!name) { toast('Pon tu nombre'); return; }
    S.profile = { name, birthYear: num('birthYear'), heightCm: num('heightCm'), weightKg: num('weightKg'), backNotes: val('backNotes'), startDate: P.todayISO() };
    if (S.profile.weightKg) { const id = uid(); S.metrics[id] = { id, date: P.todayISO(), kg: S.profile.weightKg }; enqueue('metric', id); }
    enqueue('profile', 'me'); save(); render();
  },
  saveProfile: () => {
    Object.assign(S.profile, { name: val('name') || S.profile.name, birthYear: num('birthYear'), heightCm: num('heightCm'), backNotes: val('backNotes') });
    enqueue('profile', 'me'); save(); toast('Guardado');
  },
  saveWeight: () => {
    const kg = num('todayKg'); if (!kg) return;
    const d = P.todayISO();
    let m = Object.values(S.metrics).find(x => x.date === d);
    if (!m) { m = { id: uid(), date: d }; S.metrics[m.id] = m; }
    m.kg = kg; S.profile.weightKg = kg;
    enqueue('metric', m.id); enqueue('profile', 'me'); save(); toast('Peso registrado'); render();
  },
  pref: (d, el) => { S.prefs[d.k] = el.checked; save(); enqueue('profile', 'me'); if (d.k === 'music' || d.k === 'pickWarm') render(); },
  restart: () => { S.profile.startDate = P.todayISO(); enqueue('profile', 'me'); save(); ui.sheet = null; toast('Programa reiniciado: semana 1'); },
  export: () => {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `app-gym-${P.todayISO()}.json`; a.click();
  },
  login: async () => { await authCall(() => signIn(val('email'), val('pw')), 'Conectado'); },
  signup: async () => {
    const pw = val('pw');
    if (pw.length < 8) { toast('La contraseña debe tener al menos 8 caracteres'); return; }
    await authCall(async () => { const r = await signUp(val('email'), pw); if (r === 'confirm') { toast('Te he enviado un email: confírmalo y vuelve a entrar'); return true; } }, 'Cuenta creada');
  },
  forgot: async () => { const e = val('email'); if (!e) { toast('Escribe tu email arriba'); return; } await authCall(() => resetPassword(e), 'Te he enviado un email para cambiarla'); },
  logout: async () => { await signOut(); render(); },
  syncNow: async () => { await sync(); toast(cloud.status === 'ok' ? 'Todo guardado en la nube' : cloud.status === 'offline' ? 'Sin conexión' : 'Sincronización: ' + cloud.status); },
  setPw: async () => { const pw = val('newpw'); if (pw.length < 8) { toast('Mínimo 8 caracteres'); return; } await authCall(() => updatePassword(pw), 'Contraseña cambiada'); },
};

async function authCall(fn, okMsg) {
  if (ui.busy) return;
  ui.busy = true;
  try { const skip = await fn(); if (!skip) { ui.sheet = null; toast(okMsg); } }
  catch (e) { toast(traducir(e.message || String(e)), 'down'); }
  finally { ui.busy = false; }
}
function traducir(m) {
  if (/Invalid login/i.test(m)) return 'Email o contraseña incorrectos';
  if (/already registered/i.test(m)) return 'Ese email ya tiene cuenta: usa Entrar';
  if (/Email not confirmed/i.test(m)) return 'Confirma primero el email que te enviamos';
  if (/rate limit/i.test(m)) return 'Demasiados intentos, espera un minuto';
  return m;
}

app.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  if (el.tagName === 'INPUT' && el.type === 'checkbox' && el.dataset.a !== 'pref' && el.dataset.a !== 'gymHas') return;
  const fn = actions[el.dataset.a];
  if (fn) fn(el.dataset, el, e);
});

app.addEventListener('input', e => {
  if (e.target.dataset.live === 'q') { ui.q = e.target.value; const b = app.querySelector('#libBody'); if (b) b.innerHTML = libBody(); return; }
  if (e.target.dataset.live === 'budget') { const l = app.querySelector('[data-budget-label]'); if (l) l.textContent = fmtDur(+e.target.value); }
});
app.addEventListener('change', e => {
  const k = e.target.dataset.live;
  if (k === 'budget') { S.prefs.budgetMin = +e.target.value; save(); render(); }
  if (k === 'until' && e.target.value) { S.prefs.until = e.target.value; save(); render(); }
});

// ───────── arranque ─────────
onCloud(() => { if (cloud.status === 'ok') seedMilitary(); if (!ui.sheet || ui.sheet.type === 'login') render(); });
closeStale(); seedMilitary();
initCloud();
render();
if (S.active && ui.inSession) unstick();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* sin SW */ });
}
