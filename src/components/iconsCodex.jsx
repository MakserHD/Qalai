// Набор иконок, нарисованный в Codex (прислал Isko). Только SVG-фигуры, без логики.
const cobalt = '#1742cc'
const cream = '#f5efe6'
const coral = '#e8613c'
const yellow = '#ffb547'
const mint = '#8fd8b8'
const blue = '#dbe6ff'
const lilac = '#c9b8f2'

function Eyes({ y = 21 }) {
  return <g fill={cobalt} stroke="none"><circle cx="17" cy={y} r="2" /><circle cx="31" cy={y} r="2" /></g>
}

function Face({ color, children }) {
  return <><circle cx="24" cy="24" r="18" fill={color} />{children}</>
}

const palm = 'M12 26v-9a3 3 0 0 1 6 0v4-10a3 3 0 0 1 6 0v10-13a3 3 0 0 1 6 0v13-10a3 3 0 0 1 6 0v16c0 9-5 15-13 15-6 0-9-4-12-8l-5-7a3 3 0 0 1 4-4l2 3Z'
const heart = 'M24 40C16 33 6 27 6 17a8 8 0 0 1 18-3 8 8 0 0 1 18 3c0 10-10 16-18 23Z'
const bubble = 'M11 9h26a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H21l-9 7v-7a7 7 0 0 1-7-7V15a6 6 0 0 1 6-6Z'
const book = 'M24 13c-5-5-12-6-19-4v28c7-2 14-1 19 4 5-5 12-6 19-4V9c-7-2-14-1-19 4Zm0 0v28'
const thumb = 'M15 21h-7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h7m0-17 7-8V7a3 3 0 0 1 3-3c4 0 6 4 5 8l-1 6h8a4 4 0 0 1 4 5l-3 12a4 4 0 0 1-4 3H15Zm0 0v17'
const plane = 'M5 22 42 6 34 42 24 29 5 22Zm19 7L42 6'
const lock = 'M14 23v-9a10 10 0 1 1 20 0v9'

