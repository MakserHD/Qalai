import { useState } from 'react'
import { useApp, useTr, TopBar, StepBar } from '../lib/ui'
import { HELP_REASONS } from '../lib/content'
import { addEvent, trustedAdults, userById } from '../lib/store'
import { Breath } from './Emotions'
import { Fade } from '../components/motion'
import Icon, { Avatar } from '../components/Icon'

// Тихий сигнал доверенному взрослому: без звонка и без слов
export default function Help({ onBack }) {
  const { me, db } = useApp()
  const tr = useTr()
  const adults = trustedAdults(db, me.id)
  const [to, setTo] = useState(adults[0]?.id)
  const [reason, setReason] = useState(null)
  const [sentId, setSentId] = useState(null)
  const sent = db.events.find(e => e.id === sentId)

  if (sent) {
    const who = userById(db, sent.ackBy || sent.to)
    return (
      <main>
        <TopBar title={tr('Сигнал отправлен', 'Белгі жіберілді', 'Signal sent')} onBack={onBack} />
        <div className="pad center">
          {sent.status === 'new'
            ? <p className="lead"><Avatar user={who} size={34} /> {who.name} {tr('получит сигнал. Ты не один. Давай пока подышим.', 'белгіні алады. Сен жалғыз емессің. Әзірге тыныс алайық.', 'will get your signal. You are not alone. Let’s breathe for now.')}</p>
            : <Fade><p className="lead good"><Icon name="check" size={22} /> {who.name} {sent.ackKind === 'write' ? tr('написал(а) тебе:', 'саған жазды:', 'wrote to you:') : tr('уже идёт к тебе!', 'саған келе жатыр!', 'is already coming to you!')}</p></Fade>}
          {sent.reply && <div className="bubble">{sent.reply}</div>}
          <Breath />
          <button className="btn primary" onClick={onBack}>{tr('Готово', 'Дайын', 'Done')}</button>
        </div>
      </main>
    )
  }

  return (
    <main>
      <TopBar title={tr('Позвать взрослого', 'Ересекті шақыру', 'Call an adult')} onBack={onBack} />
      <div className="pad">
        <StepBar n={reason ? 2 : 1} steps={[tr('Что случилось', 'Не болды', 'What happened'), tr('Кому', 'Кімге', 'To whom'), tr('Отправить', 'Жіберу', 'Send')]} />
        <h2>{tr('Что случилось?', 'Не болды?', 'What happened?')}</h2>
        <div className="grid2">
          {HELP_REASONS.map(r => <button key={r.id} className={'big small' + (reason === r.id ? ' active' : '')} onClick={() => setReason(reason === r.id ? null : r.id)}><span className="big-emoji"><Icon name={r.emoji} size={40} /></span><span className="big-label">{tr(r)}</span></button>)}
        </div>
        <h2>{tr('Кому?', 'Кімге?', 'To whom?')}</h2>
        <div className="list">
          {adults.map(a => <button key={a.id} className={'row' + (to === a.id ? ' on' : '')} onClick={() => setTo(a.id)}><span className="row-av"><Avatar user={a} /></span><b>{a.name}</b>{to === a.id && <span className="check"><Icon name="check" size={26} /></span>}</button>)}
        </div>
        <button className="btn primary block xl" onClick={() => setSentId(addEvent({ type: 'help', from: me.id, to, payload: { reason } }).id)}>
          <Icon name="helpHands" size={22} /> {tr('Отправить тихий сигнал', 'Тыныш белгі жіберу', 'Send a quiet signal')}
        </button>
      </div>
    </main>
  )
}
