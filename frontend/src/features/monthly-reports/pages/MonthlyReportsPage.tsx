import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, FileText, Loader2, Calendar, Clock, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { jalaliDate } from '@/lib/date'
import { monthlyReportsApi } from '../api/monthlyReportsApi'
import { JALALI_MONTHS, type MonthlyReport } from '../types'

const CURRENT_JALALI_YEAR = 1404

function ReportCard({
  report,
  onDelete,
}: {
  report: MonthlyReport
  onDelete: (r: MonthlyReport) => void
}) {
  return (
    <div className="glass rounded-2xl border border-white/10 p-5 hover:border-white/20 transition group relative">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="h-11 w-11 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-blue-500/5 border border-blue-500/30 shrink-0">
            <FileText className="h-5 w-5 text-blue-300" />
          </span>
          <div className="min-w-0">
            <Link
              to={`/monthly-reports/${report.id}`}
              className="font-medium truncate hover:text-primary transition block"
            >
              گزارش {JALALI_MONTHS[report.month - 1]} {report.year}
            </Link>
            <p className="text-xs text-muted-foreground truncate">{report.title}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-rose-400 opacity-0 group-hover:opacity-100 shrink-0"
          onClick={() => onDelete(report)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground pt-3 border-t border-white/5">
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {report.entryCount} مراجعه
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {report.totalHours.toFixed(1)} ساعت
        </span>
        <span className="mr-auto text-[10px]">{report.createdAt ? jalaliDate(report.createdAt) : '—'}</span>
      </div>
    </div>
  )
}

export function MonthlyReportsPage() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [year, setYear] = useState<number>(CURRENT_JALALI_YEAR)
  const [month, setMonth] = useState<number>(10)
  const [companyName, setCompanyName] = useState<string>('')
  const [deleting, setDeleting] = useState<MonthlyReport | null>(null)

  const { data: reports = [], isLoading, isError } = useQuery({
    queryKey: ['monthly-reports'],
    queryFn: monthlyReportsApi.list,
  })

  const createMutation = useMutation({
    mutationFn: () => monthlyReportsApi.create({ year, month, companyName: companyName.trim() }),
    onSuccess: () => {
      toast.success('گزارش ساخته شد')
      qc.invalidateQueries({ queryKey: ['monthly-reports'] })
      setOpen(false)
    },
    onError: (e: unknown) => {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast.error(msg ?? 'خطا در ساخت گزارش')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => monthlyReportsApi.remove(id),
    onSuccess: () => {
      toast.success('گزارش حذف شد')
      qc.invalidateQueries({ queryKey: ['monthly-reports'] })
      setDeleting(null)
    },
    onError: () => toast.error('خطا در حذف'),
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <FileText className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-2xl font-semibold">گزارش‌های ماهانه</h1>
            <p className="text-sm text-muted-foreground">ثبت و مدیریت گزارش خدمات IT</p>
          </div>
        </div>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          گزارش جدید
        </Button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin ml-2" />
          در حال بارگذاری...
        </div>
      )}

      {isError && (
        <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
          خطا در دریافت گزارش‌ها
        </div>
      )}

      {!isLoading && !isError && reports.length === 0 && (
        <div className="glass rounded-2xl border border-white/10 p-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">هنوز گزارشی ثبت نشده</p>
          <Button onClick={() => setOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            اولین گزارش
          </Button>
        </div>
      )}

      {!isLoading && !isError && reports.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((r) => (
            <ReportCard key={r.id} report={r} onDelete={setDeleting} />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="glass border-white/10">
          <DialogHeader>
            <DialogTitle>گزارش ماهانه جدید</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>نام شرکت *</Label>
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="مثلاً شرکت ستاره طلایی صنعت (بیمکث)"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>ماه</Label>
                <Select value={String(month)} onValueChange={(v) => v && setMonth(Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {JALALI_MONTHS.map((name, i) => (
                      <SelectItem key={i + 1} value={String(i + 1)}>{name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>سال</Label>
                <Input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  dir="ltr"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              برای هر ماه/سال فقط یک گزارش می‌توانید بسازید.
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>انصراف</Button>
            <Button onClick={() => createMutation.mutate()} disabled={!companyName.trim() || createMutation.isPending}>
              {createMutation.isPending ? 'در حال ساخت...' : 'ساخت گزارش'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <DialogContent className="glass border-white/10">
          <DialogHeader>
            <DialogTitle>حذف گزارش</DialogTitle>
            <DialogDescription>
              آیا از حذف گزارش «{deleting && JALALI_MONTHS[deleting.month - 1]} {deleting?.year}» مطمئن هستید؟
              همه ردیف‌ها حذف می‌شوند.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)}>انصراف</Button>
            <Button
              variant="destructive"
              onClick={() => deleting && deleteMutation.mutate(deleting.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'در حال حذف...' : 'حذف'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}


