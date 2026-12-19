import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Check, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { monthlyReportsApi } from '../api/monthlyReportsApi'

interface Props {
  value: string[]
  onChange: (next: string[]) => void
}

export function DepartmentsSelect({ value, onChange }: Props) {
  const qc = useQueryClient()
  const [newName, setNewName] = useState('')

  const { data: departments = [], isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: monthlyReportsApi.departments,
  })

  const createMutation = useMutation({
    mutationFn: (name: string) => monthlyReportsApi.createDepartment(name),
    onSuccess: (d) => {
      toast.success('بخش اضافه شد')
      qc.invalidateQueries({ queryKey: ['departments'] })
      onChange([...value, d.name])
      setNewName('')
    },
    onError: () => toast.error('خطا در افزودن بخش'),
  })

  const toggle = (name: string) => {
    onChange(value.includes(name) ? value.filter((v) => v !== name) : [...value, name])
  }

  return (
    <div className="space-y-2">
      {isLoading ? (
        <div className="text-xs text-muted-foreground flex items-center gap-1">
          <Loader2 className="h-3 w-3 animate-spin" /> در حال بارگذاری...
        </div>
      ) : departments.length === 0 ? (
        <p className="text-xs text-muted-foreground">بخشی تعریف نشده. یکی اضافه کن.</p>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {departments.map((d) => {
            const selected = value.includes(d.name)
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => toggle(d.name)}
                className={`text-xs px-2.5 py-1 rounded-full border transition flex items-center gap-1 ${
                  selected ? 'bg-primary/20 border-primary/40 text-primary' : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10'
                }`}
              >
                {selected && <Check className="h-3 w-3" />}
                {d.name}
              </button>
            )
          })}
        </div>
      )}

      <div className="flex gap-1">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="افزودن بخش جدید..."
          className="h-8 text-xs"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && newName.trim()) {
              e.preventDefault()
              createMutation.mutate(newName.trim())
            }
          }}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 gap-1"
          onClick={() => newName.trim() && createMutation.mutate(newName.trim())}
          disabled={!newName.trim() || createMutation.isPending}
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>
    </div>
  )
}
