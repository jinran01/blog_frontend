<template>
  <div class="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-mono p-4 select-none">
    <div class="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-xl shadow-slate-100 relative overflow-hidden animate-matrix-fade">
      <div class="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-sky-500"></div>
      <div class="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-sky-500"></div>

      <div class="flex flex-col items-center text-center space-y-6">
        <div class="relative w-16 h-16 flex items-center justify-center">
          <div class="absolute inset-0 rounded-full border-4 border-sky-100 animate-ping opacity-75"></div>
          <div class="absolute inset-0 rounded-full border-4 border-sky-500 border-t-transparent animate-spin"></div>
          <span class="text-2xl z-10">📡</span>
        </div>

        <div class="space-y-2">
          <h2 class="text-sm font-black text-slate-900 tracking-widest uppercase">
            {{ statusTitle }}
          </h2>
          <p class="text-[11px] text-slate-500 max-w-[280px] leading-relaxed font-sans">
            {{ statusDesc }}
          </p>
        </div>

        <div class="w-full bg-slate-50 border border-slate-100 rounded-xl p-4 text-left space-y-1.5 text-[10px] text-slate-400">
          <div>【登录方式】：QQ 互联授权登录</div>
          <div>【当前状态】：{{ authStatus }}</div>
          <div class="truncate">【凭证校验】：{{ currentCode ? '授权码已接收，正在校验...' : '等待授权回调...' }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from '#app'
import { $apiFetch } from "~/composables/useApi.js"
import { consumeAuthRedirect, useIsLoginState, useUserInfoState, emitLoginSuccessRefresh } from "~/composables/userAuth.js"

// 路由网关指针
const route = useRoute()
const router = useRouter()

// 响应式状态机
const statusTitle = ref('QQ 授权登录中')
const statusDesc = ref('正在连接 QQ 互联验证身份信息，请勿关闭或刷新页面...')
const authStatus = ref('初始化中')
const currentCode = ref('')
let redirectTimer = null

const scheduleRedirect = (delay) => {
  if (redirectTimer) clearTimeout(redirectTimer)
  redirectTimer = setTimeout(() => {
    router.push(consumeAuthRedirect('/'))
  }, delay)
}

onMounted(async () => {
  // 1. 直接从 URL 取出 authorization code 与 state，交由后端统一校验（兼容移动端 QQ 跳转）
  const code = route.query.code
  const state = route.query.state

  if (!code || !state) {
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
    // 2. ⚡ 轰击后端 Spring Boot 换码接口（根据你后端的实际 RESTful 路径对齐）
    const res = await $apiFetch('/api/v1/public/auth/qq', {
      method: 'POST',
      body: {
        code: code,
        state: state
      }
    })

    if (res && res.code === 200) {
      authStatus.value = '登录成功，正在同步数据'
      statusTitle.value = '登录成功'
      statusDesc.value = '授权成功！正在同步您的账号信息，即将返回登录前页面...'

      // 3. 落地落库：写入 localStorage，复水保持登录态
      localStorage.setItem('blog_token', res.data.token)
      localStorage.setItem('blog_userInfo', JSON.stringify(res.data))

      // 4. 激活全局 Sa-Token 响应式登录锁与用户信息
      useUserInfoState().value = res.data
      useIsLoginState().value = true

      // 5. 🎯 核心一键开火：轰击无线电，让首页无刷新静默拉取最新的有权数据流！
      emitLoginSuccessRefresh()

      // 6. 丝滑重定向回登录前页面
      scheduleRedirect(1200)
    } else {
      throw new Error(res?.message || '后端网关拒绝了本次握手')
    }
  } catch (err) {
    console.error("🚨 QQ回调中枢崩溃:", err)
    authStatus.value = '登录连接异常'
    statusTitle.value = '授权登录失败'
    statusDesc.value = `登录校验失败：${err?.message || '服务器暂未响应，请稍后重试'}`

    // 失败降级回弹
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
