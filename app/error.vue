<template>
  <div class="w-full min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 flex flex-col justify-between font-mono select-none relative overflow-hidden transition-colors duration-300">

    <div class="absolute inset-0 z-0 pointer-events-none opacity-30">
      <div class="absolute inset-0 grid-layer"></div>
      <div class="absolute top-1/3 left-1/4 w-[480px] h-[480px] rounded-full bg-rose-500/10 blur-[120px] animate-pulse"></div>
      <div class="absolute bottom-1/3 right-1/4 w-[420px] h-[420px] rounded-full bg-blue-500/10 blur-[110px] animate-pulse" style="animation-delay: -3s;"></div>
    </div>

    <main class="relative z-10 flex-1 max-w-2xl mx-auto px-6 py-12 flex flex-col justify-center items-center text-center space-y-7">
      <div class="relative select-all">
        <span aria-hidden="true" class="text-7xl sm:text-9xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-slate-300 dark:from-zinc-700 to-transparent opacity-30 filter blur-[1px] absolute inset-0 translate-y-2 pointer-events-none">
          {{ statusCode }}
        </span>
        <h1 class="text-7xl sm:text-9xl font-black tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-cyan-500 to-rose-500">
          {{ statusCode }}
        </h1>
      </div>

      <div class="space-y-2">
        <h2 class="text-base sm:text-lg font-black tracking-wide text-slate-900 dark:text-zinc-100">
          {{ errorHeadline }}
        </h2>
        <p class="text-xs text-slate-500 dark:text-zinc-400 max-w-md mx-auto font-sans leading-relaxed">
          {{ errorSubtitle }}
        </p>
      </div>

      <div class="w-full max-w-md bg-white/85 dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 text-left space-y-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400 shadow-sm backdrop-blur-md">
        <p><span class="text-rose-500 font-bold">[状态]</span> HTTP {{ statusCode }}</p>
        <p class="truncate" :title="safeMessage"><span class="text-blue-500 dark:text-cyan-400 font-bold">[信息]</span> {{ safeMessage }}</p>
        <p class="truncate" :title="currentPath"><span class="text-slate-400 dark:text-zinc-500 font-bold">[路径]</span> {{ currentPath }}</p>
      </div>

      <div class="pt-1 flex flex-wrap justify-center gap-3">
        <button
            @click="handleBackHome"
            class="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-sans font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          返回首页
        </button>

        <button
            @click="handleRetry"
            class="px-5 py-2.5 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:border-blue-500 dark:hover:border-cyan-400 text-xs font-sans font-bold rounded-xl transition-colors active:scale-95 cursor-pointer"
        >
          重新加载
        </button>
      </div>
    </main>

    <footer class="relative z-10 max-w-7xl mx-auto px-6 w-full h-16 flex items-center justify-center border-t border-slate-200/70 dark:border-zinc-900/60 text-[11px] text-slate-400 dark:text-zinc-600 font-mono">
      <span>© {{ currentYear }} {{ siteName }} · 保留所有权利</span>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useSysConfigState } from '~/composables/blogConfig.js'

const props = defineProps({
  error: {
    type: Object,
    default: () => ({ statusCode: 500, statusMessage: '页面加载异常' })
  }
})

const sysConfig = useSysConfigState()
const siteName = computed(() => sysConfig.value?.siteName || "Fiee's Blog")
const currentYear = new Date().getFullYear()

const statusCode = computed(() => Number(props.error?.statusCode) || 500)
const isNotFound = computed(() => statusCode.value === 404)

const errorHeadline = computed(() => (
  isNotFound.value ? '访问的页面不存在或已被移除' : '页面开小差了，服务暂时异常'
))

const errorSubtitle = computed(() => (
  isNotFound.value
    ? '您访问的地址可能已过期或输入有误，可以返回首页继续浏览。'
    : '系统遇到了未预期的渲染或网络异常，请点击下方按钮重试或返回首页。'
))

const safeMessage = computed(() => {
  const raw = props.error?.statusMessage || props.error?.message || ''
  return raw ? String(raw).slice(0, 120) : (isNotFound.value ? 'Not Found' : 'Internal Server Error')
})

const currentPath = computed(() => {
  if (props.error?.url) return String(props.error.url)
  if (import.meta.client) return window.location.pathname + window.location.search
  return '/'
})

useSeoMeta({
  title: () => `${statusCode.value} - ${siteName.value}`,
  robots: 'noindex, nofollow'
})

const handleBackHome = () => clearError({ redirect: '/' })

const handleRetry = () => {
  if (import.meta.client) {
    window.location.reload()
  } else {
    clearError({ redirect: '/' })
  }
}
</script>

<style scoped>
.grid-layer {
  background-image: linear-gradient(rgba(59, 130, 246, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.03) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(circle at center, black 40%, transparent 95%);
}
</style>
