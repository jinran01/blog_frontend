import { defineEventHandler, getQuery, setHeader } from 'h3'
import { useRuntimeConfig } from '#imports'

const CACHE_TTL_MS = 15 * 60 * 1000 // 15 分钟内存缓存，降低第三方公益节点请求频率
const MAX_TRACKS = 20
const ALLOWED_SERVERS = new Set(['netease', 'tencent', 'kugou', 'xiami', 'baidu'])
const PLAYLIST_ID_REGEX = /^\d{1,20}$/

const FALLBACK_TRACKS = [
  {
    title: 'Cyber Ambient Wave',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: '',
    lrc: ''
  },
  {
    title: 'Deep Coding Focus',
    artist: 'SoundHelix',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: '',
    lrc: ''
  }
]

// 简单的服务端内存缓存（按 server:id 维度隔离，最多保留 10 个歌单防止内存增长）
const playlistCache = new Map()

const normalizeTracks = (rawList) => {
  if (!Array.isArray(rawList)) return []
  return rawList
    .map((item) => ({
      title: String(item?.name || item?.title || '未知曲目').trim(),
      artist: String(item?.artist || item?.author || '未知歌手').trim(),
      url: String(item?.url || '').trim(),
      cover: String(item?.pic || item?.cover || '').trim(),
      lrc: String(item?.lrc || '').trim()
    }))
    .filter((t) => t.url && /^https?:\/\//i.test(t.url))
    .slice(0, MAX_TRACKS)
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const query = getQuery(event)

  const defaultServer = String(config.public.musicServer || 'netease').trim().toLowerCase()
  const defaultPlaylistId = String(config.public.musicPlaylistId || '3778678').trim()

  const rawServer = String(query.server || '').trim().toLowerCase()
  const rawPlaylistId = String(query.id || '').trim()

  const server = ALLOWED_SERVERS.has(rawServer) ? rawServer : (ALLOWED_SERVERS.has(defaultServer) ? defaultServer : 'netease')
  const playlistId = PLAYLIST_ID_REGEX.test(rawPlaylistId) ? rawPlaylistId : defaultPlaylistId
  const cacheKey = `${server}:${playlistId}`

  const cached = playlistCache.get(cacheKey)
  if (cached && Date.now() - cached.updatedAt < CACHE_TTL_MS) {
    setHeader(event, 'Cache-Control', 'public, max-age=300')
    return {
      code: 200,
      source: cached.source,
      data: cached.tracks
    }
  }

  const endpoints = [
    config.public.metingApi,
    'https://api.injahow.cn/meting/',
    'https://api.i-meto.com/meting/api'
  ].filter(Boolean)

  for (const endpoint of endpoints) {
    try {
      const res = await $fetch(endpoint, {
        method: 'GET',
        query: {
          server,
          type: 'playlist',
          id: playlistId
        },
        timeout: 4500,
        redirect: 'error',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; BlogPortal/1.0)'
        }
      })

      const tracks = normalizeTracks(res)
      if (tracks.length > 0) {
        if (playlistCache.size >= 10) {
          const oldestKey = playlistCache.keys().next().value
          playlistCache.delete(oldestKey)
        }
        playlistCache.set(cacheKey, {
          tracks,
          source: 'meting',
          updatedAt: Date.now()
        })
        setHeader(event, 'Cache-Control', 'public, max-age=300')
        return {
          code: 200,
          source: 'meting',
          data: tracks
        }
      }
    } catch (err) {
      console.warn(`[music-api] 节点 ${endpoint} 拉取失败:`, err?.message || err)
    }
  }

  // 所有公益节点不可用时返回稳定兜底歌单
  setHeader(event, 'Cache-Control', 'public, max-age=60')
  return {
    code: 200,
    source: 'fallback',
    data: FALLBACK_TRACKS
  }
})
