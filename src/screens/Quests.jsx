import { useEffect, useState } from 'react'
import { useApp, useTr, TopBar, timeAgo } from '../lib/ui'
import { userById } from '../lib/store'
import { QUEST_FEELINGS, questsFor, questTitle, questIcon, stepText, starsOf, markSeen, toggleStep, markDone } from '../lib/quests'
import { Fade } from '../components/motion'
import Icon, { Avatar } from '../components/Icon'

export const DUE = {
  today: { ru: 'Сегодня', kk: 'Бүгін', en: 'Today' },
  week: { ru: 'На этой неделе', kk: 'Осы аптада', en: 'This week' },
}

// Квесты ребёнка: задания от взрослых. Всё можно сделать без слов: отметить шаги, нажать «Я сделал(а)», выбрать лицо.
export default function Quests({ onBack }) {
  const { db, me } = useApp()
  const tr = useTr()
  const [finishing, setFinishing] = useState(null)   // квест, для которого спрашиваем «Как прошло?»
  const [sentTo, setSentTo] = useState(null)
  const all = questsFor(db, me.id).slice().sort((a, b) => b.ts - a.ts)
  const active = all.filter(q => q.status === 'active')
  const waiting = all.filter(q => q.status === 'done')
  const done = all.filter(q => q.status === 'confirmed')
  const stars = starsOf(db, me.id)
  // открыл экран — новые квесты больше не «новые»
  useEffect(() => { if (all.some(q => !q.seen)) markSeen(me.id) }, [])

  return (
    <main>
      <TopBar title={tr('Квесты', 'Квесттер', 'Quests')} onBack={onBack} />
      <div className="pad">
        <div className="quest-stars" aria-label={tr(`Звёзд: ${stars}`, `Жұлдыз: ${stars}`, `Stars: ${stars}`)}>
          <Icon name="star" size={34} /> <b>{stars}</b>
          <small className="muted">{tr('Звёзды за выполненные квесты. Их видишь ты и твои взрослые.', 'Орындалған квесттер үшін жұлдыздар. Оны сен және сенің ересектерің көреді.', 'Stars for finished quests. Only you and your adults see them.')}</small>
        </div>
        {sentTo && <Fade><p className="note note-good"><Icon name="check" size={28} /> <b>{tr(`Отправлено. ${sentTo} посмотрит.`, `Жіберілді. ${sentTo} қарайды.`, `Sent. ${sentTo} will check it.`)}</b></p></Fade>}

        <h2>{tr('Сейчас', 'Қазір', 'Now')}</h2>
        {!active.length && <p className="muted quest-empty"><Icon name="sprout" size={32} /> {tr('Новых квестов нет', 'Жаңа квест жоқ', 'No new quests')}</p>}
        <div className="list">
          {active.map(q => <QuestCard key={q.id} q={q} onDone={() => setFinishing(q)} />)}
        </div>

        {waiting.length > 0 && <>
          <h2>{tr('Ждут проверки', 'Тексеруді күтуде', 'Waiting for a check')}</h2>
          <div className="list">
            {waiting.map(q => <QuestRow key={q.id} q={q} status="waiting" />)}
          </div>
        </>}
        {done.length > 0 && <>
          <h2>{tr('Выполнено', 'Орындалды', 'Done')}</h2>
          <div className="list">
            {done.slice(0, 5).map(q => <QuestRow key={q.id} q={q} status="done" />)}
          </div>
        </>}
      </div>
      {finishing && <HowWasIt q={finishing} onClose={() => setFinishing(null)} onPick={f => {
        markDone(finishing.id, f)
        setSentTo(userById(db, finishing.from)?.name)
        setFinishing(null)
        window.scrollTo(0, 0)
      }} />}
    </main>
  )
}

