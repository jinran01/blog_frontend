<template>
  <div class="relative min-h-screen w-full overflow-hidden bg-zinc-950 text-zinc-100 font-mono select-none bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px]">

    <div class="absolute inset-0 z-0 select-none pointer-events-none">
      <img
          src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1920"
          class="w-full h-full object-cover brightness-[0.25] transition-all duration-700"
          alt="Space Nebula"
      />
      <div class="absolute inset-0 bg-gradient-to-b from-zinc-950/20 via-transparent to-zinc-950"></div>
    </div>

    <div class="absolute inset-0 z-10 pointer-events-none overflow-hidden pt-20 pb-40">
      <div
          v-for="b in activeBarrages"
          :key="b.id"
      class="absolute left-0 whitespace-nowrap px-4 py-2 rounded-full border backdrop-blur-md flex items-center space-x-2 shadow-lg text-xs min-w-0 max-w-[280px] sm:max-w-[400px] pointer-events-auto will-change-transform transition-[background-color,border-color] duration-200"
      :class="{ 'z-50 cursor-pointer border-cyan-400/60 shadow-cyan-500/10': b.isHovered }"

      @mouseenter="b.isHovered = true"
      @mouseleave="b.isHovered = false"

      :style="{
      top: `${b.top}px`,
      transform: `translate3d(${b.left}px, 0, 0)${b.isHovered ? ' scale(1.05)' : ''}`,
      borderColor: b.isMe ? '#06b6d4' : (b.isHovered ? '#22d3ee' : 'rgba(255,255,255,0.08)'),
      backgroundColor: b.isMe ? 'rgba(6, 182, 212, 0.15)' : (b.isHovered ? 'rgba(30, 41, 59, 0.8)' : 'rgba(10, 10, 12, 0.45)'),
      boxShadow: b.isMe ? '0 0 12px rgba(6, 182, 212, 0.2)' : 'none'
      }"
      >
        <img
            v-if="b.avatar && (b.avatar.startsWith('http') || b.avatar.includes('/') || b.avatar.endsWith('.png') || b.avatar.endsWith('.jpg'))"
            :src="b.avatar.startsWith('http') ? b.avatar : `${ossHost}/${b.avatar}`"
            class="w-4 h-4 rounded-full object-cover border border-cyan-500/20 flex-shrink-0"
            alt=""
        />
        <span v-else class="text-sm flex-shrink-0">{{ b.avatar || '🛸' }}</span>

        <span
            class="font-bold text-cyan-400 truncate break-all max-w-[60px] sm:max-w-[90px] flex-shrink-0"
            :class="{'text-blue-400': !b.isMe}"
            :title="b.author"
        >
          {{ b.author }}
        </span>

        <span class="text-zinc-500 dark:text-zinc-600 flex-shrink-0 -ml-1">:</span>
        <span class="text-zinc-100 font-sans truncate break-all">{{ b.content }}</span>
      </div>
    </div>

    <!-- 🎯 调整一：原地平替原本 50 行硬编码顶栏段落
         因为弹幕舱本身就是纯黑太空主题，我们把 :is-scrolled 传为 false 激活背景透明效果 -->
    <AppHeader
        v-model:dark="isDark"
        :is-scrolled="false"
        :is-logged-in="isLoggedIn"
        :user-info="userInfo"
        active-category="none"
        :site-name="configStoreName"
        :site-logo="configStoreLogo"
        :get-absolute-url="(path) => (path?.startsWith('http') ? path : `${ossHost}/${path}`)"
        :handle-logout="handleLogout"
        :open-user-profile-modal="openUserProfileModal"
    />

    <div class="absolute bottom-4 sm:bottom-12 left-0 right-0 z-30 px-3 sm:px-4 flex justify-center">
      <div class="w-full max-w-2xl bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-3 rounded-xl sm:rounded-2xl shadow-2xl relative transition-all hover:border-white/15">
        <div class="absolute -top-0.5 -left-0.5 w-2 h-2 border-t border-l border-cyan-500"></div>
        <div class="absolute -bottom-0.5 -right-0.5 w-2 h-2 border-b border-r border-cyan-500"></div>

        <div v-if="!isLoggedIn" class="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-2 sm:px-3 py-1.5 text-xs">
          <span class="text-zinc-400 tracking-wide flex items-start sm:items-center gap-1.5 leading-relaxed">
            <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            🔒 核心发射端处于锁定态，广播信号需要全栈身份鉴权
          </span>
          <button
              @click="openGlobalAuth(true)"
              class="w-full sm:w-auto px-3 py-2 sm:py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all font-mono text-[11px] cursor-pointer"
          >
            [ 原地授权登录 ]
          </button>
        </div>

        <div v-else class="w-full flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
          <div class="w-full sm:w-auto flex items-center space-x-2.5 px-2.5 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-[11px] text-cyan-400 sm:max-w-[150px] truncate">
            <div class="w-5 h-5 rounded-full overflow-hidden border border-cyan-500/30 bg-zinc-950 flex-shrink-0 flex items-center justify-center">
              <img
                  v-if="userInfo.avatar && (userInfo.avatar.startsWith('http') || !userInfo.avatar.includes('分'))"
                  :src="userInfo.avatar.startsWith('http') ? userInfo.avatar : `${ossHost}/${userInfo.avatar}`"
                  class="w-full h-full object-cover"
                  alt="Avatar"/>
              <span v-else class="text-[10px]">🛸</span>
            </div>
            <span class="font-bold truncate">{{ userInfo.nickname }}</span>
          </div>

          <input
              v-model="barrageContent"
              type="text"
              @keyup.enter="launchBarrage"
              placeholder="说点什么，按回车或点右侧火箭广播发射..."
              class="w-full sm:min-w-0 sm:flex-1 bg-zinc-950/60 border border-white/5 rounded-xl px-3 sm:px-4 py-2.5 sm:py-2 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500/50 transition-colors"
          />

          <button
              @click="launchBarrage"
              :disabled="submitting"
              class="w-full sm:w-auto sm:flex-shrink-0 justify-center px-4 py-2.5 sm:py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 flex items-center space-x-1 cursor-pointer"
          >
            <span>{{ submitting ? '..' : '🚀 发射' }}</span>
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import {ref, onMounted, onBeforeUnmount, computed, watch} from 'vue'
import { useApiFetch, $apiFetch} from '~/composables/useApi.js'
import {openGlobalAuth, syncAuthWithStorage, useIsLoginState} from "~/composables/userAuth.js"
import {showToast} from "~/composables/useTost.js";