export const drawings = {
  joy: <Face color={yellow}><Eyes /><path d="M16 29q8 9 16 0" /></Face>,
  calm: <Face color={mint}><path d="M13 21q4-4 8 0m6 0q4-4 8 0m-17 8q6 5 12 0" /></Face>,
  tired: <Face color={lilac}><path d="M14 22h6m8 0h6" /><ellipse cx="24" cy="31" rx="3" ry="4" fill={cream} /></Face>,
  sad: <Face color={blue}><Eyes /><path d="M17 33q7-8 14 0" /><path d="M13 25c0 4-3 6-3 8a3 3 0 0 0 6 0c0-2-3-4-3-8Z" fill={cream} /></Face>,
  fear: <Face color={lilac}><Eyes y={23} /><path d="m13 18 6-3m10 0 6 3" /><ellipse cx="24" cy="32" rx="4" ry="5" fill={cream} /></Face>,
  angry: <Face color={coral}><Eyes y={24} /><path d="m13 18 8 4m6 0 8-4M17 33q7-6 14 0" /></Face>,
  unwell: <Face color={cream}><path d="m14 18 6 5-6 4m20-9-6 5 6 4m-16 6q3-4 6-1t6-1" /></Face>,
  books: <>
    <rect x="6" y="8" width="10" height="32" rx="2" fill={lilac} />
    <rect x="16" y="12" width="10" height="28" rx="2" fill={mint} />
    <path d="m28 13 9-3 8 27-9 3Z" fill={yellow} /><path d="M10 15h2m8 4h2m12-1 2-1" />
  </>,
  book: <><path d={book} fill={cream} /><path d="M11 17q4-1 7 1m-7 6q4-1 7 1m12-7q3-2 7-1m-7 8q3-2 7-1" /></>,
  textbook: <>
    <path d="M14 6h23a3 3 0 0 1 3 3v29H14a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6Z" fill={blue} />
    <path d="M40 33H14a5 5 0 0 0 0 10h26Z" fill={cream} /><path d="M18 13h15v10H18Z" fill={yellow} />
  </>,
  people: <>
    <path d="M3 40v-4a10 10 0 0 1 20 0v4Zm22 0v-4a10 10 0 0 1 20 0v4Z" fill={mint} />
    <circle cx="13" cy="18" r="7" fill={cream} /><circle cx="35" cy="18" r="7" fill={yellow} />
  </>,
  home: <><path d="m5 22 19-16 19 16M10 19v22h28V19" fill={cream} /><path d="M20 41V29h9v12" fill={coral} /></>,
  volume: <><path d="M6 19h9l10-9v28l-10-9H6Z" fill={yellow} /><path d="M31 17a10 10 0 0 1 0 14m5-19a16 16 0 0 1 0 24" /></>,
  bandage: <>
    <rect x="4" y="16" width="40" height="16" rx="8" fill={cream} transform="rotate(-40 24 24)" />
    <path d="m16 20 9-7 10 12-9 7Z" fill={coral} /><path d="m11 27 1 1m24-6 1 1" />
  </>,
  question: <><circle cx="24" cy="24" r="18" fill={blue} /><path d="M18 18a6 6 0 1 1 9 5c-2 1-3 2-3 5m0 6h.01" /></>,
  'raise-hand': <><path d={palm} fill={cream} /><path d="M23 34c-2-2-5-4-5-6a3 3 0 0 1 5-2 3 3 0 0 1 5 2c0 2-3 4-5 6Z" fill={coral} stroke="none" /></>,
  hand: <path d={palm} fill={yellow} />,
  wave: <><path d={palm} fill={cream} transform="rotate(12 24 26)" /><path d="M6 9 4 14m6-10L7 7m32 25 4-4m-4 11 5-4" /></>,
  heart: <path d={heart} fill={coral} />,
  'broken-heart': <><path d={heart} fill={coral} /><path d="m24 13-6 9 9 4-4 7" /></>,
  school: <>
    <path d="M6 24h9v17H6Zm27 0h9v17h-9ZM15 17l9-10 9 10v24H15Z" fill={blue} />
    <path d="M21 41v-9h6v9M24 7V3h10l-3 3m-7 14v4m-3-2h6" />
  </>,
  chat: <><path d={bubble} fill={blue} /><path d="M15 22h.01M24 22h.01M33 22h.01" /></>,
  star: <path d="m24 5 6 12 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2Z" fill={yellow} />,
  support: <>
    <path d="M5 23a7 7 0 0 1 10-6l9 7 9-7a7 7 0 0 1 10 6v7L28 42a6 6 0 0 1-8 0L5 30Z" fill={mint} />
    <path d="M24 17c-2-2-7-5-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4-5 7-7 9Z" fill={coral} /><path d="m12 24 12 9 12-9" />
  </>,
  door: <><path d="M8 41V7h26v34H8Z" fill={blue} /><path d="m15 10 19-3v34l-19-4Zm11 15h.01M34 41h7" fill={cream} /></>,
  restroom: <>
    <path d="M4 6h40v36H4Z" fill={blue} /><path d="M24 12v24M11 34V24h7v10m13 0 2-10h4l2 10" />
    <circle cx="14.5" cy="17" r="2.5" fill={cream} /><circle cx="35" cy="17" r="2.5" fill={cream} />
  </>,
  water: <><path d="M24 5c-4 7-13 17-13 25a13 13 0 0 0 26 0c0-8-9-18-13-25Z" fill={blue} /><path d="M17 31q0 5 5 6" /></>,
  sofa: <><path d="M10 23V16a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v7" fill={lilac} /><path d="M7 21a5 5 0 0 1 5 5v3h24v-3a5 5 0 0 1 10 0v9H2v-9a5 5 0 0 1 5-5Zm3 14v5m28-5v5" fill={lilac} /></>,
  bubbles: <><circle cx="19" cy="28" r="12" fill={blue} /><circle cx="34" cy="13" r="7" fill={lilac} /><path d="M12 26q1-4 5-5" /></>,
  repeat: <><path d="M9 19h29l-7-7m7 7-7 7m8 3H10l7 7m-7-7 7-7" /></>,
  write: <><rect x="6" y="6" width="31" height="36" rx="3" fill={cream} /><path d="M12 15h17m-17 7h11m-11 7h8" /><path d="m24 29 13-14 6 6-13 14-8 2Z" fill={yellow} /></>,
  turtle: <>
    <path d="M7 28a14 14 0 1 1 28 0Z" fill={mint} /><path d="M12 28v7h6v-7m5 0v7h6v-7m6 0h6a4 4 0 0 0 0-8 6 6 0 0 0-6 8ZM7 26l-3-4m9 5 5-8 7 1 5 7m-12-8-2-4m9 5 3-4" fill={mint} /><path d="M42 24h.01" />
  </>,
  thumbUp: <path d={thumb} fill={mint} />,
  thumbDown: <path d={thumb} transform="rotate(180 24 24)" fill={lilac} />,
  thanks: <><path d="M24 32C19 28 11 23 11 16a7 7 0 0 1 13-2 7 7 0 0 1 13 2c0 7-8 12-13 16Z" fill={coral} /><path d="M6 32q7 9 18 9t18-9M7 10 4 7m37 3 3-3" /></>,
  dice: <><rect x="8" y="8" width="32" height="32" rx="7" fill={yellow} /><path d="M16 16h.01m16 0h.01m-8 8h.01m-8 8h.01m16 0h.01" /></>,
  wind: <path d="M5 17h28a5 5 0 1 0-5-5M5 25h33a4 4 0 0 1 0 8h-4m-25 0h15a5 5 0 1 1-5 5" />,
  compass: <><circle cx="24" cy="25" r="17" fill={cream} /><path d="m31 16-4 12-10 5 4-12Z" fill={coral} /><path d="M24 4v4m0 34v3M4 25h3m34 0h3" /></>,
  wand: <><path d="m7 40 23-23 5 5-23 23Z" fill={lilac} /><path d="M34 4c1 5 3 7 9 9-6 1-8 3-9 9-2-6-4-8-9-9 5-2 7-4 9-9Z" fill={yellow} /><path d="M11 10v8m-4-4h8m25 16v8m-4-4h8" /></>,
  map: <><path d="m5 13 12-6 14 6 12-6v28l-12 6-14-6-12 6Zm12-6v28m14-22v28" fill={mint} /><path d="M12 27q3-7 7-6t7 5q4 4 8-3" strokeDasharray="2 5" /><circle cx="36" cy="20" r="2.5" fill={coral} /></>,
  paw: <><path d="M12 34c0-5 7-11 12-11s12 6 12 11c0 6-7 4-12 4s-12 2-12-4Z" fill={lilac} /><ellipse cx="8" cy="21" rx="4" ry="5" fill={cream} /><ellipse cx="18" cy="13" rx="4" ry="5" fill={cream} /><ellipse cx="30" cy="13" rx="4" ry="5" fill={cream} /><ellipse cx="40" cy="21" rx="4" ry="5" fill={cream} /></>,
  microscope: <><path d="m19 14 8-8 6 6-8 8Zm-3 3 3-3 6 6-3 3Z" fill={lilac} /><path d="M30 17a11 11 0 0 1 0 22H17m-4-11h13M12 42h30m-26-3v3" /><path d="M8 32h23" /></>,
  comics: <><path d="m5 14 12 1 3-10 7 9 12-5-2 12 7 6-10 4-1 12-10-6-10 4 1-12-9-4 7-5Z" fill={yellow} /><path d="M24 18v8m0 6h.01" /></>,
  return: <path d="M11 20h19a9 9 0 0 1 0 18H15m4-26-8 8 8 8" />,
  search: <><circle cx="20" cy="20" r="12" fill={blue} /><path d="m29 29 11 11" /></>,
  quiet: <><path d={bubble} fill={cream} /><path d="M14 22h10m5 0h5m-13 6h9" /><path d="M6 40 42 5" /></>,
  walk: <><circle cx="28" cy="8" r="4" fill={yellow} /><path d="m24 16-4 13-7 12m7-12 9 5 2 8m-7-26-7 9-7 1m14-10 9 7h7" /></>,
  run: <><circle cx="31" cy="9" r="4" fill={coral} /><path d="m25 17-6 10 10 5-6 9m-4-14-5 7H6m19-17-9 1-5 6m14-7 7 6 8-2M5 15h5" /></>,
  teacher: <><path d="M6 37h36v6H6Z" fill={blue} /><path d="M12 37v-4a12 12 0 0 1 24 0v4Z" fill={mint} /><circle cx="24" cy="15" r="8" fill={cream} /><path d="M18 12q7 0 10-5m4 23h8v7" /></>,
  phone: <><rect x="12" y="5" width="24" height="38" rx="5" fill={blue} /><rect x="17" y="12" width="14" height="21" rx="2" fill={cream} /><path d="M24 38h.01" /></>,
  show: <><rect x="9" y="8" width="32" height="23" rx="4" fill={blue} /><path d="M16 16h18m-18 7h13" /><path d="m11 29 5-6a3 3 0 0 1 5 4l-3 4h9v4a7 7 0 0 1-7 7h-7a7 7 0 0 1-7-7v-2Z" fill={cream} /></>,
  hourglass: <><path d="M12 6h24m-24 36h24M15 6v6c0 7 4 9 9 12-5 3-9 5-9 12v6m18-36v6c0 7-4 9-9 12 5 3 9 5 9 12v6" fill={cream} /><path d="m17 40 7-8 7 8Z" fill={yellow} stroke="none" /></>,
  plate: <><circle cx="24" cy="24" r="12" fill={cream} /><circle cx="24" cy="24" r="7" fill={mint} /><path d="M4 9v11q0 3 3 3t3-3V9m-3 0v31m34-31c-4 3-5 9-5 14h5m0-14v31" /></>,
  bell: <><path d="M8 33c5-3 5-8 5-14a11 11 0 0 1 22 0c0 6 0 11 5 14v3H8Z" fill={yellow} /><path d="M24 5v3m-5 28a5 5 0 0 0 10 0M5 14l3-4m35 4-3-4" /></>,
  headphones: <><path d="M7 30V22a17 17 0 0 1 34 0v8" /><rect x="6" y="24" width="10" height="15" rx="4" fill={lilac} /><rect x="32" y="24" width="10" height="15" rx="4" fill={lilac} /></>,
  person: <><circle cx="24" cy="10" r="5" fill={cream} /><path d="M17 28V24a7 7 0 0 1 14 0v4h-4v14h-6V28Z" fill={mint} /></>,
  flame: <path d="M25 5c1 9 12 13 12 24a13 13 0 0 1-26 0c0-7 5-10 7-15 1 4 3 5 3 5 4-4 5-8 4-14Z" fill={coral} />,
  camera: <><path d="M5 15h8l4-5h14l4 5h8v24H5Z" fill={blue} /><circle cx="24" cy="26" r="7" fill={cream} /><path d="M36 21h.01" /></>,
  keyboard: <><rect x="5" y="11" width="38" height="26" rx="5" fill={lilac} /><path d="M12 19h.01m8 0h.01m8 0h.01m8 0h.01m-24 7h.01m8 0h.01m8 0h.01m8 0h.01m-19 5h14" /></>,
  shield: <><path d="M24 5c5 4 11 5 17 6v12c0 9-8 16-17 20-9-4-17-11-17-20V11c6-1 12-2 17-6Z" fill={mint} /><path d="m16 24 5 5 11-11" /></>,
  warning: <><path d="M21 9a3.5 3.5 0 0 1 6 0l15 27a3 3 0 0 1-3 4H9a3 3 0 0 1-3-4Z" fill={yellow} /><path d="M24 18v9m0 6h.01" /></>,
  globe: <><circle cx="24" cy="24" r="18" fill={blue} /><ellipse cx="24" cy="24" rx="8" ry="18" /><path d="M6 24h36M9 15h30M9 33h30" /></>,
  chart: <><path d="M7 8v33h35" /><path d="M14 35v-9h7v9m5 0V19h7v16m5 0V12h5v23" fill={mint} /><path d="m13 18 9-7 6 3 8-8" /></>,
  leaf: <><path d="M10 29C6 17 20 9 40 7c-1 17-5 31-19 31-5 0-9-4-11-9Z" fill={mint} /><path d="M7 42c5-9 14-17 24-25" /></>,
  eye: <><path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24Z" fill={cream} /><circle cx="24" cy="24" r="6" fill={blue} /></>,
  info: <><circle cx="24" cy="24" r="17" fill={blue} /><path d="M24 22v10m0-17h.01" /></>,
  clock: <><circle cx="24" cy="24" r="17" fill={cream} /><path d="M24 13v12h9" /></>,
  bulb: <><path d="M17 34v-4a12 12 0 1 1 14 0v4Zm1 5h12m-10 4h8" fill={yellow} /><path d="M24 5V3M9 9 6 6m33 3 3-3" /></>,
  eraser: <><path d="m8 26 16-17a4 4 0 0 1 6 0l10 10a4 4 0 0 1 0 6L26 40H17L8 32a4 4 0 0 1 0-6Z" fill={lilac} /><path d="m14 20 16 15m-4 5h16" /></>,
  trash: <><path d="m10 14 2 27h24l2-27Z" fill={blue} /><path d="M7 14h34M18 14V8h12v6m-10 7v13m8-13v13" /></>,
  text: <><rect x="5" y="8" width="38" height="32" rx="5" fill={cream} /><path d="M14 18h20m-10 0v13m-5 0h10" /></>,
  send: <path d={plane} fill={blue} />,
  flip: <><rect x="17" y="14" width="14" height="20" rx="2" fill={blue} /><path d="M8 18a17 17 0 0 1 29-4l3 5m-7-2 7 2 2-7M40 30a17 17 0 0 1-29 4l-3-5m7 2-7-2-2 7" /></>,
  lock: <><path d={lock} /><rect x="9" y="22" width="30" height="20" rx="4" fill={yellow} /><path d="M24 30v5" /></>,
  unlock: <><path d="M14 23v-9a10 10 0 0 1 19-4" /><rect x="9" y="22" width="30" height="20" rx="4" fill={mint} /><path d="M24 30v5" /></>,
  'pencil-smile': <><path d="M6 27q6 13 20 6M10 19h.01m9-3h.01" /><path d="m24 26 11-18a3 3 0 0 1 4-1l4 3a3 3 0 0 1 0 4L31 31l-7 3Z" fill={yellow} /><path d="m32 12 8 5m-16 9 7 5" /></>,
  fox: <>
    <path d="M8 24 6 7l14 8h8l14-8-2 17c0 8-9 16-16 18-7-2-16-10-16-18Z" fill={coral} />
    <path d="M9 26c7 0 12 4 15 9 3-5 8-9 15-9-2 6-9 14-15 16-6-2-13-10-15-16Z" fill={cream} />
    <Eyes y={24} /><path d="M23 34h2m-1 0v3" />
  </>,
  'turtle-face': <><path d="M8 26c0-10 7-17 16-17s16 7 16 17-7 14-16 14S8 36 8 26Z" fill={mint} /><path d="M14 13q10-6 20 0" /><Eyes y={24} /><path d="M18 30q6 7 12 0m-19 2h3m20 0h3" /></>,
  panda: <><circle cx="12" cy="12" r="6" fill={cobalt} /><circle cx="36" cy="12" r="6" fill={cobalt} /><ellipse cx="24" cy="27" rx="17" ry="14" fill={cream} /><ellipse cx="17" cy="24" rx="4" ry="5" fill={blue} /><ellipse cx="31" cy="24" rx="4" ry="5" fill={blue} /><Eyes y={24} /><path d="M23 30h2m-7 4q3 2 6-2 3 4 6 2" /></>,
  plus: <path d="M24 10v28M10 24h28" />,
  check: <path d="m10 24 9 9 19-19" />,
  close: <path d="m13 13 22 22m0-22L13 35" />,
  'arrow-left': <path d="M39 24H9m12-12L9 24l12 12" />,
  'arrow-right': <path d="M9 24h30M27 12l12 12-12 12" />,
  exchange: <path d="M7 24h34M16 15l-9 9 9 9m16-18 9 9-9 9" />,
  'status-warn': <circle cx="24" cy="24" r="12" fill={coral} />,
  'status-good': <circle cx="24" cy="24" r="12" fill={mint} />,
  'status-info': <circle cx="24" cy="24" r="12" fill={blue} />,
  dot: <circle cx="24" cy="24" r="10" fill={cobalt} stroke="none" />,
}
