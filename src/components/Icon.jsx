import { drawings as CODEX } from './iconsCodex'
import { FACES } from './faces'
// Собственный набор иконок Qalai: рисуются кодом (SVG), в стиле логотипа.
// Сетка 48×48, линия 3, скруглённые концы. Цвета: кобальт, крем, коралл, жёлтый, мята.
const B = '#1742cc', C = '#e8613c', Y = '#ffb547', M = '#8fd8b8', L = '#dbe6ff', K = '#f5efe6', P = '#c9b8f2', S = '#9cc4f5', R = '#f7a5a0'

const dot = (x, y, r = 2.6) => <circle cx={x} cy={y} r={r} fill="currentColor" stroke="none" />
// лицо: цвет заливки + глаза + рот
const face = (fill, eyes, mouth, extra) => <>
  <circle cx="24" cy="24" r="19" fill={fill} />
  {eyes}{mouth}{extra}
</>
const eyes = <>{dot(17.5, 21)}{dot(30.5, 21)}</>

const I = {
  // ---- интерфейс ----
  back: <path d="M28 12L16 24l12 12" />,
  next: <path d="M20 12l12 12-12 12" />,
  exit: <><path d="M20 8h16v32H20" fill={K} /><path d="M8 24h18M21 18l6 6-6 6" /></>,
  speaker: <><path d="M8 19h7l9-8v26l-9-8H8z" fill={L} /><path d="M31 18c3 3 3 9 0 12M36 13c6 6 6 16 0 22" /></>,
  loud: <><path d="M8 19h7l9-8v26l-9-8H8z" fill={R} /><path d="M31 18c3 3 3 9 0 12M36 13c6 6 6 16 0 22M41 9c8 8 8 22 0 30" /></>,
  show: <><rect x="12" y="6" width="24" height="36" rx="5" fill={L} /><path d="M20 36h8" /><path d="M18 16h12M18 22h8" /></>,
  send: <><path d="M6 23L42 8 32 42l-8-14z" fill={L} /><path d="M24 28L42 8" /></>,
  check: <path d="M10 25l9 9 19-20" />,
  close: <path d="M13 13l22 22M35 13L13 35" />,
  flip: <><path d="M36 18a13 13 0 0 0-24-3M12 30a13 13 0 0 0 24 3" /><path d="M12 8v7h7M36 40v-7h-7" /></>,
  pencil: <><path d="M10 38l3-10 20-20 7 7-20 20z" fill={Y} /><path d="M29 12l7 7M10 38l10-3" /></>,
  text: <><path d="M10 12h28M24 12v26" /><path d="M18 38h12" /></>,
  eraser: <><path d="M8 32l16-16 12 12-10 10H14z" fill={R} /><path d="M18 22l12 12M26 38h14" /></>,
  trash: <><path d="M12 14h24l-2 26H14z" fill={K} /><path d="M8 14h32M19 14V9h10v5M20 21v12M28 21v12" /></>,
  plus: <path d="M24 10v28M10 24h28" />,
  calendar: <><rect x="8" y="11" width="32" height="29" rx="5" fill={K} /><path d="M8 19h32M16 7v8M32 7v8" />{dot(17, 27)}{dot(24, 27)}{dot(31, 27, 3)}{dot(17, 33)}</>,
  gear: <><path d="M38 20.2L42.7 20.4L42.7 27.6L38 27.8L36.6 31.2L39.8 34.6L34.6 39.8L31.2 36.6L27.8 38L27.6 42.7L20.4 42.7L20.2 38L16.8 36.6L13.4 39.8L8.2 34.6L11.4 31.2L10 27.8L5.3 27.6L5.3 20.4L10 20.2L11.4 16.8L8.2 13.4L13.4 8.2L16.7 11.4L20.2 10L20.4 5.3L27.6 5.3L27.8 10L31.2 11.4L34.6 8.2L39.8 13.4L36.6 16.7Z" fill={L} /><circle cx="24" cy="24" r="6" fill={Y} /></>,
  user: <><circle cx="24" cy="17" r="8" fill={L} /><path d="M9 41c1-9 7-14 15-14s14 5 15 14z" fill={K} /></>,
  moon: <path d="M33 31A14 14 0 0 1 19 9a15 15 0 1 0 20 20 14 14 0 0 1-6 2z" fill={P} />,
  grade: <><rect x="9" y="8" width="30" height="34" rx="5" fill={K} /><path d="M16 17h9M16 25h7M16 33h9" /><path d="M30 22l3 3 5-7" stroke={C} /></>,
  textSize: <><path d="M6 36l7-20 7 20M8.5 30h9" /><path d="M24 36l9-26 9 26M27 28h12" /></>,
  sun: <><circle cx="24" cy="24" r="8" fill={Y} /><path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.6 10.6l3.5 3.5M33.9 33.9l3.5 3.5M10.6 37.4l3.5-3.5M33.9 14.1l3.5-3.5" /></>,
  palette: <><path d="M24 6C13 6 6 14 6 23c0 9 7 15 14 15 3 0 4-2 4-4s-2-3-2-5 2-3 4-3h6c6 0 10-4 10-9C42 11 34 6 24 6z" fill={K} /><circle cx="15" cy="21" r="3" fill={C} stroke="none" /><circle cx="21" cy="13" r="3" fill={Y} stroke="none" /><circle cx="30" cy="13" r="3" fill={M} stroke="none" /><circle cx="35" cy="20" r="3" fill={P} stroke="none" /></>,
  contrast: <><circle cx="24" cy="24" r="17" /><path d="M24 7a17 17 0 0 1 0 34z" fill="currentColor" /></>,
  mute: <><path d="M8 19h7l9-8v26l-9-8H8z" fill={L} /><path d="M31 19l10 10M41 19L31 29" /></>,
  camera: <><rect x="6" y="14" width="36" height="24" rx="5" fill={L} /><circle cx="24" cy="26" r="7" fill={K} /><path d="M17 14l3-5h8l3 5" /></>,
  search: <><circle cx="21" cy="21" r="12" fill={L} /><path d="M30 30l10 10" /></>,
  lock: <><rect x="11" y="21" width="26" height="20" rx="4" fill={Y} /><path d="M16 21v-6a8 8 0 0 1 16 0v6" /></>,
  unlock: <><rect x="11" y="21" width="26" height="20" rx="4" fill={M} /><path d="M16 21v-6a8 8 0 0 1 15-4" /></>,
  star: <path d="M24 6l5.5 11.5 12.5 1.7-9 8.8 2.2 12.5L24 34.6 12.8 40.5 15 28 6 19.2l12.5-1.7z" fill={Y} />,
  clock: <><circle cx="24" cy="24" r="17" fill={K} /><path d="M24 14v10l7 5" /></>,
  globe: <><circle cx="24" cy="24" r="17" fill={L} /><path d="M7 24h34M24 7c-8 9-8 25 0 34M24 7c8 9 8 25 0 34" /></>,
  phone: <><rect x="13" y="5" width="22" height="38" rx="5" fill={L} /><path d="M21 37h6" /></>,
  qr: <><rect x="8" y="8" width="13" height="13" rx="2" fill={L} /><rect x="27" y="8" width="13" height="13" rx="2" fill={L} /><rect x="8" y="27" width="13" height="13" rx="2" fill={L} /><path d="M28 28h4v4h-4zM36 36h4v4h-4zM28 36h3M36 28h4" /></>,
  keypad: <>{[12, 24, 36].map(x => [12, 24, 36].map(y => <circle key={x + '' + y} cx={x} cy={y} r="3.5" fill={L} />))}</>,
  bell: <><path d="M12 34V22a12 12 0 0 1 24 0v12l3 4H9z" fill={Y} /><path d="M20 42a4 4 0 0 0 8 0" /></>,
  chart: <><path d="M8 40h32" /><rect x="11" y="24" width="6" height="12" rx="1.5" fill={S} /><rect x="21" y="14" width="6" height="22" rx="1.5" fill={M} /><rect x="31" y="20" width="6" height="16" rx="1.5" fill={Y} /></>,
  shield: <><path d="M24 6l15 6v10c0 10-6 17-15 20-9-3-15-10-15-20V12z" fill={M} /><path d="M17 24l5 5 9-10" /></>,
  chat: <><path d="M8 12a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H20l-8 7v-7h-0a4 4 0 0 1-4-4z" fill={L} /><path d="M16 17h16M16 23h10" /></>,
  eye: <><path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z" fill={L} /><circle cx="24" cy="24" r="5" fill="currentColor" /></>,
  run: <><circle cx="29" cy="9" r="4" fill={C} stroke="none" /><path d="M20 18l8-2 4 8 7 2M28 16l-5 12 7 6-2 9M23 28l-7 4-6-2" /></>,
  bulb: <><path d="M17 30c-4-3-6-7-6-11a13 13 0 0 1 26 0c0 4-2 8-6 11v4H17z" fill={Y} /><path d="M19 40h10" /></>,
  sprout: <><path d="M24 42V24" /><path d="M24 26c-10 0-14-6-14-14 9 0 14 4 14 14z" fill={M} /><path d="M24 22c0-8 5-12 14-12 0 8-5 12-14 12z" fill={M} /></>,
  warn: <><path d="M24 7l19 33H5z" fill={Y} /><path d="M24 19v9" />{dot(24, 34)}</>,
  hourglass: <><path d="M13 6h22M13 42h22M15 6c0 10 18 10 18 18s-18 8-18 18M33 6c0 10-18 10-18 18s18 8 18 18" /><path d="M18 38c2-4 10-4 12 0z" fill={Y} /></>,
  fire: <path d="M24 42c-8 0-13-5-13-12 0-8 7-11 8-20 5 3 9 8 9 13 2-2 3-4 3-7 4 4 6 9 6 14 0 7-5 12-13 12z" fill={C} />,
  info: <><circle cx="24" cy="24" r="17" fill={L} /><path d="M24 22v11" />{dot(24, 15)}</>,
  link: <><path d="M20 28l8-8" /><path d="M22 14l3-3a7 7 0 0 1 10 10l-3 3M26 34l-3 3a7 7 0 0 1-10-10l3-3" /></>,
  swap: <path d="M10 18h26l-6-6M38 30H12l6 6" />,
  turtle: <><path d="M10 30a14 12 0 0 1 28 0z" fill={M} /><path d="M38 28c3 0 6-2 6-5s-3-4-5-3" /><path d="M14 30v5M34 30v5M6 30h36" /><path d="M17 22l7 8 7-8" /></>,
  heart: <path d="M24 40S7 30 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22z" fill={C} />,
  heartBroken: <><path d="M24 40S7 30 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22z" fill={R} /><path d="M24 14l-4 8 6 4-4 8" /></>,
  helpHands: <><path d="M6 30l9-9c3-3 6-3 9 0l3 3" /><path d="M42 30l-9-9c-3-3-6-3-9 0" /><path d="M6 30l8 8h10l9-6" fill={K} /><path d="M24 15S17 11 17 7a3.5 3.5 0 0 1 7-1 3.5 3.5 0 0 1 7 1c0 4-7 8-7 8z" fill={C} /></>,

  // ---- плитки ребёнка ----
  mood: face(Y, eyes, <path d="M16 29c4 5 12 5 16 0" />),
  sheet: <><path d="M11 6h20l7 7v29H11z" fill="#fff" /><path d="M31 6v7h7" /><path d="M17 30c4 4 10 4 14 0" stroke={C} />{dot(19, 22, 2.2)}{dot(29, 22, 2.2)}</>,
  say: <><path d="M6 19h6l8-7v24l-8-7H6z" fill={M} /><path d="M27 17h15M27 24h11M27 31h15" /></>,
  library: <><rect x="7" y="10" width="8" height="30" rx="1.5" fill={C} /><rect x="17" y="6" width="8" height="34" rx="1.5" fill={Y} /><path d="M28 12l7-2 6 28-7 2z" fill={S} /><path d="M5 40h38" /></>,
  route: <><circle cx="12" cy="36" r="5" fill={C} /><circle cx="36" cy="12" r="5" fill={Y} /><path d="M16 33c10-4 2-14 12-18" strokeDasharray="4 5" /></>,
  people: <><circle cx="17" cy="16" r="6" fill={Y} /><circle cx="32" cy="18" r="5" fill={M} /><path d="M6 40c0-8 5-13 11-13s11 5 11 13z" fill={Y} /><path d="M24 40c1-7 4-11 8-11s8 4 9 11z" fill={M} /></>,

  // ---- эмоции ----
  joy: face(Y, eyes, <path d="M15 28c4 6 14 6 18 0" />),
  calm: face(M, <><path d="M14 21c2 2 5 2 7 0M27 21c2 2 5 2 7 0" /></>, <path d="M18 30c3 2 9 2 12 0" />),
  tired: face(P, <><path d="M14 22h7M27 22h7" /></>, <circle cx="24" cy="31" r="3" />, <path d="M35 8h6l-6 6h6" strokeWidth="2.5" />),
  sad: face(S, eyes, <path d="M17 33c4-4 10-4 14 0" />, <path d="M31 25c-1 3-1 5 1 5s2-2 1-5" fill="#fff" strokeWidth="2" />),
  fear: face(P, <>{dot(17.5, 20, 3.2)}{dot(30.5, 20, 3.2)}</>, <ellipse cx="24" cy="31" rx="4" ry="5" />, <path d="M13 13l6 2M35 13l-6 2" />),
  angry: face(R, eyes, <path d="M17 32c4-3 10-3 14 0" />, <path d="M13 15l8 3M35 15l-8 3" />),
  bad: face(R, <><path d="M14 19l6 3-6 3M34 19l-6 3 6 3" /></>, <path d="M17 32l3-2 4 2 4-2 3 2" />),
  thinking: face(Y, eyes, <path d="M19 31h10" />, <path d="M33 38c3 0 5-2 5-5" />),

  // ---- причины и фразы ----
  book: <><path d="M24 12c-5-3-11-3-17-1v27c6-2 12-2 17 1 5-3 11-3 17-1V11c-6-2-12-2-17 1z" fill={L} /><path d="M24 12v27" /></>,
  bookOpen: <><path d="M24 14c-5-4-12-4-18-2v26c6-2 13-2 18 2 5-4 12-4 18-2V12c-6-2-13-2-18 2z" fill={Y} /><path d="M24 14v26" /></>,
  bookReturn: <><rect x="16" y="8" width="24" height="32" rx="2" fill={S} /><path d="M22 8v32" /><path d="M14 24H4M9 19l-5 5 5 5" /></>,
  home: <><path d="M8 22L24 8l16 14v18H8z" fill={K} /><path d="M20 40V28h8v12" /></>,
  bandage: <><rect x="6" y="17" width="36" height="14" rx="7" fill={K} transform="rotate(-35 24 24)" /><rect x="17" y="17" width="14" height="14" fill={R} stroke="none" transform="rotate(-35 24 24)" /></>,
  question: <><circle cx="24" cy="24" r="18" fill={L} /><path d="M18 19a6 6 0 1 1 8 5c-2 1-2 2-2 4" />{dot(24, 34)}</>,
  lifebuoy: <><circle cx="24" cy="24" r="17" fill={C} /><circle cx="24" cy="24" r="8" fill="#fff" /><path d="M12 12l6 6M36 12l-6 6M12 36l6-6M36 36l-6-6" stroke="#fff" strokeWidth="5" /><circle cx="24" cy="24" r="17" /><circle cx="24" cy="24" r="8" /></>,
  door: <><rect x="12" y="6" width="24" height="36" rx="2" fill={Y} /><path d="M6 42h36" />{dot(30, 25)}</>,
  wc: <><rect x="6" y="6" width="36" height="36" rx="6" fill={L} /><circle cx="17" cy="15" r="3" fill="currentColor" stroke="none" /><circle cx="31" cy="15" r="3" fill="currentColor" stroke="none" /><path d="M17 21v15M31 21l-4 10h8l-4-10M31 31v5M24 12v24" /></>,
  water: <><path d="M24 6s13 15 13 24a13 13 0 0 1-26 0C11 21 24 6 24 6z" fill={S} /><path d="M18 31a6 6 0 0 0 6 6" stroke="#fff" /></>,
  rest: <><path d="M30 8a16 16 0 1 0 10 25A13 13 0 0 1 30 8z" fill={P} /><path d="M34 12h6l-6 6h6" strokeWidth="2.5" /></>,
  alone: <><circle cx="24" cy="24" r="18" fill={L} strokeDasharray="4 5" /><circle cx="24" cy="19" r="5" fill={M} /><path d="M15 34c1-6 5-8 9-8s8 2 9 8" fill={M} /></>,
  repeat: <><path d="M10 22a12 12 0 0 1 22-7M38 26a12 12 0 0 1-22 7" /><path d="M32 6v9h-9M16 42v-9h9" /></>,
  writeAnswer: <><rect x="7" y="9" width="26" height="32" rx="3" fill="#fff" /><path d="M13 18h14M13 25h10" /><path d="M24 40l2-7 14-14 5 5-14 14z" fill={Y} /></>,
  slow: <><path d="M10 30a14 12 0 0 1 28 0z" fill={M} /><path d="M38 28c3 0 6-2 6-5s-3-4-5-3" /><path d="M14 30v5M34 30v5M6 30h36" /></>,
  yes: <><circle cx="24" cy="24" r="18" fill={M} /><path d="M15 25l6 6 12-13" /></>,
  no: <><circle cx="24" cy="24" r="18" fill={R} /><path d="M17 17l14 14M31 17L17 31" /></>,
  wave: <><path d="M16 26V12a3 3 0 0 1 6 0v10V9a3 3 0 0 1 6 0v13-9a3 3 0 0 1 6 0v17c0 8-5 13-12 13-5 0-8-3-11-7l-5-8a3 3 0 0 1 5-3z" fill={Y} /><path d="M40 8c2 2 3 5 3 8M6 8c-1 2-2 4-2 7" /></>,
  thanks: <><path d="M24 40S7 30 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22z" fill={C} /><path d="M17 20c2 2 5 2 7 0" stroke="#fff" /></>,
  stop: <><path d="M14 26V13a3 3 0 0 1 6 0v9V9a3 3 0 0 1 6 0v13-9a3 3 0 0 1 6 0v12-6a3 3 0 0 1 6 0v11c0 9-6 14-13 14-6 0-9-3-12-8l-4-7a3 3 0 0 1 5-3z" fill={R} /></>,
  ball: <><circle cx="24" cy="24" r="17" fill={Y} /><path d="M7 24h34M24 7c-6 6-6 28 0 34M24 7c6 6 6 28 0 34" /></>,
  raise: <><circle cx="20" cy="14" r="6" fill={Y} /><path d="M8 42c0-10 5-16 12-16s12 6 12 16z" fill={Y} /><path d="M30 26l8-16" /><circle cx="39" cy="8" r="3.5" fill={C} stroke="none" /></>,
  school: <><path d="M6 20L24 8l18 12v20H6z" fill={L} /><path d="M20 40V30h8v10M24 8V3h6" /><rect x="11" y="24" width="5" height="5" fill={Y} /><rect x="32" y="24" width="5" height="5" fill={Y} /></>,
  swirl: <><circle cx="24" cy="24" r="18" fill={P} /><path d="M24 24a3 3 0 0 1 4 3 6 6 0 0 1-10 0 9 9 0 0 1 14-6 12 12 0 0 1-2 16" /></>,
  compass: <><circle cx="24" cy="24" r="18" fill={K} /><path d="M30 18l-4 8-8 4 4-8z" fill={C} />{dot(24, 24, 2)}</>,

  // ---- жанры ----
  wand: <><path d="M8 40l20-20" strokeWidth="4" /><path d="M32 6l2.5 5.5L40 14l-5.5 2.5L32 22l-2.5-5.5L24 14l5.5-2.5z" fill={Y} /><path d="M40 26l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill={Y} /></>,
  map: <><path d="M6 12l11-4 14 4 11-4v28l-11 4-14-4-11 4z" fill={K} /><path d="M17 8v28M31 12v28" /><path d="M21 22l3 3M24 22l-3 3" stroke={C} /></>,
  paw: <><ellipse cx="24" cy="32" rx="9" ry="7" fill={C} /><circle cx="12" cy="20" r="4" fill={C} /><circle cx="19" cy="12" r="4" fill={C} /><circle cx="29" cy="12" r="4" fill={C} /><circle cx="36" cy="20" r="4" fill={C} /></>,
  flask: <><path d="M19 6h10M20 6v12L9 38a3 3 0 0 0 3 4h24a3 3 0 0 0 3-4L28 18V6" fill={L} /><path d="M14 30h20" /><path d="M14 30l-4 8a3 3 0 0 0 3 4h22a3 3 0 0 0 3-4l-4-8z" fill={M} /></>,
  burst: <path d="M24 4l4 10 10-4-4 10 10 4-10 4 4 10-10-4-4 10-4-10-10 4 4-10-10-4 10-4-4-10 10 4z" fill={Y} />,
  quiet: <><path d="M30 8a16 16 0 1 0 10 25A13 13 0 0 1 30 8z" fill={L} /><path d="M18 22v-6M18 16a2 2 0 0 1 4 0v8" /></>,

  // ---- истории ----
  walk: <><path d="M15 26c-4 0-6-4-6-9s2-9 6-9 5 4 5 9-1 9-5 9z" fill={M} /><ellipse cx="15" cy="32" rx="4" ry="3" fill={M} /><path d="M33 34c-4 0-5-4-5-9s1-9 5-9 6 4 6 9-2 9-6 9z" fill={M} /><ellipse cx="33" cy="40" rx="4" ry="3" fill={M} /></>,
  teacher: <><rect x="20" y="6" width="22" height="16" rx="2" fill={K} /><circle cx="13" cy="16" r="5" fill={Y} /><path d="M4 42c0-10 4-16 9-16s9 6 9 16z" fill={Y} /><path d="M18 26l8-6" /></>,
  plate: <><circle cx="24" cy="26" r="13" fill={K} /><circle cx="24" cy="26" r="7" /><path d="M6 8v12M6 14h0M3 8v6a3 3 0 0 0 6 0V8M6 20v20M42 8c-3 0-4 5-4 10h4v22" /></>,
  headphones: <><path d="M8 30v-6a16 16 0 0 1 32 0v6" /><rect x="6" y="28" width="8" height="12" rx="3" fill={C} /><rect x="34" y="28" width="8" height="12" rx="3" fill={C} /></>,
  queue: <><circle cx="12" cy="16" r="4" fill={L} /><circle cx="24" cy="16" r="4" fill={L} /><circle cx="36" cy="16" r="4.5" fill={Y} /><path d="M5 36c0-6 3-10 7-10s7 4 7 10M17 36c0-6 3-10 7-10s7 4 7 10M29 36c0-6 3-10 7-10s7 4 7 10" /></>,

  // ---- аватары ----
  fox: <><path d="M8 8l10 10h12l10-10v18c0 9-7 15-16 15S8 35 8 26z" fill={C} /><path d="M14 28c3 0 6 2 10 8 4-6 7-8 10-8" fill="#fff" stroke="none" /><path d="M8 8l10 10h12l10-10v18c0 9-7 15-16 15S8 35 8 26z" />{dot(18, 24)}{dot(30, 24)}{dot(24, 34, 2.2)}</>,
  turtleAv: <><circle cx="24" cy="24" r="17" fill={M} /><path d="M24 7v34M7 24h34M12 12l24 24M36 12L12 36" stroke={K} strokeWidth="2" /><circle cx="24" cy="24" r="17" /><circle cx="24" cy="24" r="8" fill={Y} />{dot(21, 23, 1.6)}{dot(27, 23, 1.6)}</>,
  panda: <><circle cx="12" cy="12" r="6" fill="currentColor" stroke="none" /><circle cx="36" cy="12" r="6" fill="currentColor" stroke="none" /><circle cx="24" cy="26" r="17" fill="#fff" /><ellipse cx="17" cy="24" rx="4" ry="5" fill="currentColor" stroke="none" /><ellipse cx="31" cy="24" rx="4" ry="5" fill="currentColor" stroke="none" /><path d="M21 33c2 2 4 2 6 0" />{dot(24, 30, 2)}</>,
  // ---- аватары-животные (выбор в профиле) ----
  cat: <><path d="M10 15l3-9 8 6h6l8-6 3 9v11c0 9-7 15-14 15S10 35 10 26z" fill={Y} /><circle cx="18" cy="24" r="2.2" fill="currentColor" stroke="none" /><circle cx="30" cy="24" r="2.2" fill="currentColor" stroke="none" /><path d="M22.5 28.5h3l-1.5 2z" fill={C} /><path d="M24 30.5q-2 2.6-4.5 1.2M24 30.5q2 2.6 4.5 1.2" /><path d="M4 27h7M5 32l6-1.5M44 27h-7M43 32l-6-1.5" strokeWidth="2" /></>,
  bunny: <><path d="M17.5 19C14 11 14 4 17 3.5s5.5 7 5.5 14.5M30.5 19C34 11 34 4 31 3.5s-5.5 7-5.5 14.5" fill={K} /><path d="M18 15c-1-4-1-7 0-8M30 15c1-4 1-7 0-8" stroke={R} strokeWidth="2.4" /><circle cx="24" cy="29" r="13" fill={K} /><circle cx="19" cy="27" r="2.2" fill="currentColor" stroke="none" /><circle cx="29" cy="27" r="2.2" fill="currentColor" stroke="none" /><path d="M22.4 31h3.2L24 33z" fill={R} /><path d="M24 33v2" /><ellipse cx="15" cy="32" rx="2.4" ry="1.6" fill={R} stroke="none" /><ellipse cx="33" cy="32" rx="2.4" ry="1.6" fill={R} stroke="none" /></>,
  owl: <><path d="M9 12l5 5M39 12l-5 5" /><path d="M9 19c0-7 7-11 15-11s15 4 15 11v11c0 8-7 13-15 13S9 38 9 30z" fill={P} /><circle cx="17.5" cy="22" r="6" fill="#fff" /><circle cx="30.5" cy="22" r="6" fill="#fff" /><circle cx="17.5" cy="22.5" r="2.4" fill="currentColor" stroke="none" /><circle cx="30.5" cy="22.5" r="2.4" fill="currentColor" stroke="none" /><path d="M22 27l2 4 2-4z" fill={Y} /><path d="M17 36q3.5 2.4 7 0q3.5 2.4 7 0" /></>,
  bear: <><circle cx="11.5" cy="13" r="5.5" fill="#e8b98f" /><circle cx="36.5" cy="13" r="5.5" fill="#e8b98f" /><circle cx="24" cy="26" r="16" fill="#e8b98f" /><ellipse cx="24" cy="31.5" rx="7.5" ry="5.5" fill={K} /><ellipse cx="24" cy="29.3" rx="2.6" ry="1.9" fill="currentColor" stroke="none" /><path d="M24 31.2v2.3M21 34q3 2 6 0" strokeWidth="2.4" /><circle cx="18" cy="22.5" r="2.2" fill="currentColor" stroke="none" /><circle cx="30" cy="22.5" r="2.2" fill="currentColor" stroke="none" /></>,
  penguin: <><path d="M24 5c-9 0-14 8-14 18v9c0 6 6 10 14 10s14-4 14-10v-9C38 13 33 5 24 5z" fill="#3b4a8a" /><path d="M24 13c-6 0-9.5 5-9.5 11.5C14.5 32 18.5 38 24 38s9.5-6 9.5-13.5C33.5 18 30 13 24 13z" fill="#fff" /><circle cx="20" cy="22" r="2.1" fill="currentColor" stroke="none" /><circle cx="28" cy="22" r="2.1" fill="currentColor" stroke="none" /><path d="M21.3 26h5.4L24 29.6z" fill={Y} /><ellipse cx="17" cy="28.5" rx="2.2" ry="1.4" fill={R} stroke="none" /><ellipse cx="31" cy="28.5" rx="2.2" ry="1.4" fill={R} stroke="none" /></>,
  frog: <><circle cx="15" cy="15" r="6.5" fill={M} /><circle cx="33" cy="15" r="6.5" fill={M} /><path d="M7 29c0-8 7-13 17-13s17 5 17 13-7 13-17 13S7 37 7 29z" fill={M} /><circle cx="15" cy="15" r="2.6" fill="currentColor" stroke="none" /><circle cx="33" cy="15" r="2.6" fill="currentColor" stroke="none" /><path d="M15 30q9 7 18 0" /><ellipse cx="12" cy="28" rx="2.6" ry="1.7" fill={R} stroke="none" /><ellipse cx="36" cy="28" rx="2.6" ry="1.7" fill={R} stroke="none" /></>,
  group: <><circle cx="14" cy="18" r="5" fill={Y} /><circle cx="24" cy="14" r="5" fill={C} /><circle cx="34" cy="18" r="5" fill={M} /><path d="M5 38c0-7 4-11 9-11M43 38c0-7-4-11-9-11M14 40c0-8 4-14 10-14s10 6 10 14z" fill={L} /></>,
}

