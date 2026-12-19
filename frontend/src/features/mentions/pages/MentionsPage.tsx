import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AtSign, Loader2, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { jalaliRelative } from '@/lib/date'
import { mentionsApi } from '../api/mentionsApi'
import { TaskDetailDrawer } from '@/features/tasks/components/TaskDetailDrawer'

const PAGE_SIZE = 5

export function MentionsPage() {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ['mentions', 'my'],
    queryFn: () => mentionsApi.my(),
    staleTime: 0,
  })

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return data
    return data.filter(
      (m) =>
        m.taskTitle.toLowerCase().includes(q) ||
        m.mentionedByUserFullName.toLowerCase().includes(q),
    )
  }, [data, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <AtSign className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-2xl font-semibold">اشاره‌ها</h1>
          <p className="text-sm text-muted-foreground">جاهایی که در کامنت‌ها به شما اشاره شده</p>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          placeholder="جستجو در وظیفه یا اشاره‌کننده..."
          className="pr-9"
        />
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin ml-2" />
          در حال بارگذاری...
        </div>
      )}

      {isError && (
        <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
          خطا در دریافت اشاره‌ها
        </div>
      )}

      {!isLoading && !isError && filtered.length === 0 && (
        <div className="glass rounded-2xl border border-white/10 p-12 text-center">
          <AtSign className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">
            {search ? 'نتیجه‌ای یافت نشد' : 'اشاره‌ای به شما نشده'}
          </p>
        </div>
      )}

      {!isLoading && !isError && paginated.length > 0 && (
        <>
          <ul className="glass rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden">
            {paginated.map((m) => (
              <li key={m.id}>
                <button
                  onClick={() => setSelectedTaskId(m.taskId)}
                  className="w-full text-right p-4 hover:bg-white/5 transition"
                >
                  <div className="flex items-start gap-2">
                    <AtSign className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm">
                        <span className="font-medium">{m.mentionedByUserFullName}</span>{' '}
                        شما را در وظیفه «{m.taskTitle}» صدا زد
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{jalaliRelative(m.createdAt)}</p>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>

          {(filtered.length > 0) && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {filtered.length} نتیجه — صفحه {safePage} از {totalPages}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                >
                  قبلی
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                >
                  بعدی
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <TaskDetailDrawer
        taskId={selectedTaskId}
        onOpenChange={(o) => !o && setSelectedTaskId(null)}
        canEdit={true}
        canDelete={false}
      />
    </div>
  )
}


