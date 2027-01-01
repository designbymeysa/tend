import { useEffect, useRef, useState } from 'react'
import './desktop.css'
import TodayDesk from './TodayDesk'
import WeekDesk from './WeekDesk'
import MonthDesk from './MonthDesk'
import Plan from '../screens/Plan'
import Reflect from '../screens/Reflect'
import Welcome from '../screens/Welcome'
import { Onboarding, Profile, Settings } from '../screens/Profile'
import { CaptureSheet, TransitionSheet } from '../components/Overlays'
import { IconList, IconMonth, IconPlus, IconReflect, IconSettings, IconSun, IconWeek } from '../components/Icons'
import { Group, Task, dayName, todayIso, useTend } from '../state/store'

type View = 'today' | 'week' | 'month' | 'reflect' | 'plan' | 'profile' | 'settings'
const base = import.meta.env.BASE_URL
const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/** The desktop layout: a glass sidebar and a wide main area, following the Tend laptop designs in Figma. */
export default function DesktopApp() {
  const [view, setView] = useState<View>('today')
  const [back, setBack] = useState<View>('today')
  const [capture, setCapture] = useState<null | { day?: string }>(null)
  const [transition, setTransition] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [reveal, setReveal] = useState<{ group: Group; id: string; n: number }>()
  const { settings, day, setDay, mode, onboarded, finishOnboarding, openFocus } = useTend()
  const main = useRef<HTMLElement>(null)

  useEffect(() => { document.documentElement.style.setProperty('--phone-scale', '1') }, [])
  useEffect(() => { main.current?.scrollTo(0, 0) }, [view])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t) }, [toast])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCapture({ day: view === 'today' && day >= todayIso() ? day : undefined }) } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [view, day])

  const go = (v: View) => { if (v === 'profile' || v === 'settings') setBack(view === 'profile' || view === 'settings' ? back : view); setView(v) }
  const openDay = (d: string, v: View = 'today') => { setDay(d); setView(v) }
  const added = (t: Task) => {
    if (t.date) { if (view === 'today') setDay(t.date); setToast(`Added to ${dayName(t.date).toLowerCase()}`) }
    else { setView('plan'); setReveal({ group: t.group, id: t.id, n: Date.now() }); setToast('Saved for later in Plan') }
  }

  if (!mode) return <div className="desk d-center"><div className="d-card"><Welcome /></div></div>
  if (!onboarded) return <div className="desk d-center"><div className="d-card"><Onboarding onDone={finishOnboarding} /></div></div>

  const nav: { id: View; label: string; Icon: typeof IconSun }[] = [{ id: 'today', label: 'Today', Icon: IconSun }, { id: 'week', label: 'Week', Icon: IconWeek }, { id: 'month', label: 'Month', Icon: IconMonth }, { id: 'reflect', label: 'Reflect', Icon: IconReflect }]
  const item = (id: View, label: string, Icon: typeof IconSun, on: boolean, click: () => void) => (
    <button key={id} className={`d-item ${on ? 'on' : ''}`} aria-current={on ? 'page' : undefined} onClick={click}><Icon size={20} />{label}</button>
  )
  const profile = () => go('profile')

  return (
    <div className={`desk ${settings.reduceMotion ? 'reduce-motion' : ''}`}>
      <aside className="d-side">
        <div className="d-brand" aria-label="Tend"><img src={`${base}desktop/logo-mark.svg`} width={27} height={27} alt="" /><img src={`${base}desktop/logo-wordmark.svg`} width={53} height={21} alt="" /></div>
        <nav className="d-nav" aria-label="Main">
          {nav.map((n) => item(n.id, n.label, n.Icon, view === n.id, () => go(n.id)))}
          <i className="d-div" />
          {item('plan', 'Plan', IconList, view === 'plan', () => go('plan'))}
        </nav>
        <i className="d-spacer" />
        <button className="d-capture" onClick={() => setCapture({ day: view === 'today' && day >= todayIso() ? day : undefined })}>
          <span className="fab"><IconPlus size={24} color="#fff" /></span>
          <span className="lbl"><span className="callout">Capture a task</span><span className="footnote muted">or press {isMac ? '⌘K' : 'Ctrl K'} anywhere</span></span>
        </button>
        {item('settings', 'Settings', IconSettings, view === 'settings' || view === 'profile', () => go('settings'))}
      </aside>

      <main className="d-main" ref={main}>
        {view === 'today' && <TodayDesk onProfile={profile} onAdd={(d) => setCapture({ day: d })} onStop={() => setTransition(true)} onStart={(id) => openFocus(id)} />}
        {view === 'week' && <WeekDesk onProfile={profile} onOpenDay={(d) => openDay(d, 'today')} />}
        {view === 'month' && <MonthDesk onProfile={profile} onOpenDay={(d) => openDay(d, 'week')} />}
        {view === 'plan' && <div className="d-page narrow"><Plan onProfile={profile} reveal={reveal} /></div>}
        {view === 'reflect' && <div className="d-page narrow"><Reflect onProfile={profile} /></div>}
        {view === 'profile' && <div className="d-page narrow"><Profile onBack={() => setView(back)} onSettings={() => setView('settings')} /></div>}
        {view === 'settings' && <div className="d-page narrow"><Settings onBack={() => setView(back)} backLabel={back === 'today' ? 'Today' : back[0].toUpperCase() + back.slice(1)} /></div>}
      </main>

      {capture && <CaptureSheet day={capture.day} onAdded={added} onClose={() => setCapture(null)} />}
      {transition && <TransitionSheet onClose={() => setTransition(false)} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
