import { useState } from 'react'
import { useApp, useTr } from '../lib/ui'
import { ROLE_LABEL } from '../lib/content'
import { resetDemo } from '../lib/store'
import { Title, Appear } from '../components/motion'
import Icon, { Avatar } from '../components/Icon'

export default function Login({ onPick, role, setRole }) {
  const { db, lang, setLang } = useApp()
  const tr = useTr()
  const [sure, setSure] = useState(false)
  const kids = db.users.filter(u => u.role === 'child')
  const adults = db.users.filter(u => u.role !== 'child')
  return (
    <main className="login">
      <div className="brand">
        <img src="./icon-192.png" alt="" width="72" height="72" />
        <Title text="Qalai" tag="h1" />
        <p className="muted">{tr('Как ты? Скажи без слов', 'Қалайсың? Сөзсіз айт', 'How are you? Say it without words')}</p>
      </div>
      <LangSwitch lang={lang} setLang={setLang} />
      <div className="seg wide role-seg" role="group" aria-label={tr('Кто ты?', 'Сен кімсің?', 'Who are you?')}>
        <button className={role === 'child' ? 'on' : ''} aria-pressed={role === 'child'} onClick={() => setRole('child')}><Icon name="fox" size={24} /> {tr('Ученик', 'Оқушы', 'Student')}</button>
        <button className={role === 'adult' ? 'on' : ''} aria-pressed={role === 'adult'} onClick={() => setRole('adult')}><Icon name="teacher" size={24} /> {tr('Взрослый', 'Ересек', 'Adult')}</button>
      </div>
      {role === 'child' ? <>
        <h2>{tr('Кто ты?', 'Сен кімсің?', 'Who are you?')}</h2>
        <Appear key="kids" className="grid3">
          {kids.map(u => (
            <button key={u.id} className="who" onClick={() => onPick(u.id)}>
              <span className="who-av"><Avatar user={u} size={64} /></span><b>{u.name}</b><small>{u.cls}</small>
            </button>
          ))}
        </Appear>
      </> : <>
        <h2>{tr('Кто вы?', 'Сіз кімсіз?', 'Who are you?')}</h2>
        <Appear key="adults" className="list">
          {adults.map(u => (
            <button key={u.id} className="row" onClick={() => onPick(u.id)}>
              <span className="row-av"><Avatar user={u} size={44} /></span>
              <span><b>{u.name}</b><br /><small className="muted">{tr(ROLE_LABEL[u.role])}</small></span>
            </button>
          ))}
        </Appear>
      </>}
      <p className="muted small center">
        {tr('Демо: данные тестовые. Откройте две вкладки (ученик и взрослый), чтобы видеть сигналы вживую.',
          'Демо: деректер сынақ үшін. Сигналдарды тікелей көру үшін екі қойынды ашыңыз (оқушы және ересек).', 'Demo: test data only. Open two tabs (student and adult) to see signals live.')}
      </p>
      <button className="link center-block" onClick={() => { if (sure) { resetDemo(); setSure(false) } else setSure(true) }}>
        {sure ? tr('Точно сбросить? Нажмите ещё раз', 'Шынымен бе? Тағы басыңыз', 'Reset for sure? Tap again') : tr('Сбросить демо-данные', 'Демо деректерді тазалау', 'Reset demo data')}
      </button>
    </main>
  )
}

export function LangSwitch({ lang, setLang }) {
  return (
    <div className="seg" role="group" aria-label="Тіл · Язык · Language">
      {[['kk', 'Қазақша'], ['ru', 'Русский'], ['en', 'English']].map(([id, name]) =>
        <button key={id} lang={id} className={lang === id ? 'on' : ''} onClick={() => setLang(id)} aria-pressed={lang === id}>{name}</button>)}
    </div>
  )
}
