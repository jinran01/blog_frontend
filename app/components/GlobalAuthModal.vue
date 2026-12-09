<template>
  <!-- 原生 fixed 强行置顶渲染 -->
  <div
      v-if="showAuthModal"
      class="global-auth-overlay"
      @click.self="showAuthModal = false"
  >
    <!-- 🎯 调整一：抹去 CSS 里死锁的纯白背景，升级为 Tailwind 响应式 bg-white dark:bg-zinc-900
         同时外框对齐 dark:border-zinc-800 并且对文字颜色执行动态自适应 -->
    <div class="global-auth-window animate-modal-pop bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-100 transition-colors duration-300">
      <!-- 极客氛围电子对角切线 -->
      <div class="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-purple-600"></div>
      <div class="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-purple-600"></div>

      <!-- 头部置顶大厅：下边框对齐 dark:border-zinc-800 -->
      <div class="flex justify-between items-center border-b border-slate-200 dark:border-zinc-800 pb-4 mb-6 font-mono select-none">
        <div class="flex items-center space-x-2.5">
          <span class="w-1.5 h-4 bg-purple-600 rounded-sm"></span>
          <!-- 🎯 调整二：洗掉写死的 text-slate-950，对齐全局 dark:text-zinc-100 -->
          <h3 class="text-sm font-black tracking-[0.15em] text-slate-900 dark:text-zinc-100 uppercase">
            {{ isLoginView ? '登录' : '注册' }}
          </h3>
        </div>
        <button
            @click="showAuthModal = false"
            class="text-sm text-slate-600 dark:text-zinc-400 hover:text-rose-600 transition-colors duration-200 cursor-pointer font-mono font-bold tracking-tight px-1"
        >
          [ × ]
        </button>
      </div>

      <!-- A 状态：登录视窗 -->
      <div v-if="isLoginView" class="space-y-5 font-mono text-xs">
        <div class="space-y-1.5">
          <!-- 🎯 调整三：标签文本夜间适配 dark:text-zinc-400 -->
          <label class="block text-[11px] font-bold text-slate-800 dark:text-zinc-400 tracking-[0.12em]">账户名 / 邮箱</label>
          <!-- 🎯 调整四：Input 输入卡槽全面加固，夜间自动凹陷为深色槽位 dark:bg-zinc-950 -->
          <input
              v-model="loginForm.username"
              type="text"
              placeholder="请输入用户名或已绑定邮箱..."
              @keyup.enter="handleLogin"
              class="w-full bg-slate-50 border border-slate-300 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-3 text-xs text-slate-900 dark:text-zinc-100 placeholder-slate-400 focus:outline-none focus:border-purple-600 dark:focus:border-purple-500 focus:bg-white dark:focus:bg-zinc-900 transition-all duration-300 font-sans shadow-inner"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-[11px] font-bold text-slate-800 dark:text-zinc-400 tracking-[0.12em]">登录密码</label>
          <input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入登录密码..."
              @keyup.enter="handleLogin"
              class="w-full bg-slate-50 border border-slate-300 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-3 text-xs text-slate-900 dark:text-zinc-100 placeholder-slate-400 focus:outline-none focus:border-purple-600 dark:focus:border-purple-500 focus:bg-white dark:focus:bg-zinc-900 transition-all duration-300 font-sans shadow-inner"
          />
        </div>

        <div class="pt-2">
          <button
              @click="handleLogin"
              :disabled="authLoading"
              class="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold tracking-widest transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 active:scale-[0.98] cursor-pointer shadow-md shadow-purple-500/20"
          >
            <span v-if="authLoading" class="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
            <span>立即登录</span>
          </button>
          <div class="mt-4 text-center text-[11px] text-slate-600 dark:text-zinc-400 font-sans tracking-wide" v-if="sysConfig.allowRegister==='1'">
            还没有账号？
            <button @click="isLoginView = false" class="text-purple-600 dark:text-purple-400 font-black hover:underline ml-1 cursor-pointer font-mono">[ 前往注册 ↗ ]</button>
          </div>
        </div>
      </div>

      <!-- B 状态：注册视窗 -->
      <div v-else class="space-y-5 font-mono text-xs">
        <div class="space-y-1.5">
          <label class="block text-[11px] font-bold text-slate-800 dark:text-zinc-400 tracking-[0.12em]">注册账户名</label>
          <input v-model="registerForm.username" type="text" placeholder="请输入新账户名..." class="w-full bg-slate-50 border border-slate-300 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-3 text-xs text-slate-900 dark:text-zinc-100 placeholder-slate-400 focus:outline-none focus:border-purple-600 dark:focus:border-purple-500 focus:bg-white dark:focus:bg-zinc-900 transition-all duration-300 font-sans shadow-inner" />
        </div>
        <div class="space-y-1.5">
          <label class="block text-[11px] font-bold text-slate-800 dark:text-zinc-400 tracking-[0.12em]">设置密码</label>
          <input v-model="registerForm.password" type="password" placeholder="请设置登录密码..." class="w-full bg-slate-50 border border-slate-300 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-3 text-xs text-slate-900 dark:text-zinc-100 placeholder-slate-400 focus:outline-none focus:border-purple-600 dark:focus:border-purple-500 focus:bg-white dark:focus:bg-zinc-900 transition-all duration-300 font-sans shadow-inner" />
        </div>
        <div class="space-y-1.5">
          <label class="block text-[11px] font-bold text-slate-800 dark:text-zinc-400 tracking-[0.12em]">确认密码</label>
          <input v-model="registerForm.confirmPassword" type="password" placeholder="请再次输入密码确认..." @keyup.enter="handleRegister" class="w-full bg-slate-50 border border-slate-300 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-3 text-xs text-slate-900 dark:text-zinc-100 placeholder-slate-400 focus:outline-none focus:border-purple-600 dark:focus:border-purple-500 focus:bg-white dark:focus:bg-zinc-900 transition-all duration-300 font-sans shadow-inner" />
        </div>

        <div class="pt-2">
          <button
              @click="handleRegister"
              :disabled="authLoading"
              class="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold tracking-widest transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 active:scale-[0.98] cursor-pointer shadow-md shadow-purple-500/20"
          >
            <span v-if="authLoading" class="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
            <span>注册新账户</span>
          </button>
          <div class="mt-4 text-center text-[11px] text-slate-600 dark:text-zinc-400 font-sans tracking-wide">
            已有授权账号？
            <button @click="isLoginView = true" class="text-indigo-600 dark:text-indigo-400 font-bold hover:underline ml-1 cursor-pointer font-mono">[ 返回登录 ← ]</button>
          </div>
        </div>
      </div>

      <!-- GitHub & QQ OAuth 三方联通舱 -->
      <!-- 🎯 调整五：上部分割线改为 dark:border-zinc-800 -->
      <div class="pt-4 mt-5 border-t border-slate-200 dark:border-zinc-800 text-center font-mono select-none space-y-2.5">
        <button
            @click="handleGitHubOAuth"
            :disabled="oauthLoading"
            class="w-full py-3 bg-slate-50 hover:bg-slate-100 dark:bg-zinc-950 dark:hover:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white rounded-xl transition-all duration-300 font-bold flex items-center justify-center gap-2.5 cursor-pointer shadow-sm text-xs active:scale-[0.98] disabled:opacity-50"
        >
          <img
              src="/github_login.png"
              alt="GitHub Login"
              class="w-5 h-5 object-contain flex-shrink-0 dark:invert transition-all duration-300"
          />
          <span class="tracking-wider font-sans">GitHub 快捷授权登录</span>
        </button>

        <button
            @click="handleQQOAuth"
            :disabled="oauthLoading"
            class="w-full py-2.5 bg-sky-500 hover:bg-sky-400 border border-sky-600 text-white rounded-xl transition-all duration-300 font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm text-xs active:scale-[0.98] disabled:opacity-50"
        >
          <img
              src="/qq_login.png"
              alt="QQ Login"
              class="w-5 h-5 object-contain flex-shrink-0 filter brightness-110"
          />
          <span class="tracking-wider font-sans text-white">QQ 快捷授权登录</span>
        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { $apiFetch } from "~/composables/useApi.js"
