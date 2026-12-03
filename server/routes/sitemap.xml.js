import { defineEventHandler, setHeader } from 'h3'
import { useRuntimeConfig } from '#imports'

const escapeXml = (str) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

const toIsoDate = (dateStr) => {
  if (!dateStr) return ''
  const normalized = typeof dateStr === 'string' ? dateStr.trim().replace(' ', 'T') : dateStr
  const d = new Date(normalized)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString()
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const siteUrl = String(config.public.siteUrl || 'https://www.aifiee.cn').replace(/\/$/, '')
  const apiBase = String(config.public.apiBase || '').replace(/\/$/, '')

  const urls = [
    { loc: `${siteUrl}/`, changefreq: 'daily', priority: '1.0' },
    { loc: `${siteUrl}/public`, changefreq: 'daily', priority: '0.8' },
    { loc: `${siteUrl}/friends`, changefreq: 'weekly', priority: '0.6' },
    { loc: `${siteUrl}/message/board`, changefreq: 'weekly', priority: '0.6' }
  ]

  // 仅当配置了有效 apiBase 时才拉取文章列表，防止触发 Nitro 内部自调用
  if (apiBase) {
    try {
      const res = await $fetch(`${apiBase}/api/v1/public/article/page`, {
        method: 'GET',
        query: { current: 1, size: 500, status: 1 },
        timeout: 5000
      })
      const records = res?.code === 200 ? (res.data?.records || res.data?.list || []) : []
      for (const item of records) {
        if (!item?.id) continue
        urls.push({
          loc: `${siteUrl}/article/${item.id}`,
          lastmod: toIsoDate(item.updateTime || item.createTime),
          changefreq: 'weekly',
          priority: '0.9'
        })
      }
    } catch (err) {
      console.warn('[sitemap.xml] 拉取文章列表失败，返回基础静态路由:', err?.message || err)
    }
  }

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => {
      const lines = [
        '  <url>',
        `    <loc>${escapeXml(u.loc)}</loc>`
      ]
      if (u.lastmod) lines.push(`    <lastmod>${escapeXml(u.lastmod)}</lastmod>`)
      if (u.changefreq) lines.push(`    <changefreq>${u.changefreq}</changefreq>`)
      if (u.priority) lines.push(`    <priority>${u.priority}</priority>`)
      lines.push('  </url>')
      return lines.join('\n')
    }),
    '</urlset>'
  ].join('\n')

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=1800')
  return body
})
