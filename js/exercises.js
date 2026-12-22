// Catálogo de ejercicios. Todo pensado para columna lumbar sensible:
// espalda apoyada, sin flexión lumbar con carga, sin carga axial pesada.
import { ik } from './art.js';

const f = n => (+n).toFixed(1);
const R = (x, y, w, h, c = 'm', rx = 3) => `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" rx="${rx}" class="${c}"/>`;
const L = (x1, y1, x2, y2, w = 5, c = 'mline') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke-width="${w}" class="${c}"/>`;
const C = (x, y, r, c = 'm') => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" class="${c}"/>`;
const PG = (pts, c = 'm') => `<polygon points="${pts}" class="${c}"/>`;
const cable = (x, y, w) => L(x, y, w[0], w[1], 1.6, 'cable');
const grip = w => C(w[0], w[1], 4.5, 'hi');
const lever = (x, y, w) => L(x, y, w[0], w[1], 5, 'mline') + grip(w);
const db = w => R(w[0] - 8, w[1] - 2, 16, 4, 'hi', 1.5) + R(w[0] - 11, w[1] - 6, 5, 12, 'hi', 1.5) + R(w[0] + 6, w[1] - 6, 5, 12, 'hi', 1.5);
const dbv = w => R(w[0] - 2, w[1] - 9, 4, 18, 'hi', 1.5) + R(w[0] - 6, w[1] - 12, 12, 5, 'hi', 1.5) + R(w[0] - 6, w[1] + 7, 12, 5, 'hi', 1.5);
const rope = w => L(w[0] - 4, w[1] - 3, w[0] + 4, w[1] + 3, 3, 'hiline');

const MAT = R(4, 147, 192, 4, 'mat', 2);
const SEAT = R(54, 111, 48, 7) + R(73, 118, 7, 29) + R(58, 145, 38, 5, 'm', 2);
const CHAIR = R(53, 58, 9, 58) + SEAT;
const SEATED = { face: 1, h: [72, 56], s: [70, 72], hp: [70, 108], k: [100, 108], a: [102, 140], f: [111, 141] };

const standing = (x, face = 1) => ({ face, h: [x + 2 * face, 35], s: [x, 50], hp: [x - 2 * face, 88], k: [x, 118], a: [x - 2 * face, 148], f: [x + 7 * face, 148], k2: [x - 4 * face, 118], a2: [x - 10 * face, 148], f2: [x - 2 * face, 148] });

