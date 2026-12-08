import { useSysConfigState } from '~/composables/blogConfig.js'

export const useAssetUrl = () => {
  const sysConfig = useSysConfigState()

  const getAbsoluteUrl = (path) => {
    if (!path || typeof path !== 'string') return path || ''
    if (/^https?:\/\//i.test(path)) return path
    const host = String(sysConfig.value.ossHost || '').replace(/\/$/, '')
    const cleanPath = path.replace(/^\//, '')
    return host ? `${host}/${cleanPath}` : path
  }

  return { getAbsoluteUrl }
}
