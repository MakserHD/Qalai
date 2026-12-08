import { useState } from 'react'
import { useApp, useTr, TopBar } from '../lib/ui'
import { PHRASES, PHRASE_CATS } from '../lib/content'
import { addEvent, bumpPhrase, addCustomPhrase } from '../lib/store'
import { sortByUsage } from '../lib/insights'
import { Appear } from '../components/motion'
import Icon, { Avatar } from '../components/Icon'

export default function Phrases({ onBack, go, top }) {
  const { me, db, show, say, lang } = useApp()
  const tr = useTr()
  const [cat, setCat] = useState('top')
  const [adding, setAdding] = useState(false)
  const [newText, setNewText] = useState('')
  const usage = db.usage[me.id] || {}
  const all = [...PHRASES, ...db.customPhrases.filter(p => p.owner === me.id)]
  const list = cat === 'top' ? sortByUsage(all, usage).slice(0, 8) : all.filter(p => p.cat === cat)

  const use = p => {
    const text = p[lang] || p.ru
    say(text)
    bumpPhrase(me.id, p.id)
    addEvent({ type: 'phrase', from: me.id, status: 'seen', payload: { phraseId: p.id, text: p.ru } })
    show({ emoji: p.emoji, text })
  }

  return (
    <main>
      <TopBar title={tr('Сказать за меня', 'Мен үшін айт', 'Say it for me')} onBack={onBack} />
      {top}
      <div className="chips pad-x scroll-x">
        <button className={'chip' + (cat === 'top' ? ' on' : '')} onClick={() => setCat('top')}><Icon name="fire" size={22} /> {tr('Частые', 'Жиі', 'Frequent')}</button>
        {PHRASE_CATS.map(c => <button key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}><Icon name={c.emoji} size={22} /> {tr(c)}</button>)}
      </div>
      <div className="pad-x">
        <button className="row lib-entry" onClick={() => go('library')}>
          <Icon name="library" size={34} />
          <span style={{ flex: 1 }}><b>{tr('Попросить книгу', 'Кітап сұрау', 'Ask for a book')}</b></span>
          <Icon name="next" size={22} />
        </button>
      </div>
      <Appear className="pad grid2" key={cat} stagger={0.03}>
        {list.map(p => (
          <button key={p.id} className="phrase" onClick={() => use(p)}>
            <span className="phrase-emoji"><Icon name={p.emoji} size={52} /></span>
            <span>{p[lang] || p.ru}</span>
          </button>
        ))}
        {cat === 'mine' && <button className="phrase add" onClick={() => setAdding(true)}><span className="phrase-emoji"><Icon name="plus" size={44} /></span>{tr('Моя фраза', 'Өз сөзім', 'My phrase')}</button>}
      </Appear>
      {adding && <div className="sheet" onClick={() => setAdding(false)}>
        <div className="sheet-body" onClick={e => e.stopPropagation()}>
          <h2>{tr('Новая карточка', 'Жаңа карточка', 'New card')}</h2>
          <input className="input" value={newText} onChange={e => setNewText(e.target.value)} maxLength={60} autoFocus placeholder={tr('Например: Можно я сяду у окна?', 'Мысалы: Терезе жанына отырсам бола ма?', 'For example: May I sit by the window?')} />
          <button className="btn primary block" disabled={!newText.trim()} onClick={() => { addCustomPhrase(me.id, newText.trim()); setNewText(''); setAdding(false) }}><Icon name="check" size={22} /> {tr('Добавить', 'Қосу', 'Add')}</button>
        </div>
      </div>}
    </main>
  )
}