// kind: reps | hold | holdreps | time | carry
export const EXERCISES = {
  // ───────── CALENTAMIENTO ─────────
  eliptica: {
    name: 'Elíptica suave', group: 'warm', kind: 'time', minutes: 4,
    machine: 'Elíptica (zona cardio)', muscles: ['Todo el cuerpo', 'Activación'],
    setup: ['Resistencia baja (nivel 3-5)', 'Tronco erguido, sin apoyarte en los brazos'],
    cues: ['Ritmo en el que puedas hablar', 'Empuja y tira de los brazos suave', 'Respira por la nariz'],
    avoid: ['Inclinarte hacia delante colgado de las asas'],
    why: 'Calienta sin impacto y con la columna vertical. A las 6:30 los discos están más hidratados: conviene calentar bien antes de cargar.',
    art: {
      dur: 1300,
      back: R(26, 140, 140, 7) + L(140, 140, 130, 40, 6) + R(124, 34, 14, 10, 'm', 3),
      A: { face: 1, h: [98, 31], s: [95, 46], hp: [90, 82], k: [104, 106], a: [100, 132], f: [110, 133], k2: [84, 112], a2: [74, 136], f2: [84, 137], e: [108, 62], w: [124, 50], e2: [104, 66], w2: [118, 60] },
      B: { k: [86, 110], a: [76, 136], f: [86, 137], k2: [102, 106], a2: [100, 132], f2: [110, 133], e: [104, 66], w: [118, 60], e2: [108, 62], w2: [124, 50] },
      dyn: p => R(p.a[0] - 8, p.a[1] + 2, 20, 4, 'hi', 1.5) + L(p.w[0], p.w[1], 136, 100, 3) + grip(p.w),
    },
  },
  gato_camello: {
    name: 'Gato-camello', group: 'warm', kind: 'reps', sets: 1, reps: [8, 8], rest: 0, bodyweight: true,
    machine: 'Esterilla (zona de estiramientos)', muscles: ['Movilidad columna'],
    setup: ['A cuatro patas: manos bajo hombros, rodillas bajo caderas'],
    cues: ['Movimiento lento y corto, sin forzar', 'Redondea suave y luego hunde suave', 'Es para "engrasar", no para estirar'],
    avoid: ['Llegar al final del recorrido con fuerza', 'Hacerlo rápido'],
    why: 'Movilidad suave de la columna sin carga (McGill). Reduce la rigidez de primera hora.',
    art: {
      vb: '0 82 200 76',
      dur: 3200, back: MAT,
      A: { face: 1, h: [126, 118], s: [112, 114], sp: [90, 92], hp: [68, 114], e: [112, 131], w: [112, 147], k: [70, 146], a: [40, 147] },
      B: { h: [128, 100], sp: [90, 126] },
    },
  },

  // ───────── CORE (estabilidad lumbar / multífido) ─────────
  bird_dog: {
    name: 'Bird-dog', group: 'core', kind: 'holdreps', sets: 2, reps: 5, hold: 8, perSide: true, rest: 30,
    sideLabels: ['Brazo derecho + pierna izquierda', 'Brazo izquierdo + pierna derecha'],
    levels: [{ name: 'Básico', reps: 5, hold: 8 }, { name: 'Medio', reps: 6, hold: 10 }, { name: 'Avanzado', reps: 8, hold: 10 }],
    machine: 'Esterilla', muscles: ['Multífido', 'Glúteo', 'Erectores'],
    setup: ['A cuatro patas, espalda neutra (ni hundida ni redonda)'],
    cues: ['Estira brazo y pierna contraria hasta la horizontal', 'Imagina un vaso de agua sobre tu zona lumbar', 'Aguanta, baja y repite sin apoyar del todo'],
    avoid: ['Levantar la pierna por encima de la cadera', 'Girar la pelvis', 'Arquear la lumbar'],
    why: 'Ejercicio clave para el multífido (el músculo profundo que estabiliza la zona lumbar). Lo activa sin comprimir el disco.',
    art: {
      vb: '0 82 200 76',
      back: MAT,
      A: { face: 1, h: [126, 104], s: [112, 113], hp: [68, 114], e: [112, 131], w: [112, 147], e2: [112, 131], w2: [112, 147], k: [70, 146], a: [40, 147], k2: [70, 146], a2: [40, 147] },
      B: { e: [134, 108], w: [158, 104], k: [42, 113], a: [14, 112] },
    },
  },
  plancha_lateral: {
    name: 'Plancha lateral', group: 'core', kind: 'hold', sets: 2, hold: 20, perSide: true, rest: 30, maxHold: 40,
    sideLabels: ['Apoyo sobre codo derecho', 'Apoyo sobre codo izquierdo'],
    levels: [{ name: 'Sobre rodillas', hold: 20 }, { name: 'Sobre pies', hold: 15 }, { name: 'Pies, con pierna arriba', hold: 15 }],
    machine: 'Esterilla', muscles: ['Cuadrado lumbar', 'Oblicuos', 'Glúteo medio'],
    setup: ['Codo justo debajo del hombro', 'Nivel 1: rodillas apoyadas y dobladas'],
    cues: ['Cadera arriba: cabeza, cadera y rodillas en línea', 'Mano libre en la cadera', 'Respira normal, no aguantes el aire'],
    avoid: ['Dejar caer la cadera', 'Echar la cadera hacia atrás'],
    why: 'Uno de los "3 grandes" de McGill. Estabiliza la columna lateralmente con mínima compresión del disco.',
    art: {
      vb: '0 82 200 76',
      back: MAT,
      A: { face: 1, h: [146, 100], s: [132, 112], hp: [92, 140], k: [62, 144], a: [32, 146], e: [132, 146], w: [152, 146], e2: [116, 124], w2: [98, 132] },
      B: { hp: [92, 126], k: [62, 138], e2: [114, 116], w2: [96, 124] },
    },
  },
  curl_up: {
    name: 'Curl-up de McGill', group: 'core', kind: 'holdreps', sets: 2, reps: 5, hold: 8, perSide: false, rest: 30,
    levels: [{ name: 'Básico', reps: 5, hold: 8 }, { name: 'Medio', reps: 6, hold: 10 }, { name: 'Codos levantados', reps: 6, hold: 10 }],
    machine: 'Esterilla', muscles: ['Recto abdominal', 'Core anterior'],
    setup: ['Boca arriba, una pierna doblada y otra estirada', 'Manos bajo la curva lumbar (no la aplastes)'],
    cues: ['Eleva SOLO cabeza y hombros unos centímetros', 'La barbilla no se mete: cuello quieto', 'A mitad de las repeticiones cambia la pierna doblada'],
    avoid: ['Hacer un abdominal clásico (crunch)', 'Despegar la zona lumbar', 'Tirar del cuello'],
    why: 'Trabaja el abdomen sin flexionar la lumbar: sustituye a los crunch, que no te convienen.',
    art: {
      vb: '0 82 200 76',
      back: MAT,
      A: { face: 1, h: [34, 138], s: [50, 141], hp: [100, 142], k: [132, 142], a: [164, 144], k2: [122, 116], a2: [140, 146], e: [70, 146], w: [88, 145] },
      B: { h: [37, 125], s: [53, 133], e: [70, 145] },
    },
  },
  dead_bug: {
    name: 'Dead bug', group: 'core', kind: 'reps', sets: 2, reps: [6, 8], perSide: true, rest: 30, bodyweight: true,
    machine: 'Esterilla', muscles: ['Transverso abdominal', 'Core anti-extensión'],
    setup: ['Boca arriba, brazos al techo, rodillas a 90º'],
    cues: ['Zona lumbar pegada suave al suelo todo el rato', 'Baja brazo y pierna contraria despacio (3 s)', 'Exhala al bajar'],
    avoid: ['Que se despegue la lumbar del suelo', 'Hacerlo rápido'],
    why: 'Enseña a mantener la columna quieta mientras se mueven brazos y piernas, justo lo que protege los discos lumbares.',
    art: {
      vb: '0 82 200 76',
      back: MAT,
      A: { face: 1, h: [40, 138], s: [54, 141], hp: [104, 142], e: [56, 119], w: [58, 98], e2: [56, 119], w2: [58, 98], k: [106, 114], a: [130, 114], k2: [106, 114], a2: [130, 114] },
      B: { e: [34, 135], w: [14, 131], k: [134, 136], a: [164, 140] },
    },
  },
  pallof: {
    name: 'Pallof press en polea', group: 'core', kind: 'reps', sets: 2, reps: [8, 10], perSide: true, rest: 30, startKg: 5, incKg: 2.5,
    sideLabels: ['Polea a tu derecha', 'Polea a tu izquierda'],
    machine: 'Polea (cruce de poleas) a la altura del pecho', muscles: ['Oblicuos', 'Core anti-rotación'],
    setup: ['Polea a la altura del pecho, agarre simple', 'Ponte de lado a la polea, a un paso largo', 'Pies a la anchura de cadera, rodillas algo flexionadas'],
    cues: ['Empuja el agarre al frente y aguanta 2 s', 'No dejes que la polea te gire', 'Vuelve al pecho despacio'],
    avoid: ['Girar el tronco hacia la polea', 'Arquear la espalda'],
    why: 'Anti-rotación: fortalece el core sin mover la columna. Muy seguro para discos lumbares.',
    art: {
      vb: '0 36 200 100',
      label: 'Vista desde arriba',
      back: R(8, 52, 16, 38) + C(28, 70, 4),
      A: { h: [100, 70], sl: [82, 70], sr: [118, 70], el: [88, 86], wl: [100, 90], er: [112, 86], wr: [100, 90] },
      B: { el: [93, 98], wl: [100, 118], er: [107, 98], wr: [100, 118] },
      dyn: p => cable(28, 70, p.wl) + grip(p.wl),
    },
  },
  puente: {
    name: 'Puente de glúteo', group: 'core', kind: 'reps', sets: 2, reps: [10, 15], rest: 30, bodyweight: true,
    machine: 'Esterilla', muscles: ['Glúteo mayor', 'Isquiotibiales'],
    setup: ['Boca arriba, rodillas dobladas, pies a la anchura de cadera'],
    cues: ['Aprieta glúteos y sube la cadera', 'Arriba: línea recta hombro-cadera-rodilla, 2 s', 'El esfuerzo en el glúteo, no en la lumbar'],
    avoid: ['Subir de más arqueando la espalda', 'Empujar con la lumbar'],
    why: 'El glúteo débil sobrecarga la zona lumbar. Fortalecerlo descarga los discos lumbares.',
    art: {
      vb: '0 82 200 76',
      back: MAT,
      A: { face: 1, h: [26, 140], s: [42, 142], hp: [84, 142], k: [108, 116], a: [118, 146], f: [127, 146], e: [62, 146], w: [82, 146] },
      B: { hp: [84, 124], k: [112, 112] },
    },
  },
  plancha_frontal: {
    name: 'Plancha frontal', group: 'core', kind: 'hold', sets: 2, hold: 20, rest: 30, maxHold: 40,
    levels: [{ name: 'Sobre rodillas', hold: 20 }, { name: 'Sobre pies', hold: 20 }, { name: 'Pies, con toque de hombro', hold: 20 }],
    machine: 'Esterilla', muscles: ['Core anterior', 'Hombros'],
    setup: ['Antebrazos en el suelo, codos bajo hombros', 'Nivel 1: con rodillas apoyadas'],
    cues: ['Aprieta glúteos y abdomen', 'Línea recta de cabeza a rodillas/pies', 'Mejor 20 s perfectos que 60 s mal'],
    avoid: ['Hundir la cadera (carga la lumbar)', 'Subir mucho el culo'],
    why: 'Resistencia del core en posición neutra.',
    art: {
      vb: '0 82 200 76',
      back: MAT,
      A: { face: 1, h: [134, 116], s: [120, 124], hp: [78, 128], k: [52, 136], a: [26, 146], e: [120, 146], w: [140, 146] },
      B: { hp: [78, 126] }, dur: 3000,
    },
  },
  carry: {
    name: 'Paseo con mancuerna a una mano', group: 'core', kind: 'carry', sets: 2, secs: 30, rest: 45, startKg: 12, incKg: 2,
    sideLabels: ['Mancuerna en mano derecha', 'Mancuerna en mano izquierda'],
    machine: 'Mancuernas + pasillo libre', muscles: ['Cuadrado lumbar', 'Oblicuos', 'Agarre'],
    setup: ['Coge la mancuerna doblando rodillas, espalda recta'],
    cues: ['Camina erguido, hombros nivelados', 'No te inclines hacia la mancuerna', 'Pasos cortos y controlados'],
    avoid: ['Coger la mancuerna del suelo con la espalda redonda', 'Ladearte'],
    why: 'Estabilidad lateral del tronco "en la vida real".',
    art: {
      dur: 1500,
      A: { face: 1, h: [94, 35], s: [92, 50], hp: [90, 88], k: [99, 117], a: [106, 147], f: [114, 147], k2: [85, 118], a2: [72, 145], f2: [80, 147], e: [92, 74], w: [92, 98], e2: [96, 72], w2: [102, 94] },
      B: { k: [85, 118], a: [72, 145], f: [80, 147], k2: [99, 117], a2: [106, 147], f2: [114, 147] },
      dyn: p => db([p.w[0], p.w[1] + 4]),
    },
  },

  // ───────── FUERZA: TREN SUPERIOR CON ESPALDA APOYADA ─────────
  press_pecho: {
    name: 'Press de pecho en máquina', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 25, incKg: 2.5,
    machine: 'Máquina de press de pecho (sentado)', muscles: ['Pectoral', 'Tríceps', 'Hombro anterior'],
    setup: ['Asiento: asas a la altura de la mitad del pecho', 'Espalda y cabeza pegadas al respaldo', 'Pies planos en el suelo'],
    cues: ['Empuja exhalando, sin bloquear los codos', 'Vuelve en 2 segundos', 'Glúteos y lumbar siempre contra el respaldo'],
    avoid: ['Arquear la lumbar para mover más peso', 'Despegar la espalda del respaldo'],
    why: 'Empuje con la columna 100 % apoyada: carga casi nula en la zona lumbar.',
    art: {
      back: R(40, 18, 8, 130) + CHAIR,
      A: { ...SEATED, e: [58, 84], w: [86, 77] },
      B: { e: [92, 75], w: [118, 74] },
      dyn: p => lever(46, 26, p.w),
    },
  },
  remo_pecho: {
    name: 'Remo con apoyo en el pecho', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 25, incKg: 2.5,
    machine: 'Máquina de remo sentado con almohadilla de pecho', muscles: ['Dorsal', 'Romboides', 'Trapecio medio', 'Bíceps'],
    setup: ['Altura de asiento: asas a la altura del pecho', 'Pecho apoyado en la almohadilla TODO el tiempo'],
    cues: ['Tira llevando los codos atrás y juntando escápulas', 'Pausa 1 s atrás', 'Vuelve estirando brazos sin despegar el pecho'],
    avoid: ['Separar el pecho del apoyo y tirar con la espalda', 'Encoger hombros'],
    why: 'El mejor remo para ti: la almohadilla sujeta el tronco y la lumbar no trabaja.',
    art: {
      back: R(140, 18, 8, 130) + SEAT + L(98, 79, 140, 79, 4) + R(90, 60, 9, 36, 'm', 4),
      A: { face: 1, h: [86, 56], s: [80, 72], hp: [70, 108], k: [100, 108], a: [102, 140], f: [111, 141], e: [102, 79], w: [124, 82] },
      B: { e: [58, 84], w: [86, 81] },
      dyn: p => lever(142, 28, p.w),
    },
  },
  press_hombro: {
    name: 'Press de hombro en máquina', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 15, incKg: 2.5,
    machine: 'Máquina de press de hombros (sentado, con respaldo)', muscles: ['Deltoides', 'Tríceps'],
    setup: ['Asas a la altura de los hombros al empezar', 'Respaldo vertical, espalda pegada'],
    cues: ['Sube sin bloquear codos', 'Costillas abajo: no arquees al empujar', 'Peso moderado, técnica perfecta'],
    avoid: ['Arquear la lumbar al subir', 'Hacerlo de pie con barra (carga la columna)'],
    why: 'Hombro fuerte sin carga de compresión sobre la columna gracias al respaldo.',
    art: {
      back: CHAIR,
      A: { ...SEATED, e: [82, 90], w: [86, 68] },
      B: { e: [80, 47], w: [84, 24] },
      dyn: p => lever(44, 44, p.w),
    },
  },
  face_pull: {
    name: 'Face pull en polea', group: 'fuerza', kind: 'reps', sets: 3, reps: [12, 15], rest: 60, startKg: 10, incKg: 2.5,
    machine: 'Polea alta con cuerda', muscles: ['Deltoides posterior', 'Manguito rotador', 'Trapecio medio'],
    setup: ['Polea a la altura de la frente, con cuerda', 'Un pie adelantado, rodillas algo flexionadas'],
    cues: ['Tira de la cuerda hacia la cara separando las manos', 'Codos altos, abre el pecho', 'Abdomen firme, tronco quieto'],
    avoid: ['Echar el cuerpo atrás para tirar', 'Usar demasiado peso'],
    why: 'Postura: compensa horas sentado y hombros adelantados.',
    art: {
      back: R(14, 8, 14, 142) + C(34, 40, 4),
      A: { ...standing(106, -1), e: [84, 46], w: [62, 43] },
      B: { e: [122, 42], w: [99, 36] },
      dyn: p => cable(34, 40, p.w) + rope(p.w),
    },
  },
  jalon: {
    name: 'Jalón al pecho', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 30, incKg: 2.5,
    machine: 'Polea alta de jalón (sentado, con sujeción de muslos)', muscles: ['Dorsal ancho', 'Bíceps', 'Romboides'],
    setup: ['Ajusta el rodillo para que sujete los muslos', 'Agarre algo más ancho que los hombros (o neutro)'],
    cues: ['Baja la barra a la parte alta del pecho', 'Piensa en llevar los codos a los bolsillos', 'Sube controlando, sin soltar de golpe'],
    avoid: ['Echarte muy atrás para tirar', 'Bajar la barra por detrás de la nuca'],
    why: 'Espalda alta y dorsal con la pelvis fija: protege la zona lumbar.',
    art: {
      back: R(132, 4, 9, 146) + L(80, 6, 140, 6, 5) + C(82, 8, 4) + SEAT,
      front: R(92, 95, 16, 8, 'm', 4),
      A: { face: 1, h: [74, 54], s: [72, 70], hp: [70, 108], k: [100, 107], a: [102, 140], f: [111, 141], e: [80, 46], w: [84, 22] },
      B: { e: [64, 92], w: [84, 66] },
      dyn: p => cable(82, 8, p.w) + L(p.w[0] - 7, p.w[1], p.w[0] + 7, p.w[1], 4, 'hiline'),
    },
  },
  press_inclinado: {
    name: 'Press inclinado en máquina', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 20, incKg: 2.5,
    machine: 'Máquina de press inclinado (respaldo reclinado)', muscles: ['Pectoral superior', 'Hombro', 'Tríceps'],
    setup: ['Respaldo reclinado, espalda entera apoyada', 'Asas a la altura de la parte alta del pecho'],
    cues: ['Empuja hacia arriba y adelante', 'Escápulas juntas y apoyadas', 'Bajada controlada en 2 s'],
    avoid: ['Despegar la lumbar del respaldo'],
    why: 'Variante de empuje con apoyo completo de la espalda.',
    art: {
      back: L(62, 114, 42, 58, 9) + SEAT,
      A: { face: 1, h: [52, 58], s: [58, 74], hp: [70, 108], k: [100, 108], a: [102, 140], f: [111, 141], e: [50, 92], w: [78, 80] },
      B: { e: [80, 58], w: [102, 44] },
      dyn: p => lever(34, 132, p.w),
    },
  },
  remo_polea: {
    name: 'Remo en polea baja sentado', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 25, incKg: 2.5,
    machine: 'Polea baja con banco y plataforma para pies (agarre en V)', muscles: ['Dorsal', 'Romboides', 'Bíceps'],
    setup: ['Rodillas ligeramente dobladas', 'Coge el agarre y siéntate erguido ANTES de tirar'],
    cues: ['Tronco quieto y vertical durante toda la serie', 'Lleva el agarre al ombligo, codos pegados', 'Vuelve sin dejarte llevar hacia delante'],
    avoid: ['Balancear el tronco adelante y atrás', 'Redondear la espalda al estirar los brazos'],
    why: 'Fortalece la espalda manteniendo la columna neutra. Si un día notas la lumbar, cámbialo por el remo con apoyo.',
    art: {
      back: R(38, 125, 58, 6) + R(56, 131, 6, 17) + R(104, 110, 6, 34, 'm', 2) + R(150, 62, 12, 88) + C(148, 104, 4),
      A: { face: 1, h: [64, 70], s: [62, 86], hp: [60, 121], k: [86, 104], a: [102, 124], f: [104, 115], e: [86, 93], w: [110, 98] },
      B: { e: [44, 100], w: [68, 96] },
      dyn: p => cable(148, 104, p.w) + grip(p.w),
    },
  },
  pec_deck: {
    name: 'Aperturas en máquina (contractor)', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], rest: 60, startKg: 20, incKg: 2.5,
    machine: 'Contractor de pecho / pec deck', muscles: ['Pectoral'],
    setup: ['Asiento: codos a la altura de los hombros', 'Espalda pegada al respaldo'],
    cues: ['Junta los brazos delante abrazando un árbol', 'Aprieta 1 s delante', 'Abre despacio sin pasar la línea del cuerpo'],
    avoid: ['Despegar la espalda', 'Abrir demasiado atrás'],
    why: 'Pectoral aislado, sin ninguna carga en la columna.',
    art: {
      vb: '0 36 200 100',
      label: 'Vista desde arriba',
      back: R(78, 96, 44, 10, 'm', 4),
      A: { h: [100, 92], sl: [82, 94], sr: [118, 94], el: [58, 96], wl: [56, 72], er: [142, 96], wr: [144, 72] },
      B: { el: [88, 68], wl: [97, 48], er: [112, 68], wr: [103, 48] },
      dyn: p => L(p.el[0], p.el[1], p.wl[0], p.wl[1], 9, 'hiline') + L(p.er[0], p.er[1], p.wr[0], p.wr[1], 9, 'hiline'),
    },
  },
  curl_maquina: {
    name: 'Curl de bíceps en máquina', group: 'fuerza', kind: 'reps', sets: 2, reps: [10, 12], rest: 60, startKg: 15, incKg: 2.5,
    machine: 'Máquina de curl de bíceps (banco Scott)', muscles: ['Bíceps', 'Braquial'],
    setup: ['Axilas apoyadas en el borde del pupitre', 'Asiento que permita el brazo bien apoyado'],
    cues: ['Sube sin despegar los codos', 'Baja en 2-3 s', 'Muñeca firme'],
    avoid: ['Balancear el cuerpo para subir'],
    why: 'Brazo apoyado y tronco quieto.',
    art: {
      back: SEAT + PG('84,82 120,100 116,108 80,90') + R(112, 104, 6, 44),
      A: { face: 1, h: [74, 56], s: [72, 72], hp: [66, 108], k: [96, 108], a: [98, 140], f: [107, 141], e: [98, 89], w: [120, 107] },
      B: { w: [93, 62] },
      dyn: p => grip(p.w),
    },
  },
  triceps_polea: {
    name: 'Extensión de tríceps en polea', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], rest: 60, startKg: 15, incKg: 2.5,
    machine: 'Polea alta con cuerda o barra', muscles: ['Tríceps'],
    setup: ['Pies a la anchura de cadera, rodillas algo flexionadas', 'Codos pegados a los costados'],
    cues: ['Solo se mueven los antebrazos', 'Estira abajo y aprieta 1 s', 'Abdomen firme'],
    avoid: ['Inclinarte encima de la polea', 'Mover los codos'],
    why: 'Tríceps de pie con carga ligera y tronco neutro.',
    art: {
      back: R(140, 4, 12, 146) + C(136, 12, 4),
      A: { ...standing(88, 1), e: [94, 78], w: [110, 64] },
      B: { w: [100, 103] },
      dyn: p => cable(136, 12, p.w) + rope(p.w),
    },
  },
  elev_laterales: {
    name: 'Elevaciones laterales sentado', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], rest: 60, startKg: 5, incKg: 1,
    machine: 'Banco con respaldo + mancuernas ligeras (o máquina de laterales)', muscles: ['Deltoides lateral'],
    setup: ['Sentado con la espalda apoyada en el respaldo', 'Mancuernas ligeras'],
    cues: ['Sube hasta la altura de los hombros', 'Codos ligeramente doblados', 'Baja despacio'],
    avoid: ['Balancear el tronco', 'Subir por encima de los hombros'],
    why: 'Hombro sin carga en la columna.',
    art: {
      label: 'Vista de frente',
      back: R(70, 111, 60, 8) + R(76, 119, 6, 29) + R(118, 119, 6, 29) + R(76, 60, 48, 52, 'm', 6),
      A: { h: [100, 38], n: [100, 52], pc: [100, 104], sl: [84, 56], sr: [116, 56], hl: [91, 108], hr: [109, 108], kl: [88, 120], al: [86, 148], kr: [112, 120], ar: [114, 148], el: [80, 80], wl: [80, 101], er: [120, 80], wr: [120, 101] },
      B: { el: [63, 58], wl: [46, 61], er: [137, 58], wr: [154, 61] },
      dyn: p => db(p.wl) + db(p.wr),
    },
  },

  // ───────── ALTERNATIVAS (rotan cada bloque de 6 semanas o sustituyen a una máquina ocupada) ─────────
  // Empuje horizontal
  press_mancuernas: {
    name: 'Press con mancuernas en banco', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 10, incKg: 1, perHand: true,
    machine: 'Banco plano + mancuernas', muscles: ['Pectoral', 'Tríceps', 'Hombro anterior'],
    setup: ['Siéntate en la punta del banco con las mancuernas sobre los muslos', 'Túmbate llevándolas pegadas al pecho', 'Pies planos en el suelo; si la lumbar se arquea, súbelos al banco'],
    cues: ['Empuja hacia arriba juntándolas un poco', 'Baja en 2 s hasta la altura del pecho', 'Escápulas juntas y apoyadas'],
    avoid: ['Coger las mancuernas del suelo con la espalda redonda', 'Arquear la lumbar para empujar'],
    why: 'Misma función que la máquina, pero cada brazo trabaja por su cuenta y estabiliza el hombro. Espalda tumbada = cero carga lumbar. Peso por mancuerna.',
    art: {
      back: R(30, 104, 100, 8) + R(40, 112, 6, 36) + R(114, 112, 6, 36),
      A: { h: [42, 96], s: [58, 100], hp: [96, 100], k: [122, 110], a: [126, 145], f: [135, 147], e: [70, 116], w: [72, 94] },
      B: { e: [62, 78], w: [64, 56] },
      dyn: p => db(p.w),
    },
  },
  flexiones_inclinadas: {
    name: 'Flexiones inclinadas', group: 'fuerza', swapOnly: true, kind: 'reps', sets: 3, reps: [8, 12], rest: 60, bodyweight: true,
    levels: [{ name: 'Barra a la altura del pecho' }, { name: 'Barra a la cintura' }, { name: 'Barra a medio muslo' }, { name: 'Barra a la altura de la rodilla' }, { name: 'En el suelo, cuerpo entero' }],
    machine: 'Banco o barra de la máquina Smith (a la altura de la cadera para empezar)', muscles: ['Pectoral', 'Tríceps', 'Core'],
    setup: ['Manos en el banco o barra, algo más abiertas que los hombros', 'Cuerpo en línea recta de cabeza a talones', 'Cuanto más alto el apoyo, más fácil'],
    cues: ['Aprieta glúteos y abdomen: el cuerpo es una tabla', 'Baja el pecho hasta casi tocar', 'Cuando hagas 12 fáciles, apoya más bajo'],
    avoid: ['Dejar caer la cadera (arquea la lumbar)', 'Subir el culo'],
    why: 'Empuje con tu propio peso que además entrena el core como una plancha. Útil cuando la máquina está ocupada.',
    art: {
      back: R(96, 128, 40, 7) + R(100, 135, 6, 13) + R(126, 135, 6, 13),
      A: { face: 1, h: [117, 73], s: [107, 82], hp: [77, 106], k: [54, 125], a: [30, 146], f: [38, 149], e: [108, 104], w: [108, 126] },
      B: { h: [132, 98], s: [121, 104], hp: [86, 120], k: [59, 133], e: [100, 107] },
    },
  },
  // Tirón horizontal
  remo_mancuerna: {
    name: 'Remo con mancuerna apoyado', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], perSide: true, rest: 60, startKg: 12, incKg: 2,
    machine: 'Banco plano + mancuerna', muscles: ['Dorsal', 'Romboides', 'Bíceps'],
    setup: ['Rodilla y mano del mismo lado sobre el banco', 'Espalda plana, paralela al suelo', 'La otra pierna en el suelo, algo flexionada'],
    cues: ['Tira llevando el codo hacia la cadera', 'El tronco no gira', 'Baja estirando el brazo sin soltar la escápula'],
    avoid: ['Girar el tronco para subir más peso', 'Redondear la espalda'],
    why: 'La mano en el banco sujeta el tronco: espalda fuerte sin cargar la lumbar. Peso por mancuerna, series por cada lado.',
    art: {
      back: R(20, 108, 96, 8) + R(30, 116, 6, 32) + R(100, 116, 6, 32),
      A: { face: 1, h: [114, 72], s: [102, 76], hp: [64, 78], k: [70, 112], a: [66, 146], f: [75, 147], k2: [60, 106], a2: [32, 106], f2: [28, 103], e2: [103, 92], w2: [104, 107], e: [102, 98], w: [102, 120] },
      B: { e: [84, 66], w: [90, 88] },
      dyn: p => db(p.w),
    },
  },
  remo_invertido: {
    name: 'Remo invertido en Smith', group: 'fuerza', swapOnly: true, kind: 'reps', sets: 3, reps: [8, 12], rest: 60, bodyweight: true,
    levels: [{ name: 'Barra a la altura del pecho, rodillas dobladas' }, { name: 'Barra a la cintura, rodillas dobladas' }, { name: 'Barra a la cintura, piernas estiradas' }, { name: 'Barra a medio muslo, piernas estiradas' }],
    machine: 'Máquina Smith con la barra a la altura de la cintura', muscles: ['Dorsal', 'Romboides', 'Bíceps', 'Core'],
    setup: ['Túmbate debajo de la barra y agárrala algo más abierto que los hombros', 'Rodillas dobladas, pies planos (versión fácil)', 'Cuerpo recto de hombros a rodillas'],
    cues: ['Tira llevando el pecho a la barra', 'Junta escápulas arriba 1 s', 'Cadera alta todo el rato'],
    avoid: ['Dejar caer la cadera', 'Tirar con el cuello'],
    why: 'Remo con tu propio peso: espalda alta y core a la vez, sin compresión en la columna. Más alta la barra = más fácil.',
    art: {
      back: R(109, 8, 6, 142) + C(112, 78, 4.5, 'hi'),
      A: { face: 1, h: [131, 123], s: [116, 121], hp: [79, 116], k: [52, 112], a: [44, 146], f: [53, 147], e: [114, 100], w: [112, 78] },
      B: { h: [126, 84], s: [111, 91], hp: [78, 103], e: [104, 100] },
    },
  },
  // Empuje vertical
  press_hombro_mancuernas: {
    name: 'Press de hombro con mancuernas sentado', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 7, incKg: 1, perHand: true,
    machine: 'Banco con respaldo vertical (o casi) + mancuernas', muscles: ['Deltoides', 'Tríceps'],
    setup: ['Respaldo vertical o una muesca menos', 'Espalda, glúteos y cabeza apoyados', 'Mancuernas a la altura de las orejas'],
    cues: ['Sube sin chocar las mancuernas arriba', 'Costillas abajo: el respaldo no se despega', 'Baja controlando hasta las orejas'],
    avoid: ['Arquear la lumbar al empujar', 'Hacerlo de pie'],
    why: 'Variante libre del press de hombro con la espalda apoyada. Peso por mancuerna.',
    art: {
      back: R(53, 36, 9, 80) + SEAT,
      A: { ...SEATED, e: [82, 90], w: [86, 68] },
      B: { e: [80, 47], w: [84, 24] },
      dyn: p => db(p.w),
    },
  },
  // Hombro posterior y postura
  pajaros_maquina: {
    name: 'Pájaros en máquina (contractor inverso)', group: 'fuerza', kind: 'reps', sets: 3, reps: [12, 15], rest: 60, startKg: 15, incKg: 2.5,
    machine: 'Contractor de pecho usado al revés (pecho contra el respaldo)', muscles: ['Deltoides posterior', 'Romboides', 'Trapecio medio'],
    setup: ['Siéntate mirando al respaldo, pecho apoyado', 'Asas a la altura de los hombros, brazos casi estirados'],
    cues: ['Abre los brazos hacia atrás en arco', 'Junta escápulas 1 s', 'Vuelve despacio'],
    avoid: ['Despegar el pecho del apoyo', 'Encoger los hombros'],
    why: 'Postura y hombro sano con el tronco apoyado: compensa las horas sentado.',
    art: {
      vb: '0 36 200 100',
      label: 'Vista desde arriba',
      back: R(80, 78, 40, 8, 'm', 4),
      A: { h: [100, 96], sl: [82, 98], sr: [118, 98], el: [88, 72], wl: [97, 52], er: [112, 72], wr: [103, 52] },
      B: { el: [62, 92], wl: [42, 90], er: [138, 92], wr: [158, 90] },
      dyn: p => L(p.el[0], p.el[1], p.wl[0], p.wl[1], 9, 'hiline') + L(p.er[0], p.er[1], p.wr[0], p.wr[1], 9, 'hiline'),
    },
  },
  y_inclinado: {
    name: 'Elevación en Y en banco inclinado', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 60, startKg: 2, incKg: 1, perHand: true,
    machine: 'Banco inclinado a 45º + mancuernas muy ligeras', muscles: ['Trapecio inferior', 'Deltoides posterior', 'Manguito rotador'],
    setup: ['Túmbate boca abajo en el banco inclinado', 'Pecho apoyado, pies en el suelo', 'Brazos colgando, pulgares hacia arriba'],
    cues: ['Sube los brazos en forma de Y hasta la línea del cuerpo', 'Escápulas hacia atrás y abajo', 'Peso mínimo: aquí manda la técnica'],
    avoid: ['Despegar el pecho del banco', 'Subir con impulso'],
    why: 'Fortalece la parte baja del trapecio, clave para una espalda alta erguida. Pecho apoyado = columna descargada.',
    art: {
      back: L(70, 124, 106, 88, 9) + R(84, 106, 6, 42) + R(60, 145, 64, 5, 'm', 2),
      A: { face: 1, h: [101, 74], s: [92, 84], hp: [62, 112], k: [44, 128], a: [28, 146], f: [24, 149], e: [96, 106], w: [98, 128] },
      B: { e: [110, 70], w: [126, 56] },
      dyn: p => db(p.w),
    },
  },
  // Tirón vertical
  jalon_neutro: {
    name: 'Jalón con agarre neutro estrecho', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 30, incKg: 2.5,
    machine: 'Polea alta de jalón con agarre en V (o triángulo)', muscles: ['Dorsal ancho', 'Bíceps', 'Redondo mayor'],
    setup: ['Rodillo sujetando los muslos', 'Agarre en V, palmas enfrentadas'],
    cues: ['Lleva el agarre a la parte alta del pecho', 'Codos pegados, bajando por delante', 'Sube estirando del todo los brazos'],
    avoid: ['Echarte atrás para tirar', 'Encoger hombros'],
    why: 'Variante del jalón más cómoda para el hombro y que carga más el dorsal bajo. Pelvis fija = lumbar protegida.',
  },
  dominada_asistida: {
    name: 'Dominada asistida en máquina', group: 'fuerza', kind: 'reps', sets: 3, reps: [8, 10], rest: 75, startKg: 45, incKg: 5, assist: true,
    machine: 'Máquina de dominadas asistidas (con apoyo de rodillas)', muscles: ['Dorsal ancho', 'Bíceps', 'Core'],
    setup: ['El peso es la AYUDA: más kilos = más fácil', 'Rodillas en la plataforma, agarre neutro si lo tiene', 'Cuerpo vertical, abdomen firme'],
    cues: ['Sube llevando el pecho hacia las asas', 'Barbilla por encima de las manos', 'Baja en 3 s hasta estirar los brazos'],
    avoid: ['Balancearte', 'Arquear la lumbar para subir'],
    why: 'La dominada es el rey del tirón vertical. Con asistencia y el cuerpo colgando, la columna se estira en vez de comprimirse. La app irá quitando ayuda.',
    art: {
      back: R(100, 4, 8, 146) + L(82, 16, 104, 16, 4),
      A: { face: 1, h: [74, 44], s: [72, 60], hp: [72, 96], k: [76, 126], a: [50, 130], f: [44, 126], e: [78, 38], w: [82, 16] },
      B: { h: [74, 24], s: [72, 40], hp: [72, 76], k: [76, 106], a: [50, 110], f: [44, 106], e: [94, 34] },
      dyn: p => R(p.k[0] - 22, p.k[1] + 4, 40, 7) + L(p.k[0] + 10, p.k[1] + 11, 102, p.k[1] + 11, 4) + grip(p.w),
    },
  },
  // Empuje inclinado
  press_inclinado_mancuernas: {
    name: 'Press inclinado con mancuernas', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 8, incKg: 1, perHand: true,
    machine: 'Banco inclinado (30º) + mancuernas', muscles: ['Pectoral superior', 'Hombro', 'Tríceps'],
    setup: ['Respaldo a 30º (2-3 muescas)', 'Sube las mancuernas desde los muslos al tumbarte', 'Espalda entera apoyada'],
    cues: ['Empuja hacia arriba juntándolas un poco', 'Bajada controlada en 2 s', 'Escápulas juntas'],
    avoid: ['Despegar la lumbar del respaldo', 'Respaldo demasiado vertical'],
    why: 'Pectoral superior con la espalda apoyada y cada brazo por su cuenta. Peso por mancuerna.',
  },
  // Remo sentado
  remo_polea_unilateral: {
    name: 'Remo en polea a una mano', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], perSide: true, rest: 60, startKg: 15, incKg: 2.5,
    sideLabels: ['Brazo derecho', 'Brazo izquierdo'],
    machine: 'Polea baja con banco y agarre de una mano', muscles: ['Dorsal', 'Romboides', 'Core anti-rotación'],
    setup: ['Siéntate erguido antes de tirar', 'La mano libre sobre el muslo'],
    cues: ['Tira llevando el codo atrás pegado al cuerpo', 'El tronco no gira hacia la polea', 'Vuelve despacio'],
    avoid: ['Girar el tronco', 'Balancearte adelante y atrás'],
    why: 'Trabaja cada lado por separado y obliga al core a evitar el giro: espalda y estabilidad a la vez.',
  },
  // Pecho aislado
  cruce_poleas: {
    name: 'Cruce de poleas', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], rest: 60, startKg: 7.5, incKg: 2.5,
    machine: 'Cruce de poleas con las poleas altas', muscles: ['Pectoral'],
    setup: ['Un pie adelantado, rodillas algo flexionadas', 'Tronco ligeramente inclinado, abdomen firme'],
    cues: ['Junta las manos delante a la altura del ombligo', 'Codos ligeramente doblados y fijos', 'Abre despacio sin pasar la línea del cuerpo'],
    avoid: ['Inclinarte mucho hacia delante', 'Usar demasiado peso y arquear'],
    why: 'Pectoral aislado con carga ligera y columna neutra.',
    art: {
      label: 'Vista de frente',
      back: R(10, 8, 8, 142) + R(182, 8, 8, 142) + C(22, 20, 4) + C(178, 20, 4),
      A: { h: [100, 30], n: [100, 44], pc: [100, 92], sl: [84, 48], sr: [116, 48], hl: [91, 96], hr: [109, 96], kl: [88, 122], al: [84, 148], kr: [112, 122], ar: [116, 148], el: [64, 50], wl: [44, 42], er: [136, 50], wr: [156, 42] },
      B: { el: [80, 74], wl: [97, 88], er: [120, 74], wr: [103, 88] },
      dyn: p => cable(22, 20, p.wl) + cable(178, 20, p.wr) + grip(p.wl) + grip(p.wr),
    },
  },
  // Bíceps
  curl_mancuernas_inclinado: {
    name: 'Curl con mancuernas en banco inclinado', group: 'fuerza', kind: 'reps', sets: 2, reps: [10, 12], rest: 60, startKg: 6, incKg: 1, perHand: true,
    machine: 'Banco inclinado (45-60º) + mancuernas', muscles: ['Bíceps', 'Braquial'],
    setup: ['Sentado con la espalda apoyada en el respaldo', 'Brazos colgando relajados'],
    cues: ['Sube sin mover los codos', 'Gira la palma hacia arriba al subir', 'Baja en 2-3 s'],
    avoid: ['Despegar la espalda para dar impulso'],
    why: 'Bíceps con la espalda apoyada y todo el recorrido. Peso por mancuerna.',
    art: {
      back: L(62, 114, 42, 58, 9) + SEAT,
      A: { face: 1, h: [52, 58], s: [58, 74], hp: [70, 108], k: [100, 108], a: [102, 140], f: [111, 141], e: [60, 96], w: [62, 118] },
      B: { w: [74, 79] },
      dyn: p => db(p.w),
    },
  },
  curl_polea: {
    name: 'Curl de bíceps en polea baja', group: 'fuerza', kind: 'reps', sets: 2, reps: [10, 12], rest: 60, startKg: 15, incKg: 2.5,
    machine: 'Polea baja con barra corta', muscles: ['Bíceps', 'Braquial'],
    setup: ['De pie frente a la polea, a un paso', 'Rodillas algo flexionadas, abdomen firme'],
    cues: ['Codos pegados al cuerpo', 'Sube y aprieta 1 s', 'Baja despacio'],
    avoid: ['Echar el cuerpo atrás para subir', 'Mover los codos'],
    why: 'Tensión constante en el bíceps con carga ligera y tronco neutro.',
    art: {
      back: R(150, 60, 12, 90) + C(148, 140, 4),
      A: { ...standing(88, 1), e: [90, 74], w: [92, 98] },
      B: { w: [108, 60] },
      dyn: p => cable(148, 140, p.w) + L(p.w[0] - 2, p.w[1] - 6, p.w[0] + 2, p.w[1] + 6, 4, 'hiline'),
    },
  },
  // Tríceps
  triceps_maquina: {
    name: 'Extensión de tríceps en máquina', group: 'fuerza', kind: 'reps', sets: 2, reps: [10, 12], rest: 60, startKg: 15, incKg: 2.5,
    machine: 'Máquina de extensión de tríceps sentado, con los codos apoyados en un pupitre', muscles: ['Tríceps'],
    setup: ['Asiento: codos alineados con el eje de giro de la máquina', 'Brazos apoyados en el pupitre, espalda erguida'],
    cues: ['Estira los brazos hasta casi bloquear', 'Aprieta 1 s abajo', 'Vuelve despacio sin despegar los codos'],
    avoid: ['Levantar los codos del apoyo', 'Echar el cuerpo hacia delante'],
    why: 'Tríceps guiado, con los brazos apoyados y el tronco quieto: cero carga para la zona lumbar.',
  },
  triceps_unilateral: {
    name: 'Extensión de tríceps a una mano en polea', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], perSide: true, rest: 45, startKg: 5, incKg: 1.25,
    sideLabels: ['Brazo derecho', 'Brazo izquierdo'],
    machine: 'Polea alta con agarre de una mano', muscles: ['Tríceps'],
    setup: ['De pie frente a la polea', 'Codo pegado al costado'],
    cues: ['Solo se mueve el antebrazo', 'Estira abajo y aprieta 1 s', 'La otra mano en la cintura'],
    avoid: ['Inclinarte encima de la polea', 'Mover el codo'],
    why: 'Cada brazo por su cuenta, carga ligera y tronco neutro.',
  },
  // Hombro lateral
  laterales_maquina: {
    name: 'Elevaciones laterales en máquina', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], rest: 60, startKg: 10, incKg: 2.5,
    machine: 'Máquina de elevaciones laterales (almohadillas en los brazos)', muscles: ['Deltoides lateral'],
    setup: ['Asiento: el eje de la máquina a la altura del hombro', 'Pecho contra el apoyo o espalda al respaldo'],
    cues: ['Empuja con los codos hacia fuera', 'Sube hasta la altura de los hombros', 'Baja despacio'],
    avoid: ['Encoger los hombros', 'Despegarte del apoyo'],
    why: 'Hombro lateral guiado y con el tronco apoyado.',
    art: {
      label: 'Vista de frente',
      back: R(70, 111, 60, 8) + R(76, 119, 6, 29) + R(118, 119, 6, 29) + R(76, 60, 48, 52, 'm', 6),
      A: { h: [100, 38], n: [100, 52], pc: [100, 104], sl: [84, 56], sr: [116, 56], hl: [91, 108], hr: [109, 108], kl: [88, 120], al: [86, 148], kr: [112, 120], ar: [114, 148], el: [78, 80], wl: [76, 100], er: [122, 80], wr: [124, 100] },
      B: { el: [62, 60], wl: [48, 74], er: [138, 60], wr: [152, 74] },
      dyn: p => R(p.el[0] - 6, p.el[1] - 7, 12, 14, 'hi', 4) + R(p.er[0] - 6, p.er[1] - 7, 12, 14, 'hi', 4),
    },
  },
  laterales_polea: {
    name: 'Elevación lateral en polea a una mano', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], perSide: true, rest: 45, startKg: 2.5, incKg: 1.25,
    sideLabels: ['Brazo izquierdo (polea a tu derecha)', 'Brazo derecho (polea a tu izquierda)'],
    machine: 'Polea baja con agarre de una mano', muscles: ['Deltoides lateral'],
    setup: ['De lado a la polea; el cable pasa por delante del cuerpo', 'Con la mano libre agárrate a la máquina'],
    cues: ['Sube el brazo hacia el lado hasta el hombro', 'Codo ligeramente doblado', 'Baja en 2-3 s'],
    avoid: ['Inclinar el tronco hacia el lado contrario', 'Encoger el hombro'],
    why: 'La polea mantiene tensión en todo el recorrido. Carga mínima para la columna.',
    art: {
      label: 'Vista de frente',
      back: R(170, 8, 10, 142) + C(168, 142, 4),
      A: { h: [100, 30], n: [100, 44], pc: [100, 92], sl: [84, 48], sr: [116, 48], hl: [91, 96], hr: [109, 96], kl: [88, 122], al: [86, 148], kr: [112, 122], ar: [114, 148], el: [88, 72], wl: [104, 94], er: [138, 62], wr: [166, 62] },
      B: { el: [64, 54], wl: [44, 58] },
      dyn: p => cable(168, 142, p.wl) + grip(p.wl) + grip(p.wr),
    },
  },

  // ───────── BIBLIOTECA AMPLIADA (v1.7): más variedad por zona del gimnasio y del cuerpo ─────────
  // Esterilla · abdomen
  heel_taps: {
    name: 'Toques de talón boca arriba', group: 'core', kind: 'reps', sets: 2, reps: [8, 10], perSide: true, rest: 30, bodyweight: true,
    machine: 'Esterilla', muscles: ['Transverso abdominal', 'Recto abdominal'],
    setup: ['Boca arriba, rodillas a 90º y espinillas paralelas al suelo', 'Brazos en el suelo a los lados', 'Zona lumbar apoyada suave, sin aplastarla'],
    cues: ['Baja un talón a tocar el suelo en 2-3 s sin abrir la rodilla', 'Vuelve arriba y alterna', 'Exhala al bajar'],
    avoid: ['Que la lumbar se arquee al bajar la pierna', 'Dejar caer la pierna sin control'],
    why: 'La versión más sencilla del dead bug: el abdomen profundo trabaja para que la pelvis no se mueva. Buena para empezar o para días con la espalda cargada.',
    art: {
      vb: '0 82 200 76', back: MAT,
      A: { face: 1, h: [40, 138], s: [54, 141], hp: [104, 142], e: [72, 146], w: [90, 145], k: [106, 114], a: [130, 114], k2: [106, 114], a2: [130, 114] },
      B: { k: [124, 124], a: [134, 146] },
    },
  },
  oso: {
    name: 'Oso (rodillas suspendidas)', group: 'core', kind: 'hold', sets: 2, hold: 20, rest: 30, maxHold: 40,
    machine: 'Esterilla', muscles: ['Core anterior', 'Transverso abdominal', 'Hombros'],
    setup: ['A cuatro patas: manos bajo hombros, rodillas bajo caderas', 'Dedos de los pies apoyados'],
    cues: ['Despega las rodillas solo 2-3 cm del suelo', 'Espalda plana como una mesa', 'Respira corto sin soltar el abdomen'],
    avoid: ['Subir el culo', 'Hundir la zona lumbar', 'Aguantar el aire'],
    why: 'Plancha corta y muy segura: el core trabaja fuerte con la columna neutra y casi sin compresión. Buen paso previo a la plancha frontal.',
    art: {
      vb: '0 82 200 76', back: MAT, dur: 3000,
      A: { face: 1, h: [126, 104], s: [112, 113], hp: [68, 114], e: [112, 131], w: [112, 147], e2: [112, 131], w2: [112, 147], k: [70, 146], a: [42, 144], f: [38, 148], k2: [70, 146], a2: [42, 144], f2: [38, 148] },
      B: { hp: [70, 110], k: ik([70, 110], [42, 144], 32, 28, 1), k2: ik([70, 110], [42, 144], 32, 28, 1) },
    },
  },
  bracing: {
    name: 'Bracing tumbado (core activo)', group: 'core', kind: 'holdreps', sets: 2, reps: 5, hold: 10, rest: 30,
    machine: 'Esterilla', muscles: ['Transverso abdominal', 'Oblicuos', 'Core anterior'],
    setup: ['Boca arriba, rodillas dobladas, pies apoyados', 'Una mano sobre el abdomen'],
    cues: ['Tensa el abdomen al 30 % como si fueran a darte un toque en la tripa', 'Respira normal SIN soltar la tensión', 'La lumbar no se mueve: ni se aplasta ni se arquea'],
    avoid: ['Meter la tripa hacia dentro (es tensar, no hundir)', 'Aguantar la respiración'],
    why: 'Es la base de McGill: aprender a "rigidizar" el tronco protege el disco en cualquier esfuerzo (coger peso, empujar, toser). Lo usarás en todos los demás ejercicios.',
    art: {
      vb: '0 82 200 76', back: MAT, dur: 3600,
      A: { face: 1, h: [26, 140], s: [42, 142], sp: [63, 142], hp: [84, 142], k: [108, 116], a: [118, 146], f: [127, 146], e: [60, 146], w: [72, 135] },
      B: { sp: [63, 139], w: [72, 132] },
    },
  },
  plancha_alta_toques: {
    name: 'Plancha alta con toque de hombro', group: 'core', kind: 'reps', sets: 2, reps: [6, 10], perSide: true, rest: 30, bodyweight: true,
    machine: 'Esterilla', muscles: ['Core anti-rotación', 'Oblicuos', 'Hombros'],
    setup: ['Plancha sobre las manos, manos bajo los hombros', 'Pies algo separados (más separados = más fácil)', 'Para empezar: con las rodillas apoyadas'],
    cues: ['Toca el hombro contrario despacio', 'La cadera NO se balancea', 'Aprieta glúteos y abdomen'],
    avoid: ['Girar la cadera al levantar la mano', 'Hundir la zona lumbar'],
    why: 'Anti-rotación con tu peso: el abdomen impide que el tronco gire. Fortalece el core como lo necesitas en la vida real.',
    art: {
      vb: '0 82 200 76', back: MAT,
      A: { face: 1, h: [139, 103], s: [124, 108], hp: [80, 124], k: [54, 133], a: [28, 143], f: [25, 148], e2: [122, 128], w2: [122, 147], e: [126, 128], w: [126, 147] },
      B: { e: [140, 124], w: [125, 110] },
    },
  },
  // Esterilla · pecho
  flexiones_rodillas: {
    name: 'Flexiones con rodillas apoyadas', group: 'fuerza', kind: 'reps', sets: 3, reps: [8, 12], rest: 60, bodyweight: true,
    machine: 'Esterilla', muscles: ['Pectoral', 'Tríceps', 'Core'],
    setup: ['Rodillas en la esterilla, manos algo más abiertas que los hombros', 'Cuerpo recto de rodillas a cabeza'],
    cues: ['Baja el pecho en bloque en 2 s', 'Codos a 45º del cuerpo, no abiertos en cruz', 'Empuja el suelo exhalando'],
    avoid: ['Dejar caer la cadera', 'Adelantar la cabeza'],
    why: 'Empuje sin máquinas y con el core trabajando como una plancha. Cuando hagas 12 fáciles, pasa a flexiones inclinadas o a apoyar los pies.',
    art: {
      vb: '0 82 200 76', back: MAT,
      A: { face: 1, h: [138, 98], s: [124, 106], hp: [82, 132], k: [60, 146], a: [36, 134], f: [31, 129], e: [125, 126], w: [126, 147] },
      B: { h: [148, 128], s: [134, 133], hp: [84, 141], e: [118, 130] },
    },
  },
  // Esterilla · lumbar y glúteo
  puente_una_pierna: {
    name: 'Puente de glúteo a una pierna', group: 'core', kind: 'reps', sets: 2, reps: [8, 10], perSide: true, rest: 30, bodyweight: true,
    sideLabels: ['Apoyo pie derecho', 'Apoyo pie izquierdo'],
    machine: 'Esterilla', muscles: ['Glúteo mayor', 'Glúteo medio', 'Isquiotibiales'],
    setup: ['Boca arriba, un pie apoyado cerca del glúteo', 'La otra pierna estirada, a la altura del muslo contrario'],
    cues: ['Empuja con el talón y sube la cadera', 'Cadera nivelada: que no caiga hacia el lado libre', 'Aguanta 2 s arriba'],
    avoid: ['Arquear la lumbar para subir más', 'Girar la pelvis'],
    why: 'Más glúteo y más estabilidad de pelvis que el puente normal. Un glúteo fuerte descarga la zona lumbar.',
    art: {
      vb: '0 82 200 76', back: MAT,
      A: { face: 1, h: [26, 140], s: [42, 142], hp: [84, 142], k: [108, 116], a: [118, 146], f: [127, 146], e: [62, 146], w: [82, 146], k2: [104, 120], a2: [125, 98] },
      B: { hp: [84, 124], k: [112, 112], k2: [112, 112], a2: [139, 101] },
    },
  },
  patada_cuadrupedia: {
    name: 'Patada de glúteo a cuatro patas', group: 'core', kind: 'reps', sets: 2, reps: [10, 12], perSide: true, rest: 30, bodyweight: true,
    machine: 'Esterilla', muscles: ['Glúteo mayor', 'Multífido'],
    setup: ['A cuatro patas, espalda neutra', 'Abdomen activo (bracing) antes de mover la pierna'],
    cues: ['Sube la pierna con la rodilla doblada, planta del pie al techo', 'Solo hasta que el muslo quede horizontal', 'Baja despacio sin apoyar'],
    avoid: ['Subir de más arqueando la lumbar', 'Girar la cadera hacia el lado'],
    why: 'Glúteo aislado con la columna quieta. Complementa al bird-dog y al puente.',
    art: {
      vb: '0 82 200 76', back: MAT,
      A: { face: 1, h: [126, 104], s: [112, 113], hp: [68, 114], e: [112, 131], w: [112, 147], e2: [112, 131], w2: [112, 147], k: [70, 146], a: [40, 147], k2: [70, 146], a2: [40, 147] },
      B: { k: [39, 116], a: [37, 88] },
    },
  },
  // Esterilla · cuello y postura
  retraccion_cervical: {
    name: 'Retracción cervical (doble mentón)', group: 'postura', kind: 'holdreps', sets: 2, reps: 8, hold: 5, rest: 20,
    machine: 'Banco o silla (también de pie contra la pared)', muscles: ['Flexores profundos del cuello', 'Postura'],
    setup: ['Sentado erguido, mirada al frente', 'Hombros relajados'],
    cues: ['Lleva la cabeza hacia atrás en horizontal, haciendo "doble mentón"', 'Sin mirar abajo ni arriba', 'Aguanta 5 s y suelta'],
    avoid: ['Inclinar la cabeza hacia abajo', 'Forzar hasta notar dolor'],
    why: 'Corrige la cabeza adelantada de estar sentado o con el móvil. Descarga la nuca y los trapecios.',
    art: {
      back: SEAT, dur: 3000,
      A: { ...SEATED, h: [75, 56], e: [78, 94], w: [96, 104] },
      B: { h: [68, 57] },
    },
  },
  isometrico_cuello: {
    name: 'Isométricos de cuello con la mano', group: 'postura', kind: 'holdreps', sets: 2, reps: 4, hold: 8, rest: 20,
    repLabels: ['Mano en la frente', 'Mano en la nuca', 'Mano en el lado derecho', 'Mano en el lado izquierdo'],
    machine: 'Banco o silla', muscles: ['Músculos del cuello', 'Postura'],
    setup: ['Sentado erguido, barbilla ligeramente recogida', 'Una mano contra la cabeza'],
    cues: ['Empuja la cabeza contra la mano al 30-50 %', 'La cabeza NO se mueve: la mano frena', 'Cada repetición, en una dirección: frente, nuca, derecha, izquierda'],
    avoid: ['Empujar fuerte de golpe', 'Aguantar la respiración'],
    why: 'Fortalece el cuello sin movimiento ni carga: seguro y eficaz para la rigidez cervical.',
    art: {
      back: SEAT, dur: 3000,
      A: { ...SEATED, e: [90, 74], w: [85, 51], e2: [78, 94], w2: [96, 104] },
      B: { w: [83, 52], h: [73, 56] },
    },
  },
  angeles_suelo: {
    name: 'Ángeles en el suelo', group: 'postura', kind: 'reps', sets: 2, reps: [8, 10], rest: 30, bodyweight: true,
    machine: 'Esterilla', muscles: ['Trapecio medio e inferior', 'Deltoides posterior', 'Postura'],
    setup: ['Boca arriba, rodillas dobladas, lumbar apoyada suave', 'Brazos en "W": codos y dorso de las manos tocando el suelo'],
    cues: ['Desliza los brazos hacia arriba hasta formar una "Y"', 'Codos y manos rozando el suelo todo el rato', 'Vuelve a la "W" juntando escápulas'],
    avoid: ['Arquear la lumbar para llegar más arriba', 'Despegar los codos'],
    why: 'Abre el pecho y activa la espalda alta. Compensa los hombros caídos hacia delante sin ninguna carga.',
    art: {
      vb: '0 2 200 128', label: 'Vista desde arriba · boca arriba',
      back: R(56, 6, 88, 124, 'mat', 8),
      A: { h: [100, 44], n: [100, 58], pc: [100, 106], sl: [84, 62], sr: [116, 62], hl: [91, 110], hr: [109, 110], kl: [88, 136], al: [87, 160], kr: [112, 136], ar: [113, 160], el: [62, 70], wl: [58, 48], er: [138, 70], wr: [142, 48] },
      B: { el: [70, 42], wl: [60, 20], er: [130, 42], wr: [140, 20] },
    },
  },
  // Movilidad y estiramientos (al final)
  estiramiento_flexor: {
    name: 'Estiramiento de psoas en semi-rodilla', group: 'calma', kind: 'hold', sets: 1, hold: 30, perSide: true, rest: 0,
    sideLabels: ['Rodilla izquierda en el suelo', 'Rodilla derecha en el suelo'],
    machine: 'Esterilla', muscles: ['Psoas', 'Flexores de cadera'],
    setup: ['Una rodilla en la esterilla y el otro pie delante (90º)', 'Tronco erguido, manos en la cadera o el muslo'],
    cues: ['Aprieta el glúteo de la pierna de atrás', 'Lleva la cadera un poco hacia delante', 'Notas el estiramiento delante de la cadera, no en la lumbar'],
    avoid: ['Arquear la lumbar para llegar más lejos', 'Inclinarte hacia delante'],
    why: 'El psoas acortado tira de las vértebras lumbares, sobre todo tras horas sentado. Estirarlo con el glúteo activo alivia L5-S1.',
    art: {
      back: MAT,
      A: { face: 1, h: [99, 63], s: [97, 78], hp: [96, 116], k: [124, 116], a: [125, 146], f: [134, 147], k2: [88, 146], a2: [60, 146], f2: [56, 142], e: [104, 96], w: [116, 110] },
      B: { h: [104, 64], s: [102, 79], hp: [102, 117], e: [109, 97], w: [121, 111] },
    },
  },
  estiramiento_pectoral: {
    name: 'Estiramiento de pectoral en poste', group: 'calma', kind: 'hold', sets: 1, hold: 30, perSide: true, rest: 0,
    sideLabels: ['Brazo derecho', 'Brazo izquierdo'],
    machine: 'Poste de una máquina o marco de puerta', muscles: ['Pectoral', 'Hombro anterior'],
    setup: ['Antebrazo apoyado en un poste, codo a la altura del hombro', 'Un pie adelantado'],
    cues: ['Da un paso al frente hasta notar el estiramiento en el pecho', 'Hombro abajo y atrás', 'Respira lento'],
    avoid: ['Forzar el hombro', 'Arquear la espalda'],
    why: 'Abre el pecho y relaja los hombros adelantados. Buen final para un día de empuje.',
    art: {
      back: R(70, 4, 7, 146),
      A: { ...standing(100, 1), e: [82, 50], w: [80, 30] },
      B: { h: [107, 36], s: [105, 51], hp: [101, 88] },
    },
  },

  // Máquinas
  press_pecho_unilateral: {
    name: 'Press de pecho a una mano en máquina', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], perSide: true, rest: 60, startKg: 12.5, incKg: 2.5,
    sideLabels: ['Brazo derecho', 'Brazo izquierdo'],
    machine: 'Máquina de press de pecho (sentado), un brazo cada vez', muscles: ['Pectoral', 'Tríceps', 'Core anti-rotación'],
    setup: ['Como el press de pecho, pero empuja solo con un brazo', 'La otra mano en el asa sin empujar o sobre el muslo'],
    cues: ['El tronco no gira hacia el lado que empuja', 'Espalda pegada al respaldo', 'Vuelve en 2 s'],
    avoid: ['Girar los hombros', 'Despegar la espalda'],
    why: 'Igual que el press de pecho pero cada lado por separado: corrige desequilibrios y obliga al core a evitar el giro.',
  },
  cruce_poleas_bajo: {
    name: 'Aperturas en polea de abajo a arriba', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], rest: 60, startKg: 5, incKg: 2.5,
    machine: 'Cruce de poleas con las poleas abajo', muscles: ['Pectoral superior', 'Hombro anterior'],
    setup: ['Poleas en la posición más baja', 'Un pie adelantado, rodillas algo flexionadas, abdomen firme'],
    cues: ['Sube las manos en arco hasta juntarlas a la altura del pecho alto', 'Codos ligeramente doblados y fijos', 'Baja despacio'],
    avoid: ['Echar el cuerpo atrás para subir', 'Encoger los hombros'],
    why: 'Pectoral superior con carga ligera y columna neutra.',
    art: {
      label: 'Vista de frente',
      back: R(10, 8, 8, 142) + R(182, 8, 8, 142) + C(22, 140, 4) + C(178, 140, 4),
      A: { h: [100, 30], n: [100, 44], pc: [100, 92], sl: [84, 48], sr: [116, 48], hl: [91, 96], hr: [109, 96], kl: [88, 122], al: [84, 148], kr: [112, 122], ar: [116, 148], el: [70, 72], wl: [56, 94], er: [130, 72], wr: [144, 94] },
      B: { el: [78, 68], wl: [96, 60], er: [122, 68], wr: [104, 60] },
      dyn: p => cable(22, 140, p.wl) + cable(178, 140, p.wr) + grip(p.wl) + grip(p.wr),
    },
  },
  pullover_polea: {
    name: 'Pullover en polea alta (brazos rectos)', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], rest: 60, startKg: 10, incKg: 2.5,
    machine: 'Polea alta con barra recta o cuerda', muscles: ['Dorsal ancho', 'Redondo mayor', 'Core anti-extensión'],
    setup: ['De pie frente a la polea, a un paso largo', 'Inclínate un poco desde la cadera con la espalda recta', 'Brazos casi estirados'],
    cues: ['Baja la barra en arco hasta los muslos', 'Brazos rectos: el movimiento sale del hombro', 'Costillas abajo, abdomen firme'],
    avoid: ['Doblar los codos (se convierte en tríceps)', 'Arquear la lumbar al subir'],
    why: 'Aísla el dorsal sin carga en la columna. Muy bueno para notar la espalda antes de jalones y remos.',
    art: {
      back: R(150, 4, 12, 146) + C(148, 12, 4),
      A: { ...standing(98, 1), h: [111, 38], s: [106, 52], e: [127, 45], w: [147, 37] },
      B: { e: [108, 73], w: [110, 94] },
      dyn: p => cable(148, 12, p.w) + L(p.w[0] - 6, p.w[1] + 3, p.w[0] + 6, p.w[1] - 3, 4, 'hiline'),
    },
  },
  rotacion_externa_polea: {
    name: 'Rotación externa en polea', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], perSide: true, rest: 45, startKg: 2.5, incKg: 1.25,
    sideLabels: ['Brazo derecho (polea a tu izquierda)', 'Brazo izquierdo (polea a tu derecha)'],
    machine: 'Polea a la altura del codo con agarre de una mano', muscles: ['Manguito rotador', 'Deltoides posterior'],
    setup: ['De lado a la polea, agarre con la mano más lejana', 'Codo a 90º pegado al costado (una toalla enrollada entre codo y cuerpo ayuda)'],
    cues: ['Gira el antebrazo hacia fuera como una puerta', 'El codo no se separa del cuerpo', 'Peso muy ligero, recorrido lento'],
    avoid: ['Separar el codo', 'Girar el tronco'],
    why: 'Salud del hombro: el manguito rotador estabiliza la articulación en todos los empujes y tirones. Clave a partir de los 40.',
    art: {
      vb: '0 36 200 100', label: 'Vista desde arriba',
      back: R(8, 60, 16, 38) + C(28, 80, 4),
      A: { h: [100, 70], sl: [82, 70], sr: [118, 70], el: [80, 80], wl: [86, 92], er: [120, 80], wr: [104, 94] },
      B: { wr: [139, 93] },
      dyn: p => cable(28, 80, p.wr) + grip(p.wr),
    },
  },
  curl_martillo_polea: {
    name: 'Curl martillo con cuerda en polea', group: 'fuerza', kind: 'reps', sets: 2, reps: [10, 12], rest: 60, startKg: 12.5, incKg: 2.5,
    machine: 'Polea baja con cuerda', muscles: ['Braquial', 'Bíceps', 'Antebrazo'],
    setup: ['De pie frente a la polea, a un paso', 'Cuerda con las palmas enfrentadas', 'Rodillas algo flexionadas'],
    cues: ['Codos pegados al cuerpo', 'Sube con las palmas mirándose', 'Baja despacio'],
    avoid: ['Echar el cuerpo atrás', 'Mover los codos'],
    why: 'Trabaja el braquial y el antebrazo, que dan grosor al brazo y fuerza de agarre para los remos.',
  },
  pajaros_polea: {
    name: 'Pájaros en polea cruzada', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], rest: 60, startKg: 2.5, incKg: 1.25,
    machine: 'Cruce de poleas, poleas a la altura de los hombros, sin agarre (cogiendo el cable)', muscles: ['Deltoides posterior', 'Romboides', 'Trapecio medio'],
    setup: ['Cada mano coge el cable de la polea contraria (se cruzan delante)', 'Pies a la anchura de cadera, rodillas algo flexionadas'],
    cues: ['Abre los brazos hacia atrás a la altura de los hombros', 'Codos casi estirados', 'Junta escápulas 1 s y vuelve despacio'],
    avoid: ['Encoger los hombros', 'Echar el tronco atrás'],
    why: 'Hombro posterior y postura con tensión constante y cero carga en la columna.',
    art: {
      label: 'Vista de frente',
      back: R(10, 8, 8, 142) + R(182, 8, 8, 142) + C(22, 48, 4) + C(178, 48, 4),
      A: { h: [100, 30], n: [100, 44], pc: [100, 92], sl: [84, 48], sr: [116, 48], hl: [91, 96], hr: [109, 96], kl: [88, 122], al: [84, 148], kr: [112, 122], ar: [116, 148], el: [96, 60], wl: [114, 56], er: [104, 60], wr: [86, 56] },
      B: { el: [62, 50], wl: [40, 52], er: [138, 50], wr: [160, 52] },
      dyn: p => cable(178, 48, p.wl) + cable(22, 48, p.wr) + grip(p.wl) + grip(p.wr),
    },
  },
  pallof_rodillas: {
    name: 'Pallof press de rodillas', group: 'core', kind: 'reps', sets: 2, reps: [8, 10], perSide: true, rest: 30, startKg: 5, incKg: 2.5,
    sideLabels: ['Polea a tu derecha', 'Polea a tu izquierda'],
    machine: 'Polea a la altura del pecho estando de rodillas', muscles: ['Oblicuos', 'Core anti-rotación', 'Glúteo'],
    setup: ['De rodillas sobre una esterilla, de lado a la polea', 'Tronco erguido, glúteos apretados'],
    cues: ['Empuja al frente y aguanta 2 s', 'No dejes que la polea te gire', 'Vuelve al pecho despacio'],
    avoid: ['Sentarte sobre los talones', 'Arquear la lumbar'],
    why: 'Como el Pallof de pie, pero sin poder ayudarte con las piernas: el core trabaja más.',
  },

  // Peso libre
  aperturas_mancuernas: {
    name: 'Aperturas con mancuernas en banco', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], rest: 60, startKg: 6, incKg: 1, perHand: true,
    machine: 'Banco plano + mancuernas ligeras', muscles: ['Pectoral'],
    setup: ['Tumbado en el banco, mancuernas arriba con las palmas enfrentadas', 'Pies en el suelo o en el banco si la lumbar se arquea'],
    cues: ['Abre los brazos en arco con los codos algo doblados', 'Baja solo hasta la altura del pecho', 'Sube "abrazando un árbol"'],
    avoid: ['Bajar de más (estresa el hombro)', 'Estirar del todo los codos'],
    why: 'Pectoral aislado tumbado: cero carga en la columna. Peso por mancuerna.',
    art: {
      label: 'Vista desde los pies',
      back: R(80, 103, 40, 7) + R(94, 110, 12, 38) + R(80, 145, 40, 5, 'm', 2),
      A: { h: [100, 88], sl: [82, 96], sr: [118, 96], el: [61, 100], wl: [42, 96], er: [139, 100], wr: [158, 96] },
      B: { el: [87, 74], wl: [96, 54], er: [113, 74], wr: [104, 54] },
      dyn: p => db(p.wl) + db(p.wr),
    },
  },
  press_suelo_mancuernas: {
    name: 'Press de suelo con mancuernas', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 10, incKg: 1, perHand: true,
    machine: 'Esterilla + mancuernas', muscles: ['Pectoral', 'Tríceps'],
    setup: ['Tumbado en la esterilla, rodillas dobladas', 'Mancuernas sobre el pecho, codos apoyados en el suelo'],
    cues: ['Empuja hacia arriba hasta estirar los brazos', 'Baja hasta que los codos rocen el suelo', 'Pausa 1 s abajo, sin rebotar'],
    avoid: ['Coger las mancuernas del suelo con la espalda redonda (siéntate primero)', 'Abrir los codos en cruz'],
    why: 'El suelo limita el recorrido y protege el hombro; la espalda está entera apoyada. Ideal si los bancos están ocupados.',
    art: {
      vb: '0 82 200 76', back: MAT,
      A: { face: 1, h: [26, 140], s: [42, 142], hp: [84, 142], k: [108, 116], a: [118, 146], f: [127, 146], e: [58, 146], w: [58, 124] },
      B: { e: [43, 120], w: [44, 98] },
      dyn: p => db(p.w),
    },
  },
  remo_banco_inclinado: {
    name: 'Remo con mancuernas en banco inclinado', group: 'fuerza', kind: 'reps', sets: 3, reps: [10, 12], rest: 75, startKg: 10, incKg: 1, perHand: true,
    machine: 'Banco inclinado a 30-45º + mancuernas', muscles: ['Dorsal', 'Romboides', 'Trapecio medio', 'Bíceps'],
    setup: ['Boca abajo en el banco inclinado, pecho apoyado', 'Pies en el suelo, brazos colgando'],
    cues: ['Lleva los codos atrás hacia el techo', 'Junta escápulas 1 s', 'Baja estirando los brazos'],
    avoid: ['Despegar el pecho del banco', 'Encoger los hombros'],
    why: 'Remo con el pecho apoyado y peso libre: la columna no trabaja. El equivalente libre de la Low Row.',
  },
  curl_martillo_sentado: {
    name: 'Curl martillo sentado con respaldo', group: 'fuerza', kind: 'reps', sets: 2, reps: [10, 12], rest: 60, startKg: 8, incKg: 1, perHand: true,
    machine: 'Banco con respaldo vertical + mancuernas', muscles: ['Braquial', 'Bíceps', 'Antebrazo'],
    setup: ['Sentado con la espalda apoyada', 'Mancuernas con las palmas enfrentadas'],
    cues: ['Sube sin mover los codos', 'Palmas mirándose todo el recorrido', 'Baja en 2-3 s'],
    avoid: ['Despegar la espalda para dar impulso'],
    why: 'Brazo y antebrazo con la espalda apoyada. Peso por mancuerna.',
  },
  triceps_tumbado: {
    name: 'Extensión de tríceps tumbado con mancuernas', group: 'fuerza', kind: 'reps', sets: 2, reps: [10, 12], rest: 60, startKg: 5, incKg: 1, perHand: true,
    machine: 'Banco plano + mancuernas', muscles: ['Tríceps'],
    setup: ['Tumbado en el banco, brazos estirados sobre los hombros', 'Palmas enfrentadas'],
    cues: ['Dobla solo los codos y baja las mancuernas junto a la cabeza', 'Los codos apuntan al techo y no se abren', 'Estira y aprieta 1 s'],
    avoid: ['Mover los hombros', 'Arquear la lumbar'],
    why: 'Tríceps tumbado: la columna descansa sobre el banco. Peso por mancuerna.',
    art: {
      back: R(30, 104, 100, 8) + R(40, 112, 6, 36) + R(114, 112, 6, 36),
      A: { h: [42, 96], s: [58, 100], hp: [96, 100], k: [122, 110], a: [126, 145], f: [135, 147], e: [54, 76], w: [36, 90] },
      B: { w: [52, 54] },
      dyn: p => db(p.w),
    },
  },
  patada_triceps: {
    name: 'Patada de tríceps apoyado en banco', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], perSide: true, rest: 45, startKg: 4, incKg: 1,
    machine: 'Banco plano + mancuerna', muscles: ['Tríceps'],
    setup: ['Rodilla y mano del mismo lado en el banco, espalda plana', 'Brazo de trabajo con el codo pegado al costado'],
    cues: ['Estira el codo llevando la mancuerna atrás', 'El brazo (hombro-codo) no se mueve', 'Aprieta 1 s'],
    avoid: ['Balancear el brazo', 'Girar el tronco'],
    why: 'Tríceps con el tronco sujeto por el banco: sin carga en la lumbar.',
  },
  encogimientos: {
    name: 'Encogimientos con mancuernas sentado', group: 'fuerza', kind: 'reps', sets: 2, reps: [12, 15], rest: 60, startKg: 10, incKg: 2, perHand: true,
    machine: 'Banco con respaldo + mancuernas', muscles: ['Trapecio superior', 'Cuello'],
    setup: ['Sentado con la espalda apoyada', 'Brazos colgando, mancuernas a los lados'],
    cues: ['Sube los hombros hacia las orejas en vertical', 'Aguanta 1 s y baja despacio', 'Cuello largo, mirada al frente'],
    avoid: ['Girar los hombros en círculo', 'Hacerlo de pie con mucho peso (comprime la columna)'],
    why: 'Trapecio superior y cuello fuertes, sentado para no comprimir la zona lumbar. Peso por mancuerna.',
    art: {
      label: 'Vista de frente',
      back: R(70, 111, 60, 8) + R(76, 119, 6, 29) + R(118, 119, 6, 29) + R(76, 60, 48, 52, 'm', 6),
      A: { h: [100, 38], n: [100, 52], pc: [100, 104], sl: [84, 56], sr: [116, 56], hl: [91, 108], hr: [109, 108], kl: [88, 120], al: [86, 148], kr: [112, 120], ar: [114, 148], el: [80, 80], wl: [80, 101], er: [120, 80], wr: [120, 101] },
      B: { sl: [84, 49], sr: [116, 49], el: [80, 73], wl: [80, 94], er: [120, 73], wr: [120, 94] },
      dyn: p => db(p.wl) + db(p.wr),
    },
  },

  // ───────── CALISTENIA (v1.8): tu peso, con asistencia o con la altura de la barra ─────────
  dominada_supina_asistida: {
    name: 'Dominada supina asistida', group: 'fuerza', kind: 'reps', sets: 3, reps: [6, 10], rest: 75, startKg: 45, incKg: 5, assist: true,
    machine: 'Máquina de dominadas asistidas, agarre con las palmas hacia ti', muscles: ['Dorsal ancho', 'Bíceps', 'Core'],
    setup: ['El peso es la AYUDA: más kilos = más fácil', 'Rodillas en la plataforma, manos a la anchura de los hombros, palmas hacia ti', 'Antes de tirar, baja los hombros (escápulas abajo)'],
    cues: ['Sube llevando el pecho a la barra', 'Barbilla por encima de las manos, 1 s arriba', 'Baja en 3 s hasta estirar los brazos'],
    avoid: ['Balancearte o dar impulso', 'Arquear la lumbar para subir', 'Soltar de golpe abajo'],
    why: 'La dominada con las palmas hacia ti es el mejor ejercicio con tu peso para espalda Y bíceps a la vez. Colgado, la columna se descomprime. La app irá quitando ayuda.',
  },
  fondos_asistidos: {
    name: 'Fondos asistidos', group: 'fuerza', kind: 'reps', sets: 3, reps: [8, 10], rest: 75, startKg: 40, incKg: 5, assist: true,
    machine: 'Máquina de dominadas asistidas, en las asas de fondos', muscles: ['Pectoral inferior', 'Tríceps', 'Hombro anterior'],
    setup: ['El peso es la AYUDA: más kilos = más fácil', 'Rodillas en la plataforma, manos en las asas paralelas', 'Brazos estirados, hombros abajo y lejos de las orejas'],
    cues: ['Baja en 2-3 s inclinando un poco el tronco hacia delante', 'Solo hasta que el codo forme 90º', 'Empuja exhalando hasta estirar'],
    avoid: ['Bajar más de 90º (castiga el hombro)', 'Encoger los hombros', 'Si notas el hombro, cámbialo por flexiones'],
    why: 'Fondos con ayuda: el empuje con tu peso que más trabaja el pecho bajo. Rango corto y asistencia para cuidar el hombro a los 47.',
  },
  curl_peso_corporal: {
    name: 'Curl de bíceps con tu peso en la barra', group: 'fuerza', kind: 'reps', sets: 3, reps: [8, 12], rest: 60, bodyweight: true,
    levels: [{ name: 'Barra a la altura del pecho' }, { name: 'Barra a la cintura' }, { name: 'Barra a medio muslo' }],
    machine: 'Multipower (Smith) con la barra a la altura del pecho para empezar', muscles: ['Bíceps', 'Braquial', 'Core'],
    setup: ['Colgado debajo de la barra, agarre con las palmas hacia ti y manos juntas', 'Cuerpo recto de hombros a rodillas, rodillas dobladas y pies planos', 'Cuanto más alta la barra, más fácil'],
    cues: ['Dobla SOLO los codos y lleva la frente hacia la barra', 'Los codos apuntan a la barra y no bajan', 'Baja en 2-3 s'],
    avoid: ['Convertirlo en un remo (tirar con la espalda)', 'Dejar caer la cadera'],
    why: 'Bíceps a tope solo con tu peso, con el cuerpo en plancha: trabaja el core a la vez y no carga la columna.',
  },
  isometrico_dominada: {
    name: 'Isométrico arriba de la dominada', group: 'fuerza', kind: 'hold', sets: 2, hold: 15, rest: 60, maxHold: 30,
    machine: 'Máquina de dominadas asistidas (misma ayuda que en las dominadas)', muscles: ['Bíceps', 'Dorsal ancho', 'Agarre'],
    setup: ['Misma ayuda que en la dominada supina', 'Sube a la posición alta: barbilla por encima de las manos'],
    cues: ['Aguanta arriba con los codos doblados y el pecho cerca de la barra', 'Hombros abajo, abdomen firme', 'Al final, baja en 3-4 s'],
    avoid: ['Dejar caer los hombros hacia las orejas', 'Aguantar el aire'],
    why: 'Remate para bíceps y espalda: los isométricos dan fuerza en el punto más difícil de la dominada sin desgastar las articulaciones.',
  },

  // ───────── CALISTENIA MILITAR (v1.9): sin saltos, sin carrera y sin flexión lumbar ─────────
  flexiones_militares: {
    name: 'Flexiones militares', group: 'fuerza', swapOnly: true, kind: 'reps', sets: 3, reps: [8, 12], rest: 60, bodyweight: true,
    levels: [{ name: 'Rodillas apoyadas' }, { name: 'Cuerpo entero' }, { name: 'Cuerpo entero, pausa de 2 s abajo' }, { name: 'Manos juntas (diamante)' }],
    machine: 'Esterilla', muscles: ['Pectoral', 'Tríceps', 'Core'],
    setup: ['Manos a la anchura de los hombros', 'Cuerpo en línea recta de cabeza a talones (o a rodillas en el nivel 1)', 'Glúteos y abdomen apretados antes de bajar'],
    cues: ['Codos pegados, a unos 30-45º del cuerpo', 'Baja en bloque hasta casi rozar el suelo', 'Empuja fuerte y exhala: una repetición a medias no cuenta'],
    avoid: ['Que la cadera se hunda (arquea la lumbar): si pasa, acaba la serie', 'Adelantar la cabeza para "llegar"'],
    why: 'La prueba de empuje de cualquier ejército. Es una plancha en movimiento: pecho, tríceps y abdomen a la vez sin cargar la columna.',
    art: {
      vb: '0 82 200 76', back: MAT,
      A: { face: 1, h: [139, 101], s: [124, 107], hp: [80, 124], k: [54, 133], a: [28, 143], f: [25, 148], e: [125, 127], w: [126, 147] },
      B: { h: [146, 130], s: [131, 133], hp: [84, 138], k: [57, 141], e: [114, 130] },
    },
  },
  remo_invertido_supino: {
    name: 'Remo invertido con palmas hacia ti', group: 'fuerza', swapOnly: true, kind: 'reps', sets: 3, reps: [8, 12], rest: 60, bodyweight: true,
    levels: [{ name: 'Barra a la altura del pecho, rodillas dobladas' }, { name: 'Barra a la cintura, rodillas dobladas' }, { name: 'Barra a la cintura, piernas estiradas' }],
    machine: 'Máquina Smith con la barra a la altura del pecho para empezar', muscles: ['Dorsal', 'Bíceps', 'Romboides'],
    setup: ['Agarre a la anchura de los hombros, palmas hacia ti', 'Cuerpo recto de hombros a rodillas', 'Cuanto más alta la barra, más fácil'],
    cues: ['Tira llevando la barra a la parte baja del pecho', 'Codos pegados al cuerpo', 'Baja en 2-3 s'],
    avoid: ['Dejar caer la cadera', 'Encoger los hombros'],
    why: 'El mismo remo, pero con las palmas hacia ti el bíceps trabaja mucho más. Espalda y brazo sin compresión en la columna.',
  },
  dominada_negativa: {
    name: 'Dominada negativa asistida', group: 'fuerza', swapOnly: true, kind: 'reps', sets: 3, reps: [3, 5], rest: 75, startKg: 35, incKg: 5, assist: true,
    machine: 'Máquina de dominadas asistidas', muscles: ['Dorsal ancho', 'Bíceps', 'Agarre'],
    setup: ['El peso es la AYUDA: aquí pon unos 10 kg menos que en la dominada normal', 'Empieza arriba, barbilla por encima de las manos'],
    cues: ['Baja en 5 segundos contados, frenando todo el recorrido', 'Estira los brazos del todo abajo', 'Sube con la ayuda de la plataforma y repite'],
    avoid: ['Soltarte en el último tramo', 'Balancearte'],
    why: 'Frenar la bajada es el método militar clásico para llegar a la dominada sin ayuda: se gana fuerza incluso antes de poder subir.',
  },
  plancha_comando: {
    name: 'Plancha comando', group: 'core', kind: 'reps', sets: 2, reps: [5, 8], perSide: true, rest: 30, bodyweight: true,
    sideLabels: ['Empieza el brazo derecho', 'Empieza el brazo izquierdo'],
    machine: 'Esterilla', muscles: ['Core anti-rotación', 'Tríceps', 'Hombros'],
    setup: ['Plancha sobre antebrazos, pies algo separados', 'Más fácil: con las rodillas apoyadas'],
    cues: ['Sube a las manos, primero un brazo y luego el otro', 'Vuelve a los antebrazos con el mismo orden', 'La cadera no se balancea'],
    avoid: ['Girar la cadera al cambiar de apoyo', 'Hundir la zona lumbar'],
    why: 'Pasar de antebrazos a manos obliga al abdomen a frenar el giro mientras trabajan hombro y tríceps.',
    art: {
      vb: '0 82 200 76', back: MAT,
      A: { face: 1, h: [142, 117], s: [127, 123], hp: [82, 130], k: [55, 136], a: [28, 144], f: [25, 148], e: [127, 146], w: [148, 146], e2: [125, 146], w2: [146, 146] },
      B: { h: [140, 101], s: [125, 107], hp: [80, 123], k: [54, 133], e: [126, 127], w: [128, 147], e2: [124, 127], w2: [125, 147] },
    },
  },
  escalador_lento: {
    name: 'Escalador lento', group: 'core', kind: 'reps', sets: 2, reps: [6, 10], perSide: true, rest: 30, bodyweight: true,
    machine: 'Esterilla', muscles: ['Core anti-extensión', 'Transverso abdominal', 'Hombros'],
    setup: ['Plancha sobre las manos, manos bajo los hombros', 'Si notas la lumbar, apoya las manos en un banco'],
    cues: ['Lleva una rodilla hacia el pecho despacio, solo hasta la altura de la cadera', 'Pausa de 1 s y vuelve', 'La espalda no cambia de forma'],
    avoid: ['Hacerlo corriendo', 'Redondear la espalda para acercar más la rodilla'],
    why: 'El "mountain climber" militar en versión controlada: mismo abdomen, sin el rebote ni la flexión repetida que irritan el disco.',
    art: {
      vb: '0 82 200 76', back: MAT,
      A: { face: 1, h: [139, 101], s: [124, 106], hp: [80, 118], k: [54, 130], a: [28, 143], f: [25, 148], k2: [54, 130], a2: [28, 143], f2: [25, 148], e: [125, 128], w: [126, 147] },
      B: { k: [102, 136], a: [76, 125], f: [70, 129] },
    },
  },
  oso_andando: {
    name: 'Paso del oso', group: 'core', kind: 'hold', sets: 2, hold: 20, rest: 30, maxHold: 40,
    machine: 'Pasillo de la zona funcional (o en el sitio, sobre la esterilla)', muscles: ['Core anterior', 'Hombros', 'Oblicuos'],
    setup: ['A cuatro patas con las rodillas a 2-3 cm del suelo', 'Espalda plana como una mesa'],
    cues: ['Avanza mano y pie contrarios, pasos cortos', 'Imagina un vaso de agua sobre la lumbar', 'Sin sitio: levanta mano y pie contrarios sin avanzar'],
    avoid: ['Subir el culo', 'Ir rápido y balancear la cadera'],
    why: 'El desplazamiento militar más amable con la espalda: todo el core trabaja con la columna neutra y además sube las pulsaciones.',
    art: {
      vb: '0 82 200 76', back: MAT, dur: 1800,
      A: { face: 1, h: [126, 102], s: [112, 111], hp: [70, 110], e: [119, 130], w: [124, 147], e2: [108, 130], w2: [103, 147], k: [66, 140], a: [40, 144], f: [36, 148], k2: [80, 139], a2: [54, 144], f2: [50, 148] },
      B: { e: [108, 130], w: [103, 147], e2: [119, 130], w2: [124, 147], k: [80, 139], a: [54, 144], f: [50, 148], k2: [66, 140], a2: [40, 144], f2: [36, 148] },
    },
  },
  marcha_cinta: {
    name: 'Marcha militar en cinta', group: 'cardio', kind: 'time', minutes: 8,
    machine: 'Cinta con inclinación, caminando', muscles: ['Cardio', 'Resistencia'],
    setup: ['Inclinación 4-8 %, velocidad 5-6 km/h', 'Sin mochila ni lastre'],
    cues: ['Tronco erguido, hombros atrás y braceo natural', 'Pulso vivo, pero puedes decir una frase corta', 'Si la espalda avisa, baja la inclinación'],
    avoid: ['Agarrarte a las barras', 'Correr: el impacto repetido no te conviene'],
    why: 'La resistencia de la marcha militar sin el peso de la mochila ni el impacto de correr. Caminar erguido además le sienta bien al disco.',
  },

  // ───────── CALISTENIA MILITAR SIN MÁQUINAS (v1.10): suelo + un poste o columna fija ─────────
  remo_poste: {
    name: 'Remo en poste', group: 'fuerza', swapOnly: true, kind: 'reps', sets: 3, reps: [8, 12], rest: 60, bodyweight: true,
    levels: [{ name: 'Pies a un paso del poste, cuerpo casi de pie' }, { name: 'Pies a medio paso, cuerpo inclinado' }, { name: 'Pies pegados al poste, bien inclinado' }, { name: 'Pies pegados, pausa de 2 s con el pecho al poste' }],
    machine: 'Un poste o columna fija (pilar, montante de un rack, marco de puerta)', muscles: ['Dorsal', 'Romboides', 'Bíceps', 'Core'],
    setup: ['Agarra el poste con las dos manos a la altura del pecho', 'Pies juntos cerca de la base del poste', 'Échate atrás con los brazos estirados y el cuerpo recto como una tabla'],
    cues: ['Tira llevando el pecho al poste y los codos atrás', 'Junta escápulas 1 s', 'Vuelve en 2-3 s hasta estirar los brazos'],
    avoid: ['Doblar la cadera o arquear la lumbar: el cuerpo va recto', 'Un poste que se mueva o una parte móvil de una máquina'],
    why: 'El remo militar sin barra: tiras de tu propio peso. Cuanto más inclinado, más duro. Equilibra todas las flexiones y protege tus hombros.',
    art: {
      back: R(104, 8, 8, 142),
      A: { face: 1, h: [52, 51], s: [61, 64], hp: [84, 97], k: [101, 121], a: [118, 146], f: [127, 147], e: [84, 62], w: [107, 60] },
      B: { h: [87, 34], s: [92, 49], hp: [102, 88], k: [110, 117], e: [84, 68] },
    },
  },
  curl_poste: {
    name: 'Curl de bíceps en poste', group: 'fuerza', swapOnly: true, kind: 'reps', sets: 3, reps: [8, 12], rest: 60, bodyweight: true,
    levels: [{ name: 'Pies a un paso del poste, cuerpo casi de pie' }, { name: 'Pies a medio paso, cuerpo inclinado' }, { name: 'Pies pegados al poste, bien inclinado' }],
    machine: 'Un poste o columna fija', muscles: ['Bíceps', 'Braquial', 'Core'],
    setup: ['Agarra el poste con las palmas hacia arriba, a la altura del pecho', 'Pies cerca de la base, échate atrás con los brazos estirados', 'Cuerpo recto de talones a cabeza'],
    cues: ['Dobla SOLO los codos: tu cuerpo sube hacia las manos', 'Los codos no bajan', 'Vuelve en 2-3 s'],
    avoid: ['Convertirlo en un remo (abrir los codos y tirar con la espalda)', 'Doblar la cadera'],
    why: 'Bíceps con tu propio peso: el poste es la barra y tu cuerpo, la mancuerna.',
    art: {
      back: R(104, 8, 8, 142),
      A: { face: 1, h: [52, 51], s: [61, 64], hp: [84, 97], k: [101, 121], a: [118, 146], f: [127, 147], e: [84, 62], w: [107, 60] },
      B: { h: [72, 41], s: [80, 54], hp: [96, 92], k: [107, 119], e: [97, 69] },
    },
  },
  flexiones_diamante: {
    name: 'Flexiones cerradas (tríceps)', group: 'fuerza', swapOnly: true, kind: 'reps', sets: 3, reps: [6, 12], rest: 60, bodyweight: true,
    levels: [{ name: 'Rodillas apoyadas' }, { name: 'Cuerpo entero' }, { name: 'Manos juntas en diamante' }],
    machine: 'Esterilla', muscles: ['Tríceps', 'Pectoral', 'Core'],
    setup: ['Manos más juntas que los hombros', 'Cuerpo en línea recta (o rodillas apoyadas en el nivel 1)'],
    cues: ['Codos pegados al cuerpo, rozando las costillas', 'Baja en bloque en 2 s', 'Empuja fuerte'],
    avoid: ['Abrir los codos', 'Hundir la cadera'],
    why: 'Las flexiones que más cargan el tríceps: brazos fuertes sin una sola máquina.',
  },
  flexiones_abiertas: {
    name: 'Flexiones abiertas (pecho)', group: 'fuerza', swapOnly: true, kind: 'reps', sets: 3, reps: [8, 15], rest: 60, bodyweight: true,
    levels: [{ name: 'Rodillas apoyadas' }, { name: 'Cuerpo entero' }, { name: 'Cuerpo entero, 3 s bajando' }],
    machine: 'Esterilla', muscles: ['Pectoral', 'Hombro anterior', 'Core'],
    setup: ['Manos algo más abiertas que los hombros', 'Cuerpo recto, glúteos y abdomen apretados'],
    cues: ['Baja el pecho entre las manos', 'Codos a 45º, no en cruz', 'Empuja exhalando'],
    avoid: ['Codos totalmente abiertos (castiga el hombro)', 'Hundir la cadera'],
    why: 'Variante que carga más el pecho. Volumen de pectoral solo con tu peso.',
  },
  y_t_suelo: {
    name: 'Y-T boca abajo', group: 'fuerza', kind: 'reps', sets: 2, reps: [8, 12], rest: 45, bodyweight: true,
    machine: 'Esterilla', muscles: ['Trapecio medio e inferior', 'Deltoides posterior', 'Romboides'],
    setup: ['Boca abajo, frente apoyada en una toalla doblada', 'Brazos estirados por delante en "Y", pulgares hacia arriba'],
    cues: ['Despega solo los brazos unos centímetros y aguanta 2 s', 'Alterna: una repetición en "Y" y otra en "T" (brazos en cruz)', 'Las piernas y el pecho no se levantan'],
    avoid: ['Levantar el pecho o las piernas (arquea la lumbar)', 'Encoger los hombros'],
    why: 'Espalda alta y postura con tu peso y sin carga en la columna: compensa todo el trabajo de empuje.',
    art: {
      vb: '0 82 200 76', back: MAT,
      A: { face: 1, h: [146, 140], s: [128, 140], hp: [80, 140], k: [52, 142], a: [24, 144], f: [20, 148], e: [150, 146], w: [172, 146] },
      B: { e: [150, 139], w: [172, 133] },
    },
  },

  // ───────── VUELTA A LA CALMA ─────────
  caminar: {
    name: 'Paseo + respiración', group: 'calma', kind: 'time', minutes: 2,
    machine: 'Pasillo o cinta a ritmo suave', muscles: ['Recuperación'],
    setup: ['Camina suave'],
    cues: ['Inspira 4 s por la nariz llevando aire a la tripa', 'Espira 6 s por la boca', 'Hombros sueltos'],
    avoid: ['Sentarte nada más terminar (mejor seguir moviéndote)'],
    why: 'Tu médico recomienda no estar mucho rato sentado o quieto: termina caminando.',
    art: {
      dur: 1400,
      A: { face: 1, h: [94, 35], s: [92, 50], hp: [90, 88], k: [99, 117], a: [106, 147], f: [114, 147], k2: [85, 118], a2: [72, 145], f2: [80, 147], e: [86, 72], w: [80, 92], e2: [98, 72], w2: [106, 90] },
      B: { k: [85, 118], a: [72, 145], f: [80, 147], k2: [99, 117], a2: [106, 147], f2: [114, 147], e: [98, 72], w: [106, 90], e2: [86, 72], w2: [80, 92] },
    },
  },

  // ───────── CARDIO EXTRA (cuando sobra tiempo) ─────────
  cardio_z2: {
    name: 'Cardio suave en zona 2', group: 'cardio', kind: 'time', minutes: 10,
    machine: 'Bici estática con respaldo, elíptica o cinta inclinada caminando', muscles: ['Cardio', 'Recuperación'],
    setup: ['Mejor bici con respaldo (reclinada) o elíptica: columna vertical o apoyada', 'Resistencia moderada'],
    cues: ['Debes poder hablar en frases completas', 'Cadencia cómoda y constante', 'Respira por la nariz si puedes'],
    avoid: ['Ir encorvado sobre el manillar', 'Convertirlo en un sprint: aquí suma el volumen suave'],
    why: 'Con tiempo extra, el cardio suave mejora la salud del corazón y la recuperación sin restar a la fuerza. Y te mueve en vez de estar sentado.',
  },

  // ───────── SPINNING ─────────
  spinning: {
    name: 'Spinning', group: 'cardio', kind: 'time', minutes: 45,
    machine: 'Sala de ciclo indoor', muscles: ['Cardio', 'Piernas'],
    setup: ['Manillar algo más alto que el sillín', 'Sillín: rodilla casi estirada abajo'],
    cues: ['Tronco largo, abdomen activo', 'Si molesta la lumbar: más tiempo sentado, menos de pie', 'Hidrátate'],
    avoid: ['Manillar muy bajo (flexiona la lumbar)', 'Saltos y sprints de pie si notas la espalda'],
    why: 'Mantienes el cardio. Con el manillar alto la columna va más neutra.',
    art: {
      at(t) {
        const ang = t * 2 * Math.PI, c = [100, 118], r = 13, hp = [78, 70];
        const a = [c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang)];
        const a2 = [c[0] - r * Math.cos(ang), c[1] - r * Math.sin(ang)];
        return { face: 1, h: [110, 28], s: [102, 42], hp, e: [116, 54], w: [128, 58], a, k: ik(hp, a, 32, 32, 1), a2, k2: ik(hp, a2, 32, 32, 1) };
      },
      dur: 1100,
      back: C(136, 124, 20) + L(100, 118, 136, 124, 4) + L(100, 118, 80, 78, 5) + R(66, 72, 24, 5, 'm', 2) + L(136, 124, 130, 62, 5) + L(122, 60, 136, 57, 5) + L(84, 146, 150, 146, 6) + L(100, 118, 96, 146, 4) + L(136, 124, 140, 146, 4),
      dyn: p => L(p.a[0], p.a[1], p.a2[0], p.a2[1], 3) + L(p.a[0] - 5, p.a[1], p.a[0] + 5, p.a[1], 3, 'hiline') + C(100, 118, 3, 'hi'),
    },
  },
};

