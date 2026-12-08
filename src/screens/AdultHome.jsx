import { useEffect, useState } from 'react'
import { useApp, useTr, TopBar, TabBar, timeAgo, weekdayShort, emoBg } from '../lib/ui'
import { ROLE_LABEL, HELP_REASONS, EMOTIONS, REASONS, GENRES, BOOKS } from '../lib/content'
import { setEventStatus, userById } from '../lib/store'
import { buildInsights } from '../lib/insights'
import { SUBJECTS, WEEK, BELLS, gradesFor, isLinked, lessonNow } from '../lib/school'
import { canApprove, setContact, chatsFor, dmId, sendMessage, createGroup } from '../lib/social'
import { LangSwitch } from './Login'
import Chat from './Chat'
import Settings from './Settings'
import { QuestsCard, GiveQuest, QuestList } from './AdultQuests'
import { canGiveQuests, questsFrom } from '../lib/quests'
import { Appear } from '../components/motion'
import Icon, { Avatar } from '../components/Icon'

// уровень наблюдения: не только цветом, но и значком
const OBS_ICON = { warn: 'warn', good: 'check', info: 'info' }

export default function AdultHome() {
  const { me, db, lang, setLang, logout, sound, quiet } = useApp()
  const tr = useTr()
  const [settings, setSettings] = useState(false)
  const [questView, setQuestView] = useState(null)   // null | 'give' | 'list'
  const [questSent, setQuestSent] = useState(null)
  const questWaiting = canGiveQuests(me) ? questsFrom(db, me.id).filter(q => q.status === 'done').length : 0
  const incoming = db.events.filter(e => e.to === me.id && e.status === 'new')
  const libNew = db.events.filter(e => e.type === 'library' && e.status === 'new').length
  const pendingContacts = db.contacts.filter(k => k.status === 'pending' && canApprove(db, me, k)).length
  const tabs = me.role === 'librarian'
    ? [{ id: 'home', icon: 'home', label: tr('Главная', 'Басты', 'Home') }, { id: 'lib', icon: 'library', label: tr('Очередь', 'Кезек', 'Queue'), badge: libNew }]
    : [{ id: 'home', icon: 'home', label: tr('Главная', 'Басты', 'Home'), badge: questWaiting },
       { id: 'signals', icon: 'bell', label: tr('Сигналы', 'Белгілер', 'Signals'), badge: incoming.length },
       { id: 'diary', icon: 'chart', label: tr('Дневник', 'Күнделік', 'Diary') },
       ...(me.role === 'teacher' || me.role === 'parent' ? [{ id: 'safety', icon: 'shield', label: tr('Контакты', 'Байланыстар', 'Contacts'), badge: pendingContacts }] : []),
       { id: 'chats', icon: 'chat', label: tr('Чаты', 'Чаттар', 'Chats') }]
  const [tab, setTab] = useState('home')
  const [diaryKid, setDiaryKid] = useState(null)
  const openKid = id => { setDiaryKid(id); setTab('diary'); window.scrollTo(0, 0) }

  // мягкое оповещение: звук + вибрация при новом сигнале (в спокойном режиме — без звука и вибрации, только счётчик)
  useEffect(() => {
    document.title = (incoming.length ? `(${incoming.length}) ` : '') + 'Qalai'
    if (!quiet && incoming.some(e => e.type === 'help')) { navigator.vibrate?.(200); if (sound) beep() }
  }, [incoming.length])

  if (settings) return <Settings onBack={() => setSettings(false)} />
  const openQuests = v => { setQuestView(v); setQuestSent(null); window.scrollTo(0, 0) }
  if (questView === 'give') return <GiveQuest onBack={() => openQuests(null)} onSent={names => { setQuestView(null); setTab('home'); setQuestSent(names); window.scrollTo(0, 0) }} />
  if (questView === 'list') return <QuestList onBack={() => openQuests(null)} onGive={() => openQuests('give')} />
  return (
    <main className="adult-main">
      <TopBar title={<span className="title-av"><Avatar user={me} size={34} /> {me.name}</span>} right={<>
        <button className="icon-btn" onClick={() => { setSettings(true); window.scrollTo(0, 0) }} aria-label={tr('Настройки', 'Баптаулар', 'Settings')}><Icon name="gear" size={26} /></button>
        <button className="icon-btn" onClick={logout} aria-label={tr('Выйти', 'Шығу', 'Log out')}><Icon name="exit" size={26} /></button>
      </>} />
      <div className="pad-x row-between"><small className="muted">{tr(ROLE_LABEL[me.role])}</small><LangSwitch lang={lang} setLang={setLang} /></div>
      <div className="pad">
        {tab === 'home' && questSent && <p className="note note-good" role="status"><Icon name="check" size={26} /> <b>{tr(`Квест отправлен: ${questSent}`, `Квест жіберілді: ${questSent}`, `Quest sent: ${questSent}`)}</b></p>}
        {tab === 'home' && <Appear key="home" stagger={0.06}><Overview go={setTab} openKid={openKid} incoming={incoming} libNew={libNew} pendingContacts={pendingContacts} openQuests={openQuests} /></Appear>}
        {tab === 'signals' && <Appear key="signals"><Signals /></Appear>}
        {tab === 'diary' && <Appear key="diary" stagger={0.08}><Diary cid={diaryKid} setCid={setDiaryKid} /></Appear>}
        {tab === 'safety' && <Safety />}
        {tab === 'chats' && <Chats />}
        {tab === 'lib' && <Appear key="lib"><LibQueue /></Appear>}
      </div>
      <TabBar tabs={tabs} active={tab} onChange={id => { setTab(id); window.scrollTo(0, 0) }} />
    </main>
  )
}

