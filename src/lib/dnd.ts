import type { DragEvent } from 'react'

/** Desktop drag and drop for tasks. A task card sets its id on drag; any element spread with dropTask() accepts it. */
export const canDrag = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

export const dragProps = (id: string, enabled = true) => canDrag && enabled
  ? { draggable: true, onDragStart: (e: DragEvent) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; (e.currentTarget as HTMLElement).classList.add('dragging') }, onDragEnd: (e: DragEvent) => (e.currentTarget as HTMLElement).classList.remove('dragging') }
  : {}

/** Spread on a drop target. Adds a `dz-over` class while a task hovers over it. */
export const dropTask = (onDrop: (id: string) => void) => ({
  onDragOver: (e: DragEvent) => { if (e.dataTransfer.types.includes('text/plain')) { e.preventDefault(); e.currentTarget.classList.add('dz-over') } },
  onDragLeave: (e: DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) e.currentTarget.classList.remove('dz-over') },
  onDrop: (e: DragEvent) => { e.preventDefault(); e.currentTarget.classList.remove('dz-over'); const id = e.dataTransfer.getData('text/plain'); if (id) onDrop(id) },
})
