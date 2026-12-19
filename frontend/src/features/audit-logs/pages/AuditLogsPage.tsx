import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ScrollText, Loader2, ChevronRight, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { jalaliDateTime } from '@/lib/date'
import { auditLogsApi } from '../api/auditLogsApi'

const ENTITY_TYPES = [
  'User', 'Project', 'Task', 'Category', 'Board', 'Comment', 'Attachment', 'Auth',
]

export function AuditLogsPage() {
  const [page, setPage] = useState(1)
  const [entityType, setEntityType] = useState<string>('')
  const [search, setSearch] = useState('')
  const [userId, setUserId] = useState('')
  const pageSize = 20

  const { data, isLoading, isError } = useQuery({
    queryKey: ['audit-logs', page, entityType, userId, search],
    queryFn: () =>
      auditLogsApi.list({
        page,
        pageSize,
        entityType: entityType || undefined,
        userId: userId || undefined,
      }),
  })

  const filtered = (data?.items ?? []).filter((i) =>
    search
      ? i.userFullName.includes(search) ||
        i.action.includes(search) ||
        (i.details ?? '').includes(search)
      : true
  )

  const totalPages = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <ScrollText className="h-6 w-6 text-primary" />
        <div>
          <h1 className="text-2xl font-semibold">لاگ فعالیت‌ها</h1>
          <p className="text-sm text-muted-foreground">تاریخچه عملیات سیستم (فقط ادمین)</p>
        </div>
      </div>

      <div className="glass rounded-2xl border border-white/10 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label className="text-xs">نوع موجودیت</Label>
          <Select
            value={entityType || 'all'}
            onValueChange={(v) => { if (v) { setEntityType(v === 'all' ? '' : v); setPage(1) } }}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">همه</SelectItem>
              {ENTITY_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">شناسه کاربر</Label>
          <Input
            value={userId}
            onChange={(e) => { setUserId(e.target.value); setPage(1) }}
            placeholder="GUID کاربر"
            dir="ltr"
            className="font-mono text-xs"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">جستجو در نتایج</Label>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="نام / اکشن / جزئیات"
          />
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin ml-2" />
          در حال بارگذاری...
        </div>
      )}

      {isError && (
        <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
          خطا در دریافت لاگ‌ها (دسترسی ادمین لازم است)
        </div>
      )}

      {!isLoading && !isError && data && (
        <>
          <div className="glass rounded-2xl border border-white/10 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground border-b border-white/5">
                  <th className="text-right py-2.5 px-3 font-normal">زمان</th>
                  <th className="text-right py-2.5 px-3 font-normal">کاربر</th>
                  <th className="text-right py-2.5 px-3 font-normal">اکشن</th>
                  <th className="text-right py-2.5 px-3 font-normal">موجودیت</th>
                  <th className="text-right py-2.5 px-3 font-normal">جزئیات</th>
                  <th className="text-right py-2.5 px-3 font-normal">IP</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground text-xs">
                      لاگی یافت نشد
                    </td>
                  </tr>
                )}
                {filtered.map((it) => (
                  <tr key={it.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                    <td className="py-2.5 px-3 text-xs text-muted-foreground whitespace-nowrap">
                      {jalaliDateTime(it.createdAt)}
                    </td>
                    <td className="py-2.5 px-3 text-xs whitespace-nowrap">{it.userFullName}</td>
                    <td className="py-2.5 px-3 text-xs">
                      <span className="px-1.5 py-0.5 rounded bg-primary/15 text-primary">
                        {it.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-muted-foreground whitespace-nowrap">
                      {it.entityType}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-muted-foreground max-w-[280px] truncate" title={it.details ?? ''}>
                      {it.details ?? '—'}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-muted-foreground font-mono" dir="ltr">
                      {it.ipAddress ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              مجموع {data.total} رکورد — صفحه {data.page} از {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                <ChevronRight className="h-3 w-3" />
                قبلی
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                بعدی
                <ChevronLeft className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