// Dibujos derivados (misma máquina, otro agarre)
const X = EXERCISES;
X.cardio_z2.art = X.spinning.art;
X.triceps_maquina.art = { ...X.curl_maquina.art, A: { ...X.curl_maquina.art.A, w: [93, 62] }, B: { w: [120, 107] } };
X.jalon_neutro.art = { ...X.jalon.art, dyn: p => cable(82, 8, p.w) + grip(p.w) };
X.press_inclinado_mancuernas.art = { ...X.press_inclinado.art, back: L(62, 114, 42, 58, 9) + SEAT, dyn: p => db(p.w) };
X.remo_polea_unilateral.art = { ...X.remo_polea.art, A: { ...X.remo_polea.art.A, e2: [70, 100], w2: [86, 104] } };
X.triceps_unilateral.art = { ...X.triceps_polea.art, dyn: p => cable(136, 12, p.w) + grip(p.w) };
X.press_pecho_unilateral.art = { ...X.press_pecho.art, A: { ...X.press_pecho.art.A, e2: [74, 94], w2: [92, 104] } };
X.curl_martillo_polea.art = { ...X.curl_polea.art, dyn: p => cable(148, 140, p.w) + rope(p.w) };
X.dominada_supina_asistida.art = { ...X.dominada_asistida.art };
X.flexiones_diamante.art = { ...X.flexiones_militares.art };
X.flexiones_abiertas.art = { ...X.flexiones_militares.art };
X.remo_invertido_supino.art = { ...X.remo_invertido.art, flip: true, guide: 'h' };
X.dominada_negativa.art = { ...X.dominada_asistida.art, A: { ...X.dominada_asistida.art.A, ...X.dominada_asistida.art.B }, B: { ...Object.fromEntries(Object.keys(X.dominada_asistida.art.B).map(k => [k, X.dominada_asistida.art.A[k]])) }, guide: 'h' };
X.marcha_cinta.art = { ...X.caminar.art, back: PG('36,150 168,150 168,143 36,149') + L(160, 144, 150, 70, 5) + R(140, 64, 18, 8, 'm', 3) };
X.isometrico_dominada.art = { ...X.dominada_asistida.art, A: { ...X.dominada_asistida.art.A, ...X.dominada_asistida.art.B }, B: { h: [74, 22], s: [72, 38] }, dur: 3000 };
X.fondos_asistidos.art = {
  back: R(100, 4, 8, 146) + L(70, 84, 104, 84, 4) + C(76, 84, 4, 'hi'),
  A: { face: 1, h: [75, 30], s: [73, 46], hp: [72, 82], k: [76, 112], a: [50, 116], f: [44, 112], e: [75, 64], w: [76, 84] },
  B: { h: [80, 47], s: [76, 62], hp: [71, 98], k: [75, 128], a: [49, 132], f: [43, 128], e: ik([76, 62], [76, 84], 19, 20, -1) },
  dyn: p => R(p.k[0] - 22, p.k[1] + 4, 40, 7) + L(p.k[0] + 10, p.k[1] + 11, 102, p.k[1] + 11, 4),
};
X.curl_peso_corporal.art = {
  back: R(127, 8, 6, 142) + C(130, 78, 4.5, 'hi'), flip: true, guide: 'h',
  A: { face: 1, h: [131, 120], s: [116, 118], hp: [79, 114], k: [52, 112], a: [44, 146], f: [53, 147], e: [123, 98], w: [130, 78] },
  B: { h: [127, 90], s: [113, 98], hp: [78, 105], e: [134, 99] },
};
X.pallof_rodillas.art = { ...X.pallof.art, label: 'Vista desde arriba · de rodillas' };
X.remo_banco_inclinado.art = { ...X.y_inclinado.art, B: { e: [72, 90], w: [76, 112] } };
X.curl_martillo_sentado.art = { back: R(53, 36, 9, 80) + SEAT, A: { ...SEATED, e: [72, 94], w: [74, 116] }, B: { w: [92, 82] }, dyn: p => dbv(p.w) };
X.patada_triceps.art = { ...X.remo_mancuerna.art, A: { ...X.remo_mancuerna.art.A, e: [84, 82], w: [86, 104] }, B: { w: [62, 84] } };

