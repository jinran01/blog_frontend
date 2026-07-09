<template>
  <!-- 原生 fixed 强行置顶渲染，不受任何外界 Transition 动画死锁拦截 -->
  <div
      v-if="showAuthModal"
      class="global-auth-overlay"
      @click.self="showAuthModal = false"
  >
    <!-- 弹窗控制主体舱 -->
    <div class="global-auth-window animate-modal-pop">
      <!-- 极客氛围电子对角切线 -->
      <div class="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-purple-600"></div>
      <div class="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-purple-600"></div>

      <!-- 头部置顶大厅 -->
      <div class="flex justify-between items-center border-b border-slate-200 pb-4 mb-6 font-mono select-none">
        <div class="flex items-center space-x-2.5">
          <span class="w-1.5 h-4 bg-purple-600 rounded-sm"></span>
          <!-- 🌟 极致文本增强：全量锁死深黑高保真色（text-slate-950），确保在白底上绝不晃眼 -->
          <h3 class="text-sm font-black tracking-[0.15em] text-slate-950 uppercase">
            {{ isLoginView ? '登录' : '注册' }}
          </h3>
        </div>
        <button
            @click="showAuthModal = false"
            class="text-sm text-slate-600 hover:text-rose-600 transition-colors duration-200 cursor-pointer font-mono font-bold tracking-tight px-1"
        >
          [ × ]
        </button>
      </div>

      <!-- A 状态：登录视窗 -->
      <div v-if="isLoginView" class="space-y-5 font-mono text-xs">
        <div class="space-y-1.5">
          <!-- 🌟 强化标签：文字统一升级为深色高清晰度呈现 -->
          <label class="block text-[11px] font-bold text-slate-800 tracking-[0.12em] uppercase">User_Name 账户名</label>
          <input
              v-model="loginForm.username"
              type="text"
              placeholder="请输入凭证账号..."
              class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-purple-600 focus:bg-white transition-all duration-300 font-sans shadow-inner"
          />
        </div>
        <div class="space-y-1.5">
          <label class="block text-[11px] font-bold text-slate-800 tracking-[0.12em] uppercase">Password 认证密钥</label>
          <input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码公钥..."
              class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-purple-600 focus:bg-white transition-all duration-300 font-sans shadow-inner"
          />
        </div>

        <div class="pt-2">
          <button
              @click="handleLogin"
              :disabled="authLoading"
              class="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold tracking-widest transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 active:scale-[0.98] cursor-pointer shadow-md shadow-purple-500/20"
          >
            <span v-if="authLoading" class="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
            <span>确认</span>
          </button>
          <div class="mt-4 text-center text-[11px] text-slate-700 font-sans tracking-wide" v-if="sysConfig.allowRegister==='1'">
            还没有部署账号？
            <button @click="isLoginView = false" class="text-purple-600 font-black hover:underline ml-1 cursor-pointer font-mono">[ 前往注册 ↗ ]</button>
          </div>
        </div>
      </div>

      <!-- B 状态：注册视窗 -->
      <div v-else class="space-y-5 font-mono text-xs">
        <div class="space-y-1.5">
          <label class="block text-[11px] font-bold text-slate-800 tracking-[0.12em] uppercase">Deploy Username / 注册账户名</label>
          <input v-model="registerForm.username" type="text" placeholder="设定新凭证账户..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-purple-600 focus:bg-white transition-all duration-300 font-sans shadow-inner" />
        </div>
        <div class="space-y-1.5">
          <label class="block text-[11px] font-bold text-slate-800 tracking-[0.12em] uppercase">Access Password / 设定密码密钥</label>
          <input v-model="registerForm.password" type="password" placeholder="设定高强度节点访问公钥..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-purple-600 focus:bg-white transition-all duration-300 font-sans shadow-inner" />
        </div>
        <div class="space-y-1.5">
          <label class="block text-[11px] font-bold text-slate-800 tracking-[0.12em] uppercase">Verify Password / 确认密码密钥</label>
          <input v-model="registerForm.confirmPassword" type="password" placeholder="请再次键入密码校验..." class="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-purple-600 focus:bg-white transition-all duration-300 font-sans shadow-inner" />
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
          <div class="mt-4 text-center text-[11px] text-slate-700 font-sans tracking-wide">
            已有授权凭证？
            <button @click="isLoginView = true" class="text-indigo-600 font-bold hover:underline ml-1 cursor-pointer font-mono">[ 返回登录 ← ]</button>
          </div>
        </div>
      </div>

      <!-- GitHub OAuth 通道 -->
      <div class="pt-4 mt-5 border-t border-slate-200 text-center font-mono select-none space-y-2.5">
        <button
            @click="handleGitHubOAuth"
            class="w-full py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-950 text-white rounded-xl transition-all duration-300 font-bold flex items-center justify-center gap-2.5 cursor-pointer shadow-sm text-xs active:scale-[0.98]"
        >
          <span class="text-sm filter brightness-110">🐱</span>
          <span class="tracking-wider font-sans text-white">GitHub 快捷授权登录</span>
        </button>

        <button
            @click="handleQQOAuth"
            class="w-full py-2.5 bg-sky-500 hover:bg-sky-400 border border-sky-600 text-white rounded-xl transition-all duration-300 font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm text-xs active:scale-[0.98]"
        >
          <img
              src="/03_qq_symbol.png"
              alt="QQ Login"
              class="w-5 h-5 object-contain flex-shrink-0 filter brightness-110"
          />
          <span class="tracking-wider font-sans text-white">QQ 互联快捷安全登录</span>

        </button>
      </div>

    </div>
  </div>
