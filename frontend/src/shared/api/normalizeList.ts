export function normalizeList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[]

  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>
    if (Array.isArray(obj.value)) return obj.value as T[]
    if (Array.isArray(obj.Value)) return obj.Value as T[]
    if (Array.isArray(obj.items)) return obj.items as T[]
    if (Array.isArray(obj.Items)) return obj.Items as T[]
  }

  return []
}
