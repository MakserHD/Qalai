import { useEffect, useRef, useState } from 'react'
import { useApp, useTr, TopBar, timeAgo } from '../lib/ui'
import { ROLE_LABEL } from '../lib/content'
import { setEventStatus, setProfile, userById } from '../lib/store'
import { Fade } from '../components/motion'
import Icon, { Avatar, AVATARS } from '../components/Icon'
import Banner, { BANNERS } from '../components/Banner'
import { questsFor, newQuests, starsOf } from '../lib/quests'

// Ответы взрослых, которые ребёнок ещё не видел: «идёт к тебе», «книга готова»
export function childNotes(db, me) {
  return db.events.filter(e => e.from === me.id && ['help', 'library'].includes(e.type) && e.status !== 'new' && !e.childSeen)
}

// Профиль ребёнка: моя сводка, позвать взрослого; настройки — шестерёнка в шапке
export default function Profile({ onBack, go }) {
  const { me, db, lang, logout } = useApp()
  const tr = useTr()
  const notes = childNotes(db, me)
  const [editing, setEditing] = useState(false)
  if (editing) return <ProfileEdit onBack={() => { setEditing(false); window.scrollTo(0, 0) }} />
  return (
    <main>
      <TopBar title={tr('Профиль', 'Профиль', 'Profile')} onBack={onBack}
        right={<button className="icon-btn" onClick={() => go('settings')} aria-label={tr('Настройки', 'Баптаулар', 'Settings')}><Icon name="gear" size={28} /></button>} />
      <div className="pad">
        <div className="profile-top">
          <Banner id={me.banner} />
          <button className="icon-btn banner-edit" onClick={() => { setEditing(true); window.scrollTo(0, 0) }} aria-label={tr('Изменить профиль', 'Профильді өзгерту', 'Edit profile')}><Icon name="pencil" size={24} /></button>
          <div className="profile-id">
            <button className="profile-av" onClick={() => setEditing(true)} aria-label={tr('Сменить аватар', 'Аватарды ауыстыру', 'Change avatar')}><Avatar user={me} size={88} /></button>
            <div className="who-text"><b>{me.name}</b><small className="muted">{tr(ROLE_LABEL.child)} · {me.cls}</small></div>
          </div>
        </div>
        {notes.map(n => (
          <Fade key={n.id}><div className={'note ' + (n.status === 'unavailable' ? 'note-info' : 'note-good')}>
            <span className="note-emoji"><Icon name={n.type === 'help' ? 'helpHands' : n.status === 'ready' ? 'bookOpen' : 'library'} size={36} /></span>
            <div>
              <b>{noteText(n, db, tr)}</b>
              {n.reply && <div>{n.reply}</div>}
              <small className="muted" style={{ display: 'block' }}>{timeAgo(n.statusTs, lang)}</small>
            </div>
            <button className="icon-btn" onClick={() => setEventStatus(n.id, n.status, { childSeen: true })} aria-label="OK"><Icon name="check" size={24} /></button>
          </div></Fade>
        ))}
        <button className="help-btn" onClick={() => go('help')}>
          <Icon name="helpHands" size={38} /> {tr('Позвать взрослого', 'Ересекті шақыру', 'Call an adult')}
        </button>
        <div className="list">
          <QuestsRow go={go} />
          <button className="row" onClick={() => go('stories')}><Icon name="route" size={32} /><b style={{ flex: 1 }}>{tr('Что будет дальше', 'Не болады', 'What happens next')}</b><Icon name="next" size={22} /></button>
        </div>

        <button className="btn block" onClick={logout}><Icon name="exit" size={24} /> {tr('Выйти', 'Шығу', 'Log out')}</button>
      </div>
    </main>
  )
}

// Квесты в профиле: сколько сейчас, сколько новых, звёзды
function QuestsRow({ go }) {
  const { db, me } = useApp()
  const tr = useTr()
  const active = questsFor(db, me.id).filter(q => q.status === 'active').length
  const fresh = newQuests(db, me.id).length
  const stars = starsOf(db, me.id)
  return (
    <button className="row quest-entry" onClick={() => go('quests')}>
      <Icon name="star" size={32} />
      <span style={{ flex: 1 }}><b>{tr('Квесты', 'Квесттер', 'Quests')}</b><br />
        <small className="muted">{tr(`Сейчас: ${active} · звёзд: ${stars}`, `Қазір: ${active} · жұлдыз: ${stars}`, `Now: ${active} · stars: ${stars}`)}</small></span>
      {fresh > 0 && <span className="quest-new">{tr('Новый', 'Жаңа', 'New')}</span>}
      <Icon name="next" size={22} />
    </button>
  )
}