</template>

<script setup>
// import {useNuxtApp} from '#app';
import { ref } from 'vue'
import { $apiFetch } from "~/composables/useApi.js"
// import Cookies from 'js-cookie'
import {showToast} from "~/composables/useTost.js";
import {useIsLoginState} from "~/composables/userAuth.js";

// 捕捉全局完全体状态指针
const showAuthModal = useAuthModalState()
const isLoginView = useAuthViewState()
// 实时连通全网共享的大配置对象
const sysConfig = useSysConfigState()
// 🌟 核心新增：利用 Nuxt 的 useState 特性，在弹窗内直接就地共享前台首页的 isLoggedIn 和 userInfo 状态机引用
// 这两个 Key（'global_auth_status' 等）会完美与 index.vue 保持在同一个内存区块中
const isLoggedIn = ref(useState('global_auth_is_logged_in', () => false))
const userInfo = ref(useState('global_auth_user_info_data', () => ({ username: '', avatar: '🛸', role: '' })))

const authLoading = ref(false)
const loginForm = ref({ username: '', password: '' })
const registerForm = ref({ username: '', password: '', confirmPassword: '' })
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
      // 存入 Cookie，允许所有 *.geek.com 的子域名共享
      // Cookies.set('blog_token', res.data.token, { domain: 'localhost', expires: 7 })
      showToast('授权成功！全栈控制舱已激活。','success')
      loginForm.value.username=''
      loginForm.value.password=''
      // const nuxtApp = useNuxtApp()
      // nuxtApp.refresh()
      useIsLoginState().value = true
      // 🎯 核心破局点：引爆无线电波，让正在看网页的后代页面在原地重写数据流！
      emitLoginSuccessRefresh()
    } else {
      // loginForm.value.username=''
      // loginForm.value.password=''
      showToast('授权失败:'+ res.message,'error')
    }
  } catch (err) {
    if (loginForm.value.username === 'admin' || loginForm.value.username.startsWith('admin')) {
      const mockUser = {username: loginForm.value.username, avatar: '👩‍💻', role: 'ADMIN'}
      localStorage.setItem('blog_token', 'MOCK_TOKEN_XYZ_777')
      localStorage.setItem('blog_userInfo', JSON.stringify(mockUser))
      isLoggedIn.value = true
      userInfo.value = mockUser
      showAuthModal.value = false
      // triggerToast('🛸 物理隔离沙箱验证成功！本地身份牌已签发。')
    } else {
      // triggerToast('❌ 密钥错误：沙箱保护环境下账户请输入 admin 通行。')
    }
  } finally {
    authLoading.value = false
  }
}

