import { useState } from 'react'
import { useApp, useTr, TopBar, timeAgo } from '../lib/ui'
import { userById } from '../lib/store'
import {
  QUEST_TEMPLATES, QUEST_FEELINGS, questKids, questsFrom, questTitle, questIcon, stepText,
  giveQuest, confirmQuest, notYet, removeQuest,
} from '../lib/quests'
import { DUE } from './Quests'
import Icon, { Avatar } from '../components/Icon'

// Карточка на главной у родителя и учителя: что ждёт подтверждения + «Дать квест»
export function QuestsCard({ open }) {
  const { db, me, lang } = useApp()
  const tr = useTr()
  const mine = questsFrom(db, me.id)
  const waiting = mine.filter(q => q.status === 'done').sort((a, b) => b.doneTs - a.doneTs)
  const active = mine.filter(q => q.status === 'active').length
  return (
    <div className="card quests-card">
      <h2 className="row-between"><span className="title-av"><Icon name="star" size={28} /> {tr('Квесты', 'Квесттер', 'Quests')}</span>
        <button className="link" onClick={() => open('list')}>{tr('Все', 'Барлығы', 'All')}</button></h2>
      {waiting.length > 0 && <p className="muted small">{tr('Выполнено, ждёт вашей проверки:', 'Орындалды, тексеруіңізді күтуде:', 'Done, waiting for your check:')}</p>}
      <div className="list">
        {waiting.map(q => {
          const c = userById(db, q.to); const f = QUEST_FEELINGS.find(x => x.id === q.feeling)
          return <div key={q.id} className="row static quest-wait">
            <Avatar user={c} size={40} />
            <span className="qw-text"><b>{c?.name}: {questTitle(q, tr)}</b><br />
              <small className="muted">{timeAgo(q.doneTs, lang)}{f ? ' · ' + tr('как прошло', 'қалай өтті', 'how it went') + ': ' + tr(f).toLowerCase() : ''}</small></span>
            {f && <Icon name={f.icon} size={30} title={tr(f)} />}
            <div className="quest-actions">
              <button className="btn primary" onClick={() => confirmQuest(q.id)}><Icon name="check" size={20} /> {tr('Подтвердить', 'Растау', 'Confirm')}</button>
              <button className="btn" onClick={() => notYet(q.id)}>{tr('Ещё не всё', 'Әлі емес', 'Not yet')}</button>
            </div>
          </div>
        })}
      </div>
      <p className="muted small">{tr(`В работе: ${active}`, `Орындалуда: ${active}`, `In progress: ${active}`)}</p>
      <button className="btn primary block" onClick={() => open('give')}><Icon name="plus" size={22} /> {tr('Дать квест', 'Квест беру', 'Give a quest')}</button>
    </div>
  )
}

