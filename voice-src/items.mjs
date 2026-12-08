import { PHRASES, STORIES, LIB_ACTIONS, GENRES, BOOKS } from '../src/lib/content.js'
const out = {}
for (const lang of ['kk', 'ru', 'en']) {
  const a = [], b = []
  for (const p of PHRASES) a.push({ key: 'phrase:' + p.id, text: p[lang] })
  for (const x of LIB_ACTIONS) a.push({ key: 'lib:' + x.id, text: x['say_' + lang] })
  for (const g of GENRES) a.push({ key: 'genre:' + g.id, text: g[lang] })
  for (const bk of BOOKS) a.push({ key: 'book:' + bk.id, text: bk.title })
  for (const s of STORIES) s.steps.forEach((st, i) => b.push({ key: `step:${s.id}:${i}`, text: st[lang] }))
  out[lang] = { a, b }
}
console.log(JSON.stringify(out))