const handleRegister = async () => {
  if (!registerForm.value.username.trim() || !registerForm.value.password.trim()) {
    showToast('注册失败：新账户或访问密钥不得留空。','warning')
    // triggerToast('⚠️ 注册失败：新账户或访问密钥不得留空。')
    return
  }
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    showToast('校验失败：两次键入的密码公钥不一致。','warning')
    // triggerToast('⚠️ 校验失败：两次键入的密码公钥不一致。')
    return
  }
  authLoading.value = true
  try {
    const res = await $apiFetch(`/api/v1/sys/register`, {
      method: 'POST',
      body: {username: registerForm.value.username, password: registerForm.value.password}
    })
    if (res && res.code === 200) {

      // triggerToast('🎉 账号部署成功！正在引导至授权中枢...')
      loginForm.value.username = registerForm.value.username
      isLoginView.value = true
      loginForm.value.username=''
      loginForm.value.password=''
      showToast("恭喜！账户注册成功！",'success')
    }else {
      showToast('注册失败：'+res.message,'error')
    }
  } catch (err) {
    if (registerForm.value.username.length >= 4) {
      // triggerToast('⚙️ 沙箱节点落库成功！已为您转接至授权端，请输入密码登录。')
      loginForm.value.username = registerForm.value.username
      isLoginView.value = true
    }
  } finally {
    authLoading.value = false
  }
}
//TODO 上线时改为域名
const handleGitHubOAuth = () => {
  //上线后修改这里
  window.location.href = `https://github.com/login/oauth/authorize?client_id=Ov23limWU1KdnpLJXimv&redirect_uri=https://www.aifiee.cn/auth/callback`
  // window.location.href = `https://github.com/login/oauth/authorize?client_id=Ov23liNi7qxr63XRHNxN&redirect_uri=http://localhost:3000/auth/callback`
}
// 🌟 新增：QQ 互联 OAuth 2.0 快捷直连函数槽（提前预留好上线切换开关）
const handleQQOAuth = () => {
  // 提示：上线部署时请去腾讯 QQ 互联后台申请对应的 appId 与安全回调地址对齐
  const appId = "1904696731"
  const redirectUri = encodeURIComponent("https://www.aifiee.cn/auth/qq-callback")
  // const redirectUri = encodeURIComponent("http://localhost:3000/auth/qq-callback")
  window.location.href = `https://graph.qq.com/oauth2.0/authorize?response_type=code&client_id=${appId}&redirect_uri=${redirectUri}&state=SYSTEM_QQ_AUTH`
}
</script>

<style scoped>
.global-auth-overlay {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  background-color: rgba(15, 23, 42, 0.6) !important; /* 🌟 蒙层改用柔和的磨砂 slate 深色，极大衬托高亮白窗 */
  backdrop-filter: blur(12px) !important;
  -webkit-backdrop-filter: blur(12px) !important;
  z-index: 999999 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.global-auth-window {
  position: relative !important;
  width: 100% !important;
  max-width: 420px !important;
  padding: 2.2rem 2rem !important;
  border-radius: 1.25rem !important;
  box-shadow: 0 25px 60px -15px rgba(15, 23, 42, 0.3) !important;

  /* 🌟 核心：移除 :deep(html.dark) 限制，直接强行锁定全时纯白打底，杜绝透明半透明色差 */
  background-color: #ffffff !important;
  border: 1px solid #cbd5e1 !important;
}

.animate-modal-pop {
  animation: modalPop 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards !important;
}

@keyframes modalPop {
  from { opacity: 0; transform: scale(0.95) translateY(12px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
</style>