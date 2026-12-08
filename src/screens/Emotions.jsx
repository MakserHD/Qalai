import { useState } from 'react'
import { useApp, useTr, TopBar, weekdayShort, emoBg, StepBar } from '../lib/ui'
import { EMOTIONS, REASONS, INTENSITY } from '../lib/content'
import { addEvent } from '../lib/store'
import { Appear, BreathCircle, usePop } from '../components/motion'
import Icon, { Avatar } from '../components/Icon'

export default function Emotions({ onBack, go, top }) {
  const { me, show } = useApp()
  const tr = useTr()
  const [emo, setEmo] = useState(null)
  const [intensity, setIntensity] = useState(2)
  const [reason, setReason] = useState(null)
  const [done, setDone] = useState(false)
  const popRef = usePop(done)
  const e = EMOTIONS.find(x => x.id === emo)
  const hard = e && e.score < 0

  const save = () => {
    addEvent({ type: 'emotion', from: me.id, payload: { emotion: emo, intensity, reason } })
    setDone(true)
  }
  if (done) return (
    <main>
      <TopBar title={tr('Спасибо!', 'Рақмет!', 'Thank you!')} onBack={onBack} />
      <div className="pad center">
        <div className="huge" ref={popRef}><Icon name={e.emoji} size={110} /></div>
        <p className="lead">{hard ? tr('Спасибо, что рассказал. Так бывает. Хочешь подышать вместе?', 'Айтқаның үшін рақмет. Бұл болады. Бірге тыныс алайық па?', 'Thanks for telling me. It happens. Want to breathe together?')
          : tr('Здорово! Я запомнил.', 'Керемет! Есімде сақтадым.', 'Great! I’ll remember that.')}</p>
        {hard && <Breath />}
        <div className="stack">
          {hard && <button className="btn" onClick={() => go('help')}><Icon name="helpHands" size={22} /> {tr('Позвать взрослого', 'Ересекті шақыру', 'Call an adult')}</button>}
          <button className="btn" onClick={() => show({ emoji: e.emoji, text: tr(e) })}><Icon name="show" size={22} /> {tr('Показать', 'Көрсету', 'Show')}</button>
          <button className="btn primary" onClick={onBack}><Icon name="check" size={22} /> {tr('Готово', 'Дайын', 'Done')}</button>
        </div>
      </div>
    </main>
  )
  return (
    <main>
      <TopBar title={tr('Как ты сейчас?', 'Қазір қалайсың?', 'How are you now?')} onBack={onBack} />
      {top}
      <div className="pad">
        <StepBar n={!e ? 1 : hard && reason ? 3 : 2} steps={hard
          ? [tr('Чувство', 'Сезім', 'Feeling'), tr('Сила', 'Күші', 'How strong'), tr('Почему', 'Неге', 'Why'), tr('Сохранить', 'Сақтау', 'Save')]
          : [tr('Чувство', 'Сезім', 'Feeling'), tr('Сила', 'Күші', 'How strong'), tr('Сохранить', 'Сақтау', 'Save')]} />
        <Appear className="emo-grid">
          {EMOTIONS.map(x => (
            <button key={x.id} className={'emo' + (emo === x.id ? ' active' : '')} style={{ background: emoBg(x) }} onClick={() => setEmo(x.id)} aria-pressed={emo === x.id}>
              <span className="emo-face"><Icon name={x.emoji} size={78} /></span><span className="emo-name">{tr(x)}</span>
            </button>
          ))}
        </Appear>
        {e && <>
          <h2>{tr('Насколько сильно?', 'Қаншалықты?', 'How strong?')}</h2>
          <div className="seg wide">
            {INTENSITY.map(i => <button key={i.v} className={intensity === i.v ? 'on' : ''} onClick={() => setIntensity(i.v)}><span className="dots">{Array.from({ length: i.v }, (_, k) => <i key={k} />)}</span> {tr(i)}</button>)}
          </div>
          {hard && <>
            <h2>{tr('Из-за чего? (можно пропустить)', 'Неге? (өткізіп жіберуге болады)', 'Because of what? (you can skip)')}</h2>
            <div className="chips">
              {REASONS.map(r => <button key={r.id} className={'chip' + (reason === r.id ? ' on' : '')} onClick={() => setReason(reason === r.id ? null : r.id)}><Icon name={r.emoji} size={22} /> {tr(r)}</button>)}
            </div>
          </>}
          <button className="btn primary block" onClick={save}><Icon name="check" size={22} /> {tr('Сохранить', 'Сақтау', 'Save')}</button>
        </>}
        {!e && <MyWeek />}
      </div>
    </main>
  )
}

// Мой дневник: последняя отметка за каждый из 7 дней (видит только сам ребёнок и его взрослые)
function MyWeek() {
  const { db, me, lang } = useApp()
  const tr = useTr()
  const DAY = 86400000
  const days = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(Date.now() - (6 - k) * DAY)
    const list = db.events.filter(x => x.type === 'emotion' && x.from === me.id && new Date(x.ts).toDateString() === d.toDateString())
    return { d, e: list.length ? EMOTIONS.find(x => x.id === list[list.length - 1].payload.emotion) : null }
  })
  return <div className="card my-week">
    <h2>{tr('Мои отметки за неделю', 'Аптадағы белгілерім', 'My week')}</h2>
    <div className="week-row">
      {days.map(({ d, e }, i) => <div key={i} className="week-day">
        {e ? <span className="week-face" style={{ background: emoBg(e) }}><Icon name={e.emoji} size={30} /></span> : <span className="week-face empty" />}
        <small>{weekdayShort(d, lang)}</small>
      </div>)}
    </div>
  </div>
}

export function Breath() {
  const tr = useTr()
  return (
    <div className="breath" aria-label={tr('Дыхание', 'Тыныс', 'Breathing')}>
      <BreathCircle inhale={tr('Вдох', 'Дем ал', 'Breathe in')} exhale={tr('Выдох', 'Дем шығар', 'Breathe out')} />
      <p className="muted">{tr('Вдох, пока круг растёт. Выдох, пока уменьшается.', 'Шеңбер үлкейгенде дем ал, кішірейгенде дем шығар.', 'Breathe in while the circle grows. Breathe out while it shrinks.')}</p>
    </div>
  )
}
