import { useState } from 'react'
import { DayPill, ProfileButton, SectionHeader, Sticky, TaskCard, ViewSwitch } from '../components/ui'
import { IconChevronLeft, IconChevronRight, IconPencil, IconPlus } from '../components/Icons'
import { CapacitySheet, TaskSheet } from '../components/Overlays'
import { Timeline } from '../screens/Today'
import FocusPane from './FocusPane'
import { TaskView, addDays, capacityFor, dayName, fmtDur, parseIso, todayIso, usedOn, useTasks, useTend, weekday } from '../state/store'

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']

function CapacityCard({ title, used, total, onEdit }: { title: string; used: number; total: number; onEdit: () => void }) {
  const over = used > total, free = Math.max(0, total - used)
  return (
    <section className="d-cap" aria-label={title}>
      <i className="ring" style={{ left: '18%' }} /><i className="ring" style={{ left: '66%' }} />
      <button className="d-cap-band" onClick={onEdit} aria-label={`Change capacity, now ${fmtDur(used)} of ${fmtDur(total)}`}>
        <span className="col"><span className="label-mono-sm muted">{title.toUpperCase()}</span><b className="t1">{fmtDur(used)}</b></span>
        <span className="col right"><b className="t2">of {fmtDur(total)} <IconPencil size={16} /></b><span className="label-mono-sm muted">{over ? `${fmtDur(used - total)} OVER` : `${fmtDur(free)} FREE`.toUpperCase()}</span></span>
      </button>
      <div className="d-track" aria-hidden><i style={{ width: `${Math.min(100, (used / Math.max(total, 1)) * 100)}%` }} /></div>
      <p className="footnote muted">{over ? 'That is more than fits. Want to move one for later?' : `${fmtDur(free)} free for whatever comes up`}</p>
    </section>
  )
}

export default function TodayDesk({ onProfile, onAdd, onStop, onStart }: { onProfile: () => void; onAdd: (day: string) => void; onStop: () => void; onStart: (id: string) => void }) {
  const { view, setView, toggleDone, day, setDay, remaining } = useTend()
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
  const sub = isToday ? (open ? `${WORDS[Math.min(open, 10)]} ${open === 1 ? 'thing fits' : 'things fit'} today. The rest can wait.` : 'Nothing picked yet. Start small, or let the day be.')
    : past ? 'A quiet look at how that day went.' : 'Plan what fits. The rest can wait.'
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
            {week.map((d) => <DayPill key={d} day={weekday(d)} date={parseIso(d).getDate()} planned={tasks.some((t) => t.date === d && !t.done)} selected={d === day} today={d === today} onClick={() => setDay(d)} />)}
            <button className="week-step" aria-label="Next week" onClick={() => setDay(addDays(day, 7))}><IconChevronRight size={18} /></button>
          </div>
          <ProfileButton onClick={onProfile} />
        </div>
      </header>

      <div className="d-panes">
        <div className="d-left">
          <ViewSwitch value={view} onChange={setView} />
          {!past && <CapacityCard title={isToday ? "Today's capacity" : `Capacity · ${name}`} used={used} total={total} onEdit={() => setCapOpen(true)} />}
          {view === 'focus' ? (<>
            <section className="d-sec">
              <div className="sec-head"><span className="headline">{isToday ? 'Focus for today' : past ? `From ${name}` : `Planned for ${name}`}</span>{mine.length > 0 && <span className="d-pill label-mono">{mine.length} {past ? (mine.length === 1 ? 'TASK' : 'TASKS') : 'PICKED'}</span>}</div>
              {list.length ? <div className="d-cards">{list.map(card)}</div> : <p className="footnote muted">{past ? 'Nothing was planned that day.' : isToday ? 'Nothing picked yet. Add something small, or bring one over from Plan.' : 'Nothing planned yet. This day is wide open.'}</p>}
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
              <Sticky id="desk-later" group="personal" tag="LATER" text={`${later} more ${later === 1 ? 'task is' : 'tasks are'} saved for later, out of sight.`} rot={2} style={{ left: 7, top: 16, width: 300 }} />
            </div>
          )}
        </aside>
      </div>
      {capOpen && <CapacitySheet day={day} onClose={() => setCapOpen(false)} />}
      {sheet && <TaskSheet id={sheet} onClose={() => setSheet(null)} />}
    </div>
  )
}
