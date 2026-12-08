import { QUEST_TEMPLATES } from './content.js'

// Обезличенные тестовые данные для демо
const DAY = 86400000
export function makeSeed(now) {
  const users = [
    { id: 'c1', role: 'child', name: 'Алия', avatar: 'fox', cls: '5А', trusted: ['t1', 'p1', 'par1'], parent: 'par1' },
    { id: 'c2', role: 'child', name: 'Тимур', avatar: 'turtleAv', cls: '5А', trusted: ['t1', 'p1'], parent: null },
    { id: 'c3', role: 'child', name: 'Дана', avatar: 'panda', cls: '5А', trusted: ['t1', 'p1'], parent: null },
    { id: 't1', role: 'teacher', name: 'Айгерим апай', avatar: null, cls: '5А' },
    { id: 'p1', role: 'psych', name: 'Марат ағай', avatar: null },
    { id: 'par1', role: 'parent', name: 'Мама Алии', avatar: null, children: ['c1'] },
    { id: 'lib1', role: 'librarian', name: 'Сауле апай', avatar: null },
  ]
  // неделя эмоций для Алии: к концу недели больше тревоги (чтобы дневник показал паттерн)
  const plan = [
    ['joy', 'calm'], ['calm', 'joy'], ['calm', 'tired'], ['sad', 'calm'],
    ['fear', 'sad'], ['sad', 'fear'], ['fear'],
  ]
  const reasons = ['lessons', 'friends', 'noise']
  const events = []
  let n = 0
  plan.forEach((day, i) => {
    day.forEach((emo, j) => {
      const ts = now - (6 - i) * DAY - (j ? 2 : 5) * 3600000
      events.push({ id: 'e' + n++, type: 'emotion', from: 'c1', ts, status: 'seen',
        payload: { emotion: emo, intensity: 1 + ((i + j) % 3), reason: ['sad', 'fear'].includes(emo) ? reasons[(i + j) % 3] : null } })
    })
  })
  ;[['c2', 'calm'], ['c2', 'joy'], ['c3', 'tired'], ['c3', 'calm']].forEach(([c, e], k) =>
    events.push({ id: 'e' + n++, type: 'emotion', from: c, ts: now - (k + 1) * DAY, status: 'seen', payload: { emotion: e, intensity: 2 } }))
  events.push({ id: 'e' + n++, type: 'phrase', from: 'c1', ts: now - 2 * DAY, status: 'seen', payload: { phraseId: 'loud', text: 'Здесь слишком шумно' } })
  events.push({ id: 'e' + n++, type: 'help', from: 'c1', to: 't1', ts: now - 3 * DAY, status: 'ack', statusTs: now - 3 * DAY + 4 * 60000,
    payload: { reason: 'panic' }, ackBy: 't1', ackKind: 'go', childSeen: true })

  return {
    version: 1,
    users,
    events,
    usage: { c1: { loud: 4, nounder: 3, thanks: 2 } },
    customPhrases: [],
    contacts: [
      { id: 'k1', a: 'c1', b: 'c2', status: 'active', ts: now - 10 * DAY, approvedBy: 'par1' },
    ],
    contactCodes: [],
    groups: [{ id: 'g1', name: '5А · Наш класс', owner: 't1', members: ['t1', 'c1', 'c2', 'c3'], kidsCanWrite: true }],
    messages: [
      { id: 'm1', chat: 'g1', from: 't1', ts: now - DAY, text: 'Ребята, завтра идём в библиотеку на 3-м уроке.' },
      { id: 'm2', chat: 'g1', from: 'c3', ts: now - DAY + 600000, text: 'Ура!' },
      { id: 'm3', chat: 'k1', from: 'c2', ts: now - 2 * DAY, text: 'Привет! Что задали по математике?' },
      { id: 'm4', chat: 'k1', from: 'c1', ts: now - 2 * DAY + 300000, text: '№ 245 и 246' },
    ],
    flags: [],
    quests: seedQuests(now),
  }
}

// демо: несколько квестов, чтобы сразу было что показать
export function seedQuests(now) {
  const H = 3600000, D = 24 * H
  const steps = id => QUEST_TEMPLATES.find(t => t.id === id).steps
  const q = (id, o) => ({ id, stepsDone: o.steps.map(() => o.status !== 'active'), seen: true, ...o })
  return [
    q('qs1', { batch: 'bs1', from: 'par1', to: 'c1', tpl: 'section', icon: 'run', steps: steps('section'), due: 'week', ts: now - 2 * H, status: 'active', seen: false }),
    q('qs2', { batch: 'bs2', from: 't1', to: 'c1', tpl: 'library', icon: 'library', steps: steps('library'), due: 'week', ts: now - D, status: 'done', doneTs: now - 3 * H, feeling: 'good' }),
    q('qs3', { batch: 'bs2', from: 't1', to: 'c2', tpl: 'library', icon: 'library', steps: steps('library'), due: 'week', ts: now - D, status: 'confirmed', doneTs: now - 20 * H, confirmTs: now - 18 * H }),
    q('qs4', { batch: 'bs2', from: 't1', to: 'c3', tpl: 'library', icon: 'library', steps: steps('library'), due: 'week', ts: now - D, status: 'active' }),
    q('qs5', { batch: 'bs3', from: 'par1', to: 'c1', tpl: 'home', icon: 'home', steps: steps('home'), due: null, ts: now - 3 * D, status: 'confirmed', doneTs: now - 2 * D, confirmTs: now - 2 * D + H, feeling: 'ok' }),
  ]
}
