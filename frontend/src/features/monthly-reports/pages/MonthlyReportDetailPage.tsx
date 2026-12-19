import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowRight, Loader2, FileText, Plus, Calendar, Clock, Trash2, Pencil,
  FileSpreadsheet, FileDown, AlertCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { monthlyReportsApi } from '../api/monthlyReportsApi'
import { EntryFormModal } from '../components/EntryFormModal'
import { JALALI_MONTHS, type ReportEntry } from '../types'

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return `${h}:${String(m).padStart(2, '0')}`
}

export function MonthlyReportDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const [formOpen, setFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<ReportEntry | null>(null)
  const [deletingEntry, setDeletingEntry] = useState<ReportEntry | null>(null)
  const [exporting, setExporting] = useState<'excel' | 'pdf' | null>(null)

  const { data: report, isLoading, isError } = useQuery({
    queryKey: ['monthly-report', id],
    queryFn: () => monthlyReportsApi.get(id!),
    enabled: !!id,
  })

  const { data: entries = [], isLoading: loadingEntries } = useQuery({
    queryKey: ['monthly-report-entries', id],
    queryFn: () => monthlyReportsApi.entries(id!),
    enabled: !!id,
  })

  const deleteEntryMutation = useMutation({
    mutationFn: (entryId: string) => monthlyReportsApi.removeEntry(id!, entryId),
    onSuccess: () => {
      toast.success('ردیف حذف شد')
      qc.invalidateQueries({ queryKey: ['monthly-report-entries', id] })
      qc.invalidateQueries({ queryKey: ['monthly-report', id] })
      setDeletingEntry(null)
    },
    onError: () => toast.error('خطا در حذف'),
  })

  const handleExport = async (type: 'excel' | 'pdf') => {
    setExporting(type)
    try {
      const blob = type === 'excel'
        ? await monthlyReportsApi.exportExcel(id!)
        : await monthlyReportsApi.exportPdf(id!)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${report?.companyName ?? 'report'}-${JALALI_MONTHS[(report?.month ?? 1) - 1]}.${type === 'excel' ? 'xlsx' : 'pdf'}`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('خطا در خروجی')
    } finally {
      setExporting(null)
    }
  }

  const openCreate = () => { setEditingEntry(null); setFormOpen(true) }
  const openEdit = (e: ReportEntry) => { setEditingEntry(e); setFormOpen(true) }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin ml-2" />
        در حال بارگذاری...
      </div>
    )
  }

  if (isError || !report) {
    return (
      <div className="glass rounded-2xl border border-rose-500/30 p-6 text-center text-rose-300">
        گزارش پیدا نشد
      </div>
    )
  }

  const totalMinutes = entries.reduce((sum, e) => sum + e.durationMinutes, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Button variant="ghost" size="sm" onClick={() => navigate('/monthly-reports')} className="gap-1">
          <ArrowRight className="h-4 w-4" />
          بازگشت
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="outline" size="sm" className="gap-1"
            onClick={() => handleExport('excel')}
            disabled={exporting !== null}
          >
            {exporting === 'excel' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileSpreadsheet className="h-3.5 w-3.5" />}
            Excel
          </Button>
          <Button
            variant="outline" size="sm" className="gap-1"
            onClick={() => handleExport('pdf')}
            disabled={exporting !== null}
          >
            {exporting === 'pdf' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
            PDF
          </Button>
        </div>
      </div>

      <div className="glass rounded-2xl border border-white/10 p-6">
        <div className="flex items-start gap-4">
          <span className="h-14 w-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-blue-500/5 border border-blue-500/30 shrink-0">
            <FileText className="h-7 w-7 text-blue-300" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold">
              گزارش {JALALI_MONTHS[report.month - 1] ?? '?'} {report.year}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">{report.companyName}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/5">
          <div>
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Calendar className="h-3 w-3" /> مراجعه‌ها
            </p>
            <p className="font-medium">{entries.length}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Clock className="h-3 w-3" /> مجموع ساعت
            </p>
            <p className="font-medium">{formatDuration(totalMinutes)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">تاریخ ساخت</p>
            <p className="font-medium text-sm">{JALALI_MONTHS[report.month - 1]} {report.year}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium">ردیف‌های گزارش</h2>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          ردیف جدید
        </Button>
      </div>

      {loadingEntries ? (
        <div className="flex items-center justify-center py-10 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin ml-2" /> در حال بارگذاری...
        </div>
      ) : entries.length === 0 ? (
        <div className="glass rounded-2xl border border-white/10 p-12 text-center">
          <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">هنوز ردیفی اضافه نشده</p>
          <Button onClick={openCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            اولین ردیف
          </Button>
        </div>
      ) : (
        <div className="glass rounded-2xl border border-white/10 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground border-b border-white/5 bg-white/5">
                <th className="text-right py-2.5 px-2 font-normal">#</th>
                <th className="text-right py-2.5 px-2 font-normal">تاریخ</th>
                <th className="text-right py-2.5 px-2 font-normal">ورود</th>
                <th className="text-right py-2.5 px-2 font-normal">خروج</th>
                <th className="text-right py-2.5 px-2 font-normal">حضور</th>
                <th className="text-right py-2.5 px-2 font-normal">خدمات</th>
                <th className="text-right py-2.5 px-2 font-normal">بخش</th>
                <th className="text-right py-2.5 px-2 font-normal">نتیجه</th>
                <th className="text-center py-2.5 px-2 font-normal">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e, i) => (
                <tr key={e.id} className="border-b border-white/5 last:border-0 hover:bg-white/5">
                  <td className="py-2 px-2 text-muted-foreground">{i + 1}</td>
                  <td className="py-2 px-2 text-xs whitespace-nowrap">{e.jalaliDate}</td>
                  <td className="py-2 px-2 text-xs font-mono" dir="ltr">{e.checkIn}</td>
                  <td className="py-2 px-2 text-xs font-mono" dir="ltr">{e.checkOut}</td>
                  <td className="py-2 px-2 text-xs font-mono text-primary" dir="ltr">
                    {formatDuration(e.durationMinutes)}
                  </td>
                  <td className="py-2 px-2 text-xs max-w-[200px]">
                    <ol className="list-decimal list-inside">
                      {e.services.map((s, j) => (
                        <li key={j} className="truncate" title={s}>{s}</li>
                      ))}
                    </ol>
                  </td>
                  <td className="py-2 px-2 text-xs">
                    <div className="flex flex-wrap gap-1">
                      {e.departments.map((d, j) => (
                        <span key={j} className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary">
                          {d}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-2 px-2 text-xs max-w-[200px] truncate" title={e.result}>{e.result || '—'}</td>
                  <td className="py-2 px-2">
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="ghost" size="icon" className="h-7 w-7"
                        onClick={() => openEdit(e)}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost" size="icon" className="h-7 w-7 text-rose-400"
                        onClick={() => setDeletingEntry(e)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-white/10 bg-white/5">
                <td colSpan={4} className="py-2.5 px-2 text-xs font-bold text-right">جمع ساعات حضور</td>
                <td className="py-2.5 px-2 text-xs font-bold font-mono text-primary" dir="ltr">
                  {formatDuration(totalMinutes)}
                </td>
                <td colSpan={4}></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <EntryFormModal
        reportId={id!}
        open={formOpen}
        onOpenChange={setFormOpen}
        entry={editingEntry}
      />

      <Dialog open={!!deletingEntry} onOpenChange={(o) => !o && setDeletingEntry(null)}>
        <DialogContent className="glass border-white/10">
          <DialogHeader>
            <DialogTitle>حذف ردیف</DialogTitle>
            <DialogDescription>
              آیا از حذف ردیف {deletingEntry?.jalaliDate} مطمئن هستید؟
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeletingEntry(null)}>انصراف</Button>
            <Button
              variant="destructive"
              onClick={() => deletingEntry && deleteEntryMutation.mutate(deletingEntry.id)}
              disabled={deleteEntryMutation.isPending}
            >
              {deleteEntryMutation.isPending ? 'در حال حذف...' : 'حذف'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
