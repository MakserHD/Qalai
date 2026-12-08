import { useEffect, useRef, useState } from 'react'
import { useApp, useTr, TopBar } from '../lib/ui'
import { addEvent, trustedAdults } from '../lib/store'
import Icon, { Avatar } from '../components/Icon'

const COLORS = ['#1f2937', '#e5484d', '#f5a524', '#30a46c', '#3e63dd', '#8e4ec6']
// названия цветов: для экранного диктора и для режима «дальтонизм» (подпись под палитрой)
const COLOR_NAMES = [
  { ru: 'Чёрный', kk: 'Қара', en: 'Black' }, { ru: 'Красный', kk: 'Қызыл', en: 'Red' }, { ru: 'Жёлтый', kk: 'Сары', en: 'Yellow' },
  { ru: 'Зелёный', kk: 'Жасыл', en: 'Green' }, { ru: 'Синий', kk: 'Көк', en: 'Blue' }, { ru: 'Фиолетовый', kk: 'Күлгін', en: 'Purple' },
]

export default function Board({ onBack }) {
  const { me, db, show, cvd } = useApp()
  const tr = useTr()
  const canvas = useRef(null)
  const drawing = useRef(false)
  const last = useRef(null)
  const [color, setColor] = useState(COLORS[0])
  const [size, setSize] = useState(6)
  const [eraser, setEraser] = useState(false)
  const [text, setText] = useState('')
  const [mode, setMode] = useState('draw')
  const [sendOpen, setSendOpen] = useState(false)
  const [sent, setSent] = useState(null)
  const [dirty, setDirty] = useState(false)

  useEffect(() => {
    const c = canvas.current
    const r = c.getBoundingClientRect()
    const ratio = window.devicePixelRatio || 1
    c.width = r.width * ratio; c.height = r.height * ratio
    const ctx = c.getContext('2d')
    ctx.scale(ratio, ratio)
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, r.width, r.height)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  }, [])

  const pos = e => { const r = canvas.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const down = e => { canvas.current.setPointerCapture(e.pointerId); drawing.current = true; last.current = pos(e); line(pos(e)) }
  const move = e => { if (drawing.current) line(pos(e)) }
  const up = () => { drawing.current = false }
  const line = p => {
    const ctx = canvas.current.getContext('2d')
    ctx.strokeStyle = eraser ? '#fff' : color
    ctx.lineWidth = eraser ? size * 4 : size
    ctx.beginPath(); ctx.moveTo(...last.current); ctx.lineTo(...p); ctx.stroke()
    last.current = p
    setDirty(true)
  }
  const clear = () => {
    const c = canvas.current, ctx = c.getContext('2d')
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.restore()
    setDirty(false)
  }
  // уменьшенная копия рисунка, чтобы не переполнять хранилище
  const snapshot = () => {
    if (!dirty) return null
    const c = canvas.current, w = 600, h = Math.round(c.height * w / c.width)
    const t = document.createElement('canvas'); t.width = w; t.height = h
    t.getContext('2d').drawImage(c, 0, 0, w, h)
    return t.toDataURL('image/jpeg', 0.7)
  }
  const send = adult => {
    addEvent({ type: 'board', from: me.id, to: adult.id, payload: { image: snapshot(), text: text.trim() } })
    setSendOpen(false); setSent(adult)
  }
  const empty = !dirty && !text.trim()

  return (
    <main className="board-screen">
      <TopBar title={tr('Белый лист', 'Ақ парақ', 'Blank sheet')} onBack={onBack} />
      <div className="seg wide pad-x">
        <button className={mode === 'draw' ? 'on' : ''} onClick={() => setMode('draw')}><Icon name="pencil" size={22} /> {tr('Рисовать', 'Сурет салу', 'Draw')}</button>
        <button className={mode === 'text' ? 'on' : ''} onClick={() => setMode('text')}><Icon name="text" size={22} /> {tr('Писать', 'Жазу', 'Write')}</button>
      </div>
      <div className="pad-x">
        <canvas ref={canvas} className="canvas" style={{ display: mode === 'draw' ? 'block' : 'none' }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label={tr('Поле для рисования', 'Сурет алаңы', 'Drawing area')} />
        {mode === 'text' && <textarea className="bigtext" value={text} onChange={e => setText(e.target.value)} autoFocus
          placeholder={tr('Напиши, что хочешь сказать…', 'Не айтқың келетінін жаз…', 'Write what you want to say…')} />}
      </div>
      {mode === 'draw' && <div className="tools pad-x">
        {COLORS.map((c, i) => <button key={c} className={'swatch' + (!eraser && color === c ? ' on' : '')} style={{ background: c }} onClick={() => { setColor(c); setEraser(false) }} aria-label={tr(COLOR_NAMES[i])} title={tr(COLOR_NAMES[i])} aria-pressed={!eraser && color === c} />)}
        <button className={'tool' + (eraser ? ' on' : '')} onClick={() => setEraser(!eraser)} aria-label={tr('Ластик', 'Өшіргіш', 'Eraser')}><Icon name="eraser" size={26} /></button>
        <button className="tool" onClick={() => setSize(s => s === 6 ? 14 : s === 14 ? 3 : 6)} aria-label={tr('Толщина', 'Қалыңдық', 'Thickness')}><span className="sizedot" style={{ width: size * 1.8, height: size * 1.8 }} /></button>
        <button className="tool" onClick={clear} aria-label={tr('Очистить', 'Тазалау', 'Clear')}><Icon name="trash" size={26} /></button>
        {cvd !== 'off' && <span className="color-name" aria-live="polite">{eraser ? tr('Ластик', 'Өшіргіш', 'Eraser') : tr(COLOR_NAMES[COLORS.indexOf(color)])}</span>}
      </div>}
      <div className="actions pad-x">
        <button className="btn" disabled={empty} onClick={() => show({ image: snapshot(), text: text.trim() })}><Icon name="show" size={22} /> {tr('Показать', 'Көрсету', 'Show')}</button>
        <button className="btn primary" disabled={empty} onClick={() => setSendOpen(true)}><Icon name="send" size={22} /> {tr('Отправить взрослому', 'Ересекке жіберу', 'Send to an adult')}</button>
      </div>
      {sendOpen && <div className="sheet" data-lenis-prevent onClick={() => setSendOpen(false)}>
        <div className="sheet-body" onClick={e => e.stopPropagation()}>
          <h2>{tr('Кому отправить?', 'Кімге жіберу?', 'Send to whom?')}</h2>
          {trustedAdults(db, me.id).map(a => <button key={a.id} className="row" onClick={() => send(a)}><span className="row-av"><Avatar user={a} /></span><b>{a.name}</b></button>)}
        </div>
      </div>}
      {sent && <div className="toast" onClick={() => setSent(null)}><Icon name="check" size={22} /> {tr('Отправлено', 'Жіберілді', 'Sent')}: {sent.name}</div>}
    </main>
  )
}
