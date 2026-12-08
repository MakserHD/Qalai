// Квесты: маленькое задание от взрослого (родитель — своему ребёнку, учитель — ученику или всему классу).
// Ребёнок отмечает шаги и «Я сделал(а)» без слов, взрослый подтверждает — ребёнку звезда.
// Звёзды видит только сам ребёнок и его взрослые: без рейтингов и сравнения с другими.
import { update, uid, userById } from './store'
import { QUEST_TEMPLATES } from './content'

export { QUEST_TEMPLATES }

export const tplById = id => QUEST_TEMPLATES.find(t => t.id === id)

// Как прошло: три лица, можно пропустить
export const QUEST_FEELINGS = [
  { id: 'good', icon: 'joy', ru: 'Хорошо', kk: 'Жақсы', en: 'Good' },
  { id: 'ok', icon: 'calm', ru: 'Нормально', kk: 'Орташа', en: 'Okay' },
  { id: 'hard', icon: 'tired', ru: 'Трудно', kk: 'Қиын', en: 'Hard' },
]

export const questTitle = (q, tr) => q.tpl ? tr(tplById(q.tpl)) : q.text
export const questIcon = q => q.icon || tplById(q.tpl)?.icon || 'star'
export const stepText = (s, tr) => typeof s === 'string' ? s : tr(s)

// кому взрослый может дать квест: родитель — своим детям, учитель — своему классу
export function questKids(d, me) {
  if (me.role === 'parent') return (me.children || []).map(id => userById(d, id)).filter(Boolean)
  if (me.role === 'teacher') return d.users.filter(u => u.role === 'child' && u.cls === me.cls)
  return []
}
export const canGiveQuests = me => me.role === 'parent' || me.role === 'teacher'

export const questsFor = (d, childId) => (d.quests || []).filter(q => q.to === childId)
export const questsFrom = (d, adultId) => (d.quests || []).filter(q => q.from === adultId)
export const starsOf = (d, childId) => questsFor(d, childId).filter(q => q.status === 'confirmed').length
export const newQuests = (d, childId) => questsFor(d, childId).filter(q => q.status === 'active' && !q.seen)

// дать квест: одному или нескольким детям (у каждого свой экземпляр, общий batch)
export function giveQuest({ from, to, tpl, text, steps, due }) {
  const batch = uid()
  const t = tpl && tplById(tpl)
  update(d => {
    d.quests ??= []
    to.forEach(childId => d.quests.push({
      id: 'q' + uid(), batch, from, to: childId, tpl: tpl || null, text: tpl ? null : text,
      icon: t?.icon || 'star', steps, stepsDone: steps.map(() => false), due: due || null,
      ts: Date.now(), status: 'active', seen: false,
    }))
  })
  return batch
}
const patch = (id, fn) => update(d => { const q = (d.quests || []).find(x => x.id === id); if (q) fn(q) })
export const markSeen = childId => update(d => { (d.quests || []).forEach(q => { if (q.to === childId && !q.seen) q.seen = true }) })
export const toggleStep = (id, i) => patch(id, q => { q.stepsDone[i] = !q.stepsDone[i] })
export const markDone = (id, feeling) => patch(id, q => { q.status = 'done'; q.doneTs = Date.now(); q.feeling = feeling || null; q.stepsDone = q.stepsDone.map(() => true) })
export const confirmQuest = id => patch(id, q => { q.status = 'confirmed'; q.confirmTs = Date.now() })
export const notYet = id => patch(id, q => { q.status = 'active'; q.doneTs = null; q.feeling = null; q.notYet = true })
export const removeQuest = id => update(d => { d.quests = (d.quests || []).filter(q => q.id !== id) })

