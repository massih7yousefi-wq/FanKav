import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Loader2, Activity, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { jalaliRelative } from '@/lib/date'
import { tasksApi } from '../api/tasksApi'
import { ACTIVITY_META } from '../activityMeta'

const INITIAL = 10
const PAGE_SIZE = 100

export function ActivityTimeline({ taskId }: { taskId: string }) {
  const [showAll, setShowAll] = useState(false)
  const [page, setPage] = useState(1)

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['activities', taskId],
    queryFn: () => tasksApi.listActivities(taskId, 100),
    enabled: !!taskId,
  })

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const visible = showAll
    ? items.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
    : items.slice(0, INITIAL)

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm">فعالیت‌ها</h3>
        <span className="text-xs text-muted-foreground">{items.length}</span>
      </div>

      {isLoading ? (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Loader2 className="h-3 w-3 animate-spin" /> در حال بارگذاری...
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-muted-foreground">فعالیتی ثبت نشده</p>
      ) : (
        <>
          <div className="max-h-[300px] overflow-y-auto pr-1">
            <ul className="space-y-2">
              {visible.map((a) => (
                <li key={a.id} className="flex items-start gap-2 text-xs">
                  <Activity className="h-3 w-3 mt-0.5 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p>
                      <span className="font-medium">{a.userName}</span>{' '}
                      {ACTIVITY_META[a.action]?.label ?? 'رویداد'}
                      {a.newValue && <span className="text-muted-foreground"> → {a.newValue}</span>}
                    </p>
                    <p className="text-muted-foreground">{jalaliRelative(a.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {items.length > INITIAL && (
            <div className="flex items-center justify-between pt-2 border-t border-white/5">
              {!showAll ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => { setShowAll(true); setPage(1) }}
                  className="gap-1 text-xs w-full"
                >
                  <ChevronDown className="h-3 w-3" />
                  نمایش همه ({items.length} فعالیت)
                </Button>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAll(false)}
                    className="gap-1 text-xs"
                  >
                    <ChevronUp className="h-3 w-3" />
                    نمایش کمتر
                  </Button>
                  {totalPages > 1 && (
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={safePage <= 1}
                      >
                        قبلی
                      </Button>
                      <span className="text-xs text-muted-foreground px-2">
                        {safePage}/{totalPages}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={safePage >= totalPages}
                      >
                        بعدی
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}

