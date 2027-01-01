import { useState } from 'react'
import { ProfileButton, groupVar } from '../components/ui'
import { IconCalendar, IconChevronLeft, IconChevronRight } from '../components/Icons'
import { TaskSheet } from '../components/Overlays'
import { TaskView, addDays, capacityFor, commitments, effortLabel, fmtDur, parseIso, todayIso, useTasks, useTend, usedOn, weekday } from '../state/store'

const base = import.meta.env.BASE_URL
const MON = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER']

export default function WeekDesk({ onProfile, onOpenDay }: { onProfile: () => void; onOpenDay: (day: string) => void }) {
  const { day, setDay, updateTask, capacityMin, capacityByDay } = useTend()
  const tasks = useTasks()
  const [sheet, setSheet] = useState<string | null>(null)
  const [tray, setTray] = useState(false)
  const [over, setOver] = useState<string | null>(null)
  const today = todayIso()
  const monday = addDays(day, -((parseIso(day).getDay() + 6) % 7))
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const a = parseIso(days[0]), b = parseIso(days[6])
  const range = a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${MON[b.getMonth()]}` : `${a.getDate()} ${MON[a.getMonth()].slice(0, 3)} – ${b.getDate()} ${MON[b.getMonth()].slice(0, 3)}`
  const thisWeek = days.includes(today)
  const planned = days.reduce((n, d) => n + usedOn(tasks, d), 0)
  const available = days.reduce((n, d) => n + (capacityByDay[d] ?? capacityMin), 0)
  const saved = tasks.filter((t) => t.status === 'saved')
  const drop = (d: string, e: React.DragEvent) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) updateTask(id, { date: d }) }
  const pill = (t: TaskView) => {
    const g = groupVar(t.group), done = t.done
    return (
      <button key={t.id} className={`wpill ${done ? 'done' : ''}`} draggable={!done} onDragStart={(e) => { e.dataTransfer.setData('text/plain', t.id); e.dataTransfer.effectAllowed = 'move' }}
        style={{ background: done ? 'var(--task-past-bg)' : g.bg }} onClick={() => setSheet(t.id)} aria-label={`${t.title}, ${effortLabel(t.effort)}${t.start ? ', ' + t.start : ''}${done ? ', done' : ''}`}>
        <span className="row"><i style={{ background: done ? 'var(--task-past-icon-bg)' : g.strong }} /><span className="ttl">{t.title}</span></span>
        <span className="label-mono-sm meta">{t.start ? `${t.start} · ` : ''}{effortLabel(t.effort).replace(' MIN', ' MIN')}{t.due ? ` · DUE ${weekday(t.due)}` : ''}</span>
      </button>
    )
  }

  return (
    <div className="d-page">
      <header className="d-head">
        <div className="d-title">
          <span className="label-mono" style={{ color: 'var(--text-secondary)' }}>WEEK · {range}</span>
          <h1>{thisWeek ? 'This week' : `Week of ${a.getDate()} ${MON[a.getMonth()].slice(0, 3).toLowerCase().replace(/^./, (c) => c.toUpperCase())}`}</h1>
          <p className="sub">{fmtDur(planned)} of focus planned across {fmtDur(available)} available. Fixed commitments sit above flexible tasks.</p>
        </div>
        <div className="d-head-right">
          <div className="d-strip">
            <button className="week-step" aria-label="Previous week" onClick={() => setDay(addDays(day, -7))}><IconChevronLeft size={18} /></button>
            {!thisWeek && <button className="pill-btn label-mono" onClick={() => setDay(today)}>This week</button>}
            <button className="week-step" aria-label="Next week" onClick={() => setDay(addDays(day, 7))}><IconChevronRight size={18} /></button>
          </div>
          <ProfileButton onClick={onProfile} />
        </div>
      </header>

      <div className="d-days">
        {days.map((d) => {
          const mine = tasks.filter((t) => t.date === d).sort((x, y) => (x.start ?? '99').localeCompare(y.start ?? '99'))
          const used = usedOn(tasks, d), total = capacityFor({ capacityMin, capacityByDay }, d), isToday = d === today
          const fixed = isToday ? commitments : [], free = mine.length === 0 && fixed.length === 0
          const overBy = Math.max(0, used - total), pct = Math.min(100, (Math.min(used, total) / Math.max(total, 1)) * 100)
          return (
            <section key={d} className={`d-day ${isToday ? 'today' : ''} ${over === d ? 'over' : ''}`} aria-label={`${weekday(d)} ${parseIso(d).getDate()}`}
              onDragOver={(e) => { e.preventDefault(); setOver(d) }} onDragLeave={() => setOver((o) => (o === d ? null : o))} onDrop={(e) => drop(d, e)}>
              <button className="d-dayhead" onClick={() => onOpenDay(d)} aria-label={`Open ${weekday(d)} ${parseIso(d).getDate()} in Today`}>
                <span className="top">
                  <span className={`dn ${isToday ? 'is-today' : ''}`}><span className="label-mono">{weekday(d)}</span><span className="callout">{parseIso(d).getDate()}</span></span>
                  <span className="label-mono-sm cap">{free ? 'FREE DAY' : `${fmtDur(used)} / ${fmtDur(total)}`.toUpperCase()}</span>
                </span>
                <span className="d-mini"><i style={{ width: `${free ? 0 : pct}%` }} />{overBy > 0 && <b style={{ flexBasis: `${Math.min(40, (overBy / total) * 100)}%` }} />}</span>
                {overBy > 0 && <span className="label-mono-sm cap">{fmtDur(overBy).toUpperCase()} OVER</span>}
              </button>
              {fixed.map((c) => (
                <div key={c.id} className="wfixed"><IconCalendar size={16} /><span><span className="label-mono-sm">{c.start}–{c.end}</span><span className="footnote">{c.title}</span></span></div>
              ))}
              {mine.map(pill)}
              {free && (<><img className="plant" src={`${base}desktop/doodle-plant.svg`} width={40} height={40} alt="" /><p className="footnote muted">Nothing planned. Rest is part of the plan.</p></>)}
            </section>
          )
        })}
      </div>

      <footer className="d-weekfoot">
        <button className="footnote muted" onClick={() => setTray(!tray)} aria-expanded={tray}>
          {saved.length === 0 ? 'Nothing is saved for later. Anything you add without a day will wait here.' : <>{saved.length} more {saved.length === 1 ? 'task is' : 'tasks are'} saved for later, unplanned and out of sight. Drag one onto a day when it fits. <u>{tray ? 'Hide them' : 'Show them'}</u></>}
        </button>
        <span className="label-mono">NO AUTOMATIC ROLLOVER · YOU CHOOSE WHAT CARRIES OVER</span>
      </footer>
      {tray && saved.length > 0 && <div className="d-tray" aria-label="Saved for later">{saved.map(pill)}</div>}
      {sheet && <TaskSheet id={sheet} onClose={() => setSheet(null)} />}
    </div>
  )
}
