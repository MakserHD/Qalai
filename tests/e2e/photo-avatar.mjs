// Своё фото в аватаре: выбрать картинку, подвинуть и приблизить в круге, сохранить.
// Запуск: npm run preview, затем node tests/e2e/photo-avatar.mjs http://localhost:4173/
import { chromium } from 'playwright-core'
const base = process.argv[2] || 'http://localhost:4173/'
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage()
const errs = []; p.on('pageerror', e => errs.push(e.message))
const fail = m => { errs.push(m); console.log('FAIL', m) }
await p.goto(base)
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('tg_lang', 'ru'); localStorage.setItem('tg_welcome', '1') })
await p.reload(); await p.waitForTimeout(600)
// тестовая картинка рисуется прямо в браузере: без настоящих фото
const png = await p.evaluate(() => {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 800
  const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 800)
  g.addColorStop(0, '#79b4f0'); g.addColorStop(1, '#c8a0d8'); x.fillStyle = g; x.fillRect(0, 0, 1200, 800)
  x.fillStyle = '#3f8a5a'; x.beginPath(); x.moveTo(0, 800); x.lineTo(400, 420); x.lineTo(800, 800); x.fill()
  x.fillStyle = '#f5ebdc'; x.fillRect(520, 430, 180, 180); x.fillStyle = '#c85046'; x.beginPath(); x.moveTo(500, 430); x.lineTo(610, 340); x.lineTo(720, 430); x.fill()
  return c.toDataURL('image/png').split(',')[1]
})
const photo = { name: 'test.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }
await p.locator('button').filter({ hasText: 'Алия' }).first().click(); await p.waitForTimeout(500)
await p.locator('.tabbar button').last().click(); await p.waitForTimeout(1000)
await p.getByLabel('Изменить профиль').click(); await p.waitForTimeout(600)
// не картинка → понятная подсказка
await p.locator('input[type=file]').setInputFiles({ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') })
if (!(await p.locator('[role=alert]').isVisible())) fail('no message for a non-image file')
await p.locator('input[type=file]').setInputFiles(photo); await p.waitForTimeout(600)
const box = await p.locator('.crop-av canvas').boundingBox()
const cx = box.x + box.width / 2, cy = box.y + box.height / 2
await p.getByRole('button', { name: 'Приблизить' }).click()
await p.locator('.zoom-row input').fill('2')
await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx - 40, cy - 50, { steps: 5 }); await p.mouse.up()
await p.getByRole('button', { name: /Сохранить/ }).click(); await p.waitForTimeout(400)
const me = await p.evaluate(() => JSON.parse(localStorage.getItem('qalai-db-v2')).users.find(u => u.avatarImg))
if (!me || me.avatarKind !== 'photo' || !me.avatarImg.startsWith('data:image/jpeg')) fail('photo avatar not saved')
if (!(await p.getByRole('button', { name: /Своё фото/ }).getAttribute('aria-pressed') === 'true')) fail('photo tile is not selected')
await p.getByRole('radio', { name: 'owl' }).click(); await p.waitForTimeout(200)
if (await p.evaluate(() => JSON.parse(localStorage.getItem('qalai-db-v2')).users.some(u => u.avatarImg))) fail('animal did not replace the photo')
console.log(errs.length ? 'ERRORS: ' + errs.join('; ') : 'ERRORS: none')
await b.close()
process.exit(errs.length ? 1 : 0)
