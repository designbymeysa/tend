import { useState } from 'react'
import { CapacitySlider, GroupChips, SettingsRow, TopBar } from '../components/ui'
import { IconChevronLeft, IconGear } from '../components/Icons'
import { Sheet, SheetHeader } from '../components/Sheet'
import { Settings as S, Task, WELCOME_ENABLED, effortLabel, fmtDur, useTend } from '../state/store'
import { useCanDesktop, useShell } from '../lib/shell'

export const next = <T,>(list: T[], cur: T) => list[(list.indexOf(cur) + 1) % list.length]
export const WORK = ['MON–FRI · 9–18', 'MON–FRI · 8–17', 'MON–FRI · 10–19', 'MON–SAT · 9–15']
export const QUIET = ['21:00–08:00', '22:00–07:00', '23:00–08:00']
export const FOCUS = [25, 45, 60, 90]

export function downloadTasksCsv(tasks: Task[]) {
  const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = ['title,group,effort_min,done,planned_day,start_time,deadline,done_on', ...tasks.map((t) => [t.title, t.group, t.effort, t.done ? 'yes' : 'no', t.date, t.start, t.due, t.doneOn].map(q).join(','))].join('\n')
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'tend-tasks.csv'; a.click(); URL.revokeObjectURL(a.href)
}

export function Profile({ onBack, onSettings }: { onBack: () => void; onSettings: () => void }) {
  const { settings, setSetting, sessionMin, setSessionMin, capacityMin, setCapacity } = useTend()
  const [cap, setCap] = useState(false)
  return (
    <div className="page">
      <TopBar label="Back" onBack={onBack} />
      <div className="who">
        <div className="who-row"><span className="avatar-xl" aria-hidden>M</span><button className="icon-btn" onClick={onSettings} aria-label="Settings"><IconGear size={24} /></button></div>
        <h1>Meysa</h1>
      </div>
      <section className="group">
        <span className="label-mono" style={{ color: 'var(--text-secondary)' }}>YOUR RHYTHM</span>
        <div className="scard">
          <SettingsRow label="Working hours" value={settings.workingHours} onClick={() => setSetting('workingHours', next(WORK, settings.workingHours))} />
          <SettingsRow label="Usual focus length" value={effortLabel(sessionMin)} onClick={() => setSessionMin(next(FOCUS, sessionMin))} />
          <SettingsRow label="Realistic focus a day" value={fmtDur(capacityMin)} onClick={() => setCap(true)} />
        </div>
      </section>
      <section className="group">
        <span className="label-mono" style={{ color: 'var(--text-secondary)' }}>YOUR GROUPS</span>
        <GroupChips />
      </section>
      {cap && (
        <Sheet onClose={() => setCap(false)} label="Realistic focus a day">
          <SheetHeader eyebrow="YOUR RHYTHM" title="How much room is in your day?" />
          <CapacitySlider value={capacityMin} onChange={setCapacity} />
          <button className="btn primary" onClick={() => setCap(false)}>Done</button>
        </Sheet>
      )}
    </div>
  )
}

export function Settings({ onBack, backLabel = 'Profile' }: { onBack: () => void; backLabel?: string }) {
  const { settings, setSetting, sessionMin, setSessionMin, reset, tasks, mode, leaveScenario, replayOnboarding } = useTend()
  const [note, setNote] = useState('')
  const canDesktop = useCanDesktop(), { layout, setLayout } = useShell()
  const tog = (k: 'reduceMotion' | 'showTimer' | 'holdNotifications' | 'morningPrompt') => ({ on: settings[k], onChange: (v: boolean) => setSetting(k, v) })
  const exportCsv = () => { downloadTasksCsv(tasks); setNote('Your tasks were saved as tend-tasks.csv.') }
  const themes: [S['theme'], string][] = [['light', 'Light'], ['dark', 'Dark'], ['match', 'Match phone']]
  const label = (t: string) => <span className="label-mono" style={{ color: 'var(--text-secondary)' }}>{t}</span>
  return (
    <div className="page">
      <TopBar label={backLabel} onBack={onBack} />
      <h1>Settings</h1>
      <section className="group">
        {label('APPEARANCE')}
        <div className="scard"><SettingsRow label="Appearance" value={(themes.find(([id]) => id === settings.theme) ?? themes[0])[1].toUpperCase()} onClick={() => setSetting('theme', themes[(themes.findIndex(([id]) => id === settings.theme) + 1) % themes.length][0])} /></div>
        <div className="scard"><SettingsRow label="Reduce motion" toggle={tog('reduceMotion')} /></div>
      </section>
      {canDesktop && (
        <section className="group">
          {label('LAYOUT')}
          <div className="scard"><SettingsRow label="Layout" value={layout === 'desktop' ? 'DESKTOP' : 'MOBILE'} onClick={() => setLayout(layout === 'desktop' ? 'mobile' : 'desktop')} /></div>
        </section>
      )}
      <section className="group">
        {label('FOCUS')}
        <div className="scard">
          <SettingsRow label="Default focus length" value={effortLabel(sessionMin)} onClick={() => setSessionMin(next(FOCUS, sessionMin))} />
          <SettingsRow label="Show the timer" toggle={tog('showTimer')} />
          <SettingsRow label="Hold notifications during focus" toggle={tog('holdNotifications')} />
        </div>
      </section>
      <section className="group">
        {label('QUIET HOURS')}
        <div className="scard">
          <SettingsRow label="Quiet hours" value={settings.quietHours} onClick={() => setSetting('quietHours', next(QUIET, settings.quietHours))} />
          <SettingsRow label="Morning planning prompt" toggle={tog('morningPrompt')} />
        </div>
      </section>
      <section className="group">
        {label('DATA')}
        <div className="scard">
          <SettingsRow label="Show onboarding" onClick={replayOnboarding} />
          {mode === 'demo' && <SettingsRow label="Reset demo data" onClick={() => { reset(); setNote('The sample week is back.') }} />}
          <SettingsRow label="Export my tasks" onClick={exportCsv} />
          {WELCOME_ENABLED && <SettingsRow label="Switch scenario" onClick={leaveScenario} />}
        </div>
        <p className="footnote muted" role="status">{note}</p>
      </section>
    </div>
  )
}

