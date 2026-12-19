export interface CategoryDto {
  id: string
  name: string
  description?: string | null
  color?: string | null
  createdAt: string
  projectCount: number
}

export interface CreateCategoryRequest {
  name: string
  description?: string | null
  color?: string | null
}

export type UpdateCategoryRequest = CreateCategoryRequest
