<template>
  <div class="w-full min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center font-mono">
    <div class="space-y-4 text-center">
      <!-- 流体科技感 Loading 传感器线圈 -->
      <div class="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin mx-auto"></div>
      <p class="text-xs text-zinc-400 tracking-wider">
        📡 安全网关正在解算第三方 OAuth 2.0 授权凭证载波...
      </p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { $apiFetch } from "~/composables/useApi.js"

const route = useRoute()

onMounted(async () => {
  // 1. 从当前 URL 的 Query 参数中洗出临时授权码 code
  const code = route.query.code
  if (!code) {
    navigateTo('/')
    return
  }

  try {
    // 2. 抛给后端的 Sa-Token 认证中枢，换取真实的身份牌
    const res = await $apiFetch('/api/v1/public/auth/github', {
      method: 'POST',
      body: { code: code }
    })

    if (res && res.code === 200) {
      // Object.assign(res)
      console.log(res)
      // 3. 授权成功：将 Sa-Token 生成的特征令牌存入 localStorage[cite: 1, 2]
      // console.log(res.token)
      localStorage.setItem('blog_token', res.data.token)
      localStorage.setItem('blog_userInfo', JSON.stringify(res.data))

      // 4. 顺畅反航回首页大厅，前台控制舱瞬间复水激活！
      navigateTo('/')
    } else {
      alert('第三方授权登录失败：' + res.message)
      navigateTo('/')
    }
  } catch (err) {
    console.error(err)
    navigateTo('/')
  }
})
</script>