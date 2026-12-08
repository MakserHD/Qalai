import { useApp, useTr, TopBar } from '../lib/ui'
import { LangSwitch } from './Login'
import Icon from '../components/Icon'
import clips from '../lib/voiceClips.json'

// Цвета приложения: кнопки, иконки и выделение
const ACCENTS = [
  { id: 'blue', color: '#4f7fe0', name: { ru: 'Синий', kk: 'Көк', en: 'Blue' } },
  { id: 'green', color: '#1f8a5b', name: { ru: 'Зелёный', kk: 'Жасыл', en: 'Green' } },
  { id: 'violet', color: '#6d4fd0', name: { ru: 'Фиолетовый', kk: 'Күлгін', en: 'Violet' } },
  { id: 'orange', color: '#d0532b', name: { ru: 'Оранжевый', kk: 'Қызғылт сары', en: 'Orange' } },
]

// Фраза для «Послушать голос»: берём готовую запись, чтобы звучал живой голос
const sampleFor = lang => Object.entries(clips[lang] || {}).find(([, id]) => id === 'phrase-thanks')?.[0]
  || { ru: 'Спасибо!', kk: 'Рақмет!', en: 'Thank you!' }[lang]

// Настройки: открываются маленькой шестерёнкой в профиле (и в шапке у взрослых)
export default function Settings({ onBack }) {
  const {
    lang, setLang, calm, setCalm, rate, setRate, size, setSize, theme, setTheme,
    accent, setAccent, contrast, setContrast, sound, setSound, resetSettings, say,
  } = useApp()
  const tr = useTr()
  const themes = [
    ['light', 'sun', tr('Светлая', 'Ашық', 'Light')],
    ['dark', 'moon', tr('Тёмная', 'Қараңғы', 'Dark')],
    ['system', 'phone', tr('Как в телефоне', 'Телефондағыдай', 'Like my phone')],
  ]
  return (
    <main>
      <TopBar title={tr('Настройки', 'Баптаулар', 'Settings')} onBack={onBack} />
      <div className="pad settings-page">
        <h2>{tr('Вид', 'Көрініс', 'Look')}</h2>
        <div className="card settings">
          <Setting icon="sun" label={tr('Тема', 'Тақырып', 'Theme')}>
            <div className="theme-pick" role="radiogroup" aria-label={tr('Тема', 'Тақырып', 'Theme')}>
              {themes.map(([id, ic, label]) => (
                <button key={id} role="radio" aria-checked={theme === id} className={'theme-opt t-' + id + (theme === id ? ' on' : '')} onClick={() => setTheme(id)}>
                  <span className="theme-mini" aria-hidden="true"><i /><i /><i /></span>
                  <span className="theme-name"><Icon name={ic} size={20} /> {label}</span>
                </button>
              ))}
            </div>
          </Setting>
          <Setting icon="palette" label={tr('Цвет', 'Түс', 'Colour')}>
            <div className="swatches" role="radiogroup" aria-label={tr('Цвет', 'Түс', 'Colour')}>
              {ACCENTS.map(a => (
                <button key={a.id} role="radio" aria-checked={accent === a.id} aria-label={tr(a.name)} title={tr(a.name)}
                  className={'swatch' + (accent === a.id ? ' on' : '')} style={{ '--sw': a.color }} onClick={() => setAccent(a.id)}>
                  {accent === a.id && <Icon name="check" size={22} />}
                </button>
              ))}
            </div>
          </Setting>
          <Setting icon="textSize" label={tr('Размер текста', 'Мәтін өлшемі', 'Text size')}>
            <Seg value={size} set={setSize} options={[['m', 'A'], ['l', 'A+'], ['xl', 'A++']]} />
            <small className="muted">{tr('Так будет выглядеть текст', 'Мәтін осылай көрінеді', 'This is how text will look')}</small>
          </Setting>
          <Toggle icon="contrast" value={contrast} set={setContrast} label={tr('Высокий контраст', 'Жоғары контраст', 'High contrast')}
            hint={tr('Чёткие рамки, текст заметнее', 'Анық жиектер, мәтін анығырақ', 'Clear borders, bolder text')} />
        </div>

        <h2>{tr('Звук и голос', 'Дыбыс пен дауыс', 'Sound and voice')}</h2>
        <div className="card settings">
          <Toggle icon={sound ? 'speaker' : 'mute'} value={sound} set={setSound} label={tr('Озвучка', 'Дауыстау', 'Voice')}
            hint={sound ? tr('Карточки и фразы читаются вслух', 'Карточкалар мен сөздер дауыстап оқылады', 'Cards and phrases are read aloud')
              : tr('Тихо: ничего не звучит', 'Тыныш: ештеңе естілмейді', 'Quiet: nothing plays')} />
          <Setting icon="run" label={tr('Скорость голоса', 'Дауыс жылдамдығы', 'Voice speed')}>
            <Seg value={rate} set={setRate} disabled={!sound}
              options={[[0.8, tr('Медленно', 'Баяу', 'Slow')], [1, tr('Обычно', 'Қалыпты', 'Normal')], [1.2, tr('Быстро', 'Жылдам', 'Fast')]]} />
            <button className="btn listen" disabled={!sound} onClick={() => say(sampleFor(lang))}>
              <Icon name="speaker" size={22} /> {tr('Послушать', 'Тыңдау', 'Listen')}
            </button>
          </Setting>
        </div>

        <h2>{tr('Язык', 'Тіл', 'Language')}</h2>
        <div className="card settings">
          <Setting icon="globe" label={tr('Язык приложения и голоса', 'Қосымша мен дауыс тілі', 'App and voice language')}>
            <LangSwitch lang={lang} setLang={setLang} />
          </Setting>
        </div>

        <h2>{tr('Движение', 'Қозғалыс', 'Motion')}</h2>
        <div className="card settings">
          <Toggle icon="turtle" value={calm} set={setCalm} label={tr('Меньше движения', 'Қозғалыс аз', 'Less motion')}
            hint={tr('Без анимаций и плавной прокрутки', 'Анимациясыз және баяу айналдырусыз', 'No animations or smooth scrolling')} />
        </div>

        <button className="btn block" onClick={resetSettings}><Icon name="flip" size={22} /> {tr('Вернуть как было', 'Бастапқы қалпына келтіру', 'Reset to default')}</button>
      </div>
    </main>
  )
}

function Setting({ icon, label, children }) {
  return <div className="setting"><span className="setting-label"><Icon name={icon} size={24} /> {label}</span>{children}</div>
}

function Toggle({ icon, label, hint, value, set }) {
  return (
    <button className="setting toggle-row" role="switch" aria-checked={value} onClick={() => set(!value)}>
      <Icon name={icon} size={24} />
      <span className="toggle-text"><b>{label}</b>{hint && <small className="muted">{hint}</small>}</span>
      <span className={'switch' + (value ? ' on' : '')} aria-hidden="true"><i /></span>
    </button>
  )
}

function Seg({ value, set, options, disabled }) {
  return (
    <div className="seg">
      {options.map(([v, l]) => <button key={String(v)} className={value === v ? 'on' : ''} aria-pressed={value === v} disabled={disabled} onClick={() => set(v)}>{l}</button>)}
    </div>
  )
}