const isLoggedIn = computed(()=> useIsLoginState().value)
const userInfo = useState('global_auth_user_info_data', () => ({ nickname: '', avatar: '🛸'}))

const ossHost = ref('https://aifiee-blog.oss-cn-beijing.aliyuncs.com')
const submitting = ref(false)
const barrageContent = ref('')

const isDark = ref(false) // 弹幕页面强制常驻深色心跳状态
const sysConfig = useSysConfigState()

useSeoMeta({
  title: () => `留言板 - ${sysConfig.value.siteName || "Fiee's Blog"}`,
  description: () => `在 ${sysConfig.value.siteName || "Fiee's Blog"} 弹幕留言板留下你的足迹与想法。`
})

// 防止配置尚未就绪时的安全计算属性兜底
const configStoreName = computed(() => sysConfig.value?.siteName || "Fiee's Blog")
const configStoreLogo = computed(() => sysConfig.value?.siteLogo || "")

const activeBarrages = ref([])
const serverMessages = ref([])

// 1. 在 script setup 的任意响应式变量定义区域插入：
// const hoveredId = ref(null)

// 🎯 调整五：暗黑中枢合拢！注入全局拦截，保持皮肤完全在同一个线圈频段
watch(isDark, (newVal) => {
  if (typeof window !== 'undefined') {
    if (newVal) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('blog_theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('blog_theme', 'light')
    }
  }
})
const checkAuthStatus = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('blog_token')
    const user = localStorage.getItem('blog_userInfo')
    if (token && user) {
      userInfo.value = JSON.parse(user)
    }
  }
  // 🎯 调整六：水合追溯缓存，确保归档页在首屏展现时皮肤状态不出戏
  const savedTheme = localStorage.getItem('blog_theme')
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    isDark.value = true
    document.documentElement.classList.add('dark')
  }
}

const allowRegister = ref('1')
const siteStatus = ref('')

const loadSystemConfig = async () => {
  try {
    const configRes = await $apiFetch('/api/v1/public/config/all')
    localStorage.setItem("config", JSON.stringify(configRes.data))
    if (configRes && configRes.code === 200 && configRes.data) {
      if (configRes.data.allowRegister) allowRegister.value = configRes.data.allowRegister
      if (configRes.data.siteStatus) siteStatus.value = configRes.data.siteStatus
    }
  } catch (e) {
    console.log(e.message)
  }
}

const fetchServerMessages = async () => {
  try {
    const res  = await $apiFetch('/api/v1/public/message/list')
    if (res && res.code === 200 && res.data) {
      serverMessages.value = res.data
    } else {
      showToast(res.message, 'error')
    }
  } catch (err) {
    serverMessages.value = [
      { id: 1, nickname: 'Fiee', content: '欢迎来到全息控制舱！Nuxt 4 极客体验全开中。', avatar: '👩‍💻' },
      { id: 2, nickname: 'Cyber_Agent', content: '全站 CDN 加速加持，弹幕流动毫无卡顿！', avatar: '🤖' }
    ]
  }
}

const handleLogout = () => {
  localStorage.removeItem('blog_token')
  localStorage.removeItem('blog_userInfo')
  useIsLoginState().value = false
  userInfo.value = { nickname: '', avatar: '🛸' }
  showToast('🔒 选线已安全切断，全栈凭证已卸载。')
}



