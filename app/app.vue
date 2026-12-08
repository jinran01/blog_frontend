<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <GlobalAuthModal />
    <GlobalToast />
    <UserProfileModal />
    <ScrollToTop />
  </div>
</template>

<script setup>
import { onMounted, watch } from 'vue'
import { loadSystemConfig, useSysConfigState } from './composables/blogConfig.js'
import { useApiBase } from './composables/useApi.js'
import { useTheme } from './composables/useTheme.js'

const route = useRoute()
const sysConfig = useSysConfigState()
const apiBase = useApiBase()
const { initTheme } = useTheme()

// 仅当服务端配置了有效 apiBase 且当前非 /api/ 误命中路径时，才在 SSR 阶段预加载配置
if (import.meta.server && apiBase.value && !route.path.startsWith('/api/')) {
  await callOnce('global-system-config', loadSystemConfig)
}

// 全局响应式监听站点维护状态，消除异步拉取配置时的竞态条件
watch(
  [() => sysConfig.value.siteStatus, () => route.path],
  ([status, path]) => {
    if (status && status !== '1' && path !== '/maintenance') {
      navigateTo('/maintenance')
    }
  },
  { immediate: true }
)

// 客户端挂载时初始化主题；若尚未拉取到配置（例如生产通过 Nginx 代理相对路径 /api），再由浏览器拉取
onMounted(() => {
  initTheme()
  if (!sysConfig.value.ossHost && !sysConfig.value.siteLogo) {
    loadSystemConfig()
  }
})
</script>

<style>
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