import { showToast } from "~/composables/useTost.js";
import { saveAuthRedirect, useIsLoginState, useUserInfoState } from "~/composables/userAuth.js";
import {useRuntimeConfig} from "#app";

const showAuthModal = useAuthModalState()
const isLoginView = useAuthViewState()
const sysConfig = useSysConfigState()

const isLoggedIn = useIsLoginState()
const userInfo = useUserInfoState()

const authLoading = ref(false)
const loginForm = ref({ username: '', password: '' })
const registerForm = ref({ username: '', password: '', confirmPassword: '' })

watch(showAuthModal, (visible) => {
  if (!visible) {
    loginForm.value = { username: '', password: '' }
    registerForm.value = { username: '', password: '', confirmPassword: '' }
  }
})

const handleLogin = async () => {
  if (!loginForm.value.username.trim() || !loginForm.value.password.trim()) {
    showToast('授权失败：账户或密钥凭证不得留空。','warning')
    return
  }
  authLoading.value = true
  try {
    const res = await $apiFetch(`/api/v1/sys/login`, {
      method: 'POST',
      body: loginForm.value
    })
    if (res && res.code === 200) {
      localStorage.setItem('blog_token', res.data.token)
      localStorage.setItem('blog_userInfo', JSON.stringify(res.data))
      isLoggedIn.value = true
      userInfo.value = res.data
      showAuthModal.value = false
      showToast('授权成功！全栈控制舱已激活。','success')
      loginForm.value.username=''
      loginForm.value.password=''
      emitLoginSuccessRefresh()
    } else {
      showToast('授权失败:'+ (res?.message || '未知错误'),'error')
    }
  } catch (err) {
    console.error('登录请求异常:', err)
    showToast('授权失败：网络异常或服务暂不可用，请稍后重试。', 'error')
  } finally {
    authLoading.value = false
  }
}