function noteText(n, db, tr) {
  if (n.type === 'help') {
    const a = userById(db, n.ackBy)
    return n.ackKind === 'write'
      ? `${a?.name} ${tr('написал(а) тебе', 'саған жазды', 'wrote to you')}`
      : `${a?.name} ${tr('идёт к тебе', 'саған келе жатыр', 'is coming to you')}`
  }
  return n.status === 'ready'
    ? tr('Книга готова! Подойди к стойке библиотекаря', 'Кітап дайын! Кітапханашыға кел', 'Your book is ready! Go to the librarian’s desk')
    : tr('Этой книги сейчас нет', 'Бұл кітап қазір жоқ', 'This book isn’t available now')
}

// Изменить профиль: аватар (животные, своё фото или свой рисунок) и анимированный баннер
function ProfileEdit({ onBack }) {
  const { me } = useApp()
  const tr = useTr()
  const [drawing, setDrawing] = useState(false)
  const [photo, setPhoto] = useState(null)   // object URL выбранной картинки
  const [bad, setBad] = useState(false)
  const file = useRef(null)
  const banner = me.banner || 'sky'
  const isPhoto = !!me.avatarImg && me.avatarKind === 'photo'
  const isDrawn = !!me.avatarImg && me.avatarKind !== 'photo'
  const pickPhoto = () => { setBad(false); file.current.value = ''; file.current.click() }
  const onFile = e => {
    const f = e.target.files?.[0]
    if (!f) return
    if (!f.type.startsWith('image/')) { setBad(true); return }
    setBad(false); setPhoto(URL.createObjectURL(f))
  }
  const closePhoto = () => { URL.revokeObjectURL(photo); setPhoto(null) }
  const input = <input ref={file} type="file" accept="image/*" hidden onChange={onFile} />
  if (drawing) return <DrawAvatar onBack={() => setDrawing(false)} onSave={img => { setProfile(me.id, { avatarImg: img, avatarKind: 'draw' }); setDrawing(false) }} />
  if (photo) return <>{input}<CropAvatar src={photo} onBack={closePhoto} onOther={pickPhoto}
    onBad={() => { closePhoto(); setBad(true) }}
    onSave={img => { setProfile(me.id, { avatarImg: img, avatarKind: 'photo' }); closePhoto() }} /></>
  return (
    <main>
      {input}
      <TopBar title={tr('Мой профиль', 'Менің профилім', 'My profile')} onBack={onBack} />
      <div className="pad">
        <div className="profile-top">
          <Banner id={banner} />
          <div className="profile-id"><span className="profile-av"><Avatar user={me} size={88} /></span><div className="who-text"><b>{me.name}</b></div></div>
        </div>
        <h2>{tr('Аватар', 'Аватар', 'Avatar')}</h2>
        <div className="avatar-grid" role="radiogroup" aria-label={tr('Аватар', 'Аватар', 'Avatar')}>
          {AVATARS.map(a => {
            const on = !me.avatarImg && me.avatar === a
            return <button key={a} role="radio" aria-checked={on} aria-label={a} className={'avatar-opt' + (on ? ' on' : '')}
              onClick={() => setProfile(me.id, { avatar: a, avatarImg: null, avatarKind: null })}><Avatar user={{ avatar: a, name: a }} size={72} /></button>
          })}
        </div>
        <div className="avatar-own">
          <button className={'avatar-opt own' + (isPhoto ? ' on' : '')} onClick={pickPhoto} aria-pressed={isPhoto}>
            {isPhoto ? <Avatar user={me} size={56} /> : <Icon name="camera" size={44} />}
            {tr('Своё фото', 'Өз суретің', 'My photo')}
          </button>
          <button className={'avatar-opt own' + (isDrawn ? ' on' : '')} onClick={() => setDrawing(true)} aria-pressed={isDrawn}>
            {isDrawn ? <Avatar user={me} size={56} /> : <Icon name="pencil" size={44} />}
            {tr('Нарисовать', 'Салу', 'Draw')}
          </button>
        </div>
        {bad && <p className="note note-info" role="alert">{tr('Эту картинку не получилось открыть. Попробуй другую.', 'Бұл суретті ашу мүмкін болмады. Басқасын таңда.', 'Couldn’t open this picture. Try another one.')}</p>}
        <h2>{tr('Баннер', 'Баннер', 'Banner')}</h2>
        <div className="banner-grid" role="radiogroup" aria-label={tr('Баннер', 'Баннер', 'Banner')}>
          {BANNERS.map(b => (
            <button key={b.id} role="radio" aria-checked={banner === b.id} className={'banner-opt' + (banner === b.id ? ' on' : '')} onClick={() => setProfile(me.id, { banner: b.id })}>
              <Banner id={b.id} className="mini" />{tr(b.name)}
            </button>
          ))}
        </div>
        <button className="btn primary block" onClick={onBack}><Icon name="check" size={22} /> {tr('Готово', 'Дайын', 'Done')}</button>
      </div>
    </main>
  )
}

