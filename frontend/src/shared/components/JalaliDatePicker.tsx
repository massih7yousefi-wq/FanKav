import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns-jalali'
import { faIR } from 'date-fns-jalali/locale'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { cn } from 'cn'

interface Props {
  value?: string | null
  onChange: (iso: string | null) => void
  placeholder?: string
  className?: string
  disabled?: boolean
  id?: string
}

const WEEK_DAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']

export function JalaliDatePicker({ value, onChange, placeholder, className, disabled, id }: Props) {
  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState<Date>(value ? new Date(value) : new Date())
  const [position, setPosition] = useState<{ top: number; left: number }>({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const selected = useMemo(() => {
    if (!value) return null
    const d = new Date(value)
    return Number.isNaN(d.getTime()) ? null : d
  }, [value])

  useEffect(() => {
    if (open && selected) setViewDate(selected)
  }, [open, selected])

  // محاسبه موقعیت هنگام باز شدن
  useEffect(() => {
    if (!open || !triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const dropdownWidth = 288 // w-72
    const dropdownHeight = 360
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    const openUp = spaceBelow < dropdownHeight && spaceAbove > spaceBelow

    let left = rect.left
    if (left + dropdownWidth > window.innerWidth - 8) {
      left = window.innerWidth - dropdownWidth - 8
    }

    setPosition({
      top: openUp ? rect.top - dropdownHeight - 4 : rect.bottom + 4,
      left: Math.max(8, left),
    })
  }, [open])

  // بستن با کلیک بیرون
  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent) => {
      if (
        triggerRef.current?.contains(e.target as Node) ||
        dropdownRef.current?.contains(e.target as Node)
      ) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [open])

  const monthStart = startOfMonth(viewDate)
  const monthEnd = endOfMonth(viewDate)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 6 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 6 })
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd })
  const displayValue = selected ? format(selected, 'yyyy/MM/dd', { locale: faIR }) : ''

  const pick = (d: Date) => {
    onChange(d.toISOString())
    setOpen(false)
  }

  const dropdown = open ? (
    <div
      ref={dropdownRef}
      style={{ position: 'fixed', top: position.top, left: position.left, zIndex: 9999 }}
      className="w-72 rounded-xl glass border border-white/10 p-3 shadow-2xl"
    >
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={() => setViewDate((d) => subMonths(d, 1))}
          className="h-7 w-7 rounded-lg hover:bg-white/10 flex items-center justify-center"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <span className="text-sm font-medium">
          {format(viewDate, 'MMMM yyyy', { locale: faIR })}
        </span>
        <button
          type="button"
          onClick={() => setViewDate((d) => addMonths(d, 1))}
          className="h-7 w-7 rounded-lg hover:bg-white/10 flex items-center justify-center"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEK_DAYS.map((w) => (
          <div key={w} className="text-center text-[10px] text-muted-foreground py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((d) => {
          const isSelected = selected && isSameDay(d, selected)
          const inMonth = isSameMonth(d, viewDate)
          return (
            <button
              key={d.toISOString()}
              type="button"
              onClick={() => pick(d)}
              className={cn(
                'h-8 rounded-lg text-xs transition',
                !inMonth && 'text-muted-foreground/40',
                inMonth && 'hover:bg-white/10',
                isToday(d) && !isSelected && 'border border-primary/40',
                isSelected && 'bg-primary text-primary-foreground hover:bg-primary'
              )}
            >
              {format(d, 'd', { locale: faIR })}
            </button>
          )
        })}
      </div>

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
        <button
          type="button"
          onClick={() => {
            const now = new Date()
            setViewDate(now)
            pick(now)
          }}
          className="text-xs text-primary hover:underline"
        >
          امروز
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          بستن
        </button>
      </div>
    </div>
  ) : null

  return (
    <div className={cn('relative', className)}>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'w-full h-10 px-3 rounded-md bg-white/5 border border-white/10 text-sm text-right flex items-center gap-2',
          'focus:outline-none focus:ring-2 focus:ring-primary/40',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          !displayValue && 'text-muted-foreground'
        )}
      >
        <CalendarIcon className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className="flex-1 truncate" dir="ltr">
          {displayValue || placeholder || 'انتخاب تاریخ'}
        </span>
        {displayValue && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation()
              onChange(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.stopPropagation()
                onChange(null)
              }
            }}
            className="text-muted-foreground hover:text-rose-300"
          >
            <X className="h-3.5 w-3.5" />
          </span>
        )}
      </button>

      {typeof document !== 'undefined' && dropdown
        ? createPortal(dropdown, document.body)
        : null}
    </div>
  )
}
