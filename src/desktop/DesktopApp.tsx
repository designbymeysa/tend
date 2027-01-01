import { useEffect, useRef, useState } from 'react'
import './desktop.css'
import TodayDesk from './TodayDesk'
import WeekDesk from './WeekDesk'
import MonthDesk from './MonthDesk'
import PlanDesk from './PlanDesk'
import ReflectDesk from './ReflectDesk'
import SettingsDesk from './SettingsDesk'
import Welcome from '../screens/Welcome'
import { Onboarding } from '../screens/Profile'
import { CaptureSheet, TransitionSheet } from '../components/Overlays'
import { IconList, IconMonth, IconPlus, IconReflect, IconSidebar, IconSun, IconUser, IconWeek } from '../components/Icons'
import { dropTask } from '../lib/dnd'
import { Group, Task, dayName, todayIso, useTend } from '../state/store'

type View = 'today' | 'week' | 'month' | 'reflect' | 'plan' | 'settings'
const base = import.meta.env.BASE_URL
const isMac = /Mac|iPhone|iPad/.test(navigator.platform)

/** The desktop layout: a glass sidebar and a wide main area, following the Tend laptop designs in Figma. */
export default function DesktopApp() {
  const [view, setView] = useState<View>('today')
  const [capture, setCapture] = useState<null | { day?: string }>(null)
  const [transition, setTransition] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [reveal, setReveal] = useState<{ group: Group; id: string; n: number }>()
  const { settings, day, setDay, mode, onboarded, finishOnboarding, openFocus, updateTask } = useTend()
  const main = useRef<HTMLElement>(null)
  const [mini, setMini] = useState(() => { try { return localStorage.getItem('tend-sidebar') === 'mini' } catch { return false } })
  const toggleMini = () => setMini((m) => { const n = !m; try { localStorage.setItem('tend-sidebar', n ? 'mini' : 'full') } catch { /* ignore */ } return n })

  useEffect(() => { document.documentElement.style.setProperty('--phone-scale', '1') }, [])
  useEffect(() => { main.current?.scrollTo(0, 0) }, [view])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t) }, [toast])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCapture({ day: view === 'today' && day >= todayIso() ? day : undefined }) } }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [view, day])

  const go = (v: View) => setView(v)
  const openDay = (d: string, v: View = 'today') => { setDay(d); setView(v) }
  const added = (t: Task) => {
    if (t.date) { if (view === 'today') setDay(t.date); setToast(`Added to ${dayName(t.date).toLowerCase()}`) }
    else { setView('plan'); setReveal({ group: t.group, id: t.id, n: Date.now() }); setToast('Saved for later in Plan') }
  }

  if (!mode) return <div className="desk d-center"><div className="d-card"><Welcome /></div></div>
  if (!onboarded) return <div className="desk d-center"><div className="d-card"><Onboarding onDone={(start) => finishOnboarding(start)} /></div></div>

  const nav: { id: View; label: string; Icon: typeof IconSun }[] = [{ id: 'today', label: 'Today', Icon: IconSun }, { id: 'week', label: 'Week', Icon: IconWeek }, { id: 'month', label: 'Month', Icon: IconMonth }, { id: 'reflect', label: 'Reflect', Icon: IconReflect }]
  const item = (id: View, label: string, Icon: typeof IconSun, on: boolean, click: () => void, drop?: (taskId: string) => void) => (
    <button key={id} {...(drop ? dropTask(drop) : {})} className={`d-item ${on ? 'on' : ''}`} aria-current={on ? 'page' : undefined} aria-label={label} title={mini ? label : undefined} onClick={click}><Icon size={20} /><span className="d-lbl">{label}</span></button>
  )
  const profile = () => go('settings')

  return (
    <div className={`desk ${settings.reduceMotion ? 'reduce-motion' : ''}`}>
      <aside className={`d-side ${mini ? 'mini' : ''}`}>
        <div className="d-brand" aria-label="Tend"><img src={`${base}desktop/logo-mark.svg`} width={27} height={27} alt="" /><img className="d-word" src={`${base}desktop/logo-wordmark.svg`} width={53} height={21} alt="" />
          <button className="d-collapse" onClick={toggleMini} aria-label={mini ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!mini} title={mini ? 'Expand sidebar' : 'Collapse sidebar'}><IconSidebar size={20} /></button></div>
        <nav className="d-nav" aria-label="Main">
          {nav.map((n) => item(n.id, n.label, n.Icon, view === n.id, () => go(n.id), n.id === 'today' ? (id) => updateTask(id, { date: todayIso() }) : undefined))}
          {item('plan', 'Plan', IconList, view === 'plan', () => go('plan'), (id) => updateTask(id, { date: undefined }))}
        </nav>
        <i className="d-spacer" />
        <button className="d-capture" aria-label="Capture a task" title={mini ? 'Capture a task' : undefined} onClick={() => setCapture({ day: view === 'today' && day >= todayIso() ? day : undefined })}>
          <span className="fab"><IconPlus size={24} color="var(--text-on-accent)" /></span>
          <span className="lbl"><span className="callout">Capture a task</span><span className="footnote muted">or press {isMac ? '⌘K' : 'Ctrl K'} anywhere</span></span>
        </button>
        {item('settings', 'Profile', IconUser, view === 'settings', () => go('settings'))}
      </aside>

      <main className="d-main" ref={main}>
        {view === 'today' && <TodayDesk onProfile={profile} onAdd={(d) => setCapture({ day: d })} onStop={() => setTransition(true)} onStart={(id) => openFocus(id)} />}
        {view === 'week' && <WeekDesk onProfile={profile} onOpenDay={(d) => openDay(d, 'today')} />}
        {view === 'month' && <MonthDesk onProfile={profile} onOpenDay={(d) => openDay(d, 'week')} />}
        {view === 'plan' && <PlanDesk onProfile={profile} reveal={reveal} />}
        {view === 'reflect' && <ReflectDesk onProfile={profile} />}
        {view === 'settings' && <SettingsDesk />}
      </main>

      {capture && <CaptureSheet day={capture.day} onAdded={added} onClose={() => setCapture(null)} />}
      {transition && <TransitionSheet onClose={() => setTransition(false)} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