// Своё фото: подвинуть и приблизить картинку в круге. Сохраняется маленькая копия 200×200 только на устройстве
function CropAvatar({ src, onBack, onOther, onSave, onBad }) {
  const tr = useTr()
  const canvas = useRef(null)
  const img = useRef(null)
  const view = useRef({ zoom: 1, x: 0, y: 0 })
  const pointers = useRef(new Map())
  const pinch = useRef(null)
  const [ready, setReady] = useState(false)
  const [zoom, setZoomState] = useState(1)
  const SIZE = 480

  const base = () => { const i = img.current; return Math.max(SIZE / i.naturalWidth, SIZE / i.naturalHeight) }
  const clamp = v => {
    const i = img.current, s = base() * v.zoom
    const mx = Math.max(0, (i.naturalWidth * s - SIZE) / 2), my = Math.max(0, (i.naturalHeight * s - SIZE) / 2)
    return { zoom: v.zoom, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) }
  }
  const paint = (ctx = canvas.current.getContext('2d'), size = SIZE) => {
    const i = img.current, v = view.current, k = size / SIZE, s = base() * v.zoom * k
    const w = i.naturalWidth * s, h = i.naturalHeight * s
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(i, (size - w) / 2 + v.x * k, (size - h) / 2 + v.y * k, w, h)
  }
  const set = v => { view.current = clamp(v); setZoomState(view.current.zoom); paint() }

  useEffect(() => {
    const i = new Image()
    i.onload = () => { img.current = i; view.current = { zoom: 1, x: 0, y: 0 }; setZoomState(1); setReady(true); paint() }
    i.onerror = onBad
    i.src = src
  }, [src])

  // колёсико мыши: свой обработчик, чтобы страница не прокручивалась
  useEffect(() => {
    const c = canvas.current
    const wheel = e => { if (!img.current) return; e.preventDefault(); set({ ...view.current, zoom: Math.min(4, Math.max(1, view.current.zoom - e.deltaY / 500)) }) }
    c.addEventListener('wheel', wheel, { passive: false })
    return () => c.removeEventListener('wheel', wheel)
  }, [])

  const pos = e => { const r = canvas.current.getBoundingClientRect(); return [(e.clientX - r.left) * SIZE / r.width, (e.clientY - r.top) * SIZE / r.height] }
  const down = e => {
    canvas.current.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, pos(e))
    if (pointers.current.size === 2) { const [a, b] = [...pointers.current.values()]; pinch.current = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), zoom: view.current.zoom } }
  }
  const move = e => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev || !ready) return
    const p = pos(e)
    pointers.current.set(e.pointerId, p)
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()]
      const d = Math.hypot(a[0] - b[0], a[1] - b[1])
      set({ ...view.current, zoom: Math.min(4, Math.max(1, pinch.current.zoom * d / pinch.current.d)) })
    } else if (pointers.current.size === 1) {
      set({ ...view.current, x: view.current.x + p[0] - prev[0], y: view.current.y + p[1] - prev[1] })
    }
  }
  const up = e => { pointers.current.delete(e.pointerId); if (pointers.current.size < 2) pinch.current = null }
  const zoomTo = z => set({ ...view.current, zoom: Math.min(4, Math.max(1, z)) })
  const nudge = (dx, dy) => set({ ...view.current, x: view.current.x + dx, y: view.current.y + dy })
  const keys = e => {
    const step = 24, map = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }
    if (map[e.key]) { e.preventDefault(); nudge(...map[e.key]) }
    if (e.key === '+' || e.key === '=') zoomTo(view.current.zoom + 0.2)
    if (e.key === '-') zoomTo(view.current.zoom - 0.2)
  }
  const save = () => {
    const t = document.createElement('canvas'); t.width = t.height = 200
    paint(t.getContext('2d'), 200)
    onSave(t.toDataURL('image/jpeg', 0.86))
  }
  return (
    <main>
      <TopBar title={tr('Своё фото', 'Өз суретің', 'My photo')} onBack={onBack} />
      <div className="pad draw-av crop-av">
        <canvas ref={canvas} width={SIZE} height={SIZE} tabIndex={0} onKeyDown={keys}
          aria-label={tr('Фото в круге. Двигай пальцем или стрелками', 'Шеңбердегі сурет. Саусақпен немесе тілшелермен жылжыт', 'Photo in the circle. Drag it, or use the arrow keys')}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          />
        <p className="muted crop-hint">{tr('Подвинь фото пальцем', 'Суретті саусақпен жылжыт', 'Drag the photo with your finger')}</p>
        <div className="zoom-row">
          <button className="zoom-btn" onClick={() => zoomTo(zoom - 0.25)} disabled={!ready || zoom <= 1} aria-label={tr('Отдалить', 'Алыстату', 'Zoom out')}>−</button>
          <input type="range" min="1" max="4" step="0.01" value={zoom} disabled={!ready}
            aria-label={tr('Масштаб', 'Масштаб', 'Zoom')} onChange={e => zoomTo(+e.target.value)} />
          <button className="zoom-btn" onClick={() => zoomTo(zoom + 0.25)} disabled={!ready || zoom >= 4} aria-label={tr('Приблизить', 'Жақындату', 'Zoom in')}>+</button>
        </div>
        <p className="muted crop-hint">{tr('Фото остаётся только на этом устройстве.', 'Сурет тек осы құрылғыда қалады.', 'The photo stays on this device only.')}</p>
        <div className="actions" style={{ width: '100%' }}>
          <button className="btn" onClick={onOther}><Icon name="camera" size={22} /> {tr('Другое фото', 'Басқа сурет', 'Another photo')}</button>
          <button className="btn primary" disabled={!ready} onClick={save}><Icon name="check" size={22} /> {tr('Сохранить', 'Сақтау', 'Save')}</button>
        </div>
      </div>
    </main>
  )
}

