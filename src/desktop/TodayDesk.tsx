import { useState } from 'react'
import { CapacityBar, DayPill, ProfileButton, SectionHeader, Sticky, TaskCard, ViewSwitch } from '../components/ui'
import { IconChevronLeft, IconChevronRight, IconPlus } from '../components/Icons'
import { CapacitySheet, TaskSheet } from '../components/Overlays'
import { Timeline } from '../screens/Today'
import FocusPane from './FocusPane'
import { dropTask } from '../lib/dnd'
import { TaskView, addDays, capacityFor, dayName, fmtDur, parseIso, todayIso, usedOn, useTasks, useTend, weekday } from '../state/store'

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']

export default function TodayDesk({ onProfile, onAdd, onStop, onStart }: { onProfile: () => void; onAdd: (day: string) => void; onStop: () => void; onStart: (id: string) => void }) {
  const { view, setView, toggleDone, day, setDay, remaining, updateTask } = useTend()
  const tasks = useTasks()
  const [sheet, setSheet] = useState<string | null>(null)
  const [capOpen, setCapOpen] = useState(false)
  const today = todayIso(), isToday = day === today, past = day < today
  const start = addDays(day, -parseIso(day).getDay()), week = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const mine = tasks.filter((t) => t.date === day)
  const order = { 'in-focus': 0, planned: 1, decision: 1, saved: 1, done: 2 }
  const list = [...mine].sort((a, b) => order[a.status] - order[b.status] || (a.start ?? '99').localeCompare(b.start ?? '99'))
  const used = usedOn(tasks, day), total = useTend((s) => capacityFor(s, day))
  const waiting = tasks.filter((t) => t.status === 'decision')
  const later = tasks.filter((t) => t.status === 'saved').length
  const open = mine.filter((t) => !t.done).length, name = dayName(day)
  const sub = isToday ? (open ? `${WORDS[Math.min(open, 10)]} ${open === 1 ? 'thing fits' : 'things fit'} today.` : 'Nothing picked yet.')
    : past ? 'How that day went.' : 'Plan what fits.'
  const card = (t: TaskView) => <TaskCard key={t.id} task={t} onToggle={() => toggleDone(t.id)} onOpen={() => setSheet(t.id)} label={t.status === 'in-focus' ? `● In focus · ${Math.ceil(remaining / 60)} min left` : undefined} />
  const waitingSection = waiting.length > 0 && isToday && (
    <section className="d-sec">
      <SectionHeader title="Waiting for a decision" />
      <div className="d-cards">{waiting.map((t) => <TaskCard key={t.id} task={t} onOpen={() => setSheet(t.id)} onToggle={() => setSheet(t.id)} />)}</div>
    </section>
  )

  return (
    <div className="d-page">
      <header className="d-head">
        <div className="d-title"><h1>{name}</h1><p className="sub">{sub}</p></div>
        <div className="d-head-right">
          {!isToday && <button className="pill-btn label-mono" onClick={() => setDay(today)}>← Back to today</button>}
          <div className="d-strip">
            <button className="week-step" aria-label="Previous week" onClick={() => setDay(addDays(day, -7))}><IconChevronLeft size={18} /></button>
            {week.map((d) => <span key={d} className="dz" {...dropTask((id) => { updateTask(id, { date: d }); setDay(d) })}><DayPill day={weekday(d)} date={parseIso(d).getDate()} planned={tasks.some((t) => t.date === d && !t.done)} selected={d === day} today={d === today} onClick={() => setDay(d)} /></span>)}
            <button className="week-step" aria-label="Next week" onClick={() => setDay(addDays(day, 7))}><IconChevronRight size={18} /></button>
          </div>
          <ProfileButton onClick={onProfile} />
        </div>
      </header>

      <div className="d-panes">
        <div className="d-left" {...dropTask((id) => updateTask(id, { date: day }))}>
          <ViewSwitch value={view} onChange={setView} />
          {!past && <CapacityBar title={isToday ? "Today's capacity" : `Capacity for ${name}`} used={used} total={total} fmt={fmtDur} onEdit={() => setCapOpen(true)} />}
          {view === 'focus' ? (<>
            <section className="d-sec">
              <div className="sec-head"><span className="headline">{isToday ? 'Focus for today' : past ? `From ${name}` : `Planned for ${name}`}</span>{mine.length > 0 && <span className="d-pill label-mono">{mine.length} {past ? (mine.length === 1 ? 'TASK' : 'TASKS') : 'PICKED'}</span>}</div>
              {list.length ? <div className="d-cards">{list.map(card)}</div> : <p className="footnote muted">{past ? 'Nothing was planned that day.' : isToday ? 'Nothing picked yet.' : 'Nothing planned yet.'}</p>}
              {!past && <button className="add-row callout" onClick={() => onAdd(day)}><IconPlus size={18} /> Add a task for {isToday ? 'today' : name}</button>}
            </section>
            {waitingSection}
          </>) : <Timeline day={day} tasks={mine} onOpen={(t) => setSheet(t.id)} />}
        </div>
        <aside className="d-right">
          <FocusPane onStop={onStop} onStart={onStart} />
          {view === 'timeline' && waitingSection}
          {isToday && later > 0 && (
            <div className="stage-notes" style={{ height: 120 }}>
              <Sticky id="desk-later" group="personal" tag="LATER" text={`${later} saved for later.`} rot={2} style={{ left: 7, top: 16, width: 300 }} />
            </div>
          )}
        </aside>
      </div>
      {capOpen && <CapacitySheet day={day} onClose={() => setCapOpen(false)} />}
      {sheet && <TaskSheet id={sheet} onClose={() => setSheet(null)} />}
    </div>
  )
}
