<template>
  <div class="min-h-screen bg-slate-50 dark:bg-[#030408] flex flex-col items-center justify-center font-mono p-4 select-none transition-colors duration-300">
    <div class="w-full max-w-md bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-8 shadow-xl shadow-slate-100 dark:shadow-black/40 relative overflow-hidden animate-matrix-fade">
      <div class="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-purple-500"></div>
      <div class="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-purple-500"></div>

      <div class="flex flex-col items-center text-center space-y-6">
        <div class="relative w-16 h-16 flex items-center justify-center">
          <template v-if="phase === 'loading'">
            <div class="absolute inset-0 rounded-full border-4 border-purple-100 dark:border-purple-950 animate-ping opacity-75"></div>
            <div class="absolute inset-0 rounded-full border-4 border-purple-500 border-t-transparent animate-spin"></div>
            <img src="/github_login.png" alt="GitHub" class="w-7 h-7 object-contain z-10 dark:invert" />
          </template>
          <div v-else-if="phase === 'success'" class="w-16 h-16 rounded-full bg-emerald-500/15 border-2 border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div v-else class="w-16 h-16 rounded-full bg-rose-500/15 border-2 border-rose-500/40 flex items-center justify-center text-rose-600 dark:text-rose-400">
            <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </div>

        <div class="space-y-2">
          <h1 class="text-sm font-black text-slate-900 dark:text-zinc-100 tracking-widest uppercase">
            {{ statusTitle }}
          </h1>
          <p class="text-[11px] text-slate-500 dark:text-zinc-400 max-w-[280px] leading-relaxed font-sans">
            {{ statusDesc }}
          </p>
        </div>

        <div class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-800 rounded-xl p-4 text-left space-y-1.5 text-[10px] text-slate-400 dark:text-zinc-500">
          <div>【登录方式】：GitHub 快捷授权登录</div>
          <div>【当前状态】：{{ authStatus }}</div>
          <div class="truncate">【凭证校验】：{{ currentCode ? '授权码已接收' : '等待授权回调...' }}</div>
        </div>

        <button
            v-if="phase === 'error'"
            @click="redirectNow"
            class="px-5 py-2 rounded-xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer"
        >
          立即返回
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from '#app'
import { $apiFetch } from "~/composables/useApi.js"
import { consumeAuthRedirect, emitLoginSuccessRefresh, useIsLoginState, useUserInfoState } from "~/composables/userAuth.js"

useSeoMeta({
  title: 'GitHub 授权登录',
  robots: 'noindex, nofollow'
})

const route = useRoute()
const router = useRouter()

const phase = ref('loading')
const statusTitle = ref('GitHub 授权登录中')
const statusDesc = ref('正在连接 GitHub 验证身份信息，请勿关闭或刷新页面...')
const authStatus = ref('初始化中')
const currentCode = ref('')
let redirectTimer = null

const redirectNow = () => {
  if (redirectTimer) {
    clearTimeout(redirectTimer)
    redirectTimer = null
  }
  router.push(consumeAuthRedirect('/'))
}

const scheduleRedirect = (delay) => {
  if (redirectTimer) clearTimeout(redirectTimer)
  redirectTimer = setTimeout(redirectNow, delay)
}

onMounted(async () => {
  // 1. 直接从 URL 的 Query 参数中取出 code 与 state，交由后端统一校验（兼容移动端跨容器跳转）
  const code = route.query.code
  const state = route.query.state

  if (!code || !state) {
    phase.value = 'error'
    statusTitle.value = '授权校验未通过'
    statusDesc.value = !code
      ? '未能获取到有效的授权凭证，本次登录请求已被拒绝。'
      : '缺少安全状态码参数，已自动阻断本次授权登录。'
    authStatus.value = !code ? '缺少授权码' : '缺少状态码'
    scheduleRedirect(3000)
    return
  }

  currentCode.value = String(code)
  authStatus.value = '正在换取登录凭证'
  statusTitle.value = '正在验证身份信息'

  try {
    // 2. 调用后端统一校验 state 并换取登录令牌与用户信息
    const res = await $apiFetch('/api/v1/public/auth/github', {
      method: 'POST',
      body: { code, state }
    })

    if (res && res.code === 200) {
      phase.value = 'success'
      authStatus.value = '登录成功，正在同步数据'
      statusTitle.value = '登录成功'
      statusDesc.value = '授权成功！正在同步您的账号信息，即将返回登录前页面...'

      localStorage.setItem('blog_token', res.data.token)
      localStorage.setItem('blog_userInfo', JSON.stringify(res.data))
      useUserInfoState().value = res.data
      useIsLoginState().value = true
      emitLoginSuccessRefresh()

      scheduleRedirect(1200)
    } else {
      throw new Error(res?.message || '后端网关拒绝了本次授权登录')
    }
  } catch (err) {
    console.error('🚨 GitHub 回调处理异常:', err)
    phase.value = 'error'
    authStatus.value = '登录连接异常'
    statusTitle.value = '授权登录失败'
    statusDesc.value = `登录校验失败：${err?.message || '服务器暂未响应，请稍后重试'}`
    scheduleRedirect(3500)
  }
})

onBeforeUnmount(() => {
  if (redirectTimer) clearTimeout(redirectTimer)
})
</script>

<style scoped>
.animate-matrix-fade {
  animation: matrixFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes matrixFade {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
