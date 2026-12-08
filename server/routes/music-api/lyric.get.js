import { defineEventHandler, getQuery, setHeader } from 'h3'
import { useRuntimeConfig } from '#imports'

const LYRIC_CACHE_TTL_MS = 30 * 60 * 1000
const MAX_CACHE_ENTRIES = 100
const lyricCache = new Map()

const getAllowedHosts = (customMetingApi) => {
  const hosts = new Set(['api.injahow.cn', 'api.i-meto.com'])
  if (customMetingApi) {
    try {
      hosts.add(new URL(customMetingApi).hostname)
    } catch {
      // ignore invalid custom URL
    }
  }
  return hosts
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const query = getQuery(event)
  const rawUrl = String(query.url || '').trim()

  if (!rawUrl) {
    return { code: 200, lrc: '' }
  }

  // SSRF 防护：仅允许白名单内的 Meting 域名发起服务端代理请求
  let parsedUrl
  try {
    parsedUrl = new URL(rawUrl)
  } catch {
    return { code: 400, lrc: '' }
  }

  const allowedHosts = getAllowedHosts(config.public.metingApi)
  if (!['http:', 'https:'].includes(parsedUrl.protocol) || !allowedHosts.has(parsedUrl.hostname)) {
    return { code: 403, lrc: '' }
  }

  const cached = lyricCache.get(rawUrl)
  if (cached && Date.now() - cached.updatedAt < LYRIC_CACHE_TTL_MS) {
    setHeader(event, 'Cache-Control', 'public, max-age=1800')
    return { code: 200, lrc: cached.lrc }
  }

  try {
    const lrcText = await $fetch(rawUrl, {
      method: 'GET',
      responseType: 'text',
      timeout: 4000,
      redirect: 'error',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; BlogPortal/1.0)'
      }
    })

    const safeText = typeof lrcText === 'string' ? lrcText : ''
    if (lyricCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = lyricCache.keys().next().value
      lyricCache.delete(oldestKey)
    }
    lyricCache.set(rawUrl, { lrc: safeText, updatedAt: Date.now() })
    setHeader(event, 'Cache-Control', 'public, max-age=1800')
    return { code: 200, lrc: safeText }
  } catch (err) {
    console.warn('[music-lyric] 歌词拉取失败:', err?.message || err)
    return { code: 200, lrc: '' }
  }
})
