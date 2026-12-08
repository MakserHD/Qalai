import { createContext, useCallback, useContext, useState } from 'react'
import { useApp, useTr, TabBar, TabRootCtx, TopExtrasCtx } from '../lib/ui'
import Board from './Board'
import Phrases from './Phrases'
import Emotions from './Emotions'
import School from './School'
import Profile, { childNotes } from './Profile'
import Library from './Library'
import Stories from './Stories'
import Help from './Help'
import Social from './Social'
import Settings from './Settings'
import Quests from './Quests'
import { newQuests } from '../lib/quests'
import Icon from '../components/Icon'

// Вкладки внизу (как в Instagram). Первым открывается «Лист» — суть Qalai.
// «Переписки» — вкладка (раньше там было «Сказать»); фразы живут внутри «Чувств».
// «Позвать взрослого» — маленькая иконка в шапке каждой вкладки.
const TAB_IDS = ['board', 'social', 'emotions', 'school', 'profile']
const SCREENS = { board: Board, social: Social, emotions: Feel, school: School, profile: Profile, library: Library, stories: Stories, help: Help, settings: Settings, quests: Quests }

// Вкладка «Чувства»: сверху переключатель «Чувства / Сказать»
const FeelModeCtx = createContext(null)
function Feel(props) {
  const { mode, setMode } = useContext(FeelModeCtx)
  const tr = useTr()
  const sw = (
    <div className="pad-x feel-switch">
      <div className="seg wide" role="group">
        <button className={mode === 'feel' ? 'on' : ''} aria-pressed={mode === 'feel'} onClick={() => setMode('feel')}><Icon name="mood" size={26} /> {tr('Чувства', 'Сезім', 'Feelings')}</button>
        <button className={mode === 'say' ? 'on' : ''} aria-pressed={mode === 'say'} onClick={() => setMode('say')}><Icon name="say" size={26} /> {tr('Сказать', 'Айту', 'Say')}</button>
      </div>
    </div>
  )
  return mode === 'say' ? <Phrases {...props} top={sw} /> : <Emotions {...props} top={sw} />
}

export default function ChildHome() {
  const { me, db } = useApp()
  const tr = useTr()
  const [tab, setTab] = useState('board')
  // screen: экран поверх вкладки (библиотека, истории, помощь, люди); «Назад» возвращает во вкладку
  const [screen, setScreen] = useState(null)
  const [nonce, setNonce] = useState(0)
  const back = useCallback(() => setScreen(null), [])
  const resetRoot = useCallback(() => { setScreen(null); setNonce(n => n + 1) }, [])
  const [feelMode, setFeelMode] = useState('feel')
  const open = id => {
    if (id === 'phrases') { setFeelMode('say'); id = 'emotions' }
    if (TAB_IDS.includes(id)) { setTab(id); setScreen(null) } else setScreen(id)
    window.scrollTo(0, 0)
  }
  const notes = childNotes(db, me)
  const S = SCREENS[screen || tab]
  const extras = {
    left: <button className="icon-btn top-help" onClick={() => open('help')} aria-label={tr('Позвать взрослого', 'Ересекті шақыру', 'Call an adult')}><Icon name="helpHands" size={28} /></button>,
  }
  const tabs = [
    { id: 'board', icon: 'sheet', label: tr('Лист', 'Парақ', 'Sheet') },
    { id: 'social', icon: 'chat', label: tr('Переписки', 'Хаттар', 'Chats') },
    { id: 'emotions', icon: 'mood', label: tr('Чувства', 'Сезім', 'Feelings') },
    { id: 'school', icon: 'school', label: tr('Школа', 'Мектеп', 'School') },
    { id: 'profile', icon: 'user', label: tr('Профиль', 'Профиль', 'Profile'), badge: notes.length + newQuests(db, me.id).length },
  ]
  return (
    <div className="with-tabs">
      <FeelModeCtx.Provider value={{ mode: feelMode, setMode: setFeelMode }}>
      <TopExtrasCtx.Provider value={extras}>
        <TabRootCtx.Provider value={screen ? null : resetRoot}>
          <S key={(screen || tab) + nonce} onBack={screen ? back : resetRoot} go={open} />
        </TabRootCtx.Provider>
      </TopExtrasCtx.Provider>
      </FeelModeCtx.Provider>
      <TabBar tabs={tabs} active={tab} onChange={id => { setTab(id); setScreen(null); window.scrollTo(0, 0) }} />
    </div>
  )
}