const handleRegister = async () => {
  if (!registerForm.value.username.trim() || !registerForm.value.password.trim()) {
    showToast('注册失败：新账户或访问密钥不得留空。','warning')
    return
  }
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    showToast('校验失败：两次键入的密码公钥不一致。','warning')
    return
  }
  authLoading.value = true
  try {
    const res = await $apiFetch(`/api/v1/sys/register`, {
      method: 'POST',
      body: {username: registerForm.value.username, password: registerForm.value.password}
    })
    if (res && res.code === 200) {
      loginForm.value.username = registerForm.value.username
      loginForm.value.password = ''
      registerForm.value = { username: '', password: '', confirmPassword: '' }
      isLoginView.value = true
      showToast("恭喜！账户注册成功！",'success')
    }else {
      showToast('注册失败：'+(res?.message || '未知错误'),'error')
    }
  } catch (err) {
    console.error('注册请求异常:', err)
    showToast('注册失败：网络异常或服务暂不可用，请稍后重试。', 'error')
  } finally {
    authLoading.value = false
  }
}
const config = useRuntimeConfig()
const oauthLoading = ref(false)

const fetchServerOAuthState = async () => {
  const res = await $apiFetch('/api/v1/public/auth/state', { method: 'GET' })
  if (res && res.code === 200) {
    const state = typeof res.data === 'string' ? res.data : (res.data?.state || '')
    if (state) return String(state).trim()
  }
  throw new Error(res?.message || '获取授权状态码失败，请稍后重试')
}

const handleGitHubOAuth = async () => {
  if (oauthLoading.value) return
  oauthLoading.value = true
  try {
    const state = encodeURIComponent(await fetchServerOAuthState())
    const clientId = config.public.githubId
    const redirectUri = encodeURIComponent(config.public.githubRedirectUri)
    saveAuthRedirect()
    window.location.href = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}`
  } catch (err) {
    console.error('GitHub 授权初始化失败:', err)
    showToast(err?.message || '获取授权状态失败，请稍后重试。', 'error')
  } finally {
    oauthLoading.value = false
  }
}

const handleQQOAuth = async () => {
  if (oauthLoading.value) return
  oauthLoading.value = true
  try {
    const state = encodeURIComponent(await fetchServerOAuthState())
    const appId = config.public.qqId
    const redirectUri = encodeURIComponent(config.public.qqRedirectUri)
    saveAuthRedirect()
    window.location.href = `https://graph.qq.com/oauth2.0/authorize?response_type=code&client_id=${appId}&redirect_uri=${redirectUri}&state=${state}`
  } catch (err) {
    console.error('QQ 授权初始化失败:', err)
    showToast(err?.message || '获取授权状态失败，请稍后重试。', 'error')
  } finally {
    oauthLoading.value = false
  }
}
</script>

<style scoped>
.global-auth-overlay {
  position: fixed !important;
  top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
  width: 100vw !important; height: 100vh !important;
  background-color: rgba(15, 23, 42, 0.6) !important;
  backdrop-filter: blur(12px) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  z-index: 999999 !important;
  display: flex !important; align-items: center !important; justify-content: center !important;
}

/* 🎯 调整六：粉碎原生写死的背景及边框垄断，允许上层 Tailwind 类名强力渗透 */
.global-auth-window {
  position: relative !important;
  width: 100% !important;
  max-width: 420px !important;
  padding: 2.2rem 2rem !important;
  border-radius: 1.25rem !important;
  box-shadow: 0 25px 60px -15px rgba(15, 23, 42, 0.3) !important;
}

.animate-modal-pop {
  animation: modalPop 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards !important;
}

@keyframes modalPop {
  from { opacity: 0; transform: scale(0.95) translateY(12px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
</style>
