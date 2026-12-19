import { axiosClient } from '@/shared/api/axiosClient'
import type { OverallReportDto, ProjectReportDto } from '../types'

export const reportsApi = {
  async overall(): Promise<OverallReportDto> {
    const { data } = await axiosClient.get<OverallReportDto>('/api/reports/overall')
    return data
  },

  async project(projectId: string): Promise<ProjectReportDto> {
    const { data } = await axiosClient.get<ProjectReportDto>(`/api/reports/project/${projectId}`)
    return data
  },
}