for (const [id, e] of Object.entries(EXERCISES)) e.id = id;

// ───── Rótulos de fase de cada animación: [fase 1 (≈1 s), fase 2 controlada (≈2 s), pausa arriba] ─────
const STEPS = {
  gato_camello: ['Redondea suave', 'Hunde suave', 'Sin forzar'],
  bird_dog: ['Estira brazo y pierna', 'Vuelve sin apoyar', 'Aguanta, lumbar quieta'],
  plancha_lateral: ['Sube la cadera', 'Baja controlando', 'Aguanta en línea'],
  curl_up: ['Eleva cabeza y hombros', 'Baja despacio', 'Aguanta, cuello quieto'],
  dead_bug: ['Baja brazo y pierna (3 s)', 'Vuelve al centro', 'Lumbar pegada'],
  pallof: ['Empuja al frente', 'Vuelve al pecho', 'Aguanta 2 s sin girar'],
  puente: ['Sube con el glúteo', 'Baja vértebra a vértebra', 'Aprieta 2 s'],
  plancha_frontal: ['Activa abdomen', 'Respira', 'Cuerpo en línea'],
  press_pecho: ['Empuja exhalando', 'Vuelve en 2 s', 'Sin bloquear codos'],
  remo_pecho: ['Codos atrás', 'Estira sin despegar el pecho', 'Junta escápulas 1 s'],
  press_hombro: ['Empuja arriba', 'Baja a los hombros', 'Costillas abajo'],
  face_pull: ['Tira hacia la cara', 'Vuelve despacio', 'Codos altos, abre'],
  jalon: ['Baja al pecho', 'Sube controlando', 'Codos a los bolsillos'],
  press_inclinado: ['Empuja arriba y al frente', 'Baja en 2 s', 'Escápulas apoyadas'],
  remo_polea: ['Tira al ombligo', 'Vuelve con tronco quieto', 'Pausa 1 s'],
  pec_deck: ['Junta delante', 'Abre despacio', 'Aprieta 1 s'],
  curl_maquina: ['Sube', 'Baja en 2-3 s', 'Codos apoyados'],
  triceps_polea: ['Estira abajo', 'Sube hasta 90º', 'Aprieta 1 s'],
  elev_laterales: ['Sube a los hombros', 'Baja despacio', 'Codos algo doblados'],
  press_mancuernas: ['Empuja arriba', 'Baja al pecho en 2 s', 'Sin chocarlas'],
  flexiones_inclinadas: ['Empuja', 'Baja en bloque', 'Cuerpo en tabla'],
  remo_mancuerna: ['Codo a la cadera', 'Baja estirando', 'Tronco sin girar'],
  remo_invertido: ['Pecho a la barra', 'Baja en bloque', 'Junta escápulas'],
  press_hombro_mancuernas: ['Empuja arriba', 'Baja a las orejas', 'Espalda apoyada'],
  pajaros_maquina: ['Abre atrás', 'Vuelve despacio', 'Junta escápulas 1 s'],
  y_inclinado: ['Sube en Y', 'Baja despacio', 'Pecho apoyado'],
  jalon_neutro: ['Baja al pecho', 'Sube estirando', 'Codos pegados'],
  dominada_asistida: ['Sube el pecho', 'Baja en 3 s', 'Barbilla arriba'],
  press_inclinado_mancuernas: ['Empuja arriba', 'Baja en 2 s', 'Lumbar apoyada'],
  remo_polea_unilateral: ['Codo atrás', 'Vuelve sin girar', 'Pausa 1 s'],
  cruce_poleas: ['Junta delante', 'Abre despacio', 'Codos fijos'],
  curl_mancuernas_inclinado: ['Sube girando la palma', 'Baja en 2-3 s', 'Codos quietos'],
  curl_polea: ['Sube', 'Baja despacio', 'Codos pegados'],
  triceps_maquina: ['Estira los brazos', 'Vuelve despacio', 'Codos apoyados'],
  triceps_unilateral: ['Estira abajo', 'Sube hasta 90º', 'Codo quieto'],
  laterales_maquina: ['Codos hacia fuera', 'Baja despacio', 'Hombros abajo'],
  laterales_polea: ['Sube al lado', 'Baja en 2-3 s', 'Tronco quieto'],
  heel_taps: ['Baja el talón (2-3 s)', 'Vuelve arriba', 'Lumbar quieta'],
  oso: ['Despega las rodillas', 'Apoya suave', 'Espalda plana'],
  bracing: ['Tensa el abdomen', 'Suelta', 'Respira sin soltar'],
  plancha_alta_toques: ['Toca el hombro', 'Apoya la mano', 'Cadera quieta'],
  flexiones_rodillas: ['Empuja el suelo', 'Baja en bloque (2 s)', 'Cuerpo recto'],
  puente_una_pierna: ['Sube con el talón', 'Baja despacio', 'Cadera nivelada 2 s'],
  patada_cuadrupedia: ['Planta del pie al techo', 'Baja sin apoyar', 'Lumbar quieta'],
  retraccion_cervical: ['Cabeza atrás', 'Suelta', 'Doble mentón 5 s'],
  isometrico_cuello: ['Empuja contra la mano', 'Suelta', 'La cabeza no se mueve'],
  angeles_suelo: ['Desliza a la Y', 'Vuelve a la W', 'Codos rozando el suelo'],
  estiramiento_flexor: ['Cadera al frente', 'Vuelve', 'Glúteo apretado'],
  estiramiento_pectoral: ['Paso al frente', 'Vuelve', 'Respira lento'],
  press_pecho_unilateral: ['Empuja con un brazo', 'Vuelve en 2 s', 'Tronco sin girar'],
  cruce_poleas_bajo: ['Sube en arco', 'Baja despacio', 'Codos fijos'],
  pullover_polea: ['Baja en arco', 'Sube controlando', 'Brazos rectos'],
  rotacion_externa_polea: ['Gira hacia fuera', 'Vuelve despacio', 'Codo pegado'],
  curl_martillo_polea: ['Sube', 'Baja despacio', 'Palmas enfrentadas'],
  pajaros_polea: ['Abre atrás', 'Vuelve despacio', 'Junta escápulas 1 s'],
  pallof_rodillas: ['Empuja al frente', 'Vuelve al pecho', 'Aguanta 2 s sin girar'],
  aperturas_mancuernas: ['Junta arriba', 'Abre en arco', 'Codos algo doblados'],
  press_suelo_mancuernas: ['Empuja arriba', 'Baja a rozar el suelo', 'Pausa 1 s abajo'],
  remo_banco_inclinado: ['Codos al techo', 'Baja estirando', 'Pecho apoyado'],
  curl_martillo_sentado: ['Sube', 'Baja en 2-3 s', 'Palmas enfrentadas'],
  triceps_tumbado: ['Estira los brazos', 'Baja junto a la cabeza', 'Codos al techo'],
  patada_triceps: ['Estira atrás', 'Vuelve a 90º', 'Brazo quieto'],
  encogimientos: ['Hombros a las orejas', 'Baja despacio', 'Aguanta 1 s'],
  dominada_supina_asistida: ['Pecho a la barra', 'Baja en 3 s', 'Barbilla arriba 1 s'],
  fondos_asistidos: ['Empuja arriba', 'Baja a 90º (2-3 s)', 'Hombros abajo'],
  curl_peso_corporal: ['Frente a la barra', 'Baja en 2-3 s', 'Solo los codos'],
  isometrico_dominada: ['Sube', 'Baja en 3-4 s', 'Aguanta arriba'],
  flexiones_militares: ['Empuja fuerte', 'Baja en bloque', 'Cuerpo en tabla'],
  remo_invertido_supino: ['Barra al pecho bajo', 'Baja en 2-3 s', 'Codos pegados'],
  dominada_negativa: ['Frena la bajada: 5 s', 'Sube con la ayuda', 'Brazos estirados'],
  plancha_comando: ['Sube a las manos', 'Vuelve a antebrazos', 'Cadera quieta'],
  escalador_lento: ['Rodilla al frente', 'Vuelve despacio', 'Pausa 1 s'],
  remo_poste: ['Pecho al poste', 'Vuelve en 2-3 s', 'Cuerpo recto'],
  curl_poste: ['Dobla los codos', 'Vuelve en 2-3 s', 'Codos quietos'],
  flexiones_diamante: ['Empuja fuerte', 'Baja en bloque', 'Codos pegados'],
  flexiones_abiertas: ['Empuja fuerte', 'Baja en bloque', 'Codos a 45º'],
  y_t_suelo: ['Despega los brazos', 'Baja despacio', 'Aguanta 2 s'],
};
for (const e of Object.values(EXERCISES)) {
  if (!e.art) continue;
  e.art.muscles = e.muscles;
  e.art.steps = STEPS[e.id] || ['Ejecuta', 'Vuelve controlando'];
}
EXERCISES.remo_invertido.art.flip = true;
// La guía sigue la cabeza cuando se mueve el cuerpo entero
for (const id of ['dominada_asistida', 'remo_invertido', 'flexiones_inclinadas', 'flexiones_rodillas', 'flexiones_militares', 'dominada_supina_asistida', 'isometrico_dominada', 'fondos_asistidos', 'remo_poste', 'curl_poste', 'flexiones_diamante', 'flexiones_abiertas']) EXERCISES[id].art.guide = 'h';
for (const id of ['puente', 'plancha_lateral', 'puente_una_pierna', 'oso', 'estiramiento_flexor']) EXERCISES[id].art.guide = 'hp';
EXERCISES.plancha_comando.art.guide = 's';
for (const id of ['patada_cuadrupedia', 'heel_taps', 'escalador_lento']) EXERCISES[id].art.guide = 'a';

