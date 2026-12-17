const pad2 = (n) => String(n).padStart(2, '0')

const formatLocalDateParts = (date, includeSeconds = true) => {
  const y = date.getFullYear()
  const m = pad2(date.getMonth() + 1)
  const d = pad2(date.getDate())
  const hh = pad2(date.getHours())
  const mm = pad2(date.getMinutes())
  const ss = pad2(date.getSeconds())
  return includeSeconds ? `${y}-${m}-${d} ${hh}:${mm}:${ss}` : `${y}-${m}-${d} ${hh}:${mm}`
}

/**
 * 统一格式化日期时间为 `YYYY-MM-DD HH:mm:ss`（不带 ISO `T` 分隔符）
 * 兼容：
 * - Java LocalDateTime 字符串（如 `2026-12-11T21:05:00` / `2026-12-11T21:05:00.123`）
 * - 带时区的 ISO 字符串（如 `2026-12-11T13:05:00Z` / `+08:00`）
 * - 常规空格分隔时间（`2026-12-11 21:05:00`）
 * - Date 对象或秒/毫秒级时间戳
 * - 相对时间文案（如 `2小时前`、`刚刚`）原样返回
 */
export const formatDateTime = (raw, { includeSeconds = true, fallback = '' } = {}) => {
  if (raw === null || raw === undefined || raw === '') return fallback

  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? fallback : formatLocalDateParts(raw, includeSeconds)
  }

  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const ms = raw < 1e12 ? raw * 1000 : raw
    const d = new Date(ms)
    return Number.isNaN(d.getTime()) ? fallback : formatLocalDateParts(d, includeSeconds)
  }

  const str = String(raw).trim()
  if (!str) return fallback

  // 纯数字时间戳字符串
  if (/^\d{10,13}$/.test(str)) {
    const num = Number(str)
    const ms = str.length <= 10 ? num * 1000 : num
    const d = new Date(ms)
    return Number.isNaN(d.getTime()) ? fallback : formatLocalDateParts(d, includeSeconds)
  }

  // 带显式时区（Z 或 ±HH:MM）的 ISO 字符串：转换为本地时间
  if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})$/i.test(str)) {
    const d = new Date(str.replace(' ', 'T'))
    if (!Number.isNaN(d.getTime())) {
      return formatLocalDateParts(d, includeSeconds)
    }
  }

  // 无时区的日期时间字符串（Java LocalDateTime 等）：直接去 T、去毫秒，避免时区偏移
  const localMatch = str.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(?::(\d{2}))?(?:\.\d+)?$/)
  if (localMatch) {
    const [, datePart, hmPart, secPart] = localMatch
    if (!includeSeconds) return `${datePart} ${hmPart}`
    return secPart ? `${datePart} ${hmPart}:${secPart}` : `${datePart} ${hmPart}:00`
  }

  // 仅日期字符串（YYYY-MM-DD）或相对时间（如 2小时前）原样返回，仅替换日期与时间之间的 T
  return str.replace(/(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/, '$1 $2')
}

/**
 * 统一格式化日期为 `YYYY-MM-DD`
 */
export const formatDate = (raw, fallback = '-') => {
  const formatted = formatDateTime(raw, { includeSeconds: false, fallback: '' })
  if (!formatted) return fallback
  const match = formatted.match(/^(\d{4}-\d{2}-\d{2})/)
  return match ? match[1] : formatted
}
