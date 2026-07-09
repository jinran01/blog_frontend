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
      <!-- 🎯 优化一：给弹幕大卡片追加 min-w-0，彻底打碎纯数字在绝对定位下的无限延展权 -->
      <div
          v-for="b in activeBarrages"
          :key="b.id"
          class="absolute whitespace-nowrap px-4 py-2 rounded-full border backdrop-blur-md flex items-center space-x-2 shadow-lg transition-transform will-change-transform text-xs min-w-0 max-w-[280px] sm:max-w-[400px]"
          :style="{
        top: `${b.top}px`,
        left: `${b.left}px`,
        borderColor: b.isMe ? '#06b6d4' : 'rgba(255,255,255,0.08)',
        backgroundColor: b.isMe ? 'rgba(6, 182, 212, 0.15)' : 'rgba(10, 10, 12, 0.45)',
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

        <!-- 🎯 优化二：作者名字核拦截！
             1. inline-block：完美激活截断和最大宽度判定。
             2. max-w-[60px] sm:max-w-[90px]：这是最核心的视觉压缩。手机上名字最长只给 60px（约 4 个汉字或一短串数字），宽屏给 90px。超过立刻咔嚓变省略号。
             3. truncate break-all：专门针对连续长数字串、长字母串进行碎字截断。
        -->
        <span
            class="font-bold text-cyan-400 truncate break-all max-w-[60px] sm:max-w-[90px] flex-shrink-0"
            :class="{'text-blue-400': !b.isMe}"
            :title="b.author"
        >
      {{ b.author }}
    </span>

        <!-- 冒号分隔符死锁不压缩 -->
        <span class="text-zinc-500 dark:text-zinc-600 flex-shrink-0 -ml-1">:</span>

        <!-- 🎯 优化三：弹幕内容本体
             通过 `truncate` 保证弹幕在极端超长或长数字轰炸时，整条弹幕也能优雅地缩在单行规定边界内，绝不击穿视野 -->
        <span class="text-zinc-100 font-sans truncate break-all">{{ b.content }}</span>
      </div>
    </div>

    <header class="absolute top-0 left-0 right-0 z-40 border-b border-white/5 bg-white/5 backdrop-blur-md">
      <div class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <NuxtLink to="/" class="flex items-center space-x-2 text-sm font-mono tracking-widest text-white hover:text-cyan-400 transition-colors">
          <span>← 返回</span>
        </NuxtLink>

        <div class="flex items-center space-x-4">
          <button
              v-if="!isLoggedIn"
              @click="openGlobalAuth(true)"
              class="px-3 py-1.5 rounded-xl border border-white/25 text-white hover:border-cyan-400 hover:text-cyan-400 bg-white/5 backdrop-blur-sm text-xs font-mono font-bold transition-all cursor-pointer"
          >
            [ 登录 ]
          </button>

          <div v-else
               class="bg-white/10 border border-white/10 text-white backdrop-blur-sm flex items-center space-x-2.5 px-3 py-1.5 rounded-xl text-xs font-mono min-w-0 max-w-full overflow-hidden">

            <div @click="openUserProfileModal()" class="flex items-center gap-1 sm:gap-1.5 min-w-0 cursor-pointer select-none">
              <div
                  class="w-5 h-5 rounded-full overflow-hidden border border-cyan-500/30 bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0" >
                <img v-if="userInfo.avatar && (userInfo.avatar.startsWith('http') || !userInfo.avatar.includes('分'))" :src="userInfo.avatar.startsWith('http') ? userInfo.avatar : `${ossHost}/${userInfo.avatar}`"
                     class="w-full h-full object-cover"/>
                <span v-else class="text-[10px]">{{ userInfo.avatar || '🛸' }}</span>
              </div>

              <span class="font-bold text-zinc-200 dark:text-zinc-200 truncate max-w-[50px] sm:max-w-[120px]" :title="userInfo.username">
            {{ userInfo.username }}
          </span>
            </div>

            <span class="hidden sm:inline opacity-35 text-zinc-400 flex-shrink-0">|</span>
            <a href="http://localhost:5173" target="_blank"
               class="hidden sm:inline-block text-cyan-600 dark:text-cyan-400 hover:underline text-[11px] flex-shrink-0">控制台 ↗</a>

            <span class="opacity-35 text-zinc-400 flex-shrink-0">|</span>

            <button @click="handleLogout" class="text-rose-500 hover:underline text-[11px] flex-shrink-0 font-bold ml-0.5">
              <span class="sm:hidden">退出</span>
              <span class="hidden sm:inline">[ 登出 ]</span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <div class="absolute bottom-12 left-0 right-0 z-30 px-4 flex justify-center">
      <div class="w-full max-w-2xl bg-zinc-900/60 backdrop-blur-xl border border-white/10 p-3 rounded-2xl shadow-2xl relative transition-all hover:border-white/15">
        <div class="absolute -top-0.5 -left-0.5 w-2 h-2 border-t border-l border-cyan-500"></div>
        <div class="absolute -bottom-0.5 -right-0.5 w-2 h-2 border-b border-r border-cyan-500"></div>

        <div v-if="!isLoggedIn" class="w-full flex items-center justify-between px-3 py-1.5 text-xs">
          <span class="text-zinc-400 tracking-wide flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            🔒 核心发射端处于锁定态，广播信号需要全栈身份鉴权
          </span>
          <button
              @click="openGlobalAuth(true)"
              class="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all font-mono text-[11px] cursor-pointer"
          >
            [ 原地授权登录 ]
          </button>
        </div>

        <div v-else class="w-full flex items-center gap-3">
          <div class="flex items-center space-x-2.5 px-2.5 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-[11px] text-cyan-400 max-w-[150px] truncate">
            <div class="w-5 h-5 rounded-full overflow-hidden border border-cyan-500/30 bg-zinc-950 flex-shrink-0 flex items-center justify-center">
              <img
                  v-if="userInfo.avatar && (userInfo.avatar.startsWith('http') || !userInfo.avatar.includes('分'))"
                  :src="userInfo.avatar.startsWith('http') ? userInfo.avatar : `${ossHost}/${userInfo.avatar}`"
                  class="w-full h-full object-cover"
                  alt="Avatar"/>
              <span v-else class="text-[10px]">🛸</span>
            </div>
            <span class="font-bold truncate">{{ userInfo.username }}</span>
          </div>

          <input
              v-model="barrageContent"
              type="text"
              @keyup.enter="launchBarrage"
              placeholder="说点什么，按回车或点右侧火箭广播发射..."
              class="flex-1 bg-zinc-950/60 border border-white/5 rounded-xl px-4 py-2 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500/50 transition-colors"
          />

          <button
              @click="launchBarrage"
              :disabled="submitting"
              class="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 flex items-center space-x-1 cursor-pointer"
          >
            <span>{{ submitting ? '..' : '🚀 发射' }}</span>
          </button>
        </div>
      </div>
    </div>


  </div>
