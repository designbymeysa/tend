import { useEffect } from 'react'
import { groupIcon, groupVar } from '../components/ui'
import { IconCheck, IconLaptop, IconPause, IconPlay } from '../components/Icons'
import { toMin, todayIso, useTasks, useTend } from '../state/store'

const pad = (n: number) => String(n).padStart(2, '0')
const clock = (s: number) => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`

/** The focus session card (desktop right column). Only the task in focus is shown; time counts up and the ring breathes while it runs. */
export default function FocusPane({ onStop, onStart }: { onStop: () => void; onStart: (id: string) => void }) {
  const { remaining, sessionMin, running, setRunning, tick, toggleDone, settings } = useTend()
  const tasks = useTasks(), today = todayIso()
  const task = tasks.find((t) => t.status === 'in-focus')
  const next = tasks.filter((t) => t.date === today && !t.done).sort((a, b) => toMin(a.start ?? '23:59') - toMin(b.start ?? '23:59'))[0]

  useEffect(() => {
    if (!running || !task) return
    const i = setInterval(tick, 1000); return () => clearInterval(i)
  }, [running, task?.id, tick]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (remaining <= 0 && running) setRunning(false) }, [remaining, running, setRunning])

  const elapsed = Math.max(0, sessionMin * 60 - remaining)
  const g = task ? groupVar(task.group) : null, Icon = task ? groupIcon[task.group] : IconLaptop
  const state = !task ? 'READY' : running ? 'FOCUSED' : 'PAUSED'
  return (
    <section className="d-focus" aria-label="Focus session">
      <div className="d-focus-head label-mono">
        <span style={{ color: 'var(--accent-text,#1b1a19)' }}>FOCUS SESSION</span>
        {settings.holdNotifications && <span className="muted">NOTIFICATIONS HELD</span>}
      </div>
      <div className={`d-ring ${task && running ? 'breathing' : ''}`} style={{ ['--gb' as string]: g ? g.bg : 'var(--bg-surface-muted)' }} role={task ? 'timer' : undefined} aria-label={task ? `${clock(elapsed)} focused on ${task.title}` : undefined}>
        <i className="disc" />
        <div className="d-readout">
          <span className="d-badge"><Icon size={24} /></span>
          <b className="d-time">{task ? clock(elapsed) : '00:00'}</b>
          <span className="label-mono" style={{ color: 'var(--text-secondary)' }}>{state}</span>
          <span className="d-task">{task ? task.title : 'Nothing in focus'}</span>
        </div>
      </div>
      {task ? (
        <div className="d-controls">
          <button className="d-ghost" onClick={() => { setRunning(false); onStop() }}>Stop here</button>
          <button className="d-round" onClick={() => setRunning(!running)} aria-label={running ? 'Pause' : 'Resume'}>{running ? <IconPause size={20} /> : <IconPlay size={20} />}</button>
          <button className="d-ghost" onClick={() => toggleDone(task.id)}><IconCheck size={20} /> Done</button>
        </div>
      ) : next ? (
        <button className="btn primary d-start" onClick={() => onStart(next.id)}><IconPlay size={18} color="#fff" /> Start focus</button>
      ) : null}
      <p className="footnote d-focus-note">{task ? 'Only this task is in view while the session runs. Stopping early opens the transition options, never a “late” label.' : next ? `Next up: ${next.title}. Only one task is in view while a session runs.` : 'Nothing is planned for today. Add a task and start a session when you are ready.'}</p>
    </section>
  )
}
