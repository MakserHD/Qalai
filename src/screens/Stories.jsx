import { useState } from 'react'
import { useApp, useTr, TopBar } from '../lib/ui'
import { STORIES } from '../lib/content'
import { addEvent } from '../lib/store'
import { Fade } from '../components/motion'
import Icon, { Avatar } from '../components/Icon'

// Пошаговые истории: подготовка к новой или трудной ситуации
export default function Stories({ onBack }) {
  const { me, say } = useApp()
  const tr = useTr()
  const [story, setStory] = useState(null)
  const [i, setI] = useState(0)

  if (!story) return (
    <main>
      <TopBar title={tr('Что будет дальше', 'Не болады', 'What happens next')} onBack={onBack} />
      <div className="pad list">
        {STORIES.map(s => <button key={s.id} className="row big-row" onClick={() => { setStory(s); setI(0) }}><span className="row-av"><Icon name={s.emoji} size={40} /></span><b>{tr(s)}</b><small className="muted">{s.steps.length} {tr('шагов', 'қадам', 'steps')}</small></button>)}
      </div>
    </main>
  )
  const step = story.steps[i]
  const last = i === story.steps.length - 1
  return (
    <main>
      <TopBar title={tr(story)} onBack={() => setStory(null)} />
      <div className="pad center">
        <div className="progress"><div style={{ width: `${((i + 1) / story.steps.length) * 100}%` }} /></div>
        <Fade key={i}>
          <div className="huge"><Icon name={step.e} size={120} /></div>
          <p className="lead">{tr(step)}</p>
        </Fade>
        <button className="btn" onClick={() => say(tr(step))}><Icon name="speaker" size={22} /> {tr('Прочитать', 'Оқып беру', 'Read aloud')}</button>
        <div className="actions">
          <button className="btn" disabled={i === 0} onClick={() => setI(i - 1)}><Icon name="back" size={22} /> {tr('Назад', 'Артқа', 'Back')}</button>
          {last
            ? <button className="btn primary" onClick={() => { addEvent({ type: 'story', from: me.id, status: 'seen', payload: { story: story.id } }); setStory(null) }}><Icon name="star" size={22} /> {tr('Я готов!', 'Мен дайынмын!', 'I’m ready!')}</button>
            : <button className="btn primary" onClick={() => setI(i + 1)}>{tr('Дальше', 'Әрі қарай', 'Next')} <Icon name="next" size={22} /></button>}
        </div>
      </div>
    </main>
  )
}
