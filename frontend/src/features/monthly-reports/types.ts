export interface MonthlyReport {
  id: string
  year: number
  month: number
  title: string
  companyName: string
  logoUrl?: string | null
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt?: string | null
  entryCount: number
  totalHours: number
}

export interface ReportEntry {
  id: string
  reportId: string
  visitDate: string
  jalaliDate: string
  checkIn: string
  checkOut: string
  durationMinutes: number
  services: string[]
  departments: string[]
  result: string
  order: number
}

export interface CreateMonthlyReportRequest {
  year: number
  month: number
  title?: string | null
  companyName?: string | null
}

export interface CreateReportEntryRequest {
  visitDate: string
  checkIn: string
  checkOut: string
  services: string[]
  departments: string[]
  result: string
}

export type UpdateReportEntryRequest = CreateReportEntryRequest

export interface DepartmentOption {
  id: string
  name: string
  isActive: boolean
  order: number
}

export const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
]
