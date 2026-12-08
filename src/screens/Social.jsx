import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { useApp, useTr, TopBar, timeAgo } from '../lib/ui'
import { chatsFor, makeCode, redeemCode, CODE_TTL } from '../lib/social'
import { userById } from '../lib/store'
import Chat from './Chat'
import Icon, { Avatar } from '../components/Icon'

export default function Social({ onBack }) {
  const { db, me, lang } = useApp()
  const tr = useTr()
  const [open, setOpen] = useState(null)
  const [adding, setAdding] = useState(false)
  const chats = chatsFor(db, me)
  const pending = db.contacts.filter(k => k.status === 'pending' && (k.a === me.id || k.b === me.id))

  if (open) return <Chat chat={chats.find(c => c.id === open) || { id: open }} onBack={() => setOpen(null)} />
  if (adding) return <AddFriend onBack={() => setAdding(false)} />

  const sections = [
    ['group', tr('Мой класс', 'Менің сыныбым', 'My class')],
    ['friend', tr('Друзья', 'Достар', 'Friends')],
    ['adult', tr('Мои взрослые', 'Менің ересектерім', 'My adults')],
  ]
  return (
    <main>
      <TopBar title={tr('Переписки', 'Хаттар', 'Chats')} onBack={onBack} />
      <div className="pad">
        <button className="btn primary block" onClick={() => setAdding(true)}><Icon name="plus" size={22} /> {tr('Добавить друга (лично)', 'Дос қосу (жеке)', 'Add a friend (in person)')}</button>
        {pending.map(k => <div key={k.id} className="note note-info"><Icon name="hourglass" size={22} /> {userById(db, k.a === me.id ? k.b : k.a).name}: {tr('ждём, когда взрослый подтвердит', 'ересектің растауын күтудеміз', 'waiting for an adult to approve')}</div>)}
        {sections.map(([kind, label]) => {
          const list = chats.filter(c => c.kind === kind)
          if (!list.length) return null
          return <section key={kind}>
            <h2>{label}</h2>
            <div className="list">
              {list.map(c => (
                <button key={c.id} className="row" onClick={() => setOpen(c.id)}>
                  <span className="row-av"><Avatar user={c.avatarUser} /></span>
                  <span style={{ flex: 1, minWidth: 0 }}><b>{c.title}</b><br /><small className="muted ellipsis">{c.last ? c.last.text : tr('Нет сообщений', 'Хабарлама жоқ', 'No messages')}</small></span>
                  {c.last && <small className="muted">{timeAgo(c.last.ts, lang)}</small>}
                </button>
              ))}
            </div>
          </section>
        })}
        <p className="muted small center"><Icon name="shield" size={22} /> {tr('Здесь нет поиска людей и незнакомцев. Друга можно добавить, только встретившись лично, и после проверки взрослым.',
          'Мұнда бөтен адамдар жоқ. Досты тек кездескенде қосуға болады, ересек тексергеннен кейін.', 'There is no people search and no strangers here. You can add a friend only when you meet in person, and after an adult checks.')}</p>
      </div>
    </main>
  )
}

function AddFriend({ onBack }) {
  const { me } = useApp()
  const tr = useTr()
  const [tab, setTab] = useState('show')
  const [code, setCode] = useState(null)
  const [qr, setQr] = useState(null)
  const [left, setLeft] = useState(CODE_TTL)
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [scanning, setScanning] = useState(false)
  const video = useRef(null)

  useEffect(() => {
    const c = makeCode(me.id)
    setCode(c)
    QRCode.toDataURL('TG:' + c, { width: 260, margin: 1 }).then(setQr)
    const start = Date.now()
    const t = setInterval(() => setLeft(CODE_TTL - (Date.now() - start)), 1000)
    return () => clearInterval(t)
  }, [me.id])

  const redeem = v => setResult(redeemCode(me.id, v))
  const canScan = 'BarcodeDetector' in window

  useEffect(() => {
    if (!scanning) return
    let stream, stop = false
    ;(async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        video.current.srcObject = stream; await video.current.play()
        const det = new window.BarcodeDetector({ formats: ['qr_code'] })
        while (!stop) {
          const r = await det.detect(video.current).catch(() => [])
          const v = r[0]?.rawValue
          if (v?.startsWith('TG:')) { redeem(v.slice(3)); setScanning(false); break }
          await new Promise(res => setTimeout(res, 300))
        }
      } catch { setScanning(false) }
    })()
    return () => { stop = true; stream?.getTracks().forEach(t => t.stop()) }
  }, [scanning])

  const errText = { bad: tr('Код неверный или устарел', 'Код қате немесе ескірген', 'The code is wrong or expired'), self: tr('Это твой собственный код', 'Бұл өз кодың', 'This is your own code'), exists: tr('Вы уже в контактах', 'Сендер байланыстасыңдар', 'You are already contacts') }
  return (
    <main>
      <TopBar title={tr('Добавить друга', 'Дос қосу', 'Add a friend')} onBack={onBack} />
      <div className="pad">
        <div className="seg wide">
          <button className={tab === 'show' ? 'on' : ''} onClick={() => setTab('show')}><Icon name="qr" size={22} /> {tr('Мой код', 'Менің кодым', 'My code')}</button>
          <button className={tab === 'enter' ? 'on' : ''} onClick={() => setTab('enter')}><Icon name="keypad" size={22} /> {tr('Ввести код друга', 'Дос кодын енгізу', 'Enter a friend’s code')}</button>
        </div>
        {tab === 'show' && <div className="center">
          <p>{tr('Покажи этот экран другу, когда вы рядом.', 'Досың жаныңда болғанда осы экранды көрсет.', 'Show this screen to your friend when you are together.')}</p>
          {qr && <img src={qr} alt="QR" className="qr" />}
          <div className="code">{code?.replace(/(\d{3})(\d{3})/, '$1 $2')}</div>
          <p className="muted small">{left > 0 ? `${tr('Код действует', 'Код жарамды', 'Code valid for')} ${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}` : tr('Код устарел', 'Код ескірді', 'Code expired')}</p>
        </div>}
        {tab === 'enter' && <>
          {canScan && <button className="btn block" onClick={() => setScanning(s => !s)}><Icon name="camera" size={22} /> {scanning ? tr('Остановить', 'Тоқтату', 'Stop') : tr('Сканировать QR', 'QR сканерлеу', 'Scan QR')}</button>}
          {scanning && <video ref={video} className="qr-video" muted playsInline />}
          <input className="input code-input" inputMode="numeric" maxLength={7} value={input} onChange={e => setInput(e.target.value)} placeholder="000 000" />
          <button className="btn primary block" disabled={input.replace(/\D/g, '').length !== 6} onClick={() => redeem(input)}><Icon name="check" size={22} /> {tr('Добавить', 'Қосу', 'Add')}</button>
          {result && (result.ok
            ? <div className="note note-good"><Icon name="check" size={22} /> {tr('Запрос отправлен! Взрослый проверит и подтвердит.', 'Сұраныс жіберілді! Ересек тексеріп, растайды.', 'Request sent! An adult will check and approve.')}</div>
            : <div className="note note-info"><Icon name="warn" size={22} /> {errText[result.error]}</div>)}
        </>}
      </div>
    </main>
  )
}