// Главное меню взрослого: что важно сейчас + быстрые переходы
function Overview({ go, openKid, incoming, libNew, pendingContacts, openQuests }) {
  const { db, me, lang } = useApp()
  const tr = useTr()
  if (me.role === 'librarian') {
    const today = new Date().toDateString()
    const done = db.events.filter(e => e.type === 'library' && e.status !== 'new' && new Date(e.statusTs || 0).toDateString() === today).length
    return <>
      <div className="grid2">
        <Stat icon="library" n={libNew} label={tr('Новые просьбы', 'Жаңа өтініштер', 'New requests')} onClick={() => go('lib')} accent={libNew > 0} />
        <Stat icon="check" n={done} label={tr('Выдано сегодня', 'Бүгін берілді', 'Given out today')} onClick={() => go('lib')} />
      </div>
      <p className="muted small center"><Icon name="bulb" size={20} /> {tr('Дети отправляют просьбы из приложения. Ответ приходит им на телефон.', 'Балалар өтінішті қосымшадан жібереді. Жауап телефонына келеді.', 'Kids send requests from the app. Your reply goes to their phone.')}</p>
    </>
  }
  const kids = myChildren(db, me)
  const watch = kids.map(k => ({ k, ins: buildInsights(db.events, k.id) })).filter(x => x.ins.notes.some(n => n.level === 'warn'))
  const helps = incoming.filter(e => e.type === 'help')
  return <>
    <div className="grid2">
      <Stat icon="bell" n={incoming.length} label={tr('Новые сигналы', 'Жаңа белгілер', 'New signals')} onClick={() => go('signals')} accent={helps.length > 0} />
      <Stat icon="chart" n={watch.length} label={tr('Нужно внимание', 'Назар керек', 'Need attention')} onClick={() => go('diary')} />
      {(me.role === 'teacher' || me.role === 'parent') && <Stat icon="shield" n={pendingContacts} label={tr('Запросы в друзья', 'Достық сұраныстары', 'Friend requests')} onClick={() => go('safety')} />}
      <Stat icon="chat" n={kids.length} label={tr('Мои дети', 'Менің балаларым', 'My kids')} onClick={() => go('chats')} />
    </div>
    {me.role === 'parent' ? kids.map(k => <ChildToday key={k.id} child={k} openKid={openKid} />) : <ClassToday kids={kids} openKid={openKid} />}
    {canGiveQuests(me) && <QuestsCard open={openQuests} />}
    {(helps.length > 0 || watch.length > 0) && <h2>{tr('Сейчас важно', 'Қазір маңызды', 'Important now')}</h2>}
    <div className="list">
      {helps.map(e => {
        const c = userById(db, e.from); const r = HELP_REASONS.find(x => x.id === e.payload.reason)
        return <button key={e.id} className="row card-alert" onClick={() => go('signals')}>
          <Avatar user={c} size={40} />
          <span style={{ flex: 1 }}><b>{c.name} {tr('просит помощи', 'көмек сұрайды', 'asks for help')}</b><br /><small className="muted">{r ? tr(r) : ''} · {timeAgo(e.ts, lang)}</small></span>
          <Icon name="next" size={22} />
        </button>
      })}
      {watch.map(({ k, ins }) => (
        <button key={k.id} className="row" onClick={() => go('diary')}>
          <Avatar user={k} size={40} />
          <span style={{ flex: 1 }}><b>{k.name}</b><br /><small className="muted">{ins.hardStreak >= 3 ? tr(`${ins.hardStreak} дня подряд трудные эмоции`, `${ins.hardStreak} күн қатарынан ауыр эмоциялар`, `Hard emotions ${ins.hardStreak} days in a row`) : tr('Настроение снижается', 'Көңіл-күй төмендеп барады', 'Mood is going down')}</small></span>
          <Icon name="next" size={22} />
        </button>
      ))}
    </div>
    {!helps.length && !watch.length && <p className="muted center"><Icon name="sprout" size={40} /><br />{tr('Всё спокойно', 'Бәрі тыныш', 'All calm')}</p>}
  </>
}

