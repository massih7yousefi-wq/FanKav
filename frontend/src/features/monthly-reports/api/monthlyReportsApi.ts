import { axiosClient } from '@/shared/api/axiosClient'
import { normalizeList } from '@/shared/api/normalizeList'
import type {
  CreateMonthlyReportRequest,
  CreateReportEntryRequest,
  DepartmentOption,
  MonthlyReport,
  ReportEntry,
  UpdateReportEntryRequest,
} from '../types'

export const monthlyReportsApi = {
  async list(): Promise<MonthlyReport[]> {
    const { data } = await axiosClient.get('/api/monthly-reports')
    return normalizeList<MonthlyReport>(data)
  },

  async get(id: string): Promise<MonthlyReport> {
    const { data } = await axiosClient.get<MonthlyReport>(`/api/monthly-reports/${id}`)
    return data
  },

  async create(payload: CreateMonthlyReportRequest): Promise<MonthlyReport> {
    const { data } = await axiosClient.post<MonthlyReport>('/api/monthly-reports', payload)
    return data
  },

  async remove(id: string): Promise<void> {
    await axiosClient.delete(`/api/monthly-reports/${id}`)
  },

  async entries(reportId: string): Promise<ReportEntry[]> {
    const { data } = await axiosClient.get(`/api/monthly-reports/${reportId}/entries`)
    return normalizeList<ReportEntry>(data)
  },

  async addEntry(reportId: string, payload: CreateReportEntryRequest): Promise<ReportEntry> {
    const { data } = await axiosClient.post<ReportEntry>(
      `/api/monthly-reports/${reportId}/entries`,
      payload,
    )
    return data
  },

  async updateEntry(reportId: string, entryId: string, payload: UpdateReportEntryRequest): Promise<ReportEntry> {
    const { data } = await axiosClient.put<ReportEntry>(
      `/api/monthly-reports/${reportId}/entries/${entryId}`,
      payload,
    )
    return data
  },

  async removeEntry(reportId: string, entryId: string): Promise<void> {
    await axiosClient.delete(`/api/monthly-reports/${reportId}/entries/${entryId}`)
  },

  async departments(): Promise<DepartmentOption[]> {
    const { data } = await axiosClient.get('/api/monthly-reports/departments')
    return normalizeList<DepartmentOption>(data)
  },

  async createDepartment(name: string): Promise<DepartmentOption> {
    const { data } = await axiosClient.post<DepartmentOption>('/api/monthly-reports/departments', { name })
    return data
  },

  async exportExcel(reportId: string): Promise<Blob> {
    const { data } = await axiosClient.get(`/api/monthly-reports/${reportId}/export/excel`, {
      responseType: 'blob',
    })
    return data
  },

  async exportPdf(reportId: string): Promise<Blob> {
    const { data } = await axiosClient.get(`/api/monthly-reports/${reportId}/export/pdf`, {
      responseType: 'blob',
    })
    return data
  },
}
