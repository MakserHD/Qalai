// Дневник для взрослого: собственная логика анализа событий ребёнка.
// Важно: это наблюдения, а не диагноз. Тексты сформулированы как «повод поговорить».
import { EMOTIONS } from './content.js'

const DAY = 86400000
const scoreOf = id => EMOTIONS.find(e => e.id === id)?.score ?? 0
const dayKey = ts => { const d = new Date(ts); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }
const partOfDay = ts => { const h = new Date(ts).getHours(); return h < 12 ? 'morning' : h < 16 ? 'day' : 'evening' }

export function buildInsights(events, childId, now = Date.now(), days = 7) {
  const from = now - days * DAY
  const mine = events.filter(e => e.from === childId && e.ts >= from)
  const emotions = mine.filter(e => e.type === 'emotion')

  // 1) распределение эмоций
  const counts = {}
  emotions.forEach(e => { counts[e.payload.emotion] = (counts[e.payload.emotion] || 0) + 1 })

  // 2) настроение по дням (среднее с учётом силы эмоции)
  const byDay = []
  for (let i = days - 1; i >= 0; i--) {
    const ts = now - i * DAY
    const k = dayKey(ts)
    const list = emotions.filter(e => dayKey(e.ts) === k)
    const avg = list.length ? list.reduce((s, e) => s + scoreOf(e.payload.emotion) * (e.payload.intensity || 2) / 2, 0) / list.length : null
    byDay.push({ ts, avg, n: list.length, top: list.length ? mode(list.map(e => e.payload.emotion)) : null })
  }

  // 3) серия трудных дней подряд (с конца)
  let hardStreak = 0
  for (let i = byDay.length - 1; i >= 0; i--) {
    if (byDay[i].avg === null) continue
    if (byDay[i].avg < 0) hardStreak++
    else break
  }

  // 4) тренд: вторая половина недели против первой
  const half = Math.floor(byDay.length / 2)
  const avgOf = arr => { const v = arr.filter(d => d.avg !== null); return v.length ? v.reduce((s, d) => s + d.avg, 0) / v.length : null }
  const a1 = avgOf(byDay.slice(0, half)), a2 = avgOf(byDay.slice(half))
  const trend = a1 === null || a2 === null ? 0 : a2 - a1

  // 5) частые причины трудных эмоций и время суток
  const hard = emotions.filter(e => scoreOf(e.payload.emotion) < 0)
  const reasons = {}
  hard.forEach(e => { if (e.payload.reason) reasons[e.payload.reason] = (reasons[e.payload.reason] || 0) + 1 })
  const parts = {}
  hard.forEach(e => { const p = partOfDay(e.ts); parts[p] = (parts[p] || 0) + 1 })

  // 6) сигналы помощи и скорость ответа взрослых
  const helps = mine.filter(e => e.type === 'help')
  const answered = helps.filter(h => h.statusTs && h.status !== 'new')
  const avgResponseMin = answered.length ? Math.round(answered.reduce((s, h) => s + (h.statusTs - h.ts), 0) / answered.length / 60000) : null

  // 7) какие фразы ребёнок использует (что ему трудно сказать вслух)
  const phrases = {}
  mine.filter(e => e.type === 'phrase').forEach(e => { phrases[e.payload.text] = (phrases[e.payload.text] || 0) + 1 })

  // Мягкие подсказки взрослому
  const notes = []
  if (hardStreak >= 3) notes.push({ level: 'warn', key: 'streak', n: hardStreak })
  if (trend <= -1) notes.push({ level: 'warn', key: 'trendDown' })
  if (trend >= 1) notes.push({ level: 'good', key: 'trendUp' })
  const topReason = top(reasons)
  if (topReason && reasons[topReason] >= 2) notes.push({ level: 'info', key: 'reason', reason: topReason })
  const topPart = top(parts)
  if (topPart && parts[topPart] >= 2) notes.push({ level: 'info', key: 'part', part: topPart })
  if (helps.length) notes.push({ level: 'info', key: 'helps', n: helps.length, min: avgResponseMin })
  if (!emotions.length) notes.push({ level: 'info', key: 'empty' })

  return { counts, byDay, hardStreak, trend, reasons, parts, helps: helps.length, avgResponseMin, phrases, notes, total: mine.length }
}

function mode(arr) { const c = {}; arr.forEach(x => { c[x] = (c[x] || 0) + 1 }); return top(c) }
function top(obj) { let best = null; for (const k in obj) if (best === null || obj[k] > obj[best]) best = k; return best }

// Сортировка карточек-фраз: часто используемые поднимаются наверх (персонализация)
export function sortByUsage(phrases, usage = {}) {
  return [...phrases].sort((a, b) => (usage[b.id] || 0) - (usage[a.id] || 0))
}
