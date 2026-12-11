<template>
  <div class="w-full min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between font-mono select-none relative overflow-hidden">

    <div class="absolute inset-0 z-0 pointer-events-none opacity-25">
      <div class="absolute inset-0 grid-layer"></div>
      <div class="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[120px] animate-pulse"></div>
      <div class="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] rounded-full bg-purple-500/10 blur-[100px] animate-pulse" style="animation-delay: -3s;"></div>
    </div>

    <main class="relative z-10 flex-1 max-w-3xl mx-auto px-6 flex flex-col justify-center items-center text-center space-y-8">

      <div class="relative group select-all">
        <span aria-hidden="true" class="text-7xl sm:text-9xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-zinc-800 via-zinc-400 to-zinc-900 opacity-20 filter blur-[1px] absolute inset-0 translate-y-2 pointer-events-none">
          404
        </span>
        <h1 class="text-7xl sm:text-9xl font-black tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-cyan-300 to-purple-500 drop-shadow-[0_4px_20px_rgba(59,130,246,0.3)] animate-pulse">
          404
        </h1>
      </div>

      <div class="space-y-2">
        <h2 class="text-sm font-bold tracking-[0.15em] text-zinc-200">
          访问的页面不存在或已被移除
        </h2>
        <p class="text-xs text-zinc-500 max-w-md mx-auto font-sans leading-relaxed">
          您访问的页面地址不存在，或当前暂无访问权限。
        </p>
      </div>

      <div class="w-full max-w-md bg-zinc-950/80 border border-zinc-900 rounded-xl p-4 text-left space-y-1 text-[11px] font-mono text-zinc-500 shadow-inner">
        <p><span class="text-rose-500">[错误]</span> 状态码：404 页面未找到</p>
        <p class="truncate" :title="missingPath"><span class="text-zinc-600">[路径]</span> {{ missingPath }}</p>
        <p><span class="text-purple-400">[路由]</span> 当前地址已进入兜底提示页</p>
        <p class="text-blue-400 animate-pulse"><span class="text-zinc-600">[就绪]</span> 可点击下方按钮返回首页或上一页</p>
      </div>

      <div class="pt-2 flex flex-wrap justify-center gap-3 sm:gap-4">
        <button
            @click="navigateTo('/')"
            class="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/10 transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center space-x-1.5"
        >
          <span>🏠 返回首页</span>
        </button>

        <button
            @click="goBackHistory"
            class="px-5 py-2.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white text-xs font-bold rounded-xl transition-colors active:scale-95 cursor-pointer"
        >
          [ ← 返回上一页 ]
        </button>
      </div>

    </main>

    <footer class="relative z-10 max-w-7xl mx-auto px-6 w-full h-16 flex items-center justify-center border-t border-zinc-900/40 text-[11px] text-zinc-600 font-mono">
      <span>© {{ currentYear }} {{ siteName }} · 保留所有权利</span>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useSysConfigState } from '~/composables/blogConfig.js'

// 服务端明确返回 HTTP 404 状态码，避免 Soft 404 影响搜索引擎收录
const event = useRequestEvent()
if (event) {
  setResponseStatus(event, 404, 'Not Found')
}

const route = useRoute()
const sysConfig = useSysConfigState()
const siteName = computed(() => sysConfig.value?.siteName || "Fiee's Blog")
const missingPath = computed(() => route.fullPath || '/')
const currentYear = new Date().getFullYear()

useSeoMeta({
  title: () => `404 - 页面不存在 - ${siteName.value}`,
  robots: 'noindex, nofollow'
})

const goBackHistory = () => {
  if (typeof window !== 'undefined' && window.history.length > 1) {
    window.history.back()
  } else {
    navigateTo('/')
  }
}
</script>

<style scoped>
.grid-layer {
  background-image: linear-gradient(rgba(59, 130, 246, 0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.015) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(circle at center, black 40%, transparent 95%);
}
</style>