const DAY = 86400000
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString()
// последняя отметка эмоции сегодня (или null)
function todayMood(db, kidId) {
  const list = db.events.filter(e => e.type === 'emotion' && e.from === kidId && sameDay(e.ts, Date.now()))
  const last = list[list.length - 1]
  return last ? { e: EMOTIONS.find(x => x.id === last.payload.emotion), ts: last.ts, intensity: last.payload.intensity } : null
}

// Учитель/психолог: состояние всего класса одним экраном
function ClassToday({ kids, openKid }) {
  const { db, lang } = useApp()
  const tr = useTr()
  const rows = kids.map(k => {
    const mood = todayMood(db, k.id)
    const ins = buildInsights(db.events, k.id)
    const helpToday = db.events.some(e => e.type === 'help' && e.from === k.id && sameDay(e.ts, Date.now()))
    return { k, mood, warn: ins.notes.some(n => n.level === 'warn'), helpToday }
  })
  const marked = rows.filter(r => r.mood).length
  const hard = rows.filter(r => r.mood?.e.score < 0 || r.helpToday).length
  return <div className="card">
    <h2 className="row-between"><span>{tr('Класс сегодня', 'Сынып бүгін', 'Class today')}</span><small className="muted">{tr(`Отметились ${marked} из ${rows.length}`, `${rows.length} баланың ${marked} белгі қойды`, `${marked} of ${rows.length} checked in`)}{hard ? ' · ' + tr(`трудно: ${hard}`, `қиын: ${hard}`, `having a hard time: ${hard}`) : ''}</small></h2>
    <div className="class-grid">
      {rows.map(({ k, mood, warn, helpToday }) => (
        <button key={k.id} className={'kid-tile' + (helpToday ? ' kid-alert' : warn ? ' kid-warn' : '')} onClick={() => openKid(k.id)}>
          <Avatar user={k} size={40} />
          <b>{k.name}</b>
          {mood ? <span className="kid-mood" style={{ background: emoBg(mood.e) }}><Icon name={mood.e.emoji} size={24} /> {tr(mood.e)}</span>
            : <small className="muted">{tr('нет отметки', 'белгі жоқ', 'no check-in')}</small>}
          {helpToday && <small className="kid-flag"><Icon name="bell" size={18} /> {tr('звал(а) взрослого', 'ересекті шақырды', 'called an adult')}</small>}
          {!helpToday && warn && <small className="kid-flag warn"><Icon name="warn" size={18} /> {tr('нужно внимание', 'назар керек', 'needs attention')}</small>}
          {mood && <small className="muted">{timeAgo(mood.ts, lang)}</small>}
        </button>
      ))}
    </div>
  </div>
}

