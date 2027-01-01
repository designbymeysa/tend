import { useEffect, useState } from 'react'
import { GROUP_LABEL, ProfileButton, SectionHeader, Sticky, TaskCard, groupVar } from '../components/ui'
import { IconSearch } from '../components/Icons'
import { TaskSheet } from '../components/Overlays'
import { GROUPS, GROUP_FILTERS, WHEN, When, byDay, inWhen } from '../screens/Plan'
import { Group, TaskView, dayName, todayIso, useTasks } from '../state/store'

/** Plan on desktop: search and filters up top, everything you're holding in a wide grid, past days on the side. */
export default function PlanDesk({ onProfile, reveal }: { onProfile: () => void; reveal?: { group: Group; id: string; n: number } }) {
  const tasks = useTasks()
  const [q, setQ] = useState('')
  const [view, setView] = useState<'overview' | 'all'>('overview')
  const [when, setWhen] = useState<When>('all')
  const [grp, setGrp] = useState<Group | 'any'>('any')
  const [sheet, setSheet] = useState<string | null>(null)
  const today = todayIso()

  useEffect(() => {
    if (!reveal) return
    setQ(''); setView('overview')
    const t = setTimeout(() => document.querySelector(`[data-task-id="${reveal.id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80)
    return () => clearTimeout(t)
  }, [reveal])

  const live = tasks.filter((t) => !t.done)
  const isComing = (t: TaskView) => (!!t.date && t.date > today) || (!t.date && t.group === 'none' && !!t.due)
  const coming = live.filter(isComing).sort((a, b) => (a.date ?? a.due!).localeCompare(b.date ?? b.due!))
  const undated = live.filter((t) => !t.date && !isComing(t))
  const whenever = undated.filter((t) => t.group === 'none')
  const past = live.filter((t) => t.status === 'decision')
  const card = (t: TaskView) => <TaskCard key={t.id} task={t} onOpen={() => setSheet(t.id)} onToggle={() => setSheet(t.id)} />
  const query = q.trim().toLowerCase()
  const matches = (t: TaskView) => (!query || t.title.toLowerCase().includes(query) || GROUP_LABEL[t.group].toLowerCase().includes(query) || (!!t.date && dayName(t.date).toLowerCase().includes(query)))
    && (grp === 'any' || t.group === grp) && (view === 'all' ? inWhen(t, when) : !t.done)
  const filtering = view === 'all' || !!query
  const results = filtering ? tasks.filter(matches).sort(byDay) : []
  const anyFilter = !!query || when !== 'all' || grp !== 'any'
  const count = (w: When) => tasks.filter((t) => inWhen(t, w)).length

  return (
    <div className="d-page">
      <header className="d-head">
        <div className="d-title"><h1>Plan</h1></div>
        <div className="d-head-right">
          <label className="search d-search"><IconSearch size={20} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tasks, groups or days" aria-label="Search tasks" /></label>
          <ProfileButton onClick={onProfile} />
        </div>
      </header>

      <div className="d-planbar">
        <div className="viewswitch" role="tablist" aria-label="Plan view">
          {(['overview', 'all'] as const).map((v) => <button key={v} role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{v === 'overview' ? 'Overview' : `All tasks · ${count('all')}`}</button>)}
        </div>
        {view === 'all' && (<>
          <div className="fchips" role="radiogroup" aria-label="Show">{WHEN.map(([id, label]) => <button key={id} role="radio" aria-checked={when === id} className={`pchip ${when === id ? 'on' : ''}`} onClick={() => setWhen(id)}>{label}<span className="fcount label-mono-sm">{count(id)}</span></button>)}</div>
          <div className="fchips" role="radiogroup" aria-label="Group">{GROUP_FILTERS.map(([id, label]) => <button key={id} role="radio" aria-checked={grp === id} className={`pchip ${grp === id ? 'on' : ''}`} onClick={() => setGrp(id)}>{id !== 'any' && id !== 'none' && <i className="gdot" style={{ background: groupVar(id).strong }} />}{label}</button>)}</div>
        </>)}
      </div>

      {filtering ? (
        <section className="d-sec">
          <SectionHeader title={view === 'all' ? (when === 'done' ? 'Done' : 'All tasks') : 'Results'} aside={`${results.length} ${results.length === 1 ? 'task' : 'tasks'}`} />
          {results.length ? <div className="d-cards d-cards-wide">{results.map(card)}</div> : (
            <div className="d-sec"><p className="footnote muted">{anyFilter ? 'Nothing matches.' : 'No tasks yet.'}</p>
              {anyFilter && <button className="link" onClick={() => { setQ(''); setWhen('all'); setGrp('any') }}>Clear search and filters</button>}</div>
          )}
        </section>
      ) : (
        <div className="d-plan">
          <div className="d-plan-main">
            {coming.length > 0 && <section className="d-sec"><SectionHeader title="Coming up" /><div className="d-cards d-cards-wide">{coming.map(card)}</div></section>}
            {whenever.length > 0 && <section className="d-sec"><SectionHeader title="Whenever" /><div className="d-cards d-cards-wide">{whenever.map(card)}</div></section>}
            {GROUPS.map((g) => {
              const list = undated.filter((t) => t.group === g); if (!list.length) return null
              return (
                <section key={g} className="d-sec">
                  <div className="ghead label-mono"><i className="gdot" style={{ background: groupVar(g).strong }} /><span>{GROUP_LABEL[g]}</span><span className="grow-1" /><span>{list.length} {list.length === 1 ? 'TASK' : 'TASKS'}</span></div>
                  <div className="d-cards d-cards-wide">{list.map(card)}</div>
                </section>
              )
            })}
            {live.length === 0 && <p className="callout muted">Nothing here yet.</p>}
          </div>
          <aside className="d-plan-side">
            {past.length > 0 && <section className="d-sec"><SectionHeader title="From past days" /><div className="d-stack">{past.map(card)}</div></section>}
            <div className="stage-notes" style={{ height: 150 }}>
              <Sticky id="plan-enough" group="lifestyle" tag="ENOUGH" text="You only need a few of these today." style={{ left: 10, top: 10, width: 160 }} rot={-3} />
              <Sticky id="plan-norush" group="study" tag="NO RUSH" text="The rest will wait for you." style={{ left: 176, top: 44, width: 160 }} rot={3} />
            </div>
          </aside>
        </div>
      )}
      {sheet && <TaskSheet id={sheet} onClose={() => setSheet(null)} />}
    </div>
  )
}
