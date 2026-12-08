<template>
  <div class="w-full min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center font-mono">
    <div class="space-y-4 text-center">
      <!-- 流体科技感 Loading 传感器线圈 -->
      <div class="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin mx-auto"></div>
      <p class="text-xs text-zinc-400 tracking-wider">
        📡 正在验证第三方授权登录凭证，请稍候...
      </p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { $apiFetch } from "~/composables/useApi.js"
import { consumeAuthRedirect, emitLoginSuccessRefresh, useIsLoginState, useUserInfoState } from "~/composables/userAuth.js"

const route = useRoute()

onMounted(async () => {
  // 1. 从当前 URL 的 Query 参数中洗出临时授权码 code 与防 CSRF state
  const code = route.query.code
  const state = route.query.state
  const expectedState = sessionStorage.getItem('oauth_state_github')
  sessionStorage.removeItem('oauth_state_github')
  if (!code || !expectedState || state !== expectedState) {
    navigateTo(consumeAuthRedirect('/'))
    return
  }

  try {
    // 2. 抛给后端的 Sa-Token 认证中枢，换取真实的身份牌
    const res = await $apiFetch('/api/v1/public/auth/github', {
      method: 'POST',
      body: { code: code }
    })

    if (res && res.code === 200) {
      // 3. 授权成功：将 Sa-Token 生成的特征令牌存入 localStorage[cite: 1, 2]
      // console.log(res.token)
      localStorage.setItem('blog_token', res.data.token)
      localStorage.setItem('blog_userInfo', JSON.stringify(res.data))
      useUserInfoState().value = res.data
      useIsLoginState().value = true
      emitLoginSuccessRefresh()

      // 4. 顺畅反航回登录前页面，前台控制舱瞬间复水激活！
      navigateTo(consumeAuthRedirect('/'))
    } else {
      navigateTo(consumeAuthRedirect('/'))
    }
  } catch (err) {
    console.error(err)
    navigateTo(consumeAuthRedirect('/'))
  }
})
</script>
