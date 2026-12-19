import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { JalaliDatePicker } from '@/shared/components/JalaliDatePicker'
import { monthlyReportsApi } from '../api/monthlyReportsApi'
import { ServicesInput } from './ServicesInput'
import { DepartmentsSelect } from './DepartmentsSelect'
import type { CreateReportEntryRequest, ReportEntry } from '../types'

interface Props {
  reportId: string
  open: boolean
  onOpenChange: (o: boolean) => void
  entry?: ReportEntry | null
}

export function EntryFormModal({ reportId, open, onOpenChange, entry }: Props) {
  const qc = useQueryClient()
  const isEdit = !!entry

  const [visitDate, setVisitDate] = useState<string | null>(null)
  const [checkIn, setCheckIn] = useState('08:00')
  const [checkOut, setCheckOut] = useState('16:00')
  const [services, setServices] = useState<string[]>([''])
  const [departments, setDepartments] = useState<string[]>([])
  const [result, setResult] = useState('')

  useEffect(() => {
    if (open) {
      if (entry) {
        setVisitDate(entry.visitDate)
        setCheckIn(entry.checkIn)
        setCheckOut(entry.checkOut)
        setServices(entry.services.length > 0 ? entry.services : [''])
        setDepartments(entry.departments)
        setResult(entry.result)
      } else {
        setVisitDate(null)
        setCheckIn('08:00')
        setCheckOut('16:00')
        setServices([''])
        setDepartments([])
        setResult('')
      }
    }
  }, [open, entry])

  const mutation = useMutation({
    mutationFn: async () => {
      if (!visitDate) throw new Error('تاریخ مراجعه الزامی است')
      const payload: CreateReportEntryRequest = {
        visitDate: visitDate.slice(0, 10).replace(/-/g, '/'),
        checkIn,
        checkOut,
        services: services.filter((s) => s.trim().length > 0),
        departments,
        result: result.trim(),
      }
      if (isEdit && entry) return monthlyReportsApi.updateEntry(reportId, entry.id, payload)
      return monthlyReportsApi.addEntry(reportId, payload)
    },
    onSuccess: () => {
      toast.success(isEdit ? 'ردیف ویرایش شد' : 'ردیف اضافه شد')
      qc.invalidateQueries({ queryKey: ['monthly-report-entries', reportId] })
      qc.invalidateQueries({ queryKey: ['monthly-report', reportId] })
      onOpenChange(false)
    },
    onError: (e: Error) => {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast.error(msg ?? e.message ?? 'خطا در ذخیره')
    },
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!visitDate) { toast.error('تاریخ مراجعه الزامی است'); return }
    if (checkOut <= checkIn) { toast.error('ساعت خروج باید بعد از ورود باشد'); return }
    mutation.mutate()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-white/10 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'ویرایش ردیف' : 'ردیف جدید'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label>تاریخ مراجعه *</Label>
            <JalaliDatePicker value={visitDate} onChange={setVisitDate} placeholder="انتخاب تاریخ" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>ساعت ورود *</Label>
              <Input type="time" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} dir="ltr" />
            </div>
            <div className="space-y-2">
              <Label>ساعت خروج *</Label>
              <Input type="time" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} dir="ltr" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>خدمات صورت گرفته</Label>
            <ServicesInput value={services} onChange={setServices} />
          </div>

          <div className="space-y-2">
            <Label>مربوط به بخش</Label>
            <DepartmentsSelect value={departments} onChange={setDepartments} />
          </div>

          <div className="space-y-2">
            <Label>نتیجه کار</Label>
            <Textarea value={result} onChange={(e) => setResult(e.target.value)} rows={2} />
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>
              انصراف
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin ml-1" /> در حال ذخیره...</>
              ) : isEdit ? 'ذخیره' : 'افزودن'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
