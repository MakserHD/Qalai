// Квесты: учитель даёт квест всему классу, ребёнок отмечает шаги и «Я сделал(а)», взрослый подтверждает — звезда.
// Запуск: npm run preview, затем node tests/e2e/quests.mjs http://localhost:4173/
import { chromium } from 'playwright-core'
const base = process.argv[2] || 'http://localhost:4173/'
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message))
const fail = m => { errs.push(m); console.log('FAIL', m) }
const quests = () => p.evaluate(() => JSON.parse(localStorage.getItem('qalai-db-v2')).quests)
await p.goto(base)
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('tg_lang', 'ru'); localStorage.setItem('tg_welcome', '1') })
await p.reload(); await p.waitForTimeout(600)

// учитель: квест «Прочитать 10 страниц» всему классу на сегодня
await p.getByRole('button', { name: /Взрослый/ }).click(); await p.getByText('Айгерим апай').click(); await p.waitForTimeout(800)
await p.getByRole('button', { name: /Дать квест/ }).click(); await p.waitForTimeout(500)
await p.getByRole('button', { name: /Весь класс/ }).click()
await p.getByRole('radio', { name: /Прочитать 10 страниц/ }).click()
await p.getByRole('button', { name: 'Сегодня', exact: true }).click()
await p.locator('.give-quest .btn.primary.xl').click(); await p.waitForTimeout(500)
const given = (await quests()).filter(q => q.tpl === 'read')
if (given.length !== 3 || given.some(q => q.due !== 'today')) fail('class quest not given to all 3 kids')
if (!(await p.getByText(/Квест отправлен/).isVisible())) fail('no confirmation after giving a quest')
await p.getByLabel('Выйти').click(); await p.waitForTimeout(400)

// ребёнок: новый квест виден на вкладке «Профиль», шаги и «Я сделал(а)»
await p.getByRole('button', { name: /Ученик/ }).click(); await p.locator('button').filter({ hasText: 'Алия' }).first().click(); await p.waitForTimeout(600)
if (!(await p.locator('.tabbar button').last().locator('.badge').isVisible())) fail('no badge for new quests')
await p.locator('.tabbar button').last().click(); await p.waitForTimeout(700)
await p.locator('.quest-entry').click(); await p.waitForTimeout(700)
const card = p.locator('.quest-card').filter({ hasText: 'Сходить в секцию' })
await card.getByRole('checkbox').first().click()
if ((await card.getByRole('checkbox').first().getAttribute('aria-checked')) !== 'true') fail('step did not toggle')
await card.getByRole('button', { name: /Я сделал/ }).click(); await p.waitForTimeout(300)
await p.getByRole('dialog').getByRole('button', { name: 'Хорошо' }).click(); await p.waitForTimeout(400)
const q1 = (await quests()).find(q => q.to === 'c1' && q.tpl === 'section')
if (q1.status !== 'done' || q1.feeling !== 'good') fail('quest not marked done with feeling')
await p.locator('.topbar .icon-btn').first().click(); await p.waitForTimeout(300)
await p.getByRole('button', { name: /Выйти/ }).click(); await p.waitForTimeout(400)

// мама: подтверждает → звезда
await p.getByRole('button', { name: /Взрослый/ }).click(); await p.getByText('Мама Алии').click(); await p.waitForTimeout(800)
await p.locator('.quests-card').getByRole('button', { name: /Подтвердить/ }).first().click(); await p.waitForTimeout(300)
const q2 = (await quests()).find(q => q.to === 'c1' && q.tpl === 'section')
if (q2.status !== 'confirmed') fail('parent could not confirm the quest')
console.log(errs.length ? 'ERRORS: ' + errs.join('; ') : 'ERRORS: none')
await b.close()
process.exit(errs.length ? 1 : 0)
