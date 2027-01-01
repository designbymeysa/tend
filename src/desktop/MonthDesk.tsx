import { useState } from 'react'
import { ProfileButton, Sticky } from '../components/ui'
import { IconCalendar, IconChevronLeft, IconChevronRight, IconFlag } from '../components/Icons'
import { commitments, iso, todayIso, useTasks } from '../state/store'

const WD = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

/** Month at a glance: deadlines and timed commitments only, at most two per day, plus a dot when focus is planned. Never a task list. */
export default function MonthDesk({ onProfile, onOpenDay }: { onProfile: () => void; onOpenDay: (day: string) => void }) {
  const tasks = useTasks().filter((t) => !t.done)
  const [off, setOff] = useState(0)
  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + off, 1), y = first.getFullYear(), m = first.getMonth()
  const today = todayIso(), lead = (first.getDay() + 6) % 7
  const weeks = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => new Date(y, m, 1 - lead + w * 7 + d)))
  if (weeks[5].every((d) => d.getMonth() !== m)) weeks.pop()
  const itemsFor = (id: string) => {
    const due = tasks.filter((t) => t.due === id).map((t) => ({ kind: 'due' as const, text: `${t.title} due` }))
    const timed = tasks.filter((t) => t.date === id && t.start).map((t) => ({ kind: 'time' as const, text: `${t.start} ${t.title}`, at: t.start! }))
    const fixed = id === today ? commitments.map((c) => ({ kind: 'time' as const, text: `${c.start} ${c.title}`, at: c.start })) : []
    return [...due, ...[...timed, ...fixed].sort((a, b) => a.at.localeCompare(b.at))]
  }
  return (
    <div className="d-page">
      <header className="d-head">
        <div className="d-title">
          <div className="d-monthrow"><h1>{first.toLocaleString('en', { month: 'long' })}{y !== now.getFullYear() ? ` ${y}` : ''}</h1>
            <button className="week-step" aria-label="Previous month" onClick={() => setOff(off - 1)}><IconChevronLeft size={18} /></button>
            {off !== 0 && <button className="pill-btn label-mono" onClick={() => setOff(0)}>This month</button>}
            <button className="week-step" aria-label="Next month" onClick={() => setOff(off + 1)}><IconChevronRight size={18} /></button></div>
          <p className="sub">Deadlines and commitments only, never task lists.</p>
        </div>
        <div className="d-head-right">
          <div className="stage-notes" style={{ width: 300, height: 116 }}>
            <Sticky id="desk-tip" group="personal" tag="TIP" text="A dot means focus is planned. Click a day to open it in Week." rot={-2} style={{ left: 8, top: 10, width: 280 }} />
          </div>
          <ProfileButton onClick={onProfile} />
        </div>
      </header>
      <div className="d-mgrid" role="grid" aria-label="Month">
        {WD.map((w) => <span key={w} className="label-mono-sm wd" aria-hidden>{w}</span>)}
        {weeks.flat().map((d) => {
          const id = iso(d), out = d.getMonth() !== m, isToday = id === today, items = out ? [] : itemsFor(id), planned = !out && tasks.some((t) => t.date === id)
          return (
            <button key={id} role="gridcell" className={`d-mday ${isToday ? 'today' : ''} ${out ? 'out' : ''}`} onClick={() => onOpenDay(id)} aria-current={isToday ? 'date' : undefined}
              aria-label={`${d.toLocaleString('en', { month: 'long' })} ${d.getDate()}${isToday ? ', today' : ''}${planned ? ', focus planned' : ''}. Open in Week`}>
              <span className="top"><span className={`num callout ${isToday ? 'badge' : ''}`}>{d.getDate()}</span><i className="sp" />{planned && <i className="pdot" />}</span>
              {(items.length > 2 ? items.slice(0, 1) : items).map((it, i) => <span key={i} className="it footnote">{it.kind === 'due' ? <IconFlag size={12} /> : <IconCalendar size={12} />}<span>{it.text}</span></span>)}
              {items.length > 2 && <span className="it more label-mono-sm">+{items.length - 1} MORE</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
