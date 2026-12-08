import { effectScope, watch } from 'vue'

let themeWatcherInitialized = false
let isInitializingTheme = false

export const useTheme = () => {
  const isDark = useState('global_dark_mode', () => false)

  const applyThemeClass = (dark) => {
    if (!import.meta.client) return
    document.documentElement.classList.toggle('dark', Boolean(dark))
  }

  const initTheme = () => {
    if (!import.meta.client) return
    const savedTheme = localStorage.getItem('blog_theme') || localStorage.getItem('theme')
    const shouldBeDark = savedTheme
      ? savedTheme === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches
    isInitializingTheme = true
    isDark.value = shouldBeDark
    applyThemeClass(shouldBeDark)
    if (localStorage.getItem('theme') && !localStorage.getItem('blog_theme')) {
      localStorage.setItem('blog_theme', shouldBeDark ? 'dark' : 'light')
      localStorage.removeItem('theme')
    }
    queueMicrotask(() => {
      isInitializingTheme = false
    })
  }

  if (import.meta.client && !themeWatcherInitialized) {
    themeWatcherInitialized = true
    const scope = effectScope(true)
    scope.run(() => {
      watch(isDark, (newVal) => {
        applyThemeClass(newVal)
        // 初始化跟随系统深浅色时不强行落库，仅在用户主动切换时持久化偏好
        if (!isInitializingTheme) {
          localStorage.setItem('blog_theme', newVal ? 'dark' : 'light')
        }
      })
    })
  }

  return { isDark, initTheme }
}
