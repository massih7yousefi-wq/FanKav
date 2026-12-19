import { useEffect, useRef, useState } from 'react'
import { AtSign } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { projectsApi } from '@/features/projects/api/projectsApi'
import type { ProjectMemberDto } from '@/features/projects/types'

interface Props {
  projectId: string
  value: string
  onChange: (next: string) => void
  textareaRef: React.RefObject<HTMLTextAreaElement | null>
}

export function MentionPicker({ projectId, value, onChange, textareaRef }: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const { data: members = [] } = useQuery({
    queryKey: ['project-members', projectId],
    queryFn: () => projectsApi.listMembers(projectId),
    enabled: !!projectId,
  })

  const filtered = members.filter((m) => {
    const q = query.toLowerCase()
    return m.userFullName.toLowerCase().includes(q) || m.userEmail.toLowerCase().includes(q)
  })

  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    const pos = ta.selectionStart ?? 0
    const before = value.slice(0, pos)
    const match = before.match(/@([^\s@]*)$/)
    if (match) {
      setQuery(match[1])
      setOpen(true)
    } else {
      setOpen(false)
    }
  }, [value, textareaRef])

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (filtered.length === 0) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((i) => (i + 1) % filtered.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length)
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault()
        applyMention(filtered[selectedIndex])
      } else if (e.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  const applyMention = (member: ProjectMemberDto) => {
    const ta = textareaRef.current
    if (!ta) return
    const pos = ta.selectionStart ?? value.length
    const before = value.slice(0, pos)
    const after = value.slice(pos)
    const replaced = before.replace(/@([^\s@]*)$/, '')
    const mention = `@${member.userEmail} `
    const next = replaced + mention + after
    onChange(next)
    setOpen(false)
    requestAnimationFrame(() => {
      const newPos = (replaced + mention).length
      ta.focus()
      ta.setSelectionRange(newPos, newPos)
    })
  }

  if (!open || filtered.length === 0) return null

  return (
    <div
      ref={dropdownRef}
      className="absolute z-50 bottom-full mb-1 right-0 left-0 glass border border-white/10 rounded-xl shadow-2xl max-h-48 overflow-y-auto"
    >
      <div className="px-2 py-1.5 text-[10px] text-muted-foreground border-b border-white/5 flex items-center gap-1">
        <AtSign className="h-3 w-3" />
        اشاره به عضو
      </div>
      {filtered.map((m, i) => (
        <button
          key={m.id}
          type="button"
          onMouseDown={(e) => {
            e.preventDefault()
            applyMention(m)
          }}
          className={`w-full text-right px-2 py-1.5 text-xs flex items-center gap-2 ${
            i === selectedIndex ? 'bg-primary/15 text-foreground' : 'hover:bg-white/5'
          }`}
        >
          <div className="h-6 w-6 rounded-full bg-white/10 flex items-center justify-center overflow-hidden shrink-0">
            {m.avatarUrl ? (
              <img src={m.avatarUrl} alt={m.userFullName} className="h-full w-full object-cover" />
            ) : (
              <span className="text-[10px]">{m.userFullName?.[0] ?? '?'}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate">{m.userFullName}</p>
            <p dir="ltr" className="text-[10px] text-muted-foreground truncate">{m.userEmail}</p>
          </div>
        </button>
      ))}
    </div>
  )
}
