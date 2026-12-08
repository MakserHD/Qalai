import { useState } from 'react'
import { useApp, useTr, TopBar } from '../lib/ui'
import { SUBJECTS, BELLS, WEEK, DAY_NAMES, schoolDay, lessonNow, gradesFor, isLinked, setLinked } from '../lib/school'
import { Appear, Fade } from '../components/motion'
import Icon from '../components/Icon'

// Вкладка «Школа»: вход через Bilimland → расписание и оценки.
// Партнёрский вход — демо: настоящий заработает после договора с Bilimland (открытого API нет).
export default function School({ onBack, go }) {
  const { me, db } = useApp()
  const tr = useTr()
  const [view, setView] = useState('schedule')
  const [asking, setAsking] = useState(false)
  const linked = isLinked(db, me.id)
  return (
    <main>
      <TopBar title={tr('Школа', 'Мектеп', 'School')} onBack={onBack} />
      <div className="pad">
        {!linked ? <>
          <div className="card center bl-card">
            <Icon name="school" size={72} />
            <h2>{tr('Расписание и оценки', 'Сабақ кестесі мен бағалар', 'Timetable and grades')}</h2>
            <p className="muted">{tr('Уроки и оценки появятся здесь.', 'Сабақтар мен бағалар осында шығады.', 'Your lessons and grades will show here.')}</p>
            <button className="btn primary block xl bl-btn" onClick={() => setAsking(true)}><Icon name="link" size={26} /> {tr('Войти через Bilimland', 'Bilimland арқылы кіру', 'Sign in with Bilimland')}</button>
          </div>
          {asking && <Consent onCancel={() => setAsking(false)} onAllow={() => { setLinked(me.id, true); setAsking(false) }} />}
        </> : <>
          <p className="muted small bl-linked"><Icon name="check" size={20} /> {tr('Подключено: Bilimland', 'Қосылған: Bilimland', 'Connected: Bilimland')} · {me.cls}</p>
          <div className="seg wide">
            <button className={view === 'schedule' ? 'on' : ''} onClick={() => setView('schedule')}><Icon name="calendar" size={22} /> {tr('Расписание', 'Кесте', 'Timetable')}</button>
            <button className={view === 'grades' ? 'on' : ''} onClick={() => setView('grades')}><Icon name="grade" size={22} /> {tr('Оценки', 'Бағалар', 'Grades')}</button>
          </div>
          {view === 'schedule' ? <Schedule go={go} /> : <Grades />}
          <button className="link center-block small" onClick={() => setLinked(me.id, false)}>{tr('Отключить Bilimland', 'Bilimland-ты ажырату', 'Disconnect Bilimland')}</button>
        </>}
        <button className="row big-row" style={{ marginTop: 16 }} onClick={() => go('stories')}>
          <span className="row-av"><Icon name="route" size={36} /></span>
          <b style={{ flex: 1 }}>{tr('Что будет дальше', 'Не болады', 'What happens next')}</b>
          <Icon name="next" size={22} />
        </button>
      </div>
    </main>
  )
}

