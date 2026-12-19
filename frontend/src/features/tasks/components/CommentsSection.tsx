import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Send, Loader2, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/features/auth/context/AuthContext'
import { jalaliRelative } from '@/lib/date'
import { mediaUrl } from '@/shared/api/mediaUrl'
import { tasksApi } from '../api/tasksApi'
import type { TaskCommentDto } from '../types'
import { MentionPicker } from '@/features/mentions/components/MentionPicker'

interface Props {
  taskId: string
  projectId: string
  canEdit: boolean
}

const INITIAL_VISIBLE = 10
const PAGE_SIZE = 100

function CommentItem({
  comment,
  taskId,
  depth = 0,
}: {
  comment: TaskCommentDto
  taskId: string
  depth?: number
}) {
  const qc = useQueryClient()
  const { user, hasRole } = useAuth()
  const canDelete = user?.id === comment.authorId || hasRole('Admin')
  const avatar = mediaUrl(comment.authorAvatar)

  const removeMutation = useMutation({
    mutationFn: () => tasksApi.removeComment(taskId, comment.id),
    onSuccess: () => {
      toast.success('کامنت حذف شد')
      qc.invalidateQueries({ queryKey: ['comments', taskId] })
      qc.invalidateQueries({ queryKey: ['mentions'] })
      qc.invalidateQueries({ queryKey: ['activities', taskId] })
    },
    onError: () => toast.error('خطا در حذف کامنت'),
  })

  return (
    <div className={`space-y-2 ${depth > 0 ? 'mr-6 border-r border-white/10 pr-3' : ''}`}>
      <div className="flex items-start gap-2 group">
        <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center overflow-hidden shrink-0">
          {avatar ? (
            <img src={avatar} alt={comment.authorName} className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs">{comment.authorName?.[0] ?? '?'}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium">{comment.authorName}</span>
            <span className="text-xs text-muted-foreground">{jalaliRelative(comment.createdAt)}</span>
          </div>
          <p className="text-sm mt-1 whitespace-pre-wrap break-words">{comment.body}</p>
        </div>
        {canDelete && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 text-rose-400"
            onClick={() => removeMutation.mutate()}
            disabled={removeMutation.isPending}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        )}
      </div>
      {comment.replies?.length > 0 && (
        <div className="space-y-2">
          {comment.replies.map((r) => (
            <CommentItem key={r.id} comment={r} taskId={taskId} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

export function CommentsSection({ taskId, projectId, canEdit }: Props) {
  const qc = useQueryClient()
  const [body, setBody] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [page, setPage] = useState(1)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ['comments', taskId],
    queryFn: () => tasksApi.listComments(taskId),
    enabled: !!taskId,
    staleTime: 0,
  })

  const addMutation = useMutation({
    mutationFn: () => tasksApi.addComment(taskId, { body: body.trim() }),
    onSuccess: () => {
      setBody('')
      qc.invalidateQueries({ queryKey: ['comments', taskId] })
      qc.invalidateQueries({ queryKey: ['task', taskId] })
      qc.invalidateQueries({ queryKey: ['mentions'] })
      qc.invalidateQueries({ queryKey: ['activities', taskId] })
    },
    onError: () => toast.error('خطا در ثبت کامنت'),
  })

  const total = comments.reduce((sum, c) => sum + 1 + (c.replies?.length ?? 0), 0)

  // صفحه‌بندی: حالت پیش‌فرض ۵ کامنت آخر، حالت "همه" با pagination
  const totalPages = Math.max(1, Math.ceil(comments.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const visible = showAll
    ? comments.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
    : comments.slice(0, INITIAL_VISIBLE)

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm">کامنت‌ها</h3>
        <span className="text-xs text-muted-foreground">{total}</span>
      </div>

      {isLoading ? (
        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Loader2 className="h-3 w-3 animate-spin" /> در حال بارگذاری...
        </div>
      ) : comments.length === 0 ? (
        <p className="text-xs text-muted-foreground">هنوز کامنتی ثبت نشده</p>
      ) : (
        <>
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {visible.map((c) => (
              <CommentItem key={c.id} comment={c} taskId={taskId} />
            ))}
          </div>

          {comments.length > INITIAL_VISIBLE && (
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
                  نمایش همه ({comments.length} کامنت)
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

      {canEdit && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (body.trim()) addMutation.mutate()
          }}
          className="space-y-2"
        >
          <div className="relative">
            <Textarea
              ref={textareaRef}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="کامنت خود را بنویسید... (با @ می‌توانید به عضو پروژه اشاره کنید)"
              rows={3}
              className="text-sm"
            />
            <MentionPicker
              projectId={projectId}
              value={body}
              onChange={setBody}
              textareaRef={textareaRef}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={!body.trim() || addMutation.isPending} className="gap-1">
              {addMutation.isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Send className="h-3 w-3" />
              )}
              ارسال
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}

