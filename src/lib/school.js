// «Школа»: расписание и оценки из Bilimland.
// У Bilimland нет открытого API, поэтому в демо это тестовые данные 5А,
// а вход «через Bilimland» показывает, как будет выглядеть партнёрское подключение.
import { update } from './store'

export const SUBJECTS = {
  math: { ru: 'Математика', kk: 'Математика', en: 'Math', icon: 'chart' },
  kaz: { ru: 'Казахский язык', kk: 'Қазақ тілі', en: 'Kazakh', icon: 'chat' },
  rus: { ru: 'Русский язык', kk: 'Орыс тілі', en: 'Russian', icon: 'chat' },
  eng: { ru: 'Английский язык', kk: 'Ағылшын тілі', en: 'English', icon: 'chat' },
  sci: { ru: 'Естествознание', kk: 'Жаратылыстану', en: 'Science', icon: 'flask' },
  hist: { ru: 'История Казахстана', kk: 'Қазақстан тарихы', en: 'History of Kazakhstan', icon: 'map' },
  lit: { ru: 'Литература', kk: 'Әдебиет', en: 'Literature', icon: 'bookOpen' },
  art: { ru: 'Рисование', kk: 'Бейнелеу өнері', en: 'Art', icon: 'sheet' },
  pe: { ru: 'Физкультура', kk: 'Дене шынықтыру', en: 'PE', icon: 'ball' },
  it: { ru: 'Информатика', kk: 'Информатика', en: 'Computer science', icon: 'phone' },
  music: { ru: 'Музыка', kk: 'Музыка', en: 'Music', icon: 'speaker' },
  lib: { ru: 'Библиотечный час', kk: 'Кітапхана сағаты', en: 'Library hour', icon: 'library' },
}

export const BELLS = ['08:00', '08:55', '09:55', '10:50', '11:45', '12:40']
export const LESSON_MIN = 45

// Пн–Пт, 5А. [предмет, кабинет]
export const WEEK = [
  [['math', 204], ['kaz', 112], ['sci', 301], ['eng', 208], ['pe', 'зал']],
  [['rus', 110], ['math', 204], ['hist', 215], ['art', 105], ['it', 310], ['music', 102]],
  [['kaz', 112], ['eng', 208], ['lib', 'библ.'], ['math', 204], ['lit', 110]],
  [['math', 204], ['rus', 110], ['sci', 301], ['pe', 'зал'], ['kaz', 112]],
  [['lit', 110], ['eng', 208], ['math', 204], ['hist', 215], ['it', 310]],
]

export const DAY_NAMES = {
  ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'], kk: ['Дс', 'Сс', 'Ср', 'Бс', 'Жм'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
}

// день недели 0..4 (выходные показывают понедельник)
export const schoolDay = (d = new Date()) => { const w = d.getDay(); return w >= 1 && w <= 5 ? w - 1 : 0 }

// какой урок идёт сейчас или будет следующим (по звонкам)
export function lessonNow(d = new Date()) {
  const w = d.getDay()
  if (w < 1 || w > 5) return null
  const min = d.getHours() * 60 + d.getMinutes()
  const lessons = WEEK[w - 1]
  for (let i = 0; i < lessons.length; i++) {
    const [h, m] = BELLS[i].split(':').map(Number)
    const start = h * 60 + m
    if (min < start) return { i, state: 'next' }
    if (min < start + LESSON_MIN) return { i, state: 'now' }
  }
  return null
}

// Тестовые оценки (5-балльная шкала): у каждого ребёнка свои, но всегда одинаковые
function rnd(seed) { let x = 0; for (const ch of seed) x = (x * 31 + ch.charCodeAt(0)) % 2147483647; return () => (x = (x * 48271) % 2147483647) / 2147483647 }
export function gradesFor(childId, now = Date.now()) {
  const r = rnd(childId)
  const subjects = ['math', 'kaz', 'rus', 'eng', 'sci', 'hist', 'lit', 'it']
  return subjects.map(s => {
    const base = 3.6 + r() * 1.3
    const marks = Array.from({ length: 5 }, (_, k) => ({
      v: Math.max(2, Math.min(5, Math.round(base + (r() - 0.5) * 1.6))),
      ts: now - (k * 3 + Math.floor(r() * 3) + 1) * 86400000,
    }))
    const avg = marks.reduce((a, m) => a + m.v, 0) / marks.length
    return { subject: s, marks, avg: Math.round(avg * 10) / 10 }
  })
}

export const isLinked = (db, userId) => !!db.bilimland?.[userId]
export function setLinked(userId, on) {
  update(d => {
    d.bilimland = d.bilimland || {}
    if (on) d.bilimland[userId] = Date.now(); else delete d.bilimland[userId]
  })
}
