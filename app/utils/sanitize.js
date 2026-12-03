const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}

const escapeHtml = (str) => String(str ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch])

/**
 * 专用于 ES 搜索高亮片段的 XSS 消毒函数：
 * 1. 先全量转义所有 HTML 特殊字符，彻底阻断 script/事件属性/恶意标签注入；
 * 2. 仅白名单还原安全的关键词高亮标签（如 <span class="text-pink-500 font-bold">、<em>、<mark>）。
 */
export const sanitizeSearchHighlight = (raw) => {
  if (!raw) return ''
  let safe = escapeHtml(raw)

  // 还原安全的 <span class="...">（仅允许纯字母/数字/连字符/空格的 Tailwind class）
  safe = safe.replace(
    /&lt;span\s+class=(?:&quot;|&#39;)([a-zA-Z0-9\s\-_:\/]+)(?:&quot;|&#39;)\s*&gt;/gi,
    '<span class="$1">'
  )
  safe = safe.replace(/&lt;\/span&gt;/gi, '</span>')

  // 还原无属性的 <em> / <mark> / <b> 高亮标签
  safe = safe.replace(/&lt;(em|mark|b)&gt;/gi, '<$1>')
  safe = safe.replace(/&lt;\/(em|mark|b)&gt;/gi, '</$1>')

  return safe
}
