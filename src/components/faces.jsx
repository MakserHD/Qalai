// Лица эмоций Qalai: один мягкий стиль для всех.
// Светлая заливка лица, тёмно-синие черты, румянец. Главное — чтобы выражение читалось сразу:
// брови и рот делают всю работу, глаза простые.
const INK = '#26306b'
const CHEEK = '#ff8f7d'
const TEAR = '#5aa2f5'
const MOUTH = '#e8604f'

const Face = ({ fill, children, cheeks = true }) => (
  <g stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="24" cy="25" r="19" fill={fill} />
    {cheeks && <g fill={CHEEK} stroke="none" opacity=".45"><ellipse cx="12.5" cy="29.5" rx="3.2" ry="2.2" /><ellipse cx="35.5" cy="29.5" rx="3.2" ry="2.2" /></g>}
    {children}
  </g>
)
// глаза-точки с бликом
const Eye = ({ x, y = 22, r = 2.6 }) => <><circle cx={x} cy={y} r={r} fill={INK} stroke="none" /><circle cx={x + 0.9} cy={y - 0.9} r={r * 0.32} fill="#fff" stroke="none" /></>
const Eyes = ({ y }) => <><Eye x={17} y={y} /><Eye x={31} y={y} /></>
const drop = (x, y, s = 1) => `M${x} ${y}c0 0-${2.6 * s} ${3.4 * s}-${2.6 * s} ${5 * s}a${2.6 * s} ${2.6 * s} 0 0 0 ${5.2 * s} 0c0-${1.6 * s}-${2.6 * s}-${5 * s}-${2.6 * s}-${5 * s}z`

export const FACES = {
  // Радость: широкая открытая улыбка
  joy: <Face fill="#ffe27a">
    <Eyes y={21.5} />
    <path d="M14.5 27.5h19a9.5 9.5 0 0 1-19 0z" fill={MOUTH} />
    <path d="M19 34.2a6 3.2 0 0 1 10 0" fill="#ffb3a6" stroke="none" />
  </Face>,
  // Спокойно: закрытые мягкие глаза, лёгкая улыбка
  calm: <Face fill="#bdf0d4">
    <path d="M13 21.5q4 3.6 8 0M27 21.5q4 3.6 8 0" fill="none" />
    <path d="M18.5 30.5q5.5 4 11 0" fill="none" />
  </Face>,
  // Устал: полузакрытые веки, зевок, «z»
  tired: <Face fill="#ded9ff" cheeks={false}>
    <path d="M13 21h8M27 21h8" fill="none" />
    <path d="M14.5 21a2.5 2.6 0 0 0 5 0zM28.5 21a2.5 2.6 0 0 0 5 0z" fill={INK} />
    <path d="M14 26.5q3 1.6 6 0M28 26.5q3 1.6 6 0" fill="none" strokeWidth="1.8" opacity=".55" />
    <ellipse cx="24" cy="33" rx="3.2" ry="3.8" fill={MOUTH} />
    <path d="M37 4.5h5.5l-5.5 6h5.5" fill="none" strokeWidth="2.2" />
  </Face>,
  // Грустно: брови домиком, уголки рта вниз, слеза
  sad: <Face fill="#cfe3ff" cheeks={false}>
    <path d="M12.5 17.5l7-3M35.5 17.5l-7-3" fill="none" />
    <Eyes y={22.5} />
    <path d="M17.5 34.5q6.5-6 13 0" fill="none" />
    <path d={drop(14, 26)} fill={TEAR} stroke="none" />
  </Face>,
  // Страшно: брови вверх, большие глаза, дрожащий рот, капля пота
  fear: <Face fill="#ecdcff" cheeks={false}>
    <path d="M12.5 14.5l6.5-3.2M35.5 14.5l-6.5-3.2" fill="none" />
    <circle cx="17" cy="21.5" r="4.4" fill="#fff" /><circle cx="31" cy="21.5" r="4.4" fill="#fff" />
    <circle cx="17" cy="22" r="1.9" fill={INK} stroke="none" /><circle cx="31" cy="22" r="1.9" fill={INK} stroke="none" />
    <path d="M16 33.5q2-2.4 4 0t4 0t4 0t4 0" fill="none" />
    <path d={drop(38.3, 9.5, 0.9)} fill={TEAR} stroke="none" />
  </Face>,
  // Злюсь: брови сдвинуты вниз к носу, рот вниз, красное лицо
  angry: <Face fill="#ffb9ae">
    <path d="M12 15.5l8 4M36 15.5l-8 4" fill="none" strokeWidth="3" />
    <Eyes y={23.5} />
    <path d="M17.5 35q6.5-5 13 0" fill="none" />
  </Face>,
  // Не понял: одна бровь вверх, рот наискосок, знак вопроса
  thinking: <Face fill="#ffe9a8" cheeks={false}>
    <path d="M12.5 15.5q4-3 8-1M28 17.5h7" fill="none" />
    <Eyes y={22} />
    <path d="M18.5 33l11-2.5" fill="none" />
    <path d="M37.5 5.5a3.2 3.2 0 1 1 3.4 4.4c-1 .4-1.4 1-1.4 2.2" fill="none" strokeWidth="2.2" />
    <circle cx="39.5" cy="15.4" r="1.3" fill={INK} stroke="none" />
  </Face>,
  // Плохо себя чувствую: зажмуренные глаза, волнистый рот, зеленоватое лицо
  bad: <Face fill="#d9f0c4" cheeks={false}>
    <path d="M13.5 18.5l5.5 3.2-5.5 3.2M34.5 18.5l-5.5 3.2 5.5 3.2" fill="none" />
    <path d="M16.5 32.5q1.9-2.4 3.8 0t3.8 0t3.8 0t3.8 0" fill="none" />
  </Face>,
}