export function Onboarding({ onDone }: { onDone: (start?: 'sample' | 'own') => void }) {
  const { settings, setSetting, capacityMin, setCapacity, onboarded } = useTend()
  const [step, setStep] = useState(0)
  const [start, setStart] = useState<'sample' | 'own'>('sample')
  const choose = !onboarded && !WELCOME_ENABLED   // first run only: pick what the app starts with
  const done = () => onDone(choose ? start : undefined)
  const filled = [2, 4, 5][step]
  const count = settings.groups.length + (settings.custom ? 1 : 0)
  const toggle = (g: S['groups'][number]) => setSetting('groups', settings.groups.includes(g) ? settings.groups.filter((x) => x !== g) : [...settings.groups, g])
  const forward = () => (step < 2 ? setStep(step + 1) : done())
  return (
    <div className="onb">
      <div className="onb-body">
        <div className="onb-top">
          <div className="steps" role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={filled} aria-label="Setup progress">{[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= filled ? 'on' : ''} />)}</div>
          <button className="callout" style={{ color: 'var(--text-secondary)' }} onClick={done}>Skip</button>
        </div>
        {choose && (
          <div className="startwith" role="radiogroup" aria-label="Start with">
            <span className="label-mono-sm muted">START WITH</span>
            <div className="seg">
              {([['sample', 'Sample tasks'], ['own', 'My own tasks']] as const).map(([id, name]) => <button key={id} role="radio" aria-checked={start === id} className={start === id ? 'on' : ''} onClick={() => setStart(id)}>{name}</button>)}
            </div>
          </div>
        )}
        <span style={{ height: 8, flex: 'none' }} />
        {step === 0 && (<>
          <h2 className="title1">What would you like to tend?</h2>
          <GroupChips selected={settings.groups} custom={settings.custom} onToggle={toggle} onCustom={() => setSetting('custom', !settings.custom)} />
          <span className="label-mono muted">{count} SELECTED</span>
        </>)}
        {step === 1 && (<>
          <h2 className="title1">How much room is in your day?</h2>
          <CapacitySlider value={capacityMin} onChange={setCapacity} />
        </>)}
        {step === 2 && (<>
          <h2 className="title1">How should Tend check in?</h2>
          <div className="scard plain">
            <SettingsRow label="Morning planning prompt" toggle={{ on: settings.morningPrompt, onChange: (v) => setSetting('morningPrompt', v) }} />
            <SettingsRow label="Quiet hours" value={settings.quietHours} onClick={() => setSetting('quietHours', next(QUIET, settings.quietHours))} />
            <SettingsRow label="Mute pings while you focus" toggle={{ on: settings.holdNotifications, onChange: (v) => setSetting('holdNotifications', v) }} />
          </div>
        </>)}
      </div>
      <div className="onb-foot">
        <button className="btn primary" onClick={forward}>Next</button>
        {step === 1 && <button className="btn quiet" onClick={() => setStep(0)}><IconChevronLeft size={20} /> Back</button>}
        {step === 2 && <button className="btn quiet" onClick={done}>Decide later</button>}
      </div>
    </div>
  )
}
