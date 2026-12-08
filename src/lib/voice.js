// Живая озвучка (ElevenLabs): готовые фразы записаны заранее в public/voice/<lang>/<id>.mp3.
// Карта «текст → файл» генерируется скриптом voice-src/build_voice.py.
// Если для текста записи нет (своя фраза, белый лист), говорит голос браузера.
import CLIPS from './voiceClips.json'

const norm = t => String(t || '').trim().replace(/[.!?…]+$/, '').replace(/[«»“”"]/g, '').toLowerCase()
const MAP = Object.fromEntries(Object.entries(CLIPS).map(([lang, m]) => [lang, Object.fromEntries(Object.entries(m).map(([t, id]) => [norm(t), id]))]))

export const clipFor = (text, lang) => {
  const id = MAP[lang]?.[norm(text)]
  return id ? new URL(`voice/${lang}/${id}.mp3`, document.baseURI).href : null
}

let current = null
export function stopClips() {
  if (current) { current.pause(); current = null }
}

// Проиграть записи по очереди. false, если хоть одной части нет или звук не включился.
export function playClips(parts, lang, rate = 1) {
  const urls = parts.filter(Boolean).map(p => clipFor(p, lang))
  if (!urls.length || urls.some(u => !u)) return false
  stopClips()
  let i = 0
  const next = () => {
    if (i >= urls.length) { current = null; return Promise.resolve() }
    const a = new Audio(urls[i++])
    a.playbackRate = rate
    current = a
    a.onended = () => { if (current === a) next() }
    return a.play()
  }
  return next().then(() => true, () => false)
}