// Свой аватар: рисунок в круге, как на «Листе»
const AV_COLORS = ['#26306b', '#e8604f', '#ffb547', '#2fa36b', '#4f7fe0', '#8e5bd6']
function DrawAvatar({ onBack, onSave }) {
  const tr = useTr()
  const canvas = useRef(null)
  const drawing = useRef(false)
  const last = useRef(null)
  const [color, setColor] = useState(AV_COLORS[0])
  const [bg, setBg] = useState('#fff1cf')
  const [dirty, setDirty] = useState(false)
  const SIZE = 480
  const paintBg = fill => { const ctx = canvas.current.getContext('2d'); ctx.fillStyle = fill; ctx.fillRect(0, 0, SIZE, SIZE) }
  useEffect(() => { paintBg(bg) }, [])
  const pos = e => { const r = canvas.current.getBoundingClientRect(); return [(e.clientX - r.left) * SIZE / r.width, (e.clientY - r.top) * SIZE / r.height] }
  const line = p => {
    const ctx = canvas.current.getContext('2d')
    ctx.strokeStyle = color; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.beginPath(); ctx.moveTo(...(last.current || p)); ctx.lineTo(...p); ctx.stroke()
    last.current = p; setDirty(true)
  }
  const save = () => {
    const t = document.createElement('canvas'); t.width = t.height = 160
    t.getContext('2d').drawImage(canvas.current, 0, 0, 160, 160)
    onSave(t.toDataURL('image/png'))
  }
  return (
    <main>
      <TopBar title={tr('Нарисуй себя', 'Өзіңді сал', 'Draw yourself')} onBack={onBack} />
      <div className="pad draw-av">
        <canvas ref={canvas} width={SIZE} height={SIZE} aria-label={tr('Холст для аватара', 'Аватар кенебі', 'Avatar canvas')}
          onPointerDown={e => { canvas.current.setPointerCapture(e.pointerId); drawing.current = true; last.current = null; line(pos(e)) }}
          onPointerMove={e => drawing.current && line(pos(e))}
          onPointerUp={() => { drawing.current = false; last.current = null }} onPointerCancel={() => { drawing.current = false }} />
        <div className="colors">{AV_COLORS.map(c => <button key={c} className={'color' + (c === color ? ' on' : '')} style={{ background: c }} aria-label={c} onClick={() => setColor(c)} />)}</div>
        <div className="colors">{['#fff1cf', '#ffe3d8', '#e2f6ec', '#e1ecff', '#efe8ff', '#ffffff'].map(c =>
          <button key={c} className={'color bg' + (c === bg ? ' on' : '')} style={{ background: c }} aria-label={tr('Фон', 'Фон', 'Background')} onClick={() => { setBg(c); paintBg(c); setDirty(false) }} />)}</div>
        <div className="actions" style={{ width: '100%' }}>
          <button className="btn" onClick={() => { paintBg(bg); setDirty(false) }}><Icon name="trash" size={22} /> {tr('Стереть', 'Өшіру', 'Clear')}</button>
          <button className="btn primary" disabled={!dirty} onClick={save}><Icon name="check" size={22} /> {tr('Сохранить', 'Сақтау', 'Save')}</button>
        </div>
      </div>
    </main>
  )
}
