import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { Download, Upload, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { projectSettingsApi } from '../api/projectSettingsApi'
import type { CsvImportResultDto } from '../types'

export function ImportExportSection({ projectId }: { projectId: string }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [loadingExport, setLoadingExport] = useState(false)
  const [loadingImport, setLoadingImport] = useState(false)
  const [result, setResult] = useState<CsvImportResultDto | null>(null)

  const handleExport = async () => {
    setLoadingExport(true)
    try {
      const blob = await projectSettingsApi.exportTasks(projectId)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `tasks-${projectId.slice(0, 8)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('خطا در خروجی گرفتن')
    } finally {
      setLoadingExport(false)
    }
  }

  const handleImport = async (file: File) => {
    setLoadingImport(true)
    setResult(null)
    try {
      const res = await projectSettingsApi.importTasks(projectId, file)
      setResult(res)
      toast.success(`${res.imported} وظیفه وارد شد`)
    } catch {
      toast.error('خطا در وارد کردن فایل')
    } finally {
      setLoadingImport(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-medium">ورود / خروج CSV</h3>
        <p className="text-xs text-muted-foreground">انتقال وظایف به/از فایل CSV</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className="gap-2" onClick={handleExport} disabled={loadingExport}>
          {loadingExport ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          خروجی CSV
        </Button>

        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) handleImport(f)
          }}
        />
        <Button variant="outline" className="gap-2" onClick={() => fileRef.current?.click()} disabled={loadingImport}>
          {loadingImport ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          ورود CSV
        </Button>
      </div>

      {result && (
        <div className="glass rounded-xl border border-white/10 p-3 text-xs space-y-1">
          <p>کل ردیف‌ها: {result.totalRows}</p>
          <p className="text-emerald-300">موفق: {result.imported}</p>
          {result.failed > 0 && <p className="text-rose-300">ناموفق: {result.failed}</p>}
          {result.errors.length > 0 && (
            <ul className="list-disc list-inside text-rose-300 max-h-40 overflow-y-auto">
              {result.errors.slice(0, 10).map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
