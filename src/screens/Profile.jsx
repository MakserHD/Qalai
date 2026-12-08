import { useEffect, useRef, useState } from 'react'
import { useApp, useTr, TopBar, timeAgo } from '../lib/ui'
import { ROLE_LABEL } from '../lib/content'
import { setEventStatus, setProfile, userById } from '../lib/store'
import { Fade } from '../components/motion'
import Icon, { Avatar, AVATARS } from '../components/Icon'
import Banner, { BANNERS } from '../components/Banner'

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
          <button className="row" onClick={() => go('stories')}><Icon name="route" size={32} /><b style={{ flex: 1 }}>{tr('Что будет дальше', 'Не болады', 'What happens next')}</b><Icon name="next" size={22} /></button>
        </div>

        <button className="btn block" onClick={logout}><Icon name="exit" size={24} /> {tr('Выйти', 'Шығу', 'Log out')}</button>
      </div>
    </main>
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

// Изменить профиль: аватар (животные или свой рисунок) и анимированный баннер
function ProfileEdit({ onBack }) {
  const { me } = useApp()
  const tr = useTr()
  const [drawing, setDrawing] = useState(false)
  const banner = me.banner || 'sky'
  if (drawing) return <DrawAvatar onBack={() => setDrawing(false)} onSave={img => { setProfile(me.id, { avatarImg: img }); setDrawing(false) }} />
  return (
    <main>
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
              onClick={() => setProfile(me.id, { avatar: a, avatarImg: null })}><Avatar user={{ avatar: a, name: a }} size={72} /></button>
          })}
          <button className={'avatar-opt draw' + (me.avatarImg ? ' on' : '')} onClick={() => setDrawing(true)}>
            {me.avatarImg ? <Avatar user={me} size={56} /> : <Icon name="pencil" size={40} />}
            {tr('Нарисовать', 'Салу', 'Draw')}
          </button>
        </div>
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
