<template>
  <div>
    <NuxtLoadingIndicator color="linear-gradient(to right, #2563eb, #06b6d4)" :height="2" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <GlobalAuthModal />
    <GlobalToast />
    <UserProfileModal />
    <ScrollToTop />
    <div :class="{ 'hidden lg:block': isMessageBoardRoute }">
      <MusicPlayer v-if="shouldShowMusicPlayer" />
      <ChatWidget v-if="shouldShowChatWidget" />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import { loadSystemConfig, useSysConfigState } from './composables/blogConfig.js'
import { useApiBase } from './composables/useApi.js'
import { useTheme } from './composables/useTheme.js'
import { syncAuthWithStorage } from './composables/userAuth.js'

const route = useRoute()
const sysConfig = useSysConfigState()
const apiBase = useApiBase()
const { initTheme } = useTheme()

const isExcludedWidgetRoute = computed(() => {
  const path = route.path || ''
  return path === '/maintenance' || path.startsWith('/auth/')
})
const isMessageBoardRoute = computed(() => route.path === '/message/board')
const shouldShowMusicPlayer = computed(() => !isExcludedWidgetRoute.value)
const shouldShowChatWidget = computed(() => sysConfig.value.showChatWidget === '1' && !isExcludedWidgetRoute.value)

// 仅当服务端配置了有效 apiBase 且当前非 /api/ 误命中路径时，才在 SSR 阶段预加载配置
if (import.meta.server && apiBase.value && !route.path.startsWith('/api/')) {
  await callOnce('global-system-config', loadSystemConfig)
}

// 全局响应式监听站点维护状态，消除异步拉取配置时的竞态条件；站点恢复后自动跳回首页
watch(
  [() => sysConfig.value.siteStatus, () => sysConfig.value.configLoaded, () => route.path],
  ([status, loaded, path]) => {
    if (status && status !== '1' && path !== '/maintenance') {
      navigateTo('/maintenance')
    } else if (loaded && status === '1' && path === '/maintenance') {
      navigateTo('/')
    }
  },
  { immediate: true }
)

// 客户端挂载时初始化主题与登录态；若 SSR 尚未完整拉取到系统配置或 OSS 域名，再由浏览器补拉
onMounted(() => {
  initTheme()
  syncAuthWithStorage()
  if (!sysConfig.value.configLoaded || !sysConfig.value.ossLoaded) {
    loadSystemConfig()
  }
})
</script>

<style>
/* 全局暗浅色系统控件配色同步 */
html {
  color-scheme: light;
}
html.dark {
  color-scheme: dark;
}

/* 全站自定义细窄圆角滚动条（Chrome / Edge / Safari） */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.35);
  border-radius: 9999px;
  transition: background-color 0.2s ease;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(59, 130, 246, 0.65);
}

::-webkit-scrollbar-thumb:active {
  background: rgba(37, 99, 235, 0.85);
}

::-webkit-scrollbar-corner {
  background: transparent;
}

html.dark::-webkit-scrollbar-thumb,
html.dark ::-webkit-scrollbar-thumb {
  background: rgba(113, 113, 122, 0.42);
}

html.dark::-webkit-scrollbar-thumb:hover,
html.dark ::-webkit-scrollbar-thumb:hover {
  background: rgba(34, 211, 238, 0.6);
}

html.dark::-webkit-scrollbar-thumb:active,
html.dark ::-webkit-scrollbar-thumb:active {
  background: rgba(6, 182, 212, 0.85);
}

/* Firefox 兜底：避免覆盖 Chromium 的 ::-webkit-scrollbar 自定义样式 */
@supports not selector(::-webkit-scrollbar) {
  * {
    scrollbar-width: thin;
    scrollbar-color: rgba(148, 163, 184, 0.4) transparent;
  }
  html.dark * {
    scrollbar-color: rgba(113, 113, 122, 0.45) transparent;
  }
}

/* 全局页面过渡微光动画 */
.page-enter-active, .page-leave-active {
  transition: all 0.3s ease;
}
.page-enter-from { opacity: 0; transform: translateY(8px); }
.page-leave-to { opacity: 0; transform: translateY(-8px); }

/* 提示框动画 */
.toast-fade-enter-active, .toast-fade-leave-active {
  transition: all 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}
.toast-fade-enter-from, .toast-fade-leave-to { opacity: 0; transform: translate(-50%, -20px); }
</style>