// ---------------------------------------------
// 弹幕动力学核心引擎
// ---------------------------------------------
let animationId = null
let lastFrameTime = 0
let lastMessageTime = 0
const TRACK_COUNT = 10
const TRACK_HEIGHT = 45

const createBarrageInstance = (author, content, avatar, isMe = false) => {
  if (typeof window === 'undefined') return
  const randomTrack = Math.floor(Math.random() * TRACK_COUNT)
  const topPosition = 90 + (randomTrack * TRACK_HEIGHT)
  const startLeft = window.innerWidth + 50

  activeBarrages.value.push({
    id: Date.now() + Math.random(),
    author,
    content,
    avatar,
    top: topPosition,
    left: startLeft,
    speed: 1.4 + Math.random() * 1.6,
    isMe,
    // 🎯 核心追加：初始化悬停暗号
    isHovered: false
  })
}

const runBarrageEngineLoop = (timestamp) => {
  const now = Date.now()
  // 按 60fps 基准归一化帧间隔，确保 60Hz/120Hz/144Hz 显示器弹幕速度一致
  const deltaFactor = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 16.667, 3) : 1
  lastFrameTime = timestamp

  let hasExpired = false
  for (let i = 0; i < activeBarrages.value.length; i++) {
    const b = activeBarrages.value[i]
    if (!b.isHovered) {
      b.left -= b.speed * deltaFactor
    }
    if (b.left <= -500) {
      hasExpired = true
    }
  }

  // 仅当有弹幕离开视口时才过滤数组，避免每帧重建数组触发多余响应式开销
  if (hasExpired) {
    activeBarrages.value = activeBarrages.value.filter(b => b.left > -500)
  }

  if (activeBarrages.value.length < 6 && now - lastMessageTime > 1800 && serverMessages.value.length > 0) {
    const randomIndex = Math.floor(Math.random() * serverMessages.value.length)
    const item = serverMessages.value[randomIndex]
    createBarrageInstance(item.nickname, item.content, item.avatar, item.nickname === userInfo.value.nickname)
    lastMessageTime = now
  }
  animationId = requestAnimationFrame(runBarrageEngineLoop)
}

const launchBarrage = async () => {
  if (!isLoggedIn.value) {
    showToast('🔒 拒绝访问：检测到尚未取得认证令牌，禁止发射。')
    return
  }
  if (!barrageContent.value.trim()) {
    showToast('⚠️ 发射失败：不能发送空白载波信号。')
    return
  }

  submitting.value = true
  try {
    const res = await $apiFetch('/api/v1/message/launch', {
      method: 'POST',
      body: { content: barrageContent.value.trim() }
    })

    if (res && res.code === 200) {
      createBarrageInstance(userInfo.value.nickname, barrageContent.value.trim(), userInfo.value.avatar, true)
      showToast('🚀 广播部署完毕！已成功注入主全息屏幕。')
      barrageContent.value = ''
      await fetchServerMessages()
    } else {
      showToast(res.message)
      if (res.code === 401){
        localStorage.removeItem('blog_token')
        localStorage.removeItem('blog_userInfo');
        useIsLoginState().value = false
      }
      showToast(`❌ 发射失败: ${res.message || '网关拒绝'}`)
    }
  } catch (err) {
    if (err.status === 429 || err.message?.includes('429')) {
      showToast('⚠️ 信号发射过载：全息多轨道冷却中，请勿频繁刷屏。')
    } else {
      console.warn('后端链路连通受限，本地沙箱安全假落库。')
      createBarrageInstance(userInfo.value.nickname, barrageContent.value.trim(), userInfo.value.avatar, true)
      showToast('🛸 仿真沙箱广播成功。')
      barrageContent.value = ''
    }
  } finally {
    submitting.value = false
  }
}

const checkSiteStatus = ()=>{
  if (siteStatus?.value!=='1' && siteStatus.value !== ''){
    navigateTo('/maintenance')
  }
}

onMounted(async () => {
  checkAuthStatus()
  syncAuthWithStorage()
  const messagesPromise = fetchServerMessages()
  await loadSystemConfig()
  checkSiteStatus()
  await messagesPromise
  if (serverMessages.value.length > 0) {
    createBarrageInstance(serverMessages.value[0].nickname, serverMessages.value[0].content, serverMessages.value[0].avatar)
  }

  if (typeof window !== 'undefined') {
    animationId = requestAnimationFrame(runBarrageEngineLoop)
    // 弹幕舱单独锁定 html 拥有 dark 类名以保持视觉纯净
    // document.documentElement.classList.add('dark')
  }
})

onBeforeUnmount(() => {
  if (animationId) cancelAnimationFrame(animationId)
})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s, transform 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: scale(0.98); }
</style>