// Дать квест: кому, что (готовое или своё), шаги, срок
export function GiveQuest({ onBack, onSent }) {
  const { db, me } = useApp()
  const tr = useTr()
  const kids = questKids(db, me)
  const [to, setTo] = useState(kids.length === 1 ? [kids[0].id] : [])
  const [tpl, setTpl] = useState(null)       // id готового квеста или 'own'
  const [text, setText] = useState('')
  const [steps, setSteps] = useState(['', '', ''])
  const [due, setDue] = useState('week')
  const t = QUEST_TEMPLATES.find(x => x.id === tpl)
  const all = kids.length > 1 && to.length === kids.length
  const ready = to.length > 0 && (t || (tpl === 'own' && text.trim()))
  const toggle = id => setTo(to.includes(id) ? to.filter(x => x !== id) : [...to, id])
  const send = () => {
    giveQuest({ from: me.id, to, tpl: t ? t.id : null, text: text.trim(), steps: t ? t.steps : steps.map(s => s.trim()).filter(Boolean), due: due === 'none' ? null : due })
    onSent(to.map(id => userById(db, id)?.name).join(', '))
  }
  return (
    <main>
      <TopBar title={tr('Дать квест', 'Квест беру', 'Give a quest')} onBack={onBack} />
      <div className="pad give-quest">
        <h2>{tr('Кому', 'Кімге', 'To whom')}</h2>
        <div className="chips">
          {kids.length > 1 && <button className={'chip' + (all ? ' on' : '')} aria-pressed={all} onClick={() => setTo(all ? [] : kids.map(k => k.id))}>
            <Icon name="group" size={22} /> {tr(`Весь класс ${me.cls || ''}`, `Бүкіл сынып ${me.cls || ''}`, `Whole class ${me.cls || ''}`)}</button>}
          {kids.map(k => <button key={k.id} className={'chip' + (to.includes(k.id) ? ' on' : '')} aria-pressed={to.includes(k.id)} onClick={() => toggle(k.id)}>
            <Avatar user={k} size={26} /> {k.name}{to.includes(k.id) && <Icon name="check" size={18} />}</button>)}
        </div>

        <h2>{tr('Что сделать', 'Не істеу керек', 'What to do')}</h2>
        <div className="grid2 quest-tpls" role="radiogroup" aria-label={tr('Что сделать', 'Не істеу керек', 'What to do')}>
          {QUEST_TEMPLATES.map(x => (
            <button key={x.id} role="radio" aria-checked={tpl === x.id} className={'big small' + (tpl === x.id ? ' active' : '')} onClick={() => setTpl(x.id)}>
              <span className="big-emoji"><Icon name={x.icon} size={40} /></span><span className="big-label">{tr(x)}</span>
            </button>
          ))}
          <button role="radio" aria-checked={tpl === 'own'} className={'big small' + (tpl === 'own' ? ' active' : '')} onClick={() => setTpl('own')}>
            <span className="big-emoji"><Icon name="pencil" size={40} /></span><span className="big-label">{tr('Своё задание', 'Өз тапсырмаңыз', 'Your own task')}</span>
          </button>
        </div>

        {t && t.steps.length > 0 && <div className="card quest-preview">
          <small className="muted">{tr('Шаги для ребёнка', 'Балаға арналған қадамдар', 'Steps for the child')}</small>
          <ol>{t.steps.map((s, i) => <li key={i}>{stepText(s, tr)}</li>)}</ol>
        </div>}
        {tpl === 'own' && <div className="card quest-own">
          <label className="field"><span>{tr('Задание', 'Тапсырма', 'Task')}</span>
            <input className="input" value={text} onChange={e => setText(e.target.value)} maxLength={80} placeholder={tr('Например: сходить на шахматы', 'Мысалы: шахматқа бару', 'For example: go to chess club')} /></label>
          <span className="muted small">{tr('Маленькие шаги (можно не заполнять)', 'Кішкентай қадамдар (міндетті емес)', 'Small steps (optional)')}</span>
          {steps.map((s, i) => <input key={i} className="input" value={s} maxLength={60} aria-label={tr(`Шаг ${i + 1}`, `${i + 1}-қадам`, `Step ${i + 1}`)}
            placeholder={tr(`Шаг ${i + 1}`, `${i + 1}-қадам`, `Step ${i + 1}`)} onChange={e => setSteps(steps.map((x, j) => j === i ? e.target.value : x))} />)}
        </div>}

        <h2>{tr('Когда', 'Қашан', 'When')}</h2>
        <div className="seg wide">
          {[['today', tr(DUE.today)], ['week', tr(DUE.week)], ['none', tr('Без срока', 'Мерзімсіз', 'No deadline')]].map(([v, l]) =>
            <button key={v} className={due === v ? 'on' : ''} aria-pressed={due === v} onClick={() => setDue(v)}>{l}</button>)}
        </div>
        <p className="muted small"><Icon name="info" size={20} /> {tr('Ребёнок отметит выполнение сам, без слов. Звёзды видит только он и его взрослые, без рейтингов.', 'Бала орындағанын өзі, сөзсіз белгілейді. Жұлдыздарды тек өзі мен ересектері көреді, рейтингсіз.', 'The child marks it done without words. Only the child and their adults see the stars, no rankings.')}</p>
        <button className="btn primary block xl" disabled={!ready} onClick={send}><Icon name="send" size={24} /> {tr('Дать квест', 'Квест беру', 'Give a quest')}</button>
      </div>
    </main>
  )
}

// Все мои квесты: по заданиям, у каждого ребёнка свой статус (значок + слово, не только цвет)
export function QuestList({ onBack, onGive }) {
  const { db, me, lang } = useApp()
  const tr = useTr()
  const mine = questsFrom(db, me.id).sort((a, b) => b.ts - a.ts)
  const batches = [...new Set(mine.map(q => q.batch))].map(b => mine.filter(q => q.batch === b))
  const ST = {
    active: ['hourglass', tr('делает', 'орындауда', 'doing')],
    done: ['check', tr('ждёт проверки', 'тексеруді күтуде', 'to check')],
    confirmed: ['star', tr('готово', 'дайын', 'done')],
  }
  return (
    <main>
      <TopBar title={tr('Мои квесты', 'Менің квесттерім', 'My quests')} onBack={onBack} />
      <div className="pad">
        <button className="btn primary block" onClick={onGive}><Icon name="plus" size={22} /> {tr('Дать квест', 'Квест беру', 'Give a quest')}</button>
        {!batches.length && <p className="muted center">{tr('Пока нет квестов', 'Әзірге квест жоқ', 'No quests yet')}</p>}
        <div className="list" style={{ marginTop: 16 }}>
          {batches.map(qs => {
            const q = qs[0]
            return <div key={q.batch} className="card quest-batch">
              <div className="quest-head">
                <span className="quest-ic"><Icon name={questIcon(q)} size={34} /></span>
                <div className="quest-title"><b>{questTitle(q, tr)}</b>
                  <small className="muted">{timeAgo(q.ts, lang)}{q.due ? ' · ' + tr(DUE[q.due]).toLowerCase() : ''}</small></div>
              </div>
              <ul className="quest-kids">
                {qs.map(x => { const c = userById(db, x.to); const [ic, word] = ST[x.status]; return <li key={x.id} className={'st-' + x.status}>
                  <Avatar user={c} size={28} /> <span className="qk-name">{c?.name}</span>
                  <span className="quest-st"><Icon name={ic} size={18} /> {word}</span>
                  {x.status === 'done' && <button className="link" onClick={() => confirmQuest(x.id)}>{tr('подтвердить', 'растау', 'confirm')}</button>}
                  {x.status === 'active' && <button className="link muted" onClick={() => removeQuest(x.id)}>{tr('убрать', 'алып тастау', 'remove')}</button>}
                </li> })}
              </ul>
            </div>
          })}
        </div>
      </div>
    </main>
  )
}
