// Хранилище демо-данных: localStorage + синхронизация между вкладками.
// В пилоте этот модуль заменяется на сервер (Supabase/Postgres) с тем же API.
import { useSyncExternalStore } from 'react'
import { makeSeed, seedQuests } from './seed'

const KEY = 'qalai-db-v2'
const listeners = new Set()
let channel = null
try { channel = new BroadcastChannel('tihiy-golos') } catch { /* старые браузеры */ }

let memoryFallback = null
function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw)
      // старые демо-данные без квестов: добавляем демо-квесты один раз
      if (!d.quests) { d.quests = seedQuests(Date.now()); save(d, false) }
      return d
    }
  } catch { /* localStorage может быть недоступен */ }
  if (memoryFallback) return memoryFallback
  const s = makeSeed(Date.now())
  save(s, false)
  return s
}
function save(db, notify = true) {
  memoryFallback = db
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* квота/песочница */ }
  if (notify) channel?.postMessage('changed')
}

let db = load()
function emit() { listeners.forEach(l => l()) }
channel && (channel.onmessage = () => { db = load(); emit() })
window.addEventListener('storage', e => { if (e.key === KEY) { db = load(); emit() } })

export function getDb() { return db }
export function update(fn) {
  const next = structuredClone(db)
  fn(next)
  db = next
  save(db)
  emit()
}
// профиль: аватар, свой рисунок, баннер
export function setProfile(userId, patch) {
  update(d => { const u = d.users.find(x => x.id === userId); if (u) Object.assign(u, patch) })
}
export function resetDemo() {
  db = makeSeed(Date.now())
  save(db)
  emit()
}
export function useDb() {
  return useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb) }, () => db)
}

export const uid = () => Math.random().toString(36).slice(2, 10)

// ---------- действия ----------
export function addEvent(ev) {
  const e = { id: uid(), ts: Date.now(), status: 'new', ...ev }
  update(d => { d.events.push(e) })
  return e
}
export function setEventStatus(id, status, extra = {}) {
  update(d => {
    const e = d.events.find(x => x.id === id)
    if (e) Object.assign(e, { status, statusTs: Date.now(), ...extra })
  })
}
export function bumpPhrase(userId, phraseId) {
  update(d => {
    d.usage[userId] ??= {}
    d.usage[userId][phraseId] = (d.usage[userId][phraseId] || 0) + 1
  })
}
export function addCustomPhrase(userId, text, emoji) {
  update(d => { d.customPhrases.push({ id: 'c_' + uid(), owner: userId, ru: text, kk: text, en: text, emoji: emoji || 'chat', cat: 'mine' }) })
}

export const userById = (d, id) => d.users.find(u => u.id === id)
export const trustedAdults = (d, childId) =>
  (userById(d, childId)?.trusted || []).map(id => userById(d, id)).filter(Boolean)
