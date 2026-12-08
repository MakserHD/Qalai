import Icon from '../components/Icon'
import { playClips, stopClips } from './voice'
import { createContext, useContext } from 'react'

export const AppCtx = createContext(null)
export const useApp = () => useContext(AppCtx)

// tr({ru, kk, en}) или tr('рус', 'қаз', 'eng')
export const LANGS = ['kk', 'ru', 'en']
export function useTr() {
  const { lang } = useApp()
  return (a, b, c) => (typeof a === 'object' ? (a[lang] ?? a.ru) : lang === 'kk' && b ? b : lang === 'en' && c ? c : a)
}

// Озвучка: сначала живая запись ElevenLabs, если её нет — голос браузера.
// parts: текст или массив частей (например, просьба + название книги).
export function speak(parts, lang = 'ru', rate = 1) {
  const list = (Array.isArray(parts) ? parts : [parts]).filter(Boolean)
  if (!list.length) return false
  window.speechSynthesis?.cancel()
  const live = playClips(list, lang, rate)
  if (live) { live.then(ok => { if (!ok) speakTTS(joinParts(list, lang), lang, rate) }); return true }
  return speakTTS(joinParts(list, lang), lang, rate)
}
const joinParts = (list, lang) => list.length < 2 ? list[0] : list[0].replace(/[.!?]$/, '') + (lang === 'en' ? ` “${list.slice(1).join(' ')}”.` : ` «${list.slice(1).join(' ')}».`)

function speakTTS(text, lang, rate = 1) {
  if (!('speechSynthesis' in window) || !text) return false
  stopClips()
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  // казахский голос есть не везде: тогда читает русский голос (казахский текст он читает понятно)
  const want = { kk: ['kk', 'ru'], ru: ['ru'], en: ['en-us', 'en-gb', 'en'] }[lang] || ['ru']
  const voices = synth.getVoices()
  // из голосов языка берём «живой» (Edge: … Online (Natural), Chrome: Google …), если он есть
  const nice = x => /natural|online|google|enhanced|premium/i.test(x.name || '')
  const pick = p => { const all = voices.filter(x => x.lang?.toLowerCase().replace('_', '-').startsWith(p)); return all.find(nice) || all[0] }
  const v = want.map(pick).find(Boolean)
  if (v) { u.voice = v; u.lang = v.lang } else u.lang = { kk: 'kk-KZ', ru: 'ru-RU', en: 'en-US' }[lang] || 'ru-RU'
  u.rate = 0.9 * rate
  synth.speak(u)
  return true
}

// Корень вкладки (как в Instagram): стрелка «Назад» не нужна, есть нижняя панель.
// На корне вкладки ребёнка в шапке маленькие иконки: слева «Позвать взрослого», справа «Мои люди».
export const TabRootCtx = createContext(null)
export const TopExtrasCtx = createContext(null)

export function TopBar({ title, onBack, right }) {
  const tabRootBack = useContext(TabRootCtx)
  const extras = useContext(TopExtrasCtx)
  const tr = useTr()
  const isRoot = !!onBack && onBack === tabRootBack
  if (isRoot) onBack = null
  const left = onBack
    ? <button className="icon-btn" onClick={onBack} aria-label={tr('Назад', 'Артқа', 'Back')}><Icon name="back" size={26} /></button>
    : isRoot && extras?.left ? extras.left : <span style={{ width: 48 }} />
  return (
    <header className="topbar">
      {left}
      <h1>{title}</h1>
      <div className="topbar-right">{isRoot && extras?.right}{right}</div>
    </header>
  )
}

export function Big({ emoji, label, onClick, color, small, active, ...rest }) {
  return (
    <button className={'big' + (small ? ' small' : '') + (active ? ' active' : '') + (color ? ' tinted' : '')} style={color ? { background: color } : undefined} onClick={onClick} {...rest}>
      <span className="big-emoji" aria-hidden><Icon name={emoji} size={small ? 40 : 52} /></span>
      <span className="big-label">{label}</span>
    </button>
  )
}

export const timeAgo = (ts, lang) => {
  const m = Math.round((Date.now() - ts) / 60000)
  if (m < 1) return { kk: 'қазір', en: 'just now' }[lang] || 'только что'
  if (m < 60) return { kk: `${m} мин бұрын`, en: `${m} min ago` }[lang] || `${m} мин назад`
  const h = Math.round(m / 60)
  if (h < 24) return { kk: `${h} сағ бұрын`, en: `${h} h ago` }[lang] || `${h} ч назад`
  const d = Math.round(h / 24)
  return { kk: `${d} күн бұрын`, en: d === 1 ? '1 day ago' : `${d} days ago` }[lang] || `${d} дн назад`
}

// Нижняя панель вкладок (как в Instagram): иконка + короткая подпись, активная вкладка выделена
export function TabBar({ tabs, active, onChange }) {
  const tr = useTr()
  return (
    <nav className="tabbar" aria-label={tr('Разделы', 'Бөлімдер', 'Sections')}>
      {tabs.map(t => (
        <button key={t.id} className={active === t.id ? 'on' : ''} onClick={() => onChange(t.id)} aria-current={active === t.id ? 'page' : undefined}>
          <span className="tab-ic"><Icon name={t.icon} size={28} />{t.badge > 0 && <i className="badge">{t.badge}</i>}</span>
          <span className="tab-label">{t.label}</span>
        </button>
      ))}
    </nav>
  )
}

// Короткие дни недели свои: в браузерах часто нет казахской локали (вместо «Дс» пишут «Mon»)
const WEEKDAYS = {
  ru: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'],
  kk: ['жс', 'дс', 'сс', 'ср', 'бс', 'жм', 'сб'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
}
export const weekdayShort = (date, lang) => (WEEKDAYS[lang] || WEEKDAYS.ru)[new Date(date).getDay()]

// Цвет эмоции: через CSS-переменную, чтобы режим для дальтонизма мог заменить палитру
export const emoBg = e => `var(--emo-${e.id}, ${e.color})`

// Шаги по порядку: в спокойном режиме ребёнок видит, где он и что будет дальше
export function StepBar({ steps, n }) {
  const { quiet } = useApp()
  const tr = useTr()
  if (!quiet) return null
  return (
    <ol className="steps step-bar" aria-label={tr(`Шаг ${n} из ${steps.length}`, `${steps.length} қадамның ${n}-қадамы`, `Step ${n} of ${steps.length}`)}>
      {steps.map((x, i) => <li key={i} className={(i + 1 <= n ? 'on' : '') + (i + 1 === n ? ' now' : '')} aria-current={i + 1 === n ? 'step' : undefined}>
        <span className="step-n">{i + 1 < n ? <Icon name="check" size={18} /> : i + 1}</span>{x}
      </li>)}
    </ol>
  )
}