// Какой набор показывать: 'codex' (из Codex) или 'own' (свой первый набор)
export const ICON_SET = 'codex'
const ALIAS = {
  back: 'arrow-left', next: 'arrow-right', exit: 'door', speaker: 'volume', loud: 'volume', pencil: 'pencil-smile',
  keypad: 'keyboard', sprout: 'leaf', warn: 'warning', fire: 'flame', swap: 'exchange', heartBroken: 'broken-heart',
  helpHands: 'support', mood: 'joy', sheet: 'pencil-smile', say: 'chat', library: 'books', route: 'compass', bad: 'unwell',
  bookOpen: 'book', bookReturn: 'return', lifebuoy: 'raise-hand', wc: 'restroom', rest: 'sofa', alone: 'bubbles',
  writeAnswer: 'write', slow: 'turtle', yes: 'thumbUp', no: 'thumbDown', stop: 'hand', ball: 'dice', raise: 'raise-hand',
  swirl: 'wind', flask: 'microscope', burst: 'comics', queue: 'person', turtleAv: 'turtle-face', group: 'people',
}
const pick = name => {
  // лица эмоций — свой единый набор (faces.jsx), поверх любого набора
  const face = FACES[name] || FACES[ALIAS[name] === 'unwell' ? 'bad' : ALIAS[name]]
  if (face) return face
  if (ICON_SET === 'codex') {
    const c = ALIAS[name] || name
    if (CODEX[c]) return CODEX[c]
  }
  return I[name]
}
export const ICON_NAMES = Object.keys(I)

