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
          {{ siteName }}
        </span>
      </div>
      <div class="flex items-center space-x-2 text-[10px] bg-zinc-900/80 px-3 py-1 rounded-full border border-zinc-800">
        <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
        <span class="text-amber-500 font-bold tracking-widest">系统维护中</span>
      </div>
    </header>

    <main class="relative z-10 flex-1 max-w-3xl mx-auto px-6 py-10 flex flex-col justify-center items-center text-center space-y-7">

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

      <!-- 倒计时模块（仅当后端配置了有效的 maintenanceEndTime 时显示） -->
      <div v-if="hasValidEndTime" class="w-full max-w-md space-y-3">
        <div class="grid grid-cols-4 gap-3 sm:gap-4 w-full">
          <div v-for="(val, unit) in countdown" :key="unit" class="bg-zinc-900/60 border border-zinc-800 p-3 sm:p-4 rounded-xl backdrop-blur-md relative overflow-hidden">
            <div class="absolute -top-1 -left-1 w-2 h-2 border-t border-l border-amber-500/40"></div>
            <div class="text-2xl sm:text-3xl font-black text-white tracking-wider tabular-nums">
              {{ formatNum(val) }}
            </div>
            <div class="text-[10px] text-zinc-500 tracking-widest mt-1 font-bold">
              {{ unitLabels[unit] }}
            </div>
          </div>
        </div>
        <p v-if="isOverdue" class="text-[11px] text-emerald-400 font-sans">
          已到达预计恢复时间，可点击下方按钮尝试重新连接。
        </p>
      </div>

      <!-- 维护时间窗口与进度条 -->
      <div v-if="formattedStartTime || formattedEndTime" class="w-full max-w-lg bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-4 text-left space-y-3 backdrop-blur-md">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
          <div v-if="formattedStartTime" class="flex items-center justify-between sm:justify-start sm:gap-2 bg-zinc-950/60 px-3 py-2 rounded-lg border border-zinc-800/60">
            <span class="text-zinc-500">维护开始</span>
            <span class="text-zinc-200 tabular-nums font-semibold">{{ formattedStartTime }}</span>
          </div>
          <div v-if="formattedEndTime" class="flex items-center justify-between sm:justify-start sm:gap-2 bg-zinc-950/60 px-3 py-2 rounded-lg border border-zinc-800/60">
            <span class="text-zinc-500">预计恢复</span>
            <span class="text-amber-400 tabular-nums font-semibold">{{ formattedEndTime }}</span>
          </div>
        </div>

        <div v-if="progressPercent !== null" class="space-y-1.5">
          <div class="flex items-center justify-between text-[10px] text-zinc-400">
            <span>预计维护进度</span>
            <span class="tabular-nums text-amber-400 font-bold">{{ progressPercent }}%</span>
          </div>
          <div class="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
                class="h-full bg-gradient-to-r from-amber-500 via-orange-400 to-emerald-400 rounded-full transition-all duration-700"
                :style="{ width: `${progressPercent}%` }"
            ></div>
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

      <div class="pt-1">
        <button
            @click="attemptReconnect"
            :disabled="reconnecting"
            class="px-6 py-2.5 bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 disabled:opacity-60 disabled:cursor-not-allowed text-zinc-950 text-xs font-bold rounded-xl shadow-lg shadow-orange-500/5 transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center space-x-2"
        >
          <svg v-if="reconnecting" class="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
          </svg>
          <span>{{ reconnecting ? '正在探测服务状态...' : '尝试重新连接' }}</span>
        </button>
      </div>

    </main>

    <footer class="relative z-10 max-w-7xl mx-auto px-6 w-full h-16 flex items-center justify-center border-t border-zinc-900/40 text-[11px] text-zinc-600 font-mono">
      <span>© {{ currentYear }} {{ siteName }} · 保留所有权利</span>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { $apiFetch } from '~/composables/useApi.js'
import { useSysConfigState } from '~/composables/blogConfig.js'
import { showToast } from '~/composables/useTost.js'

const sysConfig = useSysConfigState()
const event = useRequestEvent()
if (event && (!sysConfig.value?.configLoaded || sysConfig.value?.siteStatus !== '1')) {
  setResponseStatus(event, 503, 'Service Unavailable')
}