// Мама/папа: что с ребёнком сегодня — настроение, неделя, помощь, школа
function ChildToday({ child, openKid }) {
  const { db, lang } = useApp()
  const tr = useTr()
  const mood = todayMood(db, child.id)
  const ins = buildInsights(db.events, child.id)
  const helps = db.events.filter(e => e.type === 'help' && e.from === child.id && e.ts > Date.now() - 7 * DAY)
  const lastHelp = helps[helps.length - 1]
  const linked = isLinked(db, child.id)
  const now = lessonNow()
  const recent = linked ? gradesFor(child.id).flatMap(g => g.marks.map(m => ({ ...m, s: g.subject }))).sort((a, b) => b.ts - a.ts).slice(0, 4) : []
  const libLast = db.events.filter(e => e.type === 'library' && e.from === child.id).slice(-1)[0]
  return <div className="card child-today">
    <h2 className="title-av"><Avatar user={child} size={34} /> {tr(`${child.name}: как дела`, `${child.name}: жағдайы қалай`, `How’s ${child.name}`)}</h2>
    <div className="today-mood">
      {mood ? <><span className="week-face" style={{ background: emoBg(mood.e) }}><Icon name={mood.e.emoji} size={36} /></span>
        <span><b>{tr('Сегодня', 'Бүгін', 'Today')}: {tr(mood.e).toLowerCase()}</b><br /><small className="muted">{timeAgo(mood.ts, lang)}</small></span></>
        : <span className="muted">{tr('Сегодня ещё не отмечал(а) настроение', 'Бүгін көңіл-күйін әлі белгілемеді', 'No mood check-in yet today')}</span>}
    </div>
    <div className="week-row">
      {ins.byDay.map((d, i) => { const e = d.top && EMOTIONS.find(x => x.id === d.top); return <div key={i} className="week-day">
        {e ? <span className="week-face small" style={{ background: emoBg(e) }}><Icon name={e.emoji} size={22} /></span> : <span className="week-face small empty" />}
        <small>{weekdayShort(d.ts, lang)}</small></div> })}
    </div>
    <div className="list">
      <div className="row static"><Icon name="helpHands" size={28} /><span>{helps.length
        ? <>{tr(`Звал(а) взрослого за неделю: ${helps.length}`, `Аптада ересекті шақырды: ${helps.length}`, `Called an adult this week: ${helps.length}`)}<br /><small className="muted">{lastHelp.status === 'new' ? tr('ещё ждёт ответа', 'жауап күтуде', 'still waiting for a reply') : `${userById(db, lastHelp.ackBy)?.name || ''} ${tr('ответил(а) через', 'жауап берді,', 'replied in')} ${Math.max(1, Math.round(((lastHelp.statusTs || lastHelp.ts) - lastHelp.ts) / 60000))} ${tr('мин', 'мин', 'min')}`}</small></>
        : tr('За неделю не звал(а) взрослого на помощь', 'Аптада көмекке шақырмады', 'No calls for help this week')}</span></div>
      <div className="row static"><Icon name="school" size={28} /><span>{linked
        ? <>{now ? <>{now.state === 'now' ? tr('Сейчас урок', 'Қазір сабақ', 'In class now') : tr('Следующий урок', 'Келесі сабақ', 'Next lesson')}: <b>{tr(SUBJECTS[WEEK[new Date().getDay() - 1][now.i][0]])}</b> ({BELLS[now.i]})</> : tr('Уроков сейчас нет', 'Қазір сабақ жоқ', 'No lessons right now')}
          <br /><span className="marks">{recent.map((m, i) => <i key={i} className={'mark m' + m.v} title={tr(SUBJECTS[m.s])}>{m.v}</i>)}</span> <small className="muted">{tr('последние оценки · Bilimland', 'соңғы бағалар · Bilimland', 'latest grades · Bilimland')}</small></>
        : <span className="muted">{tr(`${child.name} ещё не подключил(а) Bilimland`, `${child.name} Bilimland-ты әлі қоспады`, `${child.name} hasn’t connected Bilimland yet`)}</span>}</span></div>
      {libLast && <div className="row static"><Icon name="library" size={28} /><span>{libLast.payload.title || tr('Книга', 'Кітап', 'Book')}<br /><small className="muted">{libLast.status === 'new' ? tr('просьба в библиотеке ждёт', 'кітапханадағы өтініш күтуде', 'library request pending') : libLast.status === 'ready' ? tr('книга готова', 'кітап дайын', 'book is ready') : tr('книги нет в наличии', 'кітап жоқ', 'book not available')}</small></span></div>}
    </div>
    <button className="btn block" onClick={() => openKid(child.id)}><Icon name="chart" size={22} /> {tr('Открыть дневник', 'Күнделікті ашу', 'Open diary')}</button>
  </div>
}

