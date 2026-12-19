export const TaskStatus = { Backlog: 0, Todo: 1, InProgress: 2, InReview: 3, Blocked: 4, Done: 5, Cancelled: 6 } as const
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus]

export const TASK_STATUS_META: Record<TaskStatus, { label: string; color: string; bg: string; border: string }> = {
  0: { label: 'بک‌لاگ', color: 'text-zinc-300', bg: 'bg-zinc-500/15', border: 'border-zinc-500/30' },
  1: { label: 'برای انجام', color: 'text-sky-300', bg: 'bg-sky-500/15', border: 'border-sky-500/30' },
  2: { label: 'در حال انجام', color: 'text-blue-300', bg: 'bg-blue-500/15', border: 'border-blue-500/30' },
  3: { label: 'در بازبینی', color: 'text-violet-300', bg: 'bg-violet-500/15', border: 'border-violet-500/30' },
  4: { label: 'مسدود', color: 'text-amber-300', bg: 'bg-amber-500/15', border: 'border-amber-500/30' },
  5: { label: 'انجام‌شده', color: 'text-emerald-300', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30' },
  6: { label: 'لغو‌شده', color: 'text-rose-300', bg: 'bg-rose-500/15', border: 'border-rose-500/30' },
}

export const TaskPriority = { Low: 0, Medium: 1, High: 2, Urgent: 3 } as const
export type TaskPriority = (typeof TaskPriority)[keyof typeof TaskPriority]

export const TASK_PRIORITY_META: Record<TaskPriority, { label: string; color: string; bg: string; border: string }> = {
  0: { label: 'کم', color: 'text-zinc-300', bg: 'bg-zinc-500/15', border: 'border-zinc-500/30' },
  1: { label: 'متوسط', color: 'text-sky-300', bg: 'bg-sky-500/15', border: 'border-sky-500/30' },
  2: { label: 'زیاد', color: 'text-amber-300', bg: 'bg-amber-500/15', border: 'border-amber-500/30' },
  3: { label: 'فوری', color: 'text-rose-300', bg: 'bg-rose-500/15', border: 'border-rose-500/30' },
}

export const ProjectRole = { Viewer: 'Viewer', Member: 'Member', Manager: 'Manager' } as const
export type ProjectRole = (typeof ProjectRole)[keyof typeof ProjectRole]

export const PROJECT_ROLE_META: Record<ProjectRole, { label: string }> = {
  Viewer: { label: 'بیننده' },
  Member: { label: 'عضو' },
  Manager: { label: 'مدیر پروژه' },
}

// ✅ جدید: map کردن نقش عددی به رشته‌ای
export const PROJECT_ROLE_FROM_NUMBER: Record<number, ProjectRole> = {
  0: 'Viewer',
  1: 'Member',
  2: 'Manager',
}

export const normalizeProjectRole = (role: unknown): ProjectRole => {
  if (typeof role === 'string' && role in PROJECT_ROLE_META) return role as ProjectRole
  if (typeof role === 'number' && role in PROJECT_ROLE_FROM_NUMBER) return PROJECT_ROLE_FROM_NUMBER[role]
  return 'Member'
}

export const DependencyType = { FinishToStart: 0, StartToStart: 1, FinishToFinish: 2, StartToFinish: 3 } as const
export type DependencyType = (typeof DependencyType)[keyof typeof DependencyType]

export const RecurrencePattern = { Daily: 0, Weekly: 1, Monthly: 2, Yearly: 3, Custom: 4 } as const
export type RecurrencePattern = (typeof RecurrencePattern)[keyof typeof RecurrencePattern]

export const CustomFieldType = { Text: 0, Number: 1, Date: 2, Boolean: 3, Select: 4, MultiSelect: 5, Url: 6 } as const
export type CustomFieldType = (typeof CustomFieldType)[keyof typeof CustomFieldType]
