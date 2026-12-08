import { useState } from 'react'
import { useApp, useTr, TopBar, timeAgo } from '../lib/ui'
import { LIB_ACTIONS, GENRES, BOOKS, BILIMLAND_URL } from '../lib/content'
import { addEvent } from '../lib/store'
import { usePop, Appear } from '../components/motion'
import Icon, { Avatar } from '../components/Icon'

// Сквозной сценарий: собрать просьбу → показать/озвучить → отправить библиотекарю → получить ответ
export default function Library({ onBack }) {
  const { me, db, show, say, lang } = useApp()
  const tr = useTr()
  const [action, setAction] = useState(null)
  const [genre, setGenre] = useState(null)
  const [book, setBook] = useState(null)
  const [own, setOwn] = useState('')
  const [q, setQ] = useState('')
  const [sentId, setSentId] = useState(null)

  const a = LIB_ACTIONS.find(x => x.id === action)
  const needsBook = action === 'take' || action === 'return' || action === 'find'
  const title = book?.title || own.trim()
  const sentence = a ? (a['say_' + lang] ?? a.say_ru) + (title ? (lang === 'en' ? ` “${title}”` : ` «${title}»`) : genre ? ` (${tr(GENRES.find(g => g.id === genre))})` : '') + '.' : ''
  // для озвучки: просьба и название/жанр отдельными частями (у каждой своя живая запись)
  const sayParts = a ? [a['say_' + lang] ?? a.say_ru, title || (genre ? tr(GENRES.find(g => g.id === genre)) : null)] : []
  const ready = a && (!needsBook || title || genre)
  const books = BOOKS.filter(b => (!genre || b.genre === genre) && (!q || b.title.toLowerCase().includes(q.toLowerCase())))
  const myReqs = db.events.filter(e => e.type === 'library' && e.from === me.id).slice(-3).reverse()
  const sent = db.events.find(e => e.id === sentId)
  const popRef = usePop(sent?.status)

  const send = () => {
    const e = addEvent({ type: 'library', from: me.id, to: 'lib1', payload: { action, bookId: book?.id || null, title: title || null, genre, sentence } })
    setSentId(e.id)
  }
  const reset = () => { setAction(null); setGenre(null); setBook(null); setOwn(''); setSentId(null) }

  if (sent) return (
    <main>
      <TopBar title={tr('Библиотека', 'Кітапхана', 'Library')} onBack={onBack} />
      <div className="pad center">
        <div className="huge" ref={popRef}><Icon name={sent.status === 'new' ? 'hourglass' : sent.status === 'ready' ? 'bookOpen' : 'sad'} size={110} /></div>
        <p className="lead">{sent.status === 'new' ? tr('Библиотекарь получил(а) просьбу. Можно посидеть и подождать.', 'Кітапханашы өтінішіңді алды. Отырып күте тұр.', 'The librarian got your request. You can sit and wait.')
          : sent.status === 'ready' ? tr('Готово! Подойди к стойке, книга ждёт тебя.', 'Дайын! Үстелге кел, кітап сені күтіп тұр.', 'Done! Go to the desk, your book is waiting.')
          : tr('Этой книги сейчас нет.', 'Бұл кітап қазір жоқ.', 'This book isn’t available now.')}</p>
        {sent.reply && <div className="bubble">{sent.reply}</div>}
        <div className="stack">
          <button className="btn" onClick={() => show({ emoji: a.emoji, text: sentence })}><Icon name="show" size={22} /> {tr('Показать ещё раз', 'Қайта көрсету', 'Show again')}</button>
          <button className="btn primary" onClick={reset}>{tr('Новая просьба', 'Жаңа өтініш', 'New request')}</button>
        </div>
      </div>
    </main>
  )

  return (
    <main>
      <TopBar title={tr('Библиотека', 'Кітапхана', 'Library')} onBack={action ? () => (book || genre ? (setBook(null), setGenre(null)) : setAction(null)) : onBack} />
      <div className="pad">
        <Steps n={!action ? 1 : !ready || (needsBook && !title && !genre) ? 2 : 3} />
        {!action && <>
          <h2>{tr('Что ты хочешь?', 'Не қалайсың?', 'What do you want?')}</h2>
          <Appear className="grid2">
            {LIB_ACTIONS.map(x => <button key={x.id} className="big" onClick={() => setAction(x.id)}><span className="big-emoji"><Icon name={x.emoji} size={52} /></span><span className="big-label">{tr(x)}</span></button>)}
          </Appear>
          {myReqs.length > 0 && <>
            <h2>{tr('Мои просьбы', 'Менің өтініштерім', 'My requests')}</h2>
            {myReqs.map(r => <div key={r.id} className="row static"><Icon name={r.status === 'new' ? 'hourglass' : r.status === 'ready' ? 'yes' : 'no'} size={30} /><span>{r.payload.sentence}<br /><small className="muted">{timeAgo(r.ts, lang)}</small></span></div>)}
          </>}
        </>}

        {action && needsBook && !book && <>
          <h2>{tr('Какую книгу?', 'Қай кітап?', 'Which book?')}</h2>
          <div className="chips">
            {GENRES.map(g => <button key={g.id} className={'chip' + (genre === g.id ? ' on' : '')} onClick={() => setGenre(genre === g.id ? null : g.id)}><Icon name={g.emoji} size={22} /> {tr(g)}</button>)}
          </div>
          <input className="input" value={q} onChange={e => setQ(e.target.value)} placeholder={tr('Поиск по названию', 'Атауы бойынша іздеу', 'Search by title')} />
          <div className="list">
            {books.map(b => (
              <button key={b.id} className="row" onClick={() => setBook(b)}>
                <span className="row-av"><Icon name={GENRES.find(g => g.id === b.genre).emoji} size={34} /></span>
                <span style={{ flex: 1 }}><b>{b.title}</b><br /><small className="muted">{b.author} · {b.count > 0 ? tr(`есть: ${b.count}`, `бар: ${b.count}`, `available: ${b.count}`) : tr('нет в наличии', 'жоқ', 'not available')}</small></span>
                {b.bilimland && <span className="tag">Bilimland</span>}
              </button>
            ))}
          </div>
          <h2>{tr('Или напиши сам', 'Немесе өзің жаз', 'Or type it yourself')}</h2>
          <input className="input" value={own} onChange={e => setOwn(e.target.value)} placeholder={tr('Название книги', 'Кітап атауы', 'Book title')} />
        </>}

        {ready && (book || !needsBook || own.trim() || genre) && <>
          <h2>{tr('Твоя просьба', 'Сенің өтінішің', 'Your request')}</h2>
          <div className="preview"><Icon name={a.emoji} size={36} /> {sentence}</div>
          {book?.count === 0 && <p className="note note-info">{tr('Этой книги сейчас нет. Библиотекарь может предложить похожую.', 'Бұл кітап қазір жоқ. Кітапханашы ұқсасын ұсына алады.', 'This book isn’t available now. The librarian can suggest a similar one.')}</p>}
          {book?.bilimland && <a className="btn block" href={BILIMLAND_URL} target="_blank" rel="noreferrer"><Icon name="globe" size={22} /> {tr('Читать онлайн на Bilimland', 'Bilimland-та онлайн оқу', 'Read online on Bilimland')}</a>}
          <div className="stack">
            <button className="btn" onClick={() => show({ emoji: a.emoji, text: sentence })}><Icon name="show" size={22} /> {tr('Показать библиотекарю', 'Кітапханашыға көрсету', 'Show the librarian')}</button>
            <button className="btn" onClick={() => say(sayParts)}><Icon name="speaker" size={22} /> {tr('Сказать вслух', 'Дауыстап айту', 'Say it aloud')}</button>
            <button className="btn primary" onClick={send}><Icon name="send" size={22} /> {tr('Отправить на стойку', 'Үстелге жіберу', 'Send to the desk')}</button>
          </div>
        </>}
      </div>
    </main>
  )
}

function Steps({ n }) {
  const tr = useTr()
  const s = [tr('Что', 'Не', 'What'), tr('Книга', 'Кітап', 'Book'), tr('Показать', 'Көрсету', 'Show')]
  return <ol className="steps">{s.map((x, i) => <li key={i} className={i + 1 <= n ? 'on' : ''}>{x}</li>)}</ol>
}
