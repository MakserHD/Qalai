import { useState, useEffect } from 'react'
import { useDb, userById } from './lib/store'
import { AppCtx, speak } from './lib/ui'
import { stopClips } from './lib/voice'
import Login from './screens/Login'
import ChildHome from './screens/ChildHome'
import AdultHome from './screens/AdultHome'
import ShowCard from './screens/ShowCard'
import Welcome from './screens/Welcome'
import Icon, { ICON_NAMES } from './components/Icon'
import { useSmoothScroll } from './components/motion'

export default function App() {
  const db = useDb()
  const [userId, setUserId] = useState(() => sessionStorage.getItem('tg_user') || null)
  const [lang, setLang] = useState(() => localStorage.getItem('tg_lang') || 'ru')
  const [shown, setShown] = useState(null)
  const [calm, setCalm] = useState(() => localStorage.getItem('tg_calm') === '1')
  // первый запуск: приветствие (язык и роль) показываем один раз
  const [welcomed, setWelcomed] = useState(() => !!localStorage.getItem('tg_welcome'))
  const [role, setRole] = useState(() => localStorage.getItem('tg_role') || 'child')
  // настройки (шестерёнка в профиле): голос, текст, тема, цвет, контраст, звук
  const [rate, setRate] = useState(() => Number(localStorage.getItem('tg_rate')) || 1)
  const [size, setSize] = useState(() => localStorage.getItem('tg_size') || 'm')
  const [theme, setTheme] = useState(() => localStorage.getItem('tg_theme') || 'light')
  const [accent, setAccent] = useState(() => localStorage.getItem('tg_accent') || 'blue')
  const [contrast, setContrast] = useState(() => localStorage.getItem('tg_contrast') === '1')
  const [sound, setSound] = useState(() => localStorage.getItem('tg_sound') !== '0')
  // доступность: цвета для дальтонизма (off | rg красный–зелёный | by синий–жёлтый) и спокойный режим
  const [cvd, setCvd] = useState(() => localStorage.getItem('tg_cvd') || 'off')
  const [quiet, setQuiet] = useState(() => localStorage.getItem('tg_quiet') === '1')
  const still = calm || quiet   // спокойный режим всегда выключает анимации
  const sysDark = useSystemDark()
  const shade = theme === 'system' ? (sysDark ? 'dark' : 'light') : theme

  useEffect(() => { try { localStorage.setItem('tg_role', role) } catch { /* */ } }, [role])
  useEffect(() => { userId ? sessionStorage.setItem('tg_user', userId) : sessionStorage.removeItem('tg_user') }, [userId])
  useEffect(() => { try { localStorage.setItem('tg_lang', lang) } catch { /* */ } document.documentElement.lang = lang }, [lang])
  useEffect(() => { try { localStorage.setItem('tg_calm', calm ? '1' : '0') } catch { /* */ } }, [calm])
  useEffect(() => { document.documentElement.classList.toggle('calm', still) }, [still])
  useEffect(() => { try { localStorage.setItem('tg_quiet', quiet ? '1' : '0') } catch { /* */ } document.documentElement.classList.toggle('quiet', quiet) }, [quiet])
  useEffect(() => { try { localStorage.setItem('tg_cvd', cvd) } catch { /* */ } document.documentElement.dataset.cvd = cvd }, [cvd])
  useEffect(() => { try { localStorage.setItem('tg_rate', String(rate)) } catch { /* */ } }, [rate])
  useEffect(() => { try { localStorage.setItem('tg_size', size) } catch { /* */ } document.documentElement.dataset.size = size }, [size])
  useEffect(() => { try { localStorage.setItem('tg_theme', theme) } catch { /* */ } }, [theme])
  useEffect(() => { try { localStorage.setItem('tg_accent', accent) } catch { /* */ } document.documentElement.dataset.accent = accent }, [accent])
  useEffect(() => { try { localStorage.setItem('tg_contrast', contrast ? '1' : '0') } catch { /* */ } document.documentElement.dataset.contrast = contrast ? 'high' : 'normal' }, [contrast])
  useEffect(() => {
    try { localStorage.setItem('tg_sound', sound ? '1' : '0') } catch { /* */ }
    if (!sound) { stopClips(); window.speechSynthesis?.cancel() }
  }, [sound])
  useEffect(() => {
    document.documentElement.dataset.theme = shade
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', shade === 'dark' ? '#10151f' : ACCENT_BAR[accent] || '#5b8def')
  }, [shade, accent])
  // голоса для озвучки грузятся асинхронно
  useEffect(() => { window.speechSynthesis?.getVoices() }, [])

  if (location.hash === '#icons') return <div className="icon-sheet">{ICON_NAMES.map(n => <div key={n}><Icon name={n} size={56} /><small>{n}</small></div>)}</div>
  const me = userId ? userById(db, userId) : null
  const ctx = {
    db, me, lang, setLang, calm: still, calmOwn: calm, setCalm, rate, setRate, size, setSize, theme, setTheme,
    accent, setAccent, contrast, setContrast, sound, setSound, cvd, setCvd, quiet, setQuiet,
    resetSettings: () => { setRate(1); setSize('m'); setTheme('light'); setAccent('blue'); setContrast(false); setSound(true); setCalm(false); setCvd('off'); setQuiet(false) },
    logout: () => setUserId(null),
    show: card => setShown(card),
    say: text => sound && speak(text, lang, rate),
  }
  return (
    <AppCtx.Provider value={ctx}>
      <Smooth />
      <div className={'app ' + (me?.role === 'child' ? 'child' : 'adult')}>
        {!me ? <Login onPick={setUserId} role={role} setRole={setRole} /> : me.role === 'child' ? <ChildHome /> : <AdultHome />}
        {shown && <ShowCard card={shown} onClose={() => setShown(null)} />}
        {!welcomed && <Welcome onDone={r => { setRole(r); setWelcomed(true); try { localStorage.setItem('tg_welcome', '1') } catch { /* */ } }} />}
      </div>
    </AppCtx.Provider>
  )
}

function Smooth() { useSmoothScroll(); return null }

// цвет верхней полосы браузера под выбранный цвет приложения
const ACCENT_BAR = { blue: '#5b8def', green: '#2f9e6e', violet: '#7b62d9', orange: '#e2683f' }

// тема «как в телефоне»: следим за системной настройкой
function useSystemDark() {
  const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
  const [dark, setDark] = useState(() => !!mq?.matches)
  useEffect(() => {
    if (!mq) return
    const on = e => setDark(e.matches)
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  return dark
}