// ───── Variantes por patrón de movimiento ─────
// El primero de cada lista es el ejercicio base (máquina guiada: el mejor para aprender).
// Ejercicios principales: cambian cada 2 bloques (12 semanas). Accesorios: cada bloque (6 semanas).
// El core de McGill no rota: es tu base terapéutica; progresa por niveles.
export const ALTERNATIVES = {
  press_pecho: ['press_mancuernas', 'flexiones_inclinadas', 'press_suelo_mancuernas', 'press_pecho_unilateral', 'flexiones_militares'],
  remo_pecho: ['remo_mancuerna', 'remo_invertido', 'remo_banco_inclinado', 'remo_invertido_supino'],
  press_hombro: ['press_hombro_mancuernas'],
  face_pull: ['pajaros_maquina', 'y_inclinado', 'pajaros_polea', 'rotacion_externa_polea'],
  jalon: ['jalon_neutro', 'dominada_asistida', 'dominada_supina_asistida', 'dominada_negativa'],
  press_inclinado: ['press_inclinado_mancuernas'],
  remo_polea: ['remo_polea_unilateral', 'remo_mancuerna'],
  pec_deck: ['cruce_poleas', 'aperturas_mancuernas', 'cruce_poleas_bajo'],
  curl_maquina: ['curl_mancuernas_inclinado', 'curl_polea', 'curl_martillo_sentado', 'curl_martillo_polea', 'curl_peso_corporal'],
  triceps_polea: ['triceps_maquina', 'triceps_unilateral', 'triceps_tumbado', 'patada_triceps'],
  elev_laterales: ['laterales_maquina', 'laterales_polea'],
};
export const MAIN_LIFTS = new Set(['press_pecho', 'remo_pecho', 'jalon', 'press_inclinado', 'remo_polea', 'press_hombro',
  'dominada_supina_asistida', 'fondos_asistidos', 'remo_invertido', 'flexiones_inclinadas', 'flexiones_militares', 'remo_invertido_supino', 'dominada_negativa', 'remo_poste', 'flexiones_abiertas']); // segunda fila: principales de la calistenia
