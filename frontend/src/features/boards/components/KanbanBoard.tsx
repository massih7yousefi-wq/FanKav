import { useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type DragOverEvent,
  closestCorners,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { boardsApi } from '../api/boardsApi'
import type { BoardDto, BoardTask } from '../types'
import { KanbanColumn } from './KanbanColumn'
import { KanbanTaskCard } from './KanbanTaskCard'

interface Props {
  board: BoardDto
  tasks: BoardTask[]
  onTaskClick: (task: BoardTask) => void
}

export function KanbanBoard({ board, tasks, onTaskClick }: Props) {
  const qc = useQueryClient()
  const [items, setItems] = useState<BoardTask[]>(tasks)
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    setItems(tasks)
  }, [tasks])

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))

  const columnOrder = useMemo(
    () => [...board.columns].sort((a, b) => a.order - b.order),
    [board.columns]
  )

  const moveMutation = useMutation({
    mutationFn: ({ taskId, targetColumnId, newOrder }: { taskId: string; targetColumnId: string; newOrder: number }) =>
      boardsApi.moveTask(board.id, { taskId, targetColumnId, newOrder }),
    onError: () => {
      toast.error('خطا در جابجایی وظیفه')
      qc.invalidateQueries({ queryKey: ['tasks', board.projectId] })
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['tasks', board.projectId] })
    },
  })

  const columnForTask = (t: BoardTask): string => {
    const col = board.columns.find((c) => c.id === t.boardColumnId)
    if (col) return col.id
    // fallback: بر اساس status اولین ستون منطبق
    const match = board.columns.find((c) => c.status === t.status)
    return match?.id ?? board.columns[0]?.id ?? ''
  }

  const handleDragStart = (e: DragStartEvent) => {
    setActiveId(String(e.active.id))
  }

  const handleDragOver = (e: DragOverEvent) => {
    const { active, over } = e
    if (!over) return
    const activeTask = items.find((t) => t.id === active.id)
    if (!activeTask) return

    const overId = String(over.id)
    const overIsColumn = board.columns.some((c) => c.id === overId)

    const targetColumnId = overIsColumn
      ? overId
      : columnForTask(items.find((t) => t.id === overId) ?? activeTask)

    const currentColumnId = columnForTask(activeTask)
    if (!targetColumnId || currentColumnId === targetColumnId) return

    setItems((prev) =>
      prev.map((t) => (t.id === activeTask.id ? { ...t, boardColumnId: targetColumnId } : t))
    )
  }

  const handleDragEnd = (e: DragEndEvent) => {
    const { active, over } = e
    setActiveId(null)
    if (!over) return

    const activeTask = items.find((t) => t.id === active.id)
    if (!activeTask) return

    const targetColumnId = columnForTask(activeTask)
    const columnTasks = items
      .filter((t) => columnForTask(t) === targetColumnId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

    const oldIndex = columnTasks.findIndex((t) => t.id === activeTask.id)
    const overId = String(over.id)
    const overIsColumn = board.columns.some((c) => c.id === overId)
    const newIndex = overIsColumn
      ? columnTasks.length - 1
      : columnTasks.findIndex((t) => t.id === overId)

    let reordered = columnTasks
    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      reordered = arrayMove(columnTasks, oldIndex, newIndex)
    }

    const finalIndex = reordered.findIndex((t) => t.id === activeTask.id)
    const newOrder = finalIndex >= 0 ? finalIndex : 0

    moveMutation.mutate({ taskId: activeTask.id, targetColumnId, newOrder })
  }

  const activeTask = activeId ? items.find((t) => t.id === activeId) : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 min-h-[60vh]">
        {columnOrder.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            tasks={items
              .filter((t) => columnForTask(t) === col.id)
              .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask && <KanbanTaskCard task={activeTask} onClick={() => {}} />}
      </DragOverlay>
    </DndContext>
  )
}
