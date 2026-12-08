import { useEffect, useRef, useState } from 'react'
import { useApp, useTr, TopBar } from '../lib/ui'
import { sendMessage, hideMessage, setGroupWrite } from '../lib/social'
import { userById } from '../lib/store'
import Icon, { Avatar } from '../components/Icon'

const QUICK = [
  { icon: 'yes', ru: 'Да', kk: 'Иә', en: 'Yes' }, { icon: 'no', ru: 'Нет', kk: 'Жоқ', en: 'No' }, { icon: 'wave', ru: 'Привет!', kk: 'Сәлем!', en: 'Hi!' },
  { icon: 'thanks', ru: 'Спасибо', kk: 'Рақмет', en: 'Thank you' }, { icon: 'question', ru: 'Не понял', kk: 'Түсінбедім', en: 'I don’t understand' },
]

export default function Chat({ chat, onBack }) {
  const { db, me } = useApp()
  const tr = useTr()
  const [text, setText] = useState('')
  const [warn, setWarn] = useState(false)
  const end = useRef(null)
  const msgs = db.messages.filter(m => m.chat === chat.id && (!m.hidden || me.role !== 'child'))
  const group = chat.kind === 'group' ? db.groups.find(g => g.id === chat.id) : null
  const isModerator = group && group.owner === me.id
  const readOnly = group && me.role === 'child' && !group.kidsCanWrite
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs.length])

  const send = t => {
    if (!t.trim()) return
    const ok = sendMessage(chat.id, me.id, t.trim())
    setWarn(!ok)
    if (ok) setText('')
  }
  return (
    <main className="chat">
      <TopBar title={<span className="title-av"><Avatar user={chat.avatarUser} size={32} /> {chat.title}</span>} onBack={onBack}
        right={isModerator && <button className="chip small" onClick={() => setGroupWrite(group.id, !group.kidsCanWrite)}><Icon name={group.kidsCanWrite ? 'unlock' : 'lock'} size={22} /></button>} />
      {group && <p className="muted small center">{tr('Группу ведёт', 'Топты жүргізеді', 'Led by')} {userById(db, group.owner).name} · {group.members.length} {tr('участников', 'қатысушы', 'members')}</p>}
      <div className="msgs" data-lenis-prevent>
        {msgs.map(m => {
          const u = userById(db, m.from)
          const mine = m.from === me.id
          return (
            <div key={m.id} className={'msg' + (mine ? ' mine' : '') + (m.hidden ? ' hidden' : '')}>
              {!mine && <span className="msg-av"><Avatar user={u} size={32} /></span>}
              <div className="msg-bubble">
                {!mine && group && <small className="muted">{u.name}</small>}
                <div>{m.text}</div>
                {m.hidden && <small>({tr('скрыто учителем', 'мұғалім жасырды', 'hidden by teacher')})</small>}
                {isModerator && !mine && !m.hidden && <button className="link small" onClick={() => hideMessage(m.id)}>{tr('скрыть', 'жасыру', 'hide')}</button>}
              </div>
            </div>
          )
        })}
        <div ref={end} />
      </div>
      {readOnly ? <p className="muted center pad"><Icon name="lock" size={22} /> {tr('Учитель пока закрыл сообщения в группе', 'Мұғалім топта жазуды уақытша жапты', 'The teacher has paused messages in this group')}</p> : <div className="composer">
        {warn && <div className="note note-info"><Icon name="sprout" size={22} /> {tr('Давай напишем это добрее. Такие слова здесь не отправляются.', 'Мейірімдірек жазайық. Мұндай сөздер жіберілмейді.', 'Let’s say it more kindly. Words like that are not sent here.')}</div>}
        <div className="chips">{QUICK.map(q => <button key={q.icon} className="chip" onClick={() => send(tr(q))}><Icon name={q.icon} size={22} /> {tr(q)}</button>)}</div>
        <div className="composer-row">
          <input className="input" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send(text)} placeholder={tr('Сообщение…', 'Хабарлама…', 'Message…')} maxLength={500} />
          <button className="btn primary" onClick={() => send(text)} aria-label={tr('Отправить', 'Жіберу', 'Send')}><Icon name="send" size={24} /></button>
        </div>
      </div>}
    </main>
  )
}