export default function Icon({ name, size = 28, className = '', title, style }) {
  const body = pick(name)
  if (!body) return null
  return (
    <svg className={'ic ' + className} viewBox="0 0 48 48" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={style}>
      {body}
    </svg>
  )
}

// Аватар: животное для детей, инициалы для взрослых
export const AVATARS = ['fox', 'turtleAv', 'panda', 'cat', 'bunny', 'owl', 'bear', 'penguin', 'frog']
const AV_BG = { fox: '#ffe3d8', turtleAv: '#dff6ec', panda: '#e9edf7', cat: '#fff1cf', bunny: '#ffe6ee', owl: '#efe8ff', bear: '#f7e6d6', penguin: '#e1ecff', frog: '#e2f6ec' }
export function Avatar({ user, size = 40 }) {
  if (!user) return null
  // свой рисунок с «Листа»
  if (user.avatarImg) return <span className="av av-img" style={{ width: size, height: size }}><img src={user.avatarImg} alt="" width={size} height={size} /></span>
  if (user.avatar && I[user.avatar]) {
    return <span className="av" style={{ width: size, height: size, background: AV_BG[user.avatar] || '#e9edf7' }}><Icon name={user.avatar} size={size * 0.8} /></span>
  }
  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const bg = { teacher: '#ffe9b8', psych: '#dff6ec', parent: '#ffe3d8', librarian: '#e4ebff' }[user.role] || '#e9edf7'
  return <span className="av av-text" style={{ width: size, height: size, background: bg, fontSize: size * 0.38 }}>{initials}</span>
}
