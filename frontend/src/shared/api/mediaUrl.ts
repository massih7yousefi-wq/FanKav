const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5185'

/**
 * آواتار ممکن است مسیر نسبی (/uploads/...) یا URL کامل باشد.
 * این تابع همیشه URL کامل برمی‌گرداند.
 */
export function mediaUrl(path?: string | null): string | null {
  if (!path) return null
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`
}