function Stat({ icon, n, label, onClick, accent }) {
  return (
    <button className={'stat' + (accent ? ' stat-accent' : '')} onClick={onClick}>
      <Icon name={icon} size={30} />
      <b className="stat-n">{n}</b>
      <span>{label}</span>
    </button>
  )
}

function beep() {
  try {
    const a = new AudioContext(), o = a.createOscillator(), g = a.createGain()
    o.frequency.value = 660; g.gain.value = 0.05; o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + 0.25)
  } catch { /* */ }
}

function myChildren(d, me) {
  if (me.role === 'parent') return me.children.map(id => userById(d, id))
  return d.users.filter(u => u.role === 'child' && u.trusted?.includes(me.id))
}

function Signals() {
  const { db, me, lang, show } = useApp()
  const tr = useTr()
  const [replyFor, setReplyFor] = useState(null)
  const [text, setText] = useState('')
  const kids = myChildren(db, me).map(c => c.id)
  // свои входящие + (для родителя) сигналы своего ребёнка, отправленные другим взрослым
  const list = db.events.filter(e => (e.to === me.id || (me.role === 'parent' && kids.includes(e.from) && e.type === 'help')) && ['help', 'board'].includes(e.type))
    .sort((a, b) => b.ts - a.ts).slice(0, 30)

  const reply = e => {
    const t = text.trim(); if (!t) return
    sendMessage(dmId(me.id, e.from), me.id, t)
    setEventStatus(e.id, e.type === 'help' ? 'ack' : 'seen', e.type === 'help' ? { ackBy: me.id, ackKind: 'write', reply: t } : { reply: t })
    setReplyFor(null); setText('')
  }
  if (!list.length) return <p className="muted center"><Icon name="sprout" size={40} /><br />{tr('Пока сигналов нет', 'Әзірге белгі жоқ', 'No signals yet')}</p>
  return <div className="list">
    {list.map(e => {
      const c = userById(db, e.from)
      const r = HELP_REASONS.find(x => x.id === e.payload.reason)
      const isNew = e.status === 'new'
      const mine = e.to === me.id
      return (
        <div key={e.id} className={'card' + (isNew && e.type === 'help' ? ' card-alert' : '')}>
          <div className="row-between">
            <b className="title-av"><Avatar user={c} size={30} /> {c.name} · {e.type === 'help' ? tr('просит помощи', 'көмек сұрайды', 'asks for help') : tr('прислал(а) лист', 'парақ жіберді', 'sent a sheet')}</b>
            <small className="muted">{timeAgo(e.ts, lang)}</small>
          </div>
          {e.type === 'help' && <p>{r ? <><Icon name={r.emoji} size={24} /> {tr(r)}</> : tr('Без пояснения', 'Түсініктемесіз', 'No details')}{!mine && ` → ${userById(db, e.to).name}`}</p>}
          {e.type === 'board' && <>
            {e.payload.image && <img src={e.payload.image} className="thumb" alt="" onClick={() => show({ image: e.payload.image, text: e.payload.text })} />}
            {e.payload.text && <p className="quote">«{e.payload.text}»</p>}
          </>}
          {e.status !== 'new' && <small className="good"><Icon name="check" size={22} /> {e.type === 'help' ? `${userById(db, e.ackBy)?.name || ''} ${tr('ответил(а)', 'жауап берді', 'replied')}` : tr('просмотрено', 'қаралды', 'seen')}{e.reply ? `: «${e.reply}»` : ''}</small>}
          {mine && isNew && replyFor !== e.id && <div className="actions">
            {e.type === 'help' && <button className="btn primary" onClick={() => setEventStatus(e.id, 'ack', { ackBy: me.id, ackKind: 'go' })}><Icon name="run" size={22} /> {tr('Иду к тебе', 'Саған барамын', 'Coming to you')}</button>}
            <button className="btn" onClick={() => setReplyFor(e.id)}><Icon name="pencil" size={22} /> {tr('Написать', 'Жазу', 'Write')}</button>
            {e.type === 'board' && <button className="btn" onClick={() => setEventStatus(e.id, 'seen')}><Icon name="eye" size={22} /> {tr('Просмотрено', 'Қаралды', 'Seen')}</button>}
          </div>}
          {replyFor === e.id && <div className="composer-row">
            <input className="input" autoFocus value={text} onChange={x => setText(x.target.value)} placeholder={tr('Например: Я рядом, подойди к кабинету 204', 'Мысалы: Мен осындамын, 204 кабинетке кел', 'For example: I’m nearby, come to room 204')} />
            <button className="btn primary" onClick={() => reply(e)} aria-label={tr('Отправить', 'Жіберу', 'Send')}><Icon name="send" size={24} /></button>
          </div>}
        </div>
      )
    })}
  </div>
}