</template>

<script setup>
import {ref, onMounted, onBeforeUnmount, computed} from 'vue'
import { useApiFetch, $apiFetch} from '~/composables/useApi.js' // 🟢 引入你封装的业务 Fetch
// 🌟 强行引入全局标准网关，斩断任何组件层级阻断，100% 实现开火弹出！
import {openGlobalAuth, syncAuthWithStorage, useIsLoginState} from "~/composables/userAuth.js"
import {showToast} from "~/composables/useTost.js";

// 这两个 Key（'global_auth_status' 等）会完美与 index.vue 保持在同一个内存区块中
const isLoggedIn = computed(()=> useIsLoginState().value)
const userInfo = ref(useState('global_auth_user_info_data', () => ({ username: '', avatar: '🛸'})))

const ossHost = ref('https://aifiee-blog.oss-cn-beijing.aliyuncs.com')

const submitting = ref(false)
// const showToast = ref(false)
const toastMessage = ref('')
const barrageContent = ref('')

// ================== 🔒 鉴权舱状态机集群 ==================
const showLoginModal = ref(false)
const isLoginView = ref(true)
const authLoading = ref(false)


const activeBarrages = ref([])
const serverMessages = ref([])


const checkAuthStatus = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('blog_token')
    const user = localStorage.getItem('blog_userInfo')
    if (token && user) {
      isLoggedIn.value = true
      userInfo.value = JSON.parse(user)
    } else {
      isLoggedIn.value = false
    }
  }
}
// const checkUserLogin = ()=>{
//   const token = localStorage.getItem('blog_token')
//   const user = localStorage.getItem('blog_userInfo')
//   if (!token || !user) {
//     isLoggedIn.value = false
//   }
// }
const allowRegister = ref('1')
const siteStatus = ref('')
// 🌟 统一升级：系统基础参数及动态核心配置解算中枢线槽
const loadSystemConfig = async () => {
  try {
    // A. 抓取原有的 OSS 域名
    // const res = await $apiFetch('/api/v1/public/system/oss-host')
    // if (res && res.code === 200) ossHost.value = res.data?.host || ''

    // B. 追加：异步流拉取全局配置 K-V 字典
    const configRes = await $apiFetch('/api/v1/public/config/all')
    console.log(configRes.data)
    localStorage.setItem("config", JSON.stringify(configRes.data))
    if (configRes && configRes.code === 200 && configRes.data) {
      if (configRes.data.allowRegister) allowRegister.value = configRes.data.allowRegister
      if (configRes.data.siteStatus) siteStatus.value = configRes.data.siteStatus
    }
  }catch (e) {
    console.log(e.message)
    // isOfflineMode.value = true
  }
}
// 🌐 1. 使用 useApiFetch 改写：获取公开弹幕流
const fetchServerMessages = async () => {
  try {
    // 采用项目封装，不再需要拼 http://localhost:8080 基准路径
    const res  = await $apiFetch('/api/v1/public/message/list')

    if (res && res.code === 200 && res.data) {
      serverMessages.value = res.data
    }else {
      showToast(res.message,'error')
    }
  } catch (err) {
    serverMessages.value = [
      { id: 1, username: 'Fiee', content: '欢迎来到全息控制舱！Nuxt 4 极客体验全开中。', avatar: '👩‍💻' },
      { id: 2, username: 'Cyber_Agent', content: '全站 CDN 加速加持，弹幕流动毫无卡顿！', avatar: '🤖' }
    ]
  }
}

