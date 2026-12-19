import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  value: string[]
  onChange: (next: string[]) => void
}

export function ServicesInput({ value, onChange }: Props) {
  const add = () => onChange([...value, ''])
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i))
  const update = (i: number, text: string) => {
    const next = [...value]
    next[i] = text
    onChange(next)
  }

  return (
    <div className="space-y-2">
      {value.map((s, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="text-xs text-muted-foreground w-6 shrink-0 text-center pt-2.5">{i + 1}-</span>
          <Textarea
            value={s}
            onChange={(e) => update(i, e.target.value)}
            placeholder={`خدمت ${i + 1} (چند خطی)`}
            rows={2}
            className="text-sm min-h-[60px]"
          />
          {value.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-rose-400 shrink-0 mt-1"
              onClick={() => remove(i)}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={add} className="gap-1 w-full">
        <Plus className="h-3.5 w-3.5" />
        افزودن خدمت
      </Button>
    </div>
  )
}