export const SLOT_OF = {};
for (const [base, alts] of Object.entries(ALTERNATIVES)) { SLOT_OF[base] = base; for (const a of alts) SLOT_OF[a] = SLOT_OF[a] || base; EXERCISES[base].isBase = true; }
export const optionsFor = slot => [slot, ...(ALTERNATIVES[slot] || [])];

export const GROUPS = {
  warm: { name: 'Calentamiento', short: 'Calentar', color: 'var(--c-warm)' },
  core: { name: 'Core y zona lumbar', short: 'Core', color: 'var(--c-core)' },
  fuerza: { name: 'Fuerza tren superior', short: 'Fuerza', color: 'var(--c-fuerza)' },
  postura: { name: 'Postura y cuello', short: 'Postura', color: 'var(--c-postura)' },
  calma: { name: 'Vuelta a la calma', short: 'Calma', color: 'var(--c-calma)' },
  cardio: { name: 'Cardio', short: 'Cardio', color: 'var(--c-cardio)' },
};

// ───── Zonas del gimnasio: la sesión se ordena por zonas para no ir y volver ─────
export const ZONES = {
  cardio: { name: 'Zona de cardio', short: 'Cardio' },
  suelo: { name: 'Zona de peso corporal (esterillas)', short: 'Peso corporal' },
  maquinas: { name: 'Zona de máquinas y poleas', short: 'Máquinas' },
  libre: { name: 'Zona de peso libre (mancuernas y bancos)', short: 'Peso libre' },
};
const ZONE_OF = {
  cardio: ['eliptica', 'caminar', 'spinning', 'cardio_z2', 'marcha_cinta'],
  suelo: ['gato_camello', 'bird_dog', 'plancha_lateral', 'curl_up', 'dead_bug', 'puente', 'plancha_frontal',
    'flexiones_militares', 'plancha_comando', 'escalador_lento', 'oso_andando', 'remo_poste', 'curl_poste', 'flexiones_diamante', 'flexiones_abiertas', 'y_t_suelo',
    'heel_taps', 'oso', 'bracing', 'plancha_alta_toques', 'flexiones_rodillas', 'puente_una_pierna', 'patada_cuadrupedia',
    'retraccion_cervical', 'isometrico_cuello', 'angeles_suelo', 'estiramiento_flexor', 'estiramiento_pectoral'],
  maquinas: ['pallof', 'press_pecho', 'remo_pecho', 'press_hombro', 'face_pull', 'jalon', 'press_inclinado', 'remo_polea', 'pec_deck', 'curl_maquina', 'triceps_polea',
    'pajaros_maquina', 'jalon_neutro', 'dominada_asistida', 'remo_polea_unilateral', 'cruce_poleas', 'curl_polea', 'triceps_maquina', 'triceps_unilateral', 'laterales_maquina', 'laterales_polea',
    'dominada_supina_asistida', 'fondos_asistidos', 'isometrico_dominada', 'dominada_negativa',
    'press_pecho_unilateral', 'cruce_poleas_bajo', 'pullover_polea', 'rotacion_externa_polea', 'curl_martillo_polea', 'pajaros_polea', 'pallof_rodillas'],
  libre: ['carry', 'elev_laterales', 'press_mancuernas', 'flexiones_inclinadas', 'remo_mancuerna', 'remo_invertido', 'press_hombro_mancuernas', 'y_inclinado', 'press_inclinado_mancuernas', 'curl_mancuernas_inclinado',
    'aperturas_mancuernas', 'press_suelo_mancuernas', 'remo_banco_inclinado', 'curl_martillo_sentado', 'triceps_tumbado', 'patada_triceps', 'encogimientos', 'curl_peso_corporal', 'remo_invertido_supino'],
};
for (const [z, ids] of Object.entries(ZONE_OF)) for (const id of ids) if (EXERCISES[id]) EXERCISES[id].zone = z;
// Si en tu gimnasio un ejercicio está en otra zona, se corrige desde la ficha del ejercicio (se guarda en tus preferencias).
let ZONE_OVERRIDE = {};
export const setZoneOverrides = m => { ZONE_OVERRIDE = m || {}; };
export const zoneOf = id => ZONE_OVERRIDE[id] || EXERCISES[id]?.zone || 'suelo';

