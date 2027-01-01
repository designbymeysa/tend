import { useEffect, useRef, useState } from 'react'
import Welcome from './screens/Welcome'
import Today from './screens/Today'
import Plan from './screens/Plan'
import Month from './screens/Month'
import Reflect from './screens/Reflect'
import { Onboarding, Profile, Settings } from './screens/Profile'
import { TabBar, Tab } from './components/TabBar'
import { CaptureSheet, FocusSheet, TransitionSheet } from './components/Overlays'
import { Group, Task, dayName, todayIso, useTend } from './state/store'

export default function MobileApp() {
  const [tab, setTab] = useState<Tab>('today')
  const [page, setPage] = useState<null | 'profile' | 'settings'>(null)
  const [capture, setCapture] = useState<null | { day?: string }>(null)
  const [transition, setTransition] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [reveal, setReveal] = useState<{ group: Group; id: string; n: number }>()
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t) }, [toast])
  const { focusOpen, closeFocus, onboarded, finishOnboarding, settings, day, setDay, mode } = useTend()
  // #onboarding replays the first-run flow at any time
  const [replay, setReplay] = useState(() => location.hash === '#onboarding')
  const scroll = useRef<HTMLDivElement>(null)
  useEffect(() => { scroll.current?.scrollTo(0, 0) }, [tab, page])
  // Desktop: a 390x844 phone frame, scaled down to fit short windows so it never gets squashed
  useEffect(() => {
    const fit = () => {
      const desktop = window.matchMedia('(min-width:600px) and (min-height:600px)').matches
      const s = desktop ? Math.min(1, (window.innerHeight - 72) / 844, (window.innerWidth - 72) / 390) : 1
      document.documentElement.style.setProperty('--phone-scale', String(Math.max(0.5, s)))
    }
    fit(); window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  // A new calendar day starts fresh: re-check when the tab regains focus and once a minute while it is open
  useEffect(() => {
    const roll = () => useTend.getState().rollDay()
    const vis = () => { if (!document.hidden) roll() }
    const i = setInterval(roll, 30_000)
    document.addEventListener('visibilitychange', vis); window.addEventListener('focus', roll)
    return () => { clearInterval(i); document.removeEventListener('visibilitychange', vis); window.removeEventListener('focus', roll) }
  }, [])
  useEffect(() => { if (!mode) { setPage(null); setTab('today'); setCapture(null); setTransition(false) } }, [mode])
  const profile = () => setPage('profile')
  const endOnboarding = (start?: 'sample' | 'own') => { finishOnboarding(start); setReplay(false); if (location.hash) history.replaceState(null, '', location.pathname + location.search) }
  const addFor = (d: string) => setCapture({ day: d })
  // + on the Today tab adds to the day being viewed (if it isn't in the past); elsewhere it saves for later
  // After adding, go to where the task lives so it is visible straight away
  const added = (t: Task) => {
    if (t.date) { if (tab !== 'month') { setDay(t.date); setTab('today') } setToast(`Added to ${dayName(t.date).toLowerCase()}`) } // from Month you stay put and see it appear under the grid
    else { setTab('plan'); setReveal({ group: t.group, id: t.id, n: Date.now() }); setToast('Saved for later in Plan') }
  }
  const quickAdd = () => setCapture({ day: tab === 'today' && day >= todayIso() ? day : undefined })
  return (
    <div className="stage"><div className="stage-box">
      <div className={`phone ${settings.reduceMotion ? 'reduce-motion' : ''}`}>
        {!mode ? <Welcome /> : !onboarded || replay ? <Onboarding onDone={endOnboarding} /> : (<>
          <div className="scroll" ref={scroll}>
            {page === 'profile' ? <Profile onBack={() => setPage(null)} onSettings={() => setPage('settings')} />
              : page === 'settings' ? <Settings onBack={() => setPage('profile')} />
              : tab === 'today' ? <Today onProfile={profile} onAdd={addFor} />
              : tab === 'plan' ? <Plan onProfile={profile} reveal={reveal} />
              : tab === 'month' ? <Month onProfile={profile} onAdd={addFor} onOpenDay={(d) => { setDay(d); setTab('today') }} />
              : <Reflect onProfile={profile} />}
          </div>
          {!page && <TabBar active={tab} onChange={setTab} onCapture={quickAdd} />}
          {capture && <CaptureSheet day={capture.day} onAdded={added} onClose={() => setCapture(null)} />}
          {toast && <div className="toast" role="status">{toast}</div>}
          {focusOpen && <FocusSheet onClose={closeFocus} onPause={() => { closeFocus(); setTransition(true) }} />}
          {transition && <TransitionSheet onClose={() => setTransition(false)} />}
        </>)}
      </div>
    </div></div>
  )
}
