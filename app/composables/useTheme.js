import { watch } from 'vue'

let themeWatcherInitialized = false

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
    isDark.value = shouldBeDark
    applyThemeClass(shouldBeDark)
    if (localStorage.getItem('theme') && !localStorage.getItem('blog_theme')) {
      localStorage.setItem('blog_theme', shouldBeDark ? 'dark' : 'light')
      localStorage.removeItem('theme')
    }
  }

  if (import.meta.client && !themeWatcherInitialized) {
    themeWatcherInitialized = true
    watch(isDark, (newVal) => {
      applyThemeClass(newVal)
      localStorage.setItem('blog_theme', newVal ? 'dark' : 'light')
    })
  }

  return { isDark, initTheme }
}
