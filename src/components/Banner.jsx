// Анимированный баннер профиля: мягкое медленное движение.
// При «Меньше движения» и системной настройке reduce motion всё стоит на месте (см. styles.css).
export const BANNERS = [
  { id: 'sky', name: { ru: 'Небо', kk: 'Аспан', en: 'Sky' } },
  { id: 'steppe', name: { ru: 'Степь', kk: 'Дала', en: 'Steppe' } },
  { id: 'sea', name: { ru: 'Море', kk: 'Теңіз', en: 'Sea' } },
  { id: 'night', name: { ru: 'Звёзды', kk: 'Жұлдыздар', en: 'Stars' } },
  { id: 'bubbles', name: { ru: 'Пузыри', kk: 'Көпіршіктер', en: 'Bubbles' } },
  { id: 'rainbow', name: { ru: 'Радуга', kk: 'Кемпірқосақ', en: 'Rainbow' } },
]

const wave = (y, amp) => `M0 ${y} Q 50 ${y - amp} 100 ${y} T 200 ${y} T 300 ${y} T 400 ${y} V 60 H 0 Z`

const PARTS = {
  sky: <>
    <i className="bn-sun" />
    <i className="bn-cloud c1" /><i className="bn-cloud c2" /><i className="bn-cloud c3" />
  </>,
  steppe: <>
    <i className="bn-sun low" />
    <i className="bn-bird b1" /><i className="bn-bird b2" />
    <svg className="bn-layer slow" viewBox="0 0 400 60" preserveAspectRatio="none"><path d={wave(30, 14)} fill="#a8dba8" /></svg>
    <svg className="bn-layer" viewBox="0 0 400 60" preserveAspectRatio="none"><path d={wave(40, 10)} fill="#7cc492" /></svg>
  </>,
  sea: <>
    <i className="bn-sun" />
    <svg className="bn-layer slow" viewBox="0 0 400 60" preserveAspectRatio="none"><path d={wave(28, 8)} fill="#7cc3f2" /></svg>
    <svg className="bn-layer" viewBox="0 0 400 60" preserveAspectRatio="none"><path d={wave(38, 7)} fill="#4f9fe0" /></svg>
  </>,
  night: <>
    <i className="bn-moon" />
    {[[8, 30], [18, 62], [27, 22], [38, 55], [47, 28], [58, 70], [66, 35], [76, 18], [85, 58], [93, 30], [13, 82], [52, 85]].map(([x, y], k) =>
      <i key={k} className="bn-star" style={{ left: x + '%', top: y + '%', animationDelay: (k * 0.37) % 3 + 's' }} />)}
  </>,
  bubbles: <>
    {[[10, 20, 0.5], [24, 14, 2.1], [38, 26, 4.3], [53, 16, 1.2], [66, 28, 3.4], [80, 18, 5.6], [90, 22, 2.7]].map(([x, s, d], k) =>
      <i key={k} className="bn-bubble" style={{ left: x + '%', width: s, height: s, animationDelay: -d + 's' }} />)}
  </>,
  rainbow: <>
    <i className="bn-arc a1" /><i className="bn-arc a2" /><i className="bn-arc a3" />
    <i className="bn-cloud c1" /><i className="bn-cloud c3" />
  </>,
}

export default function Banner({ id = 'sky', className = '' }) {
  const b = PARTS[id] ? id : 'sky'
  return <div className={`banner b-${b} ${className}`} aria-hidden="true">{PARTS[b]}</div>
}
