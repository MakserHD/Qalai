// Доступность: цвета для дальтонизма и спокойный режим включаются в Настройках и меняют приложение.
// Запуск: npm run preview, затем node tests/e2e/accessibility.mjs http://localhost:4173/
import { chromium } from 'playwright-core'
const base = process.argv[2] || 'http://localhost:4173/'
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message))
const fail = m => { errs.push(m); console.log('FAIL', m) }
const html = () => p.evaluate(() => ({ cvd: document.documentElement.dataset.cvd, quiet: document.documentElement.classList.contains('quiet'), calm: document.documentElement.classList.contains('calm') }))
await p.goto(base)
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('tg_lang', 'ru'); localStorage.setItem('tg_welcome', '1') })
await p.reload(); await p.waitForTimeout(600)
await p.locator('button').filter({ hasText: 'Алия' }).first().click(); await p.waitForTimeout(500)
await p.locator('.tabbar button').last().click(); await p.waitForTimeout(800)
await p.getByLabel('Настройки').click(); await p.waitForTimeout(600)

// цвета для дальтонизма
await p.getByRole('button', { name: 'Красный и зелёный' }).click()
if ((await html()).cvd !== 'rg') fail('cvd rg not applied')
const joy = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--emo-joy').trim())
if (!joy) fail('no colour-blind palette for emotions')
if (!(await p.locator('.swatch-name').first().isVisible())) fail('colour names are not shown')

// спокойный режим: включает и «Меньше движения»
await p.getByRole('switch', { name: /Спокойный режим/ }).click()
let h = await html()
if (!h.quiet || !h.calm) fail('calm mode does not stop animations')
if (!(await p.getByRole('switch', { name: /Меньше движения/ }).isDisabled())) fail('less-motion toggle should be locked in calm mode')

// шаги по порядку на экране чувств
await p.getByRole('button', { name: /Назад|Back/ }).first().click().catch(() => {})
await p.locator('.tabbar button').nth(2).click(); await p.waitForTimeout(600)
await p.locator('.feel-switch button').first().click(); await p.waitForTimeout(300)
if (!(await p.locator('.step-bar').isVisible())) fail('no steps in calm mode')
await p.locator('.emo').first().click(); await p.waitForTimeout(200)
if ((await p.locator('.step-bar li.now').innerText()).indexOf('Сила') < 0) fail('step 2 is not current after choosing a feeling')

// «Вернуть как было» выключает оба режима
await p.locator('.tabbar button').last().click(); await p.waitForTimeout(600)
await p.getByLabel('Настройки').click(); await p.waitForTimeout(400)
await p.getByRole('button', { name: /Вернуть как было/ }).click()
h = await html()
if (h.cvd !== 'off' || h.quiet || h.calm) fail('reset did not turn the modes off')
console.log(errs.length ? 'ERRORS: ' + errs.join('; ') : 'ERRORS: none')
await b.close()
process.exit(errs.length ? 1 : 0)