// ───── Máquina concreta en un gimnasio Technogym ─────
// Nombre tal como aparece en la placa de la máquina (líneas Selection, Element+, Artis o Pure Strength).
// Son máquinas estándar que existen, con estos nombres u otros parecidos, en cualquier gimnasio.
export const TECHNOGYM = {
  eliptica: { name: 'Synchro o Vario', what: 'elíptica' },
  caminar: { name: 'Run', what: 'cinta, a paso suave (o paseo por la sala)' },
  spinning: { name: 'Group Cycle', what: 'bici de la sala de ciclo' },
  cardio_z2: { name: 'Recline', what: 'bici con respaldo (o Synchro/Vario, o Run inclinada caminando)' },
  press_pecho: { name: 'Chest Press', what: 'press de pecho sentado' },
  press_inclinado: { name: 'Incline Chest Press', what: 'press inclinado (suele ser de discos, línea Pure Strength). Si no hay, usa la Chest Press con el asiento más bajo' },
  remo_pecho: { name: 'Low Row', what: 'remo sentado con apoyo de pecho' },
  remo_polea: { name: 'Low Pulley', what: 'polea baja con banco y apoyo de pies (o la polea baja del Crossover)' },
  remo_polea_unilateral: { name: 'Low Pulley', what: 'polea baja con agarre de una mano' },
  press_hombro: { name: 'Shoulder Press', what: 'press de hombro sentado' },
  jalon: { name: 'Lat Machine', what: 'jalón al pecho con barra' },
  jalon_neutro: { name: 'Vertical Traction', what: 'jalón con agarres paralelos (o Lat Machine con triángulo)' },
  dominada_asistida: { name: 'Kneeling Easy Chin Dip', what: 'dominadas asistidas con apoyo de rodillas' },
  pec_deck: { name: 'Pectoral', what: 'contractor de pecho (en algunas: Dual Pectoral / Reverse Fly)' },
  pajaros_maquina: { name: 'Upper Back', what: 'hombro posterior (o Reverse Fly / Rear Delt en la Dual Pectoral)' },
  laterales_maquina: { name: 'Delts Machine', what: 'elevaciones laterales guiadas' },
  curl_maquina: { name: 'Arm Curl', what: 'curl de bíceps en pupitre' },
  triceps_maquina: { name: 'Arm Extension', what: 'extensión de tríceps en pupitre' },
  face_pull: { name: 'Crossover o Dual Adjustable Pulley', what: 'polea alta con cuerda' },
  triceps_polea: { name: 'Crossover o Dual Adjustable Pulley', what: 'polea alta con cuerda o barra' },
  triceps_unilateral: { name: 'Crossover o Dual Adjustable Pulley', what: 'polea alta con agarre de una mano' },
  pallof: { name: 'Crossover o Dual Adjustable Pulley', what: 'polea a la altura del pecho' },
  cruce_poleas: { name: 'Crossover', what: 'las dos poleas altas' },
  curl_polea: { name: 'Crossover o Dual Adjustable Pulley', what: 'polea baja con barra corta' },
  laterales_polea: { name: 'Crossover o Dual Adjustable Pulley', what: 'polea baja con agarre de una mano' },
  remo_invertido: { name: 'Multipower', what: 'máquina Smith, con la barra a la altura de la cintura' },
  flexiones_inclinadas: { name: 'Multipower o banco', what: 'barra de la Smith a la altura de la cadera, o un banco' },
  press_mancuernas: { name: 'Banco plano + mancuernas', what: 'zona de peso libre' },
  press_inclinado_mancuernas: { name: 'Banco regulable + mancuernas', what: 'respaldo a 30º' },
  press_hombro_mancuernas: { name: 'Banco regulable + mancuernas', what: 'respaldo vertical' },
  remo_mancuerna: { name: 'Banco plano + mancuerna', what: 'rodilla y mano en el banco' },
  y_inclinado: { name: 'Banco regulable + mancuernas', what: 'respaldo a 45º, boca abajo' },
  curl_mancuernas_inclinado: { name: 'Banco regulable + mancuernas', what: 'respaldo a 45-60º' },
  elev_laterales: { name: 'Banco regulable + mancuernas', what: 'respaldo vertical' },
  carry: { name: 'Mancuerna', what: 'pasillo libre de la zona de peso libre' },
  press_pecho_unilateral: { name: 'Chest Press', what: 'press de pecho, un brazo cada vez' },
  cruce_poleas_bajo: { name: 'Crossover', what: 'las dos poleas en la posición más baja' },
  pullover_polea: { name: 'Crossover o Dual Adjustable Pulley', what: 'polea alta con barra recta (también vale la Lat Machine, de pie)' },
  rotacion_externa_polea: { name: 'Crossover o Dual Adjustable Pulley', what: 'polea a la altura del codo, agarre de una mano' },
  curl_martillo_polea: { name: 'Crossover o Dual Adjustable Pulley', what: 'polea baja con cuerda' },
  pajaros_polea: { name: 'Crossover', what: 'las dos poleas a la altura de los hombros' },
  pallof_rodillas: { name: 'Crossover o Dual Adjustable Pulley', what: 'polea a la altura del pecho estando de rodillas' },
  dominada_supina_asistida: { name: 'Kneeling Easy Chin Dip', what: 'dominadas asistidas, agarre con las palmas hacia ti' },
  fondos_asistidos: { name: 'Kneeling Easy Chin Dip', what: 'asas paralelas de fondos de la misma máquina' },
  isometrico_dominada: { name: 'Kneeling Easy Chin Dip', what: 'misma máquina y ayuda que la dominada' },
  dominada_negativa: { name: 'Kneeling Easy Chin Dip', what: 'misma máquina, frenando la bajada' },
  remo_invertido_supino: { name: 'Multipower', what: 'máquina Smith, palmas hacia ti' },
  marcha_cinta: { name: 'Run', what: 'cinta, caminando con inclinación' },
  remo_poste: { name: 'Poste o columna', what: 'cualquier pilar o montante fijo junto a tu esterilla' },
  curl_poste: { name: 'Poste o columna', what: 'cualquier pilar o montante fijo junto a tu esterilla' },
  curl_peso_corporal: { name: 'Multipower', what: 'máquina Smith, barra a la altura del pecho para empezar' },
  aperturas_mancuernas: { name: 'Banco plano + mancuernas', what: 'zona de peso libre' },
  press_suelo_mancuernas: { name: 'Esterilla + mancuernas', what: 'zona de peso libre' },
  remo_banco_inclinado: { name: 'Banco regulable + mancuernas', what: 'respaldo a 30-45º, boca abajo' },
  curl_martillo_sentado: { name: 'Banco regulable + mancuernas', what: 'respaldo vertical' },
  triceps_tumbado: { name: 'Banco plano + mancuernas', what: 'tumbado boca arriba' },
  patada_triceps: { name: 'Banco plano + mancuerna', what: 'rodilla y mano en el banco' },
  encogimientos: { name: 'Banco regulable + mancuernas', what: 'respaldo vertical' },
};
for (const id of ['gato_camello', 'bird_dog', 'plancha_lateral', 'curl_up', 'dead_bug', 'puente', 'plancha_frontal', 'heel_taps', 'oso', 'bracing', 'plancha_alta_toques', 'flexiones_militares', 'plancha_comando', 'escalador_lento', 'oso_andando', 'flexiones_diamante', 'flexiones_abiertas', 'y_t_suelo',
  'flexiones_rodillas', 'puente_una_pierna', 'patada_cuadrupedia', 'angeles_suelo', 'estiramiento_flexor']) TECHNOGYM[id] = { name: 'Esterilla', what: 'zona de estiramientos o funcional' };
