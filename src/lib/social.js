// Безопасные контакты: только при личной встрече (код/QR живёт 10 минут) + подтверждение взрослым
import { update, uid, getDb } from './store'
import { BLOCKED_WORDS } from './content'

export const CODE_TTL = 10 * 60000

export function makeCode(owner) {
  const code = String(Math.floor(100000 + Math.random() * 900000))
  update(d => {
    d.contactCodes = d.contactCodes.filter(c => c.owner !== owner && c.expires > Date.now())
    d.contactCodes.push({ code, owner, expires: Date.now() + CODE_TTL })
  })
  return code
}

// возвращает { ok, error }
export function redeemCode(me, raw) {
  const code = String(raw).replace(/\D/g, '')
  const d = getDb()
  const c = d.contactCodes.find(x => x.code === code)
  if (!c || c.expires < Date.now()) return { ok: false, error: 'bad' }
  if (c.owner === me) return { ok: false, error: 'self' }
  if (d.contacts.some(k => (k.a === me && k.b === c.owner) || (k.b === me && k.a === c.owner))) return { ok: false, error: 'exists' }
  update(x => {
    x.contacts.push({ id: 'k' + uid(), a: me, b: c.owner, status: 'pending', ts: Date.now() })
    x.contactCodes = x.contactCodes.filter(y => y.code !== code)
  })
  return { ok: true, other: c.owner }
}

// Кто может подтвердить контакт: родители детей или классный руководитель
export function canApprove(d, adult, k) {
  const kids = [k.a, k.b].map(id => d.users.find(u => u.id === id))
  if (adult.role === 'parent') return kids.some(c => adult.children?.includes(c.id))
  if (adult.role === 'teacher') return kids.some(c => c.cls === adult.cls)
  return false
}
export function setContact(id, status, by) {
  update(d => { const k = d.contacts.find(x => x.id === id); if (k) Object.assign(k, { status, approvedBy: by }) })
}

export function checkText(text) {
  const low = text.toLowerCase()
  return !BLOCKED_WORDS.some(w => low.includes(w))
}
export function sendMessage(chat, from, text, extra = {}) {
  if (!checkText(text)) {
    update(d => { d.flags.push({ id: uid(), chat, from, ts: Date.now(), text }) })
    return false
  }
  update(d => { d.messages.push({ id: 'm' + uid(), chat, from, ts: Date.now(), text, ...extra }) })
  return true
}
export function hideMessage(id) { update(d => { const m = d.messages.find(x => x.id === id); if (m) m.hidden = true }) }
export function setGroupWrite(gid, v) { update(d => { const g = d.groups.find(x => x.id === gid); if (g) g.kidsCanWrite = v }) }
export function createGroup(owner, name, members) {
  update(d => { d.groups.push({ id: 'g' + uid(), name, owner, members: [owner, ...members], kidsCanWrite: true }) })
}

export const dmId = (adultId, childId) => `dm_${adultId}_${childId}`

// список чатов пользователя
export function chatsFor(d, me) {
  const u = id => d.users.find(x => x.id === id)
  const res = []
  d.groups.filter(g => g.members.includes(me.id)).forEach(g => res.push({ id: g.id, title: g.name, avatarUser: { name: g.name, avatar: 'group' }, kind: 'group', group: g }))
  if (me.role === 'child') {
    d.contacts.filter(k => k.status === 'active' && (k.a === me.id || k.b === me.id)).forEach(k => {
      const o = u(k.a === me.id ? k.b : k.a); res.push({ id: k.id, title: o.name, avatarUser: o, kind: 'friend' })
    })
    ;(me.trusted || []).map(u).forEach(a => res.push({ id: dmId(a.id, me.id), title: a.name, avatarUser: a, kind: 'adult' }))
  } else {
    d.users.filter(c => c.role === 'child' && c.trusted?.includes(me.id)).forEach(c => res.push({ id: dmId(me.id, c.id), title: c.name, avatarUser: c, kind: 'adult' }))
  }
  return res.map(c => {
    const msgs = d.messages.filter(m => m.chat === c.id && !m.hidden)
    return { ...c, last: msgs[msgs.length - 1] }
  })
}