function Diary({ cid: picked, setCid }) {
  const { db, me, lang } = useApp()
  const tr = useTr()
  const kids = myChildren(db, me)
  const cid = kids.some(k => k.id === picked) ? picked : kids[0]?.id
  if (!cid) return null
  const ins = buildInsights(db.events, cid)
  const max = Math.max(1, ...Object.values(ins.counts))
  const reasonName = id => { const r = REASONS.find(x => x.id === id); return r ? tr(r).toLowerCase() : id }
  const partName = { morning: tr('утром', 'таңертең', 'in the morning'), day: tr('днём', 'күндіз', 'in the afternoon'), evening: tr('вечером', 'кешке', 'in the evening') }
  const noteText = n => ({
    streak: tr(`${n.n} дня подряд преобладают трудные эмоции. Возможно, стоит мягко поговорить.`, `${n.n} күн қатарынан ауыр эмоциялар басым. Жұмсақ сөйлескен жөн болар.`, `Hard emotions have prevailed for ${n.n} days in a row. A gentle talk may help.`),
    trendDown: tr('Во второй половине недели настроение ниже, чем в первой.', 'Аптаның екінші жартысында көңіл-күй төменірек.', 'Mood is lower in the second half of the week than in the first.'),
    trendUp: tr('Настроение улучшается по сравнению с началом недели.', 'Апта басымен салыстырғанда көңіл-күй жақсарып келеді.', 'Mood is improving compared to the start of the week.'),
    reason: tr(`Чаще всего трудные эмоции связаны с темой: ${reasonName(n.reason)}.`, `Ауыр эмоциялар көбіне осыған байланысты: ${reasonName(n.reason)}.`, `Hard emotions are most often linked to: ${reasonName(n.reason)}.`),
    part: tr(`Трудные эмоции чаще отмечаются ${partName[n.part]}.`, `Ауыр эмоциялар көбіне ${partName[n.part]} белгіленеді.`, `Hard emotions are marked more often ${partName[n.part]}.`),
    helps: tr(`Сигналов помощи за неделю: ${n.n}.` + (n.min !== null ? ` Средний ответ взрослого: ${n.min} мин.` : ''), `Аптадағы көмек белгілері: ${n.n}.` + (n.min !== null ? ` Ересектің орташа жауабы: ${n.min} мин.` : ''), `Help signals this week: ${n.n}.` + (n.min !== null ? ` Average adult response: ${n.min} min.` : '')),
    empty: tr('За неделю отметок нет.', 'Апта ішінде белгі жоқ.', 'No check-ins this week.'),
  }[n.key])
  return <>
    {kids.length > 1 && <div className="chips">{kids.map(k => <button key={k.id} className={'chip' + (cid === k.id ? ' on' : '')} onClick={() => setCid(k.id)}><Avatar user={k} size={26} /> {k.name}</button>)}</div>}
    <div className="card">
      <h2>{tr('Настроение за 7 дней', '7 күндегі көңіл-күй', 'Mood over 7 days')}</h2>
      <div className="mood-chart">
        {ins.byDay.map((d, i) => {
          const e = d.top && EMOTIONS.find(x => x.id === d.top)
          const h = d.avg === null ? 4 : 20 + (d.avg + 2) * 18
          return <div key={i} className="mood-col">
            {e ? <Icon name={e.emoji} size={26} /> : <span>·</span>}
            <div className="mood-bar" style={{ height: h, background: d.avg === null ? 'var(--mood-none, #e5e7eb)' : d.avg < 0 ? 'var(--mood-low, #9cc4f5)' : 'var(--mood-ok, #9ee6c1)' }} />
            <small>{weekdayShort(d.ts, lang)}</small>
          </div>
        })}
      </div>
    </div>
    <div className="card">
      <h2>{tr('Наблюдения', 'Байқаулар', 'Observations')}</h2>
      {ins.notes.map((n, i) => <p key={i} className={'obs obs-' + n.level}><Icon name={OBS_ICON[n.level] || 'info'} size={22} className={'obs-ic ' + n.level} /> {noteText(n)}</p>)}
      <p className="muted small"><Icon name="info" size={22} /> {tr('Это не диагноз и не заключение специалиста, а подсказка, о чём можно поговорить с ребёнком.', 'Бұл диагноз емес, тек баламен не туралы сөйлесуге болатынын көрсететін кеңес.', 'This is not a diagnosis or a specialist’s conclusion, just a hint about what to talk about with the child.')}</p>
    </div>
    <div className="card">
      <h2>{tr('Эмоции', 'Эмоциялар', 'Emotions')}</h2>
      {EMOTIONS.map(e => <div key={e.id} className="hbar"><span><Icon name={e.emoji} size={22} /> {tr(e)}</span><div><i style={{ width: `${((ins.counts[e.id] || 0) / max) * 100}%`, background: emoBg(e) }} /></div><b>{ins.counts[e.id] || 0}</b></div>)}
    </div>
    {Object.keys(ins.phrases).length > 0 && <div className="card">
      <h2>{tr('Что ребёнку трудно сказать вслух', 'Баланың дауыстап айтуы қиын сөздер', 'What the child finds hard to say aloud')}</h2>
      {Object.entries(ins.phrases).sort((a, b) => b[1] - a[1]).map(([t, n]) => <p key={t}>«{t}» × {n}</p>)}
    </div>}
  </>
}

