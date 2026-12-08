// Спокойные анимации для детей с особыми потребностями:
// короткие, без мигания и тряски; выключаются системной настройкой
// prefers-reduced-motion или переключателем «Меньше движения» в приложении.
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Lenis from 'lenis'
import AnimatedContent from './reactbits/AnimatedContent'
import FadeContent from './reactbits/FadeContent'
import SplitText from './reactbits/SplitText'
import { useApp } from '../lib/ui'

const systemReduce = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
export function useCalm() {
  const { calm } = useApp()
  return calm || systemReduce()
}

// Плавное появление группы (карточки, плитки): мягкий подъём на 24px
export function Appear({ children, className, stagger = 0.05, delay = 0, distance = 24 }) {
  const calm = useCalm()
  if (calm) return <div className={className}>{children}</div>
  return (
    <AnimatedContent className={className} trigger="mount" distance={distance} duration={0.5} ease="power2.out" stagger={stagger} delay={delay}>
      {children}
    </AnimatedContent>
  )
}

// Мягкое проявление (уведомления, результаты)
export function Fade({ children, className, delay = 0 }) {
  const calm = useCalm()
  if (calm) return <div className={className}>{children}</div>
  return <FadeContent className={className} trigger="mount" duration={0.6} delay={delay}>{children}</FadeContent>
}

// Заголовок по буквам (только для крупных заголовков, один раз)
export function Title({ text, tag = 'h1', className }) {
  const calm = useCalm()
  const Tag = tag
  if (calm) return <Tag className={className}>{text}</Tag>
  return <SplitText key={text} text={text} tag={tag} className={className} splitType="chars" delay={35} duration={0.6} trigger="load" textAlign="center" />
}

// Плавная прокрутка Lenis (выключена в спокойном режиме)
export function useSmoothScroll() {
  const calm = useCalm()
  useEffect(() => {
    if (calm) return
    const lenis = new Lenis({ lerp: 0.12, smoothWheel: true })
    let id = requestAnimationFrame(function raf(t) { lenis.raf(t); id = requestAnimationFrame(raf) })
    return () => { cancelAnimationFrame(id); lenis.destroy() }
  }, [calm])
}

// Небольшой «отклик» элемента (успех): лёгкое увеличение без тряски
export function usePop(dep) {
  const ref = useRef(null)
  const calm = useCalm()
  useEffect(() => {
    if (calm || !ref.current) return
    gsap.fromTo(ref.current, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' })
  }, [dep, calm])
  return ref
}

// Дыхательное упражнение на GSAP: 4 секунды вдох, 4 секунды выдох, подпись меняется синхронно
export function BreathCircle({ inhale, exhale }) {
  const circle = useRef(null)
  const label = useRef(null)
  const calm = useCalm()
  useEffect(() => {
    const tl = gsap.timeline({ repeat: -1 })
    if (calm) {
      // без движения: меняется только подпись
      tl.call(() => { label.current.textContent = inhale }).to({}, { duration: 4 })
        .call(() => { label.current.textContent = exhale }).to({}, { duration: 4 })
    } else {
      tl.call(() => { label.current.textContent = inhale })
        .fromTo(circle.current, { scale: 0.6 }, { scale: 1, duration: 4, ease: 'sine.inOut' })
        .call(() => { label.current.textContent = exhale })
        .to(circle.current, { scale: 0.6, duration: 4, ease: 'sine.inOut' })
    }
    return () => tl.kill()
  }, [calm, inhale, exhale])
  return (
    <div className="breath-wrap">
      <div ref={circle} className="breath-circle" />
      <div ref={label} className="breath-label" aria-live="polite">{inhale}</div>
    </div>
  )
}
