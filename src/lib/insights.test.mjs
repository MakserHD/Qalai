import assert from 'node:assert'
import { buildInsights, sortByUsage } from './insights.js'
import { makeSeed } from './seed.js'
const now = Date.now()
const s = makeSeed(now)
const r = buildInsights(s.events, 'c1', now)
assert.ok(r.hardStreak >= 3, 'серия трудных дней найдена')
assert.ok(r.notes.some(n => n.key === 'streak'))
assert.ok(r.trend < 0)
assert.equal(r.helps, 1)
assert.equal(r.avgResponseMin, 4)
const empty = buildInsights([], 'c9', now)
assert.ok(empty.notes.some(n => n.key === 'empty'))
assert.deepEqual(sortByUsage([{ id: 'a' }, { id: 'b' }], { b: 3 }).map(x => x.id), ['b', 'a'])
console.log('insights: ok', r.notes)