const handleLogout = () => {
  localStorage.removeItem('blog_token')
  localStorage.removeItem('blog_userInfo')
  useIsLoginState().value = false
  userInfo.value = { username: '', avatar: '🛸' }
  showToast('🔒 选线已安全切断，全栈凭证已卸载。')
}

// ---------------------------------------------
// 弹幕动力学核心引擎
// ---------------------------------------------
let animationId = null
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
    isMe
  })
}

const runBarrageEngineLoop = () => {
  const now = Date.now()
  activeBarrages.value = activeBarrages.value
      .map(b => ({ ...b, left: b.left - b.speed }))
      .filter(b => b.left > -500)

  if (activeBarrages.value.length < 6 && now - lastMessageTime > 1800 && serverMessages.value.length > 0) {
    const randomIndex = Math.floor(Math.random() * serverMessages.value.length)
    const item = serverMessages.value[randomIndex]
    createBarrageInstance(item.username, item.content, item.avatar, item.username === userInfo.value.username)
    lastMessageTime = now
  }
  animationId = requestAnimationFrame(runBarrageEngineLoop)
}

// ---------------------------------------------
// 🚀 3. 使用 useApiFetch 改写：发送并部署广播
// ---------------------------------------------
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
    // 💡 亮点：如果你的 useApiFetch 内部有拦截器拦截局部 localStorage 的话，
    // 这里连 headers 属性都可以直接省去不写！它会自动帮你把 Token 带给 SpringBoot。
    const res = await $apiFetch('/api/v1/message/launch', {
      method: 'POST',
      body: {
        content: barrageContent.value.trim()
      }
    })

    if (res && res.code === 200) {
      createBarrageInstance(userInfo.value.username, barrageContent.value.trim(), userInfo.value.avatar, true)
      showToast('🚀 广播部署完毕！已成功注入主全息屏幕。')
      barrageContent.value = ''

      // 局部增量刷回消息池
      fetchServerMessages()
    } else {
      showToast(res.message)
      if (res.code === 401){
        localStorage.removeItem('blog_token')
        localStorage.removeItem('blog_userInfo');
        showLoginModal.value = true
        isLoggedIn.value = false
      }
      showToast(`❌ 发射失败: ${res.message || '网关拒绝'}`)
    }
  } catch (err) {
    if (err.status === 429 || err.message?.includes('429')) {
      showToast('⚠️ 信号发射过载：全息多轨道冷却中，请勿频繁刷屏。')
    } else {
      console.warn('后端链路连通受限，本地沙箱安全假落库。')
      createBarrageInstance(userInfo.value.username, barrageContent.value.trim(), userInfo.value.avatar, true)
      showToast('🛸 仿真沙箱广播成功。')
      barrageContent.value = ''
    }
  } finally {
    submitting.value = false
  }
}
const checkSiteStatus = ()=>{
  if (siteStatus?.value!=='1'){
    navigateTo('/maintenance')

  }
}
onMounted(async () => {
  checkAuthStatus()
  syncAuthWithStorage()
  // checkUserLogin()
  await fetchServerMessages()
  await loadSystemConfig()
  checkSiteStatus()
  if (serverMessages.value.length > 0) {
    createBarrageInstance(serverMessages.value[0].username, serverMessages.value[0].content, serverMessages.value[0].avatar)
  }

  if (typeof window !== 'undefined') {
    animationId = requestAnimationFrame(runBarrageEngineLoop)
  }
})

onBeforeUnmount(() => {
  if (animationId) cancelAnimationFrame(animationId)
})
</script>

<style scoped>
.toast-fade-enter-active, .toast-fade-leave-active {
  transition: opacity 0.25s, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}
.toast-fade-enter-from, .toast-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -10px);
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s, transform 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: scale(0.98); }
</style>