TECHNOGYM.retraccion_cervical = TECHNOGYM.isometrico_cuello = { name: 'Banco o silla', what: 'cualquier banco de la sala' };
TECHNOGYM.estiramiento_pectoral = { name: 'Poste de una máquina', what: 'o el marco de una puerta' };

// ───── Zonas del cuerpo (para la biblioteca y el buscador) ─────
export const AREAS = {
  pecho: { name: 'Pecho', kw: 'pecho pectoral pectorales' },
  espalda: { name: 'Espalda', kw: 'espalda dorsal dorsales' },
  hombro: { name: 'Hombro', kw: 'hombro hombros deltoides' },
  brazos: { name: 'Brazos', kw: 'brazo brazos biceps triceps antebrazo' },
  abdomen: { name: 'Abdomen', kw: 'abdomen abdominales abdominal abs tripa barriga core oblicuos' },
  lumbar: { name: 'Lumbar y glúteo', kw: 'lumbar lumbares gluteo gluteos culo cadera multifido' },
  cuello: { name: 'Cuello y trapecio', kw: 'cuello cervical cervicales trapecio nuca' },
  movilidad: { name: 'Movilidad', kw: 'movilidad estirar estiramiento estiramientos flexibilidad' },
};
const AREA_OF = {
  pecho: ['flexiones_militares', 'flexiones_abiertas', 'flexiones_diamante', 'fondos_asistidos', 'press_pecho', 'press_inclinado', 'pec_deck', 'press_mancuernas', 'flexiones_inclinadas', 'press_inclinado_mancuernas', 'cruce_poleas',
    'flexiones_rodillas', 'press_pecho_unilateral', 'cruce_poleas_bajo', 'aperturas_mancuernas', 'press_suelo_mancuernas'],
  espalda: ['remo_poste', 'y_t_suelo', 'dominada_supina_asistida', 'dominada_negativa', 'remo_invertido_supino', 'remo_pecho', 'jalon', 'remo_polea', 'remo_mancuerna', 'remo_invertido', 'jalon_neutro', 'dominada_asistida', 'remo_polea_unilateral',
    'pullover_polea', 'remo_banco_inclinado', 'face_pull', 'pajaros_maquina', 'y_inclinado', 'pajaros_polea', 'angeles_suelo'],
  hombro: ['press_hombro', 'press_hombro_mancuernas', 'elev_laterales', 'laterales_maquina', 'laterales_polea', 'face_pull', 'pajaros_maquina', 'y_inclinado',
    'pajaros_polea', 'rotacion_externa_polea', 'press_inclinado', 'angeles_suelo'],
  brazos: ['curl_poste', 'flexiones_diamante', 'curl_peso_corporal', 'isometrico_dominada', 'curl_maquina', 'curl_mancuernas_inclinado', 'curl_polea', 'triceps_polea', 'triceps_maquina', 'triceps_unilateral',
    'curl_martillo_polea', 'curl_martillo_sentado', 'triceps_tumbado', 'patada_triceps'],
  abdomen: ['curl_up', 'dead_bug', 'plancha_frontal', 'plancha_lateral', 'bird_dog', 'pallof', 'carry', 'heel_taps', 'oso', 'bracing', 'plancha_alta_toques', 'plancha_comando', 'escalador_lento', 'oso_andando', 'pallof_rodillas'],
  lumbar: ['bird_dog', 'puente', 'puente_una_pierna', 'patada_cuadrupedia', 'plancha_lateral'],
  cuello: ['retraccion_cervical', 'isometrico_cuello', 'encogimientos', 'face_pull'],
  movilidad: ['gato_camello', 'estiramiento_flexor', 'estiramiento_pectoral', 'eliptica', 'caminar'],
};
const AREAS_BY_ID = {};
for (const [a, ids] of Object.entries(AREA_OF)) for (const id of ids) (AREAS_BY_ID[id] = AREAS_BY_ID[id] || []).push(a);
export const areasOf = id => AREAS_BY_ID[id] || [];
