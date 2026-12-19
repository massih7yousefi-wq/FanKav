import { useRef, useState } from 'react'
import { Mic, Square, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface Props {
  onRecorded: (file: File) => void
  disabled?: boolean
}

export function VoiceRecorder({ onRecorded, disabled }: Props) {
  const [recording, setRecording] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<number | null>(null)

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      chunksRef.current = []

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' })
        onRecorded(file)
        stream.getTracks().forEach((t) => t.stop())
      }

      recorder.start()
      setRecording(true)
      setSeconds(0)
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    } catch {
      toast.error('دسترسی به میکروفون داده نشد')
    }
  }

  const stop = (cancel = false) => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (cancel) {
      chunksRef.current = []
      mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop())
      mediaRecorderRef.current?.stop()
    } else {
      mediaRecorderRef.current?.stop()
    }
    setRecording(false)
    setSeconds(0)
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  if (!recording) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-9 w-9 shrink-0 text-muted-foreground hover:text-primary"
        onClick={start}
        disabled={disabled}
        title="ضبط پیام صوتی"
      >
        <Mic className="h-4 w-4" />
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 rounded-xl px-2 py-1">
      <span className="h-2 w-2 rounded-full bg-rose-400 animate-pulse" />
      <span dir="ltr" className="text-xs font-mono text-rose-300">
        {mm}:{ss}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-emerald-300"
        onClick={() => stop(false)}
        title="ارسال"
      >
        <Square className="h-3 w-3" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-rose-300"
        onClick={() => stop(true)}
        title="لغو"
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  )
}
