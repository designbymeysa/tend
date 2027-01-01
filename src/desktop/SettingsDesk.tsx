import { useState } from 'react'
import { CapacitySlider, GroupChips, SettingsRow } from '../components/ui'
import { Sheet, SheetHeader } from '../components/Sheet'
import { FOCUS, QUIET, WORK, downloadTasksCsv, next } from '../screens/Profile'
import { useCanDesktop, useShell } from '../lib/shell'
import { Settings as S, WELCOME_ENABLED, effortLabel, fmtDur, useTend } from '../state/store'

/** Profile and settings as one wide page: who you are and your rhythm on the left, preferences on the right. */
export default function SettingsDesk() {
  const { settings, setSetting, sessionMin, setSessionMin, capacityMin, setCapacity, reset, tasks, mode, leaveScenario, replayOnboarding } = useTend()
  const canDesktop = useCanDesktop(), { layout, setLayout } = useShell()
  const [cap, setCap] = useState(false)
  const [note, setNote] = useState('')
  const tog = (k: 'reduceMotion' | 'showTimer' | 'holdNotifications' | 'morningPrompt') => ({ on: settings[k], onChange: (v: boolean) => setSetting(k, v) })
  const themes: [S['theme'], string][] = [['light', 'Light'], ['dark', 'Dark'], ['match', 'Match system']]
  const label = (t: string) => <span className="label-mono" style={{ color: 'var(--text-secondary)' }}>{t}</span>
  return (
    <div className="d-page">
      <header className="d-head"><div className="d-who"><span className="avatar-xl" aria-hidden>M</span><div className="d-title"><h1>Meysa</h1><span className="label-mono" style={{ color: 'var(--text-secondary)' }}>PROFILE AND SETTINGS</span></div></div></header>
      <div className="d-set">
        <div className="col">
          <section className="group">{label('YOUR RHYTHM')}
            <div className="scard">
              <SettingsRow label="Working hours" value={settings.workingHours} onClick={() => setSetting('workingHours', next(WORK, settings.workingHours))} />
              <SettingsRow label="Realistic focus a day" value={fmtDur(capacityMin)} onClick={() => setCap(true)} />
            </div>
          </section>
          <section className="group">{label('YOUR GROUPS')}<GroupChips /></section>
          <section className="group">{label('FOCUS')}
            <div className="scard">
              <SettingsRow label="Default focus length" value={effortLabel(sessionMin)} onClick={() => setSessionMin(next(FOCUS, sessionMin))} />
              <SettingsRow label="Show the timer" toggle={tog('showTimer')} />
              <SettingsRow label="Hold notifications during focus" toggle={tog('holdNotifications')} />
            </div>
          </section>
        </div>
        <div className="col">
          <section className="group">{label('APPEARANCE')}
            <div className="scard"><SettingsRow label="Appearance" value={(themes.find(([id]) => id === settings.theme) ?? themes[0])[1].toUpperCase()} onClick={() => setSetting('theme', themes[(themes.findIndex(([id]) => id === settings.theme) + 1) % themes.length][0])} /></div>
            <div className="scard">
              <SettingsRow label="Reduce motion" toggle={tog('reduceMotion')} />
              {canDesktop && <SettingsRow label="Layout" value={layout === 'desktop' ? 'DESKTOP' : 'MOBILE'} onClick={() => setLayout(layout === 'desktop' ? 'mobile' : 'desktop')} />}
            </div>
          </section>
          <section className="group">{label('QUIET HOURS')}
            <div className="scard">
              <SettingsRow label="Quiet hours" value={settings.quietHours} onClick={() => setSetting('quietHours', next(QUIET, settings.quietHours))} />
              <SettingsRow label="Morning planning prompt" toggle={tog('morningPrompt')} />
            </div>
          </section>
          <section className="group">{label('DATA')}
            <div className="scard">
              <SettingsRow label="Show onboarding" onClick={replayOnboarding} />
              {mode === 'demo' && <SettingsRow label="Reset demo data" onClick={() => { reset(); setNote('The sample week is back.') }} />}
              <SettingsRow label="Export my tasks" onClick={() => { downloadTasksCsv(tasks); setNote('Saved as tend-tasks.csv.') }} />
              {WELCOME_ENABLED && <SettingsRow label="Switch scenario" onClick={leaveScenario} />}
            </div>
            <p className="footnote muted" role="status">{note}</p>
          </section>
        </div>
      </div>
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
