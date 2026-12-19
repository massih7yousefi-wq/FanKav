import { useRef, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Camera, Trash2 } from 'lucide-react'

interface Props {
  fullName: string
  avatarUrl?: string | null
  canEdit: boolean
  onUpload: (file: File) => Promise<void>
  onDelete?: () => Promise<void>
}

export default function UserAvatar({ fullName, avatarUrl, canEdit, onUpload, onDelete }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const initials = fullName
    .split(' ')
    .map((s) => s[0])
    .slice(0, 2)
    .join('‌')

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      await onUpload(file)
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="relative group">
      <Avatar className="size-16 ring-2 ring-blue-400/40">
        {avatarUrl ? <AvatarImage src={`http://localhost:5185${avatarUrl}`} alt={fullName} /> : null}
        <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-lg font-bold">
          {initials}
        </AvatarFallback>
      </Avatar>

      {canEdit && (
        <>
          <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFile} />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="absolute -bottom-1 -left-1 size-7 rounded-full bg-blue-500 hover:bg-blue-400 text-white flex items-center justify-center shadow-lg transition-colors"
            title="تغییر عکس"
          >
            <Camera className="size-3.5" />
          </button>
          {avatarUrl && onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="absolute -bottom-1 -right-1 size-7 rounded-full bg-rose-500 hover:bg-rose-400 text-white flex items-center justify-center shadow-lg transition-colors"
              title="حذف عکس"
            >
              <Trash2 className="size-3.5" />
            </button>
          )}
        </>
      )}
    </div>
  )
}