function QuestCard({ q, onDone }) {
  const { db, lang, say } = useApp()
  const tr = useTr()
  const from = userById(db, q.from)
  const title = questTitle(q, tr)
  const steps = q.steps.map(s => stepText(s, tr))
  return (
    <div className="card quest-card">
      <div className="quest-head">
        <span className="quest-ic"><Icon name={questIcon(q)} size={40} /></span>
        <div className="quest-title">
          <b>{title}</b>
          <small className="muted"><Avatar user={from} size={22} /> {from?.name} · {timeAgo(q.ts, lang)}</small>
        </div>
        <button className="icon-btn" onClick={() => say([title, ...steps].join('. '))} aria-label={tr('Прочитать вслух', 'Дауыстап оқу', 'Read aloud')}><Icon name="speaker" size={26} /></button>
      </div>
      {(q.due || q.notYet) && <div className="quest-tags">
        {q.due && <span className="quest-tag"><Icon name="calendar" size={18} /> {tr(DUE[q.due])}</span>}
        {q.notYet && <span className="quest-tag"><Icon name="repeat" size={18} /> {tr('Попробуй ещё раз', 'Тағы байқап көр', 'Try once more')}</span>}
      </div>}
      {steps.length > 0 && <ol className="quest-steps">
        {steps.map((s, i) => (
          <li key={i}>
            <button className={'quest-step' + (q.stepsDone[i] ? ' on' : '')} role="checkbox" aria-checked={!!q.stepsDone[i]} onClick={() => toggleStep(q.id, i)}>
              <span className="quest-box">{q.stepsDone[i] ? <Icon name="check" size={20} /> : i + 1}</span>
              <span>{s}</span>
            </button>
          </li>
        ))}
      </ol>}
      <button className="btn primary block" onClick={onDone}><Icon name="check" size={24} /> {tr('Я сделал(а)!', 'Мен орындадым!', 'I did it!')}</button>
    </div>
  )
}

function QuestRow({ q, status }) {
  const { db, lang } = useApp()
  const tr = useTr()
  const from = userById(db, q.from)
  const f = QUEST_FEELINGS.find(x => x.id === q.feeling)
  return (
    <div className="row static quest-row">
      <Icon name={questIcon(q)} size={32} />
      <span>
        <b>{questTitle(q, tr)}</b><br />
        <small className="muted">{status === 'waiting'
          ? tr(`${from?.name} посмотрит`, `${from?.name} қарайды`, `${from?.name} will check`)
          : tr(`${from?.name} подтвердил(а)`, `${from?.name} растады`, `${from?.name} confirmed`) + ' · ' + timeAgo(q.confirmTs, lang)}</small>
      </span>
      {f && <Icon name={f.icon} size={30} title={tr(f)} />}
      <span className={'quest-status ' + status}>
        <Icon name={status === 'waiting' ? 'hourglass' : 'star'} size={22} />
        <small>{status === 'waiting' ? tr('Ждёт', 'Күтуде', 'Waiting') : '+1'}</small>
      </span>
    </div>
  )
}

// «Как прошло?» — три лица или «Пропустить»
function HowWasIt({ q, onClose, onPick }) {
  const tr = useTr()
  return (
    <div className="sheet" data-lenis-prevent onClick={onClose}>
      <div className="sheet-body" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={tr('Как прошло?', 'Қалай өтті?', 'How did it go?')}>
        <h2>{tr('Как прошло?', 'Қалай өтті?', 'How did it go?')}</h2>
        <p className="muted">{questTitle(q, tr)}</p>
        <div className="quest-feel">
          {QUEST_FEELINGS.map(f => (
            <button key={f.id} className="big small" onClick={() => onPick(f.id)}>
              <span className="big-emoji"><Icon name={f.icon} size={56} /></span><span className="big-label">{tr(f)}</span>
            </button>
          ))}
        </div>
        <button className="btn block" onClick={() => onPick(null)}>{tr('Пропустить', 'Өткізіп жіберу', 'Skip')}</button>
      </div>
    </div>
  )
}