function Safety() {
  const { db, me, lang } = useApp()
  const tr = useTr()
  const [name, setName] = useState('')
  const pending = db.contacts.filter(k => k.status === 'pending' && canApprove(db, me, k))
  const active = db.contacts.filter(k => k.status === 'active' && canApprove(db, me, k))
  const flags = me.role === 'teacher' ? db.flags.slice(-5).reverse() : []
  const classKids = db.users.filter(u => u.role === 'child' && u.cls === me.cls)
  const n = id => { const u = userById(db, id); return <span className="title-av"><Avatar user={u} size={26} /> {u.name}</span> }
  return <>
    <h2>{tr('Запросы в друзья', 'Достық сұраныстары', 'Friend requests')}</h2>
    {!pending.length && <p className="muted">{tr('Новых запросов нет', 'Жаңа сұраныс жоқ', 'No new requests')}</p>}
    {pending.map(k => <div key={k.id} className="card">
      <b className="pair">{n(k.a)} <Icon name="swap" size={20} /> {n(k.b)}</b>
      <p className="muted small">{tr('Добавлены лично по коду', 'Кездесіп, код арқылы қосылды', 'Added in person with a code')} · {timeAgo(k.ts, lang)}</p>
      <div className="actions">
        <button className="btn primary" onClick={() => setContact(k.id, 'active', me.id)}><Icon name="check" size={22} /> {tr('Разрешить', 'Рұқсат ету', 'Allow')}</button>
        <button className="btn" onClick={() => setContact(k.id, 'rejected', me.id)}><Icon name="close" size={22} /> {tr('Отклонить', 'Қабылдамау', 'Decline')}</button>
      </div>
    </div>)}
    <h2>{tr('Контакты детей', 'Балалардың байланыстары', 'Kids’ contacts')}</h2>
    {active.map(k => <div key={k.id} className="row static"><span className="pair">{n(k.a)} <Icon name="swap" size={20} /> {n(k.b)}</span><button className="link" onClick={() => setContact(k.id, 'removed', me.id)}>{tr('удалить', 'жою', 'remove')}</button></div>)}
    {me.role === 'teacher' && <>
      <h2>{tr('Новая группа класса', 'Жаңа сынып тобы', 'New class group')}</h2>
      <div className="composer-row">
        <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder={tr('Например: 5А · Проект по экологии', 'Мысалы: 5А · Экология жобасы', 'For example: 5A · Ecology project')} />
        <button className="btn primary" disabled={!name.trim()} onClick={() => { createGroup(me.id, name.trim(), classKids.map(k => k.id)); setName('') }} aria-label={tr('Создать', 'Құру', 'Create')}><Icon name="plus" size={24} /></button>
      </div>
      <h2>{tr('Задержанные сообщения', 'Тоқтатылған хабарламалар', 'Held messages')}</h2>
      {!flags.length && <p className="muted">{tr('Нет', 'Жоқ', 'No')}</p>}
      {flags.map(f => <div key={f.id} className="row static"><span>{n(f.from)} <s>{f.text}</s></span><small className="muted">{timeAgo(f.ts, lang)}</small></div>)}
    </>}
  </>
}

