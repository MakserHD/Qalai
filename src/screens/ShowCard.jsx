import { useState } from 'react'
import { useApp, useTr } from '../lib/ui'
import Icon, { Avatar } from '../components/Icon'

// Полноэкранная карточка «показать взрослому»: крупно, контрастно, можно перевернуть к собеседнику
export default function ShowCard({ card, onClose }) {
  const { say } = useApp()
  const tr = useTr()
  const [flip, setFlip] = useState(false)
  return (
    <div className="showcard" role="dialog" aria-modal="true">
      <div className={'showcard-body' + (flip ? ' flip' : '')} onClick={() => setFlip(f => !f)}>
        {card.emoji && <div className="show-emoji"><Icon name={card.emoji} size={150} /></div>}
        {card.image && <img src={card.image} alt="" className="show-img" />}
        {card.text && <div className="show-text">{card.text}</div>}
        {card.sub && <div className="show-sub">{card.sub}</div>}
      </div>
      <div className="showcard-bar">
        <button onClick={() => setFlip(f => !f)}><Icon name="flip" size={22} /> {tr('Перевернуть', 'Аудару', 'Flip')}</button>
        {card.text && <button onClick={() => say(card.text)}><Icon name="speaker" size={22} /> {tr('Озвучить', 'Дауыстау', 'Speak')}</button>}
        <button className="primary" onClick={onClose}><Icon name="check" size={22} /> {tr('Готово', 'Дайын', 'Done')}</button>
      </div>
    </div>
  )
}
