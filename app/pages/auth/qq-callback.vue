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
          <div>[ GATEWAY ] : QQ_CONNECT_OAUTH_2.0</div>
          <div>[ STATUS  ] : {{ authStatus }}</div>
          <div class="truncate">[ ROUTER  ] : {{ currentCode ? `CODE_VERIFIED // ${currentCode}` : 'WAITING_CARRIER...' }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from '#app'
import { $apiFetch } from "~/composables/useApi.js"
import { consumeAuthRedirect, useIsLoginState, emitLoginSuccessRefresh } from "~/composables/userAuth.js"

// 路由网关指针
const route = useRoute()
const router = useRouter()

// 响应式状态机
const statusTitle = ref('QQ Auth // 载波握手中')
const statusDesc = ref('正在对齐腾讯 QQ 互联安全认证矩阵，请勿关闭或刷新控制舱...')
const authStatus = ref('INITIALIZING')
const currentCode = ref('')

onMounted(async () => {
  // 1. 从 URL 极其精准地扒出 QQ 携带回来的 authorization code 密钥并校验防 CSRF state
  const code = route.query.code
  const state = route.query.state
  const expectedState = sessionStorage.getItem('oauth_state_qq')
  sessionStorage.removeItem('oauth_state_qq')

  if (!code || (expectedState && state !== expectedState)) {
    statusTitle.value = 'Auth Fault // 校验阻断'
    statusDesc.value = !code
      ? '未能从当前信道中解算出有效的 OAuth 换码凭证，授权请求已被网关拒绝。'
      : '安全状态码校验不匹配（疑似跨站请求），已自动阻断本次授权。'
    authStatus.value = !code ? 'ERROR_NO_CODE' : 'ERROR_STATE_MISMATCH'

    // 3秒后安全降级回弹至登录前页面
    setTimeout(() => router.push(consumeAuthRedirect('/')), 3000)
    return
  }

  currentCode.value = code
  authStatus.value = 'PROCESSING_TOKEN'
  statusTitle.value = 'Exchange Shard // 凭证换取中'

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
      authStatus.value = 'AUTH_SUCCESS_SYNCING'
      statusTitle.value = 'Sync Matrix // 数据同步'
      statusDesc.value = '授权成功！正在装填全栈本地资产，即将为您重定向至登录前页面...'

      // 3. 落地落库：写入 localStorage，复水保持登录态
      localStorage.setItem('blog_token', res.data.token)
      localStorage.setItem('blog_userInfo', JSON.stringify(res.data))

      // 4. 激活全局 Sa-Token 响应式登录锁
      useIsLoginState().value = true

      // 5. 🎯 核心一键开火：轰击无线电，让首页无刷新静默拉取最新的有权数据流！
      emitLoginSuccessRefresh()

      // 6. 丝滑重定向回登录前页面
      setTimeout(() => {
        router.push(consumeAuthRedirect('/'))
      }, 1200)
    } else {
      throw new Error(res.message || '后端网关拒绝了本次握手')
    }
  } catch (err) {
    console.error("🚨 QQ回调中枢崩溃:", err)
    authStatus.value = 'X_CONNECTION_RESET'
    statusTitle.value = 'Auth Failed // 认证击穿'
    statusDesc.value = `换码通道猝死：${err.message || '远端服务器单方面断开套接字'}`

    // 失败降级回弹
    setTimeout(() => router.push(consumeAuthRedirect('/')), 3500)
  }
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