const siteName = computed(() => sysConfig.value?.siteName || "Fiee's Blog")
const currentYear = new Date().getFullYear()

useSeoMeta({
  title: () => `系统维护中 - ${siteName.value}`,
  robots: 'noindex, nofollow'
})

const parseTimeMs = (raw) => {
  if (raw === null || raw === undefined || raw === '') return 0
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0
  const str = String(raw).trim()
  if (!str) return 0
  if (/^\d+$/.test(str)) {
    const num = Number(str)
    return str.length <= 10 ? num * 1000 : num
  }
  const ts = new Date(str.replace(' ', 'T')).getTime()
  return Number.isNaN(ts) ? 0 : ts
}

const formatDisplayTime = (ms) => {
  if (!ms) return ''
  const d = new Date(ms)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const startMs = computed(() => parseTimeMs(sysConfig.value?.maintenanceStartTime))
const endMs = computed(() => parseTimeMs(sysConfig.value?.maintenanceEndTime))
const hasValidEndTime = computed(() => endMs.value > 0)
const formattedStartTime = computed(() => formatDisplayTime(startMs.value))
const formattedEndTime = computed(() => formatDisplayTime(endMs.value))

// 初始置 0 保证 SSR 与客户端首次水合输出完全一致，挂载后再启动实时时间戳
const nowMs = ref(0)
const reconnecting = ref(false)
let redirectTimer = null
let timer = null

const isOverdue = computed(() => nowMs.value > 0 && hasValidEndTime.value && nowMs.value >= endMs.value)

const progressPercent = computed(() => {
  if (!startMs.value || !endMs.value || endMs.value <= startMs.value) return null
  if (nowMs.value <= 0) return 0
  const ratio = (nowMs.value - startMs.value) / (endMs.value - startMs.value)
  return Math.min(100, Math.max(0, Math.round(ratio * 100)))
})

const countdown = computed(() => {
  const diff = nowMs.value > 0 ? Math.max(0, endMs.value - nowMs.value) : 0
  const oneDay = 24 * 60 * 60 * 1000
  const oneHour = 60 * 60 * 1000
  const oneMin = 60 * 1000
  return {
    days: Math.floor(diff / oneDay),
    hours: Math.floor((diff % oneDay) / oneHour),
    mins: Math.floor((diff % oneHour) / oneMin),
    secs: Math.floor((diff % oneMin) / 1000)
  }
})

const unitLabels = {
  days: '天',
  hours: '时',
  mins: '分',
  secs: '秒'
}

const formatNum = (num) => String(num).padStart(2, '0')

const attemptReconnect = async () => {
  if (reconnecting.value) return
  reconnecting.value = true
  try {
    const res = await $apiFetch('/api/v1/public/config/all')
    if (res && res.code === 200 && res.data) {
      sysConfig.value.configLoaded = true
      sysConfig.value.maintenanceStartTime = res.data.maintenanceStartTime ?? sysConfig.value.maintenanceStartTime
      sysConfig.value.maintenanceEndTime = res.data.maintenanceEndTime ?? sysConfig.value.maintenanceEndTime
      if (res.data.siteStatus === '1') {
        showToast('服务已恢复正常，正在返回首页...', 'success')
        sysConfig.value.siteStatus = '1'
        redirectTimer = setTimeout(() => navigateTo('/'), 300)
        return
      }
      showToast('探测完成：站点仍处于维护升级中，请稍后再试。', 'warning')
    } else {
      showToast('探测完成：站点仍处于维护升级中，请稍后再试。', 'warning')
    }
  } catch (err) {
    showToast('探测完成：核心服务暂不可达，请耐心等待。', 'error')
  } finally {
    reconnecting.value = false
  }
}

watch(endMs, () => {
  nowMs.value = Date.now()
})

onMounted(() => {
  nowMs.value = Date.now()
  timer = setInterval(() => {
    nowMs.value = Date.now()
  }, 1000)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  if (redirectTimer) clearTimeout(redirectTimer)
})
</script>

<style scoped>
.grid-layer {
  background-image: linear-gradient(rgba(245, 158, 11, 0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(245, 158, 11, 0.02) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(circle at center, black 30%, transparent 90%);
}
</style>