function Chats() {
  const { db, me } = useApp()
  const tr = useTr()
  const [open, setOpen] = useState(null)
  const chats = chatsFor(db, me)
  const c = chats.find(x => x.id === open)
  if (c) return <div className="embedded"><Chat chat={c} onBack={() => setOpen(null)} /></div>
  return <div className="list">
    {chats.map(c => <button key={c.id} className="row" onClick={() => setOpen(c.id)}>
      <span className="row-av"><Avatar user={c.avatarUser} /></span>
      <span style={{ flex: 1, minWidth: 0 }}><b>{c.title}</b><br /><small className="muted ellipsis">{c.last?.text || tr('Нет сообщений', 'Хабарлама жоқ', 'No messages')}</small></span>
    </button>)}
  </div>
}

const REPLIES = [
  { ru: 'Подойди к стойке, книга ждёт', kk: 'Үстелге кел, кітап күтіп тұр', en: 'Come to the desk, your book is waiting' },
  { ru: 'Отложу для тебя, приходи после уроков', kk: 'Сен үшін сақтап қоямын, сабақтан кейін кел', en: 'I’ll keep it for you, come after class' },
  { ru: 'Её нет, но есть похожая. Подойди посмотреть', kk: 'Ол жоқ, бірақ ұқсасы бар. Келіп көр', en: 'It’s not here, but there’s a similar one. Come and see' },
]
function LibQueue() {
  const { db, lang } = useApp()
  const tr = useTr()
  const reqs = db.events.filter(e => e.type === 'library').sort((a, b) => (a.status === 'new' ? -1 : 1) - (b.status === 'new' ? -1 : 1) || b.ts - a.ts)
  if (!reqs.length) return <p className="muted center"><Icon name="library" size={40} /><br />{tr('Просьб пока нет', 'Әзірге өтініш жоқ', 'No requests yet')}</p>
  return <div className="list">
    {reqs.map(e => {
      const c = userById(db, e.from)
      const b = BOOKS.find(x => x.id === e.payload.bookId)
      const g = GENRES.find(x => x.id === e.payload.genre)
      return <div key={e.id} className={'card' + (e.status === 'new' ? ' card-new' : '')}>
        <div className="row-between"><b className="title-av"><Avatar user={c} size={30} /> {c.name}, {c.cls}</b><small className="muted">{timeAgo(e.ts, lang)}</small></div>
        <p className="lead-sm">{e.payload.sentence}</p>
        {b && <small className="muted">{tr('В наличии', 'Қолда бар', 'In stock')}: {b.count} · {tr(g || {})}</small>}
        {e.status === 'new' ? <div className="actions">
          <button className="btn primary" onClick={() => setEventStatus(e.id, 'ready', { reply: tr(REPLIES[0]) })}><Icon name="check" size={22} /> {tr('Готово', 'Дайын', 'Done')}</button>
          <button className="btn" onClick={() => setEventStatus(e.id, 'ready', { reply: tr(REPLIES[1]) })}><Icon name="clock" size={22} /> {tr('Отложить', 'Сақтап қою', 'Hold')}</button>
          <button className="btn" onClick={() => setEventStatus(e.id, 'unavailable', { reply: tr(REPLIES[2]) })}><Icon name="close" size={22} /> {tr('Нет', 'Жоқ', 'No')}</button>
        </div> : <small className="good"><Icon name="check" size={22} /> {e.status === 'ready' ? tr('Ответ отправлен', 'Жауап жіберілді', 'Reply sent') : tr('Нет в наличии', 'Жоқ', 'Not available')}{e.reply ? `: «${e.reply}»` : ''}</small>}
      </div>
    })}
    <p className="muted small center"><Icon name="bulb" size={22} /> {tr('Ребёнок видит ответ у себя в телефоне. Можно не задавать уточняющих вопросов вслух.', 'Бала жауапты телефонынан көреді. Дауыстап қосымша сұрақ қоюдың қажеті жоқ.', 'The child sees your reply on their phone. No need to ask follow-up questions aloud.')}</p>
  </div>
}
