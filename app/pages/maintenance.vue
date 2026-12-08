<template>
  <div class="w-full min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between font-mono select-none relative overflow-hidden">

    <div class="absolute inset-0 z-0 pointer-events-none opacity-30">
      <div class="absolute inset-0 grid-layer"></div>
      <div class="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-purple-500/10 blur-[120px] animate-pulse"></div>
      <div class="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] rounded-full bg-cyan-500/10 blur-[100px] animate-pulse" style="animation-delay: -3s;"></div>
    </div>

    <header class="relative z-10 max-w-7xl mx-auto px-6 w-full h-20 flex items-center justify-between border-b border-zinc-900/60 backdrop-blur-sm">
      <div class="flex items-center space-x-3">
        <div class="w-7 h-7 rounded-lg bg-gradient-to-tr from-amber-600 to-orange-400 flex items-center justify-center text-zinc-950 font-black text-sm shadow-md shadow-orange-500/10">
          ⚙️
        </div>
        <span class="text-xs font-bold tracking-[0.2em] uppercase text-zinc-400">
          Fiee's Blog
        </span>
      </div>
      <div class="flex items-center space-x-2 text-[10px] bg-zinc-900/80 px-3 py-1 rounded-full border border-zinc-800">
        <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
        <span class="text-amber-500 font-bold tracking-widest">系统维护中</span>
      </div>
    </header>

    <main class="relative z-10 flex-1 max-w-3xl mx-auto px-6 flex flex-col justify-center items-center text-center space-y-8">

      <div class="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/5 backdrop-blur-sm animate-bounce">
        <span class="text-[10px] tracking-[0.2em] font-bold text-amber-400">🚧 站点例行升级维护中</span>
      </div>

      <div class="space-y-3">
        <h1 class="text-3xl sm:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-500">
          网站正在维护升级
        </h1>
        <p class="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed font-sans">
          为了提供更稳定流畅的访问体验，系统正在进行维护升级，请稍后刷新重连。
        </p>
      </div>

      <div class="grid grid-cols-4 gap-4 max-w-md w-full pt-4">
        <div v-for="(val, unit) in countdown" :key="unit" class="bg-zinc-900/60 border border-zinc-800 p-4 rounded-xl backdrop-blur-md relative overflow-hidden">
          <div class="absolute -top-1 -left-1 w-2 h-2 border-t border-l border-amber-500/40"></div>
          <div class="text-2xl sm:text-3xl font-black text-white tracking-wider tabular-nums">
            {{ formatNum(val) }}
          </div>
          <div class="text-[10px] text-zinc-500 tracking-widest mt-1 font-bold">
            {{ unitLabels[unit] }}
          </div>
        </div>
      </div>

      <div class="w-full max-w-lg bg-zinc-950/80 border border-zinc-900 rounded-xl p-4 text-left space-y-1.5 shadow-inner">
        <div class="flex items-center justify-between text-[10px] text-zinc-600 border-b border-zinc-900/60 pb-1.5 mb-2">
          <span>维护状态日志</span>
          <span>实时同步中</span>
        </div>
        <div class="space-y-1 text-[11px] font-mono text-zinc-500 leading-normal">
          <p class="text-zinc-400"><span class="text-amber-500">[提示]</span> 正在安全断开实时通信连接...</p>
          <p class="text-zinc-400"><span class="text-purple-500">[信息]</span> 正在优化数据库缓存与索引结构...</p>
          <p class="text-cyan-500 animate-pulse"><span class="text-blue-500">[执行]</span> 正在同步站点核心配置与页面资源...</p>
          <p class="text-emerald-400 font-bold"><span class="text-emerald-500">[完成]</span> 全站数据持久化备份已完成。</p>
        </div>
      </div>

      <div class="pt-2">
        <button @click="attemptReconnect" class="px-6 py-2.5 bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-zinc-950 text-xs font-bold rounded-xl shadow-lg shadow-orange-500/5 transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center space-x-2">
          <span>🔄 尝试重新连接</span>
        </button>
      </div>

    </main>

    <footer class="relative z-10 max-w-7xl mx-auto px-6 w-full h-16 flex items-center justify-center border-t border-zinc-900/40 text-[11px] text-zinc-600 font-mono">
      <span>© 2026 www.aifiee.cn · 保留所有权利</span>
    </footer>

    <Transition name="toast-fade">
      <div v-if="showToast" class="fixed top-6 left-1/2 -translate-x-1/2 z-[110] bg-amber-500 text-zinc-950 px-5 py-2.5 rounded-xl shadow-2xl text-xs font-mono font-bold transition-all whitespace-nowrap">
        {{ toastMessage }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { $apiFetch } from '~/composables/useApi.js'
import { useSysConfigState } from '~/composables/blogConfig.js'

const showToast = ref(false)
const toastMessage = ref('')
const reconnecting = ref(false)
let toastTimer = null

const MAINTENANCE_END_STORAGE_KEY = 'blog_maintenance_end_time'
let targetEndTime = 0
const countdown = ref({
  days: 0,
  hours: 0,
  mins: 0,
  secs: 0
})

const unitLabels = {
  days: '天',
  hours: '时',
  mins: '分',
  secs: '秒'
}

let timer = null

const triggerToast = (msg) => {
  if (toastTimer) clearTimeout(toastTimer)
  toastMessage.value = msg
  showToast.value = true
  toastTimer = setTimeout(() => {
    showToast.value = false
    toastTimer = null
  }, 3000)
}

const formatNum = (num) => String(num).padStart(2, '0')

// ⏳ 核心解算：时间轮盘递减算法
const updateCountdownEngine = () => {
  const diff = targetEndTime - Date.now()
  if (diff <= 0) {
    countdown.value = { days: 0, hours: 0, mins: 0, secs: 0 }
    if (timer) clearInterval(timer)
    return
  }

  const oneDay = 24 * 60 * 60 * 1000
  const oneHour = 60 * 60 * 1000
  const oneMin = 60 * 1000

  countdown.value.days = Math.floor(diff / oneDay)
  countdown.value.hours = Math.floor((diff % oneDay) / oneHour)
  countdown.value.mins = Math.floor((diff % oneHour) / oneMin)
  countdown.value.secs = Math.floor((diff % oneMin) / 1000)
}

// 🔄 真实探测后端服务与站点状态
const attemptReconnect = async () => {
  if (reconnecting.value) return
  reconnecting.value = true
  try {
    const res = await $apiFetch('/api/v1/public/config/all')
    if (res && res.code === 200 && res.data?.siteStatus === '1') {
      useSysConfigState().value.siteStatus = '1'
      triggerToast('✅ 服务已恢复正常，正在返回首页...')
      setTimeout(() => navigateTo('/'), 600)
    } else {
      triggerToast('📡 探测完成：站点仍处于维护升级中，请稍后再试。')
    }
  } catch (err) {
    triggerToast('📡 探测完成：核心 API 仍处于维护或不可达状态，请耐心等待。')
  } finally {
    reconnecting.value = false
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    const savedEnd = Number(sessionStorage.getItem(MAINTENANCE_END_STORAGE_KEY))
    if (savedEnd && savedEnd > Date.now()) {
      targetEndTime = savedEnd
    } else {
      targetEndTime = Date.now() + 2 * 60 * 60 * 1000
      sessionStorage.setItem(MAINTENANCE_END_STORAGE_KEY, String(targetEndTime))
    }
    updateCountdownEngine()
    timer = setInterval(updateCountdownEngine, 1000)
  }
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  if (toastTimer) clearTimeout(toastTimer)
})
</script>

<style scoped>
.grid-layer {
  background-image: linear-gradient(rgba(245, 158, 11, 0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(245, 158, 11, 0.02) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(circle at center, black 30%, transparent 90%);
}
.toast-fade-enter-active, .toast-fade-leave-active { transition: opacity 0.25s, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
.toast-fade-enter-from, .toast-fade-leave-to { opacity: 0; transform: translate(-50%, -10px); }
</style>