import { useState } from 'react'
import { useApp, useTr } from '../lib/ui'
import { Appear } from '../components/motion'
import Icon from '../components/Icon'

// Первый запуск: язык → кто ты → что умеет Qalai. Показывается один раз.
const LANG_BTNS = [['kk', 'Қазақша'], ['ru', 'Русский'], ['en', 'English']]
const KID = [
  { icon: 'sheet', bg: '#fff1cf', ru: 'Нарисовать или написать', kk: 'Салу немесе жазу', en: 'Draw or write' },
  { icon: 'say', bg: '#e4ecff', ru: 'Телефон скажет за тебя', kk: 'Телефон сен үшін айтады', en: 'Your phone says it for you' },
  { icon: 'joy', bg: '#e2f6ec', ru: 'Отметить настроение', kk: 'Көңіл-күйді белгілеу', en: 'Share how you feel' },
  { icon: 'helpHands', bg: '#ffe4de', ru: 'Тихо позвать взрослого', kk: 'Ересекті тыныш шақыру', en: 'Quietly call an adult' },
]
const ADULT = [
  { icon: 'bell', bg: '#fff1cf', ru: 'Тихие сигналы от детей', kk: 'Балалардан тыныш белгілер', en: 'Quiet signals from kids' },
  { icon: 'chart', bg: '#e4ecff', ru: 'Дневник настроения', kk: 'Көңіл-күй күнделігі', en: 'Mood diary' },
  { icon: 'shield', bg: '#e2f6ec', ru: 'Друзья только с вашего согласия', kk: 'Достар тек сіздің келісіміңізбен', en: 'Friends only with your approval' },
]

export default function Welcome({ onDone }) {
  const { setLang } = useApp()
  const tr = useTr()
  const [step, setStep] = useState(0)
  const [role, setRole] = useState('child')
  const pickRole = r => { setRole(r); setStep(2) }
  return (
    <div className="welcome" role="dialog" aria-modal="true" aria-label="Qalai">
      <div className="welcome-top">
        {step > 0
          ? <button className="icon-btn" onClick={() => setStep(s => s - 1)} aria-label={tr('Назад', 'Артқа', 'Back')}><Icon name="back" size={26} /></button>
          : <span className="welcome-spacer" />}
        <div className="welcome-dots" aria-hidden="true">{[0, 1, 2].map(i => <i key={i} className={i === step ? 'on' : ''} />)}</div>
        <span className="welcome-spacer" />
      </div>

      {step === 0 && <Appear key="s0" className="welcome-step" stagger={0.08}>
        <img className="welcome-logo" src="./icon-192.png" alt="Qalai" width="112" height="112" />
        <h1 className="welcome-hi">Сәлем! Привет! Hi!</h1>
        <p className="welcome-sub">Тілді таңда · Выбери язык · Choose language</p>
        <div className="welcome-actions">
          {LANG_BTNS.map(([id, name]) => <button key={id} lang={id} className="btn xl block" onClick={() => { setLang(id); setStep(1) }}>{name}</button>)}
        </div>
      </Appear>}

      {step === 1 && <Appear key="s1" className="welcome-step" stagger={0.08}>
        <h1 className="welcome-title">{tr('Кто ты?', 'Сен кімсің?', 'Who are you?')}</h1>
        <div className="role-cards">
          <button className="role-card" onClick={() => pickRole('child')}>
            <span className="role-pic kid"><Icon name="fox" size={88} /></span>
            <b>{tr('Я ученик', 'Мен оқушымын', 'I’m a student')}</b>
          </button>
          <button className="role-card" onClick={() => pickRole('adult')}>
            <span className="role-pic adult"><Icon name="teacher" size={88} /></span>
            <b>{tr('Я взрослый', 'Мен ересекпін', 'I’m an adult')}</b>
            <small>{tr('учитель, родитель, психолог, библиотекарь', 'мұғалім, ата-ана, психолог, кітапханашы', 'teacher, parent, psychologist, librarian')}</small>
          </button>
        </div>
      </Appear>}

      {step === 2 && <Appear key={'s2' + role} className="welcome-step" stagger={0.08}>
        <h1 className="welcome-title">{tr('Что умеет Qalai', 'Qalai не істей алады', 'What Qalai can do')}</h1>
        <div className="feature-list">
          {(role === 'child' ? KID : ADULT).map(f => (
            <div key={f.icon} className="feature">
              <span className="feature-ic" style={{ background: f.bg }}><Icon name={f.icon} size={40} /></span>
              <b>{tr(f)}</b>
            </div>
          ))}
        </div>
        <button className="btn primary xl block" onClick={() => onDone(role)}>{tr('Начать', 'Бастау', 'Start')} <Icon name="next" size={24} /></button>
      </Appear>}
    </div>
  )
}
