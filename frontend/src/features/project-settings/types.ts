import type { TaskPriority } from '@/lib/enums'
import { CustomFieldType } from '@/lib/enums'

export interface StatusDefinitionDto {
  id: string
  projectId: string
  name: string
  color: string
  order: number
  isDefault: boolean
  isFinal: boolean
  createdAt: string
}

export interface CreateStatusDefinitionRequest {
  name: string
  color: string
  order: number
  isFinal?: boolean
}

export interface CustomFieldDefinitionDto {
  id: string
  projectId: string
  name: string
  description?: string | null
  type: CustomFieldType
  isRequired: boolean
  order: number
  options: string[]
  defaultValue?: string | null
  createdAt: string
}

export interface CreateCustomFieldRequest {
  name: string
  description?: string | null
  type: CustomFieldType
  isRequired: boolean
  order: number
  options: string[]
  defaultValue?: string | null
}

export interface CustomFieldValueDto {
  customFieldId: string
  name: string
  type: CustomFieldType
  value?: string | null
}

export interface SetCustomFieldValueRequest {
  customFieldId: string
  value: string | null
}

export interface TemplateLabelInput {
  name: string
  color?: string | null
}

export interface TaskTemplateDto {
  id: string
  projectId: string
  name: string
  description?: string | null
  title: string
  taskDescription?: string | null
  priority: TaskPriority
  estimatedMinutes?: number | null
  labels: TemplateLabelInput[]
  checklistItems: string[]
  createdById: string
  createdByName: string
  createdAt: string
}

export interface CreateTaskTemplateRequest {
  name: string
  description?: string | null
  title: string
  taskDescription?: string | null
  priority: TaskPriority
  estimatedMinutes?: number | null
  labels: TemplateLabelInput[]
  checklistItems: string[]
}

export interface ApplyTemplateRequest {
  assigneeId?: string
  dueDate?: string
}

export interface CsvImportResultDto {
  totalRows: number
  imported: number
  failed: number
  errors: string[]
}