// Экран согласия: что Qalai получит из Bilimland. Пароль в Qalai не вводится.
function Consent({ onCancel, onAllow }) {
  const tr = useTr()
  return (
    <div className="sheet" onClick={onCancel}>
      <div className="sheet-body" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <h2>{tr('Qalai просит доступ к Bilimland', 'Qalai Bilimland деректеріне рұқсат сұрайды', 'Qalai asks for access to Bilimland')}</h2>
        <p className="consent-lead">{tr('Qalai сможет видеть:', 'Qalai мыналарды көре алады:', 'Qalai will be able to see:')}</p>
        <div className="list">
          <div className="row static"><Icon name="calendar" size={28} /><span>{tr('Расписание уроков твоего класса', 'Сыныбыңның сабақ кестесін', 'Your class timetable')}</span></div>
          <div className="row static"><Icon name="grade" size={28} /><span>{tr('Твои оценки', 'Бағаларыңды', 'Your grades')}</span></div>
        </div>
        <div className="row static consent-safe"><Icon name="lock" size={28} /><span>{tr('Qalai только смотрит и ничего не меняет. Твой пароль от Bilimland он не видит.', 'Qalai тек қарайды, ештеңені өзгертпейді. Bilimland құпиясөзіңді көрмейді.', 'Qalai only looks and changes nothing. It never sees your Bilimland password.')}</span></div>
        <p className="muted small"><Icon name="info" size={20} /> {tr('Демо: данные тестовые. Настоящий вход появится после договора с Bilimland.', 'Демо: бұл сынақ деректері. Нақты кіру Bilimland-пен келісім жасалған соң қосылады.', 'Demo: test data. Real sign-in comes after an agreement with Bilimland.')}</p>
        <div className="actions">
          <button className="btn" onClick={onCancel}>{tr('Отмена', 'Болдырмау', 'Cancel')}</button>
          <button className="btn primary" onClick={onAllow}><Icon name="check" size={22} /> {tr('Разрешить', 'Рұқсат беру', 'Allow')}</button>
        </div>
      </div>
    </div>
  )
}

function Schedule({ go }) {
  const { lang } = useApp()
  const tr = useTr()
  const [day, setDay] = useState(schoolDay())
  const today = new Date().getDay() - 1
  const cur = day === today ? lessonNow() : null
  return <>
    <div className="chips days">
      {DAY_NAMES[lang].map((d, i) => <button key={i} className={'chip' + (day === i ? ' on' : '')} onClick={() => setDay(i)} aria-pressed={day === i}>{d}{i === today && <i className="today-dot" />}</button>)}
    </div>
    <Appear className="list" key={day} stagger={0.04}>
      {WEEK[day].map(([s, room], i) => {
        const sub = SUBJECTS[s]
        const mark = cur?.i === i ? cur.state : null
        return <div key={i} className={'lesson' + (mark ? ' lesson-' + mark : '')}>
          <span className="lesson-n">{i + 1}</span>
          <span className="lesson-time">{BELLS[i]}</span>
          <Icon name={sub.icon} size={28} />
          <span className="lesson-name"><b>{tr(sub)}</b><br /><small className="muted">{tr('каб.', 'каб.', 'room')} {room}</small></span>
          {mark && <span className="tag">{mark === 'now' ? tr('Сейчас', 'Қазір', 'Now') : tr('Дальше', 'Келесі', 'Next')}</span>}
          {s === 'lib' && <button className="icon-btn" onClick={() => go('library')} aria-label={tr('Библиотека', 'Кітапхана', 'Library')}><Icon name="library" size={24} /></button>}
        </div>
      })}
    </Appear>
  </>
}

function Grades() {
  const { me, lang } = useApp()
  const tr = useTr()
  const list = gradesFor(me.id)
  const fmt = ts => new Date(ts).toLocaleDateString(tr('ru-RU', 'kk-KZ', 'en-GB'), { day: 'numeric', month: 'short' })
  return <Fade>
    <div className="list">
      {list.map(g => (
        <div key={g.subject} className="grade-row">
          <Icon name={SUBJECTS[g.subject].icon} size={28} />
          <span className="lesson-name"><b>{tr(SUBJECTS[g.subject])}</b><br />
            <span className="marks">{g.marks.map((m, i) => <i key={i} className={'mark m' + m.v} title={fmt(m.ts)}>{m.v}</i>)}</span>
          </span>
          <span className="avg"><small className="muted">{tr('средняя', 'орташа', 'average')}</small><b>{g.avg.toLocaleString(lang === 'en' ? 'en' : 'ru')}</b></span>
        </div>
      ))}
    </div>
    <p className="muted small center"><Icon name="info" size={20} /> {tr('Оценки по 5-балльной шкале, тестовые данные.', 'Бағалар 5 балдық жүйемен, сынақ деректері.', 'Grades on a 5-point scale, test data.')}</p>
  </Fade>
}
