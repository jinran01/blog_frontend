<template>
  <div class="relative min-h-screen w-full overflow-hidden bg-zinc-950 text-zinc-100 font-mono select-none bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px]">
    <h1 class="sr-only">弹幕留言板</h1>

    <!-- 背景层：优先复用站点配置背景图，失败时自动回退兜底星空图 -->
    <div class="absolute inset-0 z-0 select-none pointer-events-none">
      <img
          :src="boardBgImage"
          @error="handleBgError"
          class="w-full h-full object-cover brightness-[0.25] transition-all duration-700"
          alt="留言板背景"
      />
      <div class="absolute inset-0 bg-gradient-to-b from-zinc-950/20 via-transparent to-zinc-950"></div>
    </div>

    <!-- 弹幕画布层 -->
    <div class="absolute inset-0 z-10 pointer-events-none overflow-hidden pt-20 pb-44">
      <div
          v-for="b in activeBarrages"
          :key="b.id"
          class="absolute left-0 whitespace-nowrap px-4 py-2 rounded-full border backdrop-blur-md flex items-center space-x-2 shadow-lg text-xs min-w-0 max-w-[280px] sm:max-w-[420px] pointer-events-auto will-change-transform transition-[background-color,border-color] duration-200"
          :class="{ 'z-50 cursor-pointer border-cyan-400/60 shadow-cyan-500/10': b.isHovered }"
          @mouseenter="b.isHovered = true"
          @mouseleave="b.isHovered = false"
          :title="`${b.author}：${b.content}`"
          :style="{
            top: `${b.top}px`,
            transform: `translate3d(${b.left}px, 0, 0)${b.isHovered ? ' scale(1.05)' : ''}`,
            borderColor: b.isMe ? '#06b6d4' : (b.isHovered ? '#22d3ee' : 'rgba(255,255,255,0.08)'),
            backgroundColor: b.isMe ? 'rgba(6, 182, 212, 0.15)' : (b.isHovered ? 'rgba(30, 41, 59, 0.8)' : 'rgba(10, 10, 12, 0.45)'),
            boxShadow: b.isMe ? '0 0 12px rgba(6, 182, 212, 0.2)' : 'none'
          }"
      >
        <img
            v-if="isImageAvatar(b.avatar)"
            :src="getAbsoluteUrl(b.avatar)"
            @error="handleAvatarError"
            class="w-4 h-4 rounded-full object-cover border border-cyan-500/20 flex-shrink-0"
            alt=""
        />
        <span v-else class="text-sm flex-shrink-0">{{ b.avatar || '🛸' }}</span>

        <span
            class="font-bold text-cyan-400 truncate break-all max-w-[60px] sm:max-w-[90px] flex-shrink-0"
            :class="{ 'text-blue-400': !b.isMe }"
            :title="b.author"
        >
          {{ b.author }}
        </span>

        <span class="text-zinc-500 flex-shrink-0 -ml-1">:</span>
        <span class="text-zinc-100 font-sans truncate break-all">{{ b.content }}</span>
      </div>
    </div>

    <AppHeader :is-scrolled="false" />

    <!-- 中央空态 / 加载失败提示（仅当无留言时显示） -->
    <div v-if="!loadingMessages && (loadError || serverMessages.length === 0)"
         class="absolute inset-0 z-20 flex items-center justify-center pointer-events-none px-4 pb-24">
      <div class="pointer-events-auto bg-zinc-900/70 backdrop-blur-md border border-white/10 rounded-2xl px-6 py-5 text-center space-y-3 max-w-sm">
        <p class="text-xs text-zinc-300 font-sans">
          {{ loadError ? '留言数据加载失败，请检查网络后重试。' : '还没有人留下足迹，快来发送第一条弹幕吧！' }}
        </p>
        <button
            v-if="loadError"
            @click="fetchServerMessages"
            class="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 text-xs font-bold transition-colors cursor-pointer"
        >
          重新加载
        </button>
      </div>
    </div>

    <!-- 底部输入与控制舱（适配移动端底部安全区） -->
    <div class="absolute bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-10 left-0 right-0 z-30 px-3 sm:px-4 flex flex-col items-center gap-2.5">
      <!-- 顶部轻量控制条：暂停/继续 + 全部留言列表 -->
      <div class="w-full max-w-2xl flex items-center justify-between text-[11px] px-1">
        <div class="flex items-center gap-2">
          <button
              @click="togglePause"
              class="px-3 py-1 rounded-full bg-zinc-900/70 hover:bg-zinc-800/80 border border-white/10 text-zinc-300 hover:text-cyan-400 backdrop-blur-md transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <span>{{ isPaused ? '▶' : '⏸' }}</span>
            <span>{{ isPaused ? '继续弹幕' : '暂停弹幕' }}</span>
          </button>
          <button
              @click="isDrawerOpen = true"
              class="px-3 py-1 rounded-full bg-zinc-900/70 hover:bg-zinc-800/80 border border-white/10 text-zinc-300 hover:text-cyan-400 backdrop-blur-md transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <span>📋</span>
            <span>全部留言</span>
            <span class="text-cyan-400 font-bold tabular-nums">{{ serverMessages.length }}</span>
          </button>
        </div>

        <span v-if="isLoggedIn" class="text-[10px] text-zinc-400 tabular-nums">
          {{ barrageContent.length }} / 100
        </span>
      </div>

      <div class="w-full max-w-2xl bg-zinc-900/65 backdrop-blur-xl border border-white/10 p-3 rounded-xl sm:rounded-2xl shadow-2xl relative transition-all hover:border-white/15">
        <div class="absolute -top-0.5 -left-0.5 w-2 h-2 border-t border-l border-cyan-500"></div>
        <div class="absolute -bottom-0.5 -right-0.5 w-2 h-2 border-b border-r border-cyan-500"></div>

        <div v-if="!isLoggedIn" class="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-2 sm:px-3 py-1.5 text-xs">
          <span class="text-zinc-400 tracking-wide flex items-start sm:items-center gap-1.5 leading-relaxed font-sans">
            <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse mt-1.5 sm:mt-0 flex-shrink-0"></span>
            🔒 登录后即可发送弹幕留言
          </span>
          <button
              @click="openGlobalAuth(true)"
              class="w-full sm:w-auto px-4 py-2 sm:py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all font-mono text-[11px] cursor-pointer"
          >
            立即登录
          </button>
        </div>

        <div v-else class="w-full flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2.5">
          <div class="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2">
            <div class="flex items-center space-x-2 px-2.5 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-[11px] text-cyan-400 max-w-[160px] truncate">
              <div class="w-5 h-5 rounded-full overflow-hidden border border-cyan-500/30 bg-zinc-950 flex-shrink-0 flex items-center justify-center">
                <img
                    v-if="isImageAvatar(userInfo?.avatar)"
                    :src="getAbsoluteUrl(userInfo.avatar)"
                    @error="handleAvatarError"
                    class="w-full h-full object-cover"
                    alt="当前用户头像"/>
                <span v-else class="text-[10px]">🛸</span>
              </div>
              <span class="font-bold truncate">{{ userInfo.nickname }}</span>
            </div>

            <!-- 快捷 Emoji 选择器 -->
            <div class="relative" ref="emojiBoxRef">
              <button
                  @click="showEmojiPicker = !showEmojiPicker"
                  class="px-2.5 py-1.5 rounded-xl bg-zinc-950/60 border border-white/10 text-zinc-300 hover:text-cyan-400 hover:border-cyan-500/40 text-xs transition-colors cursor-pointer"
                  title="插入表情"
              >
                😊
              </button>
              <div v-if="showEmojiPicker"
                   class="absolute bottom-11 left-0 sm:left-auto sm:right-0 bg-zinc-900/95 border border-zinc-700/80 p-2 rounded-2xl shadow-2xl z-40 w-60 backdrop-blur-md">
                <div class="grid grid-cols-7 gap-1 text-center text-base max-h-36 overflow-y-auto pr-1">
                  <span v-for="emoji in emojiList" :key="emoji"
                        @click="appendEmoji(emoji)"
                        class="cursor-pointer hover:scale-125 transition-transform p-0.5 rounded hover:bg-zinc-800">
                    {{ emoji }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <input
              v-model="barrageContent"
              type="text"
              maxlength="100"
              @keyup.enter="launchBarrage"
              placeholder="说点什么，按回车或点击右侧发送..."
              class="w-full sm:min-w-0 sm:flex-1 bg-zinc-950/60 border border-white/5 rounded-xl px-3 sm:px-4 py-2.5 sm:py-2 text-xs text-zinc-100 focus:outline-none focus:border-cyan-500/50 transition-colors font-sans"
          />

          <button
              @click="launchBarrage"
              :disabled="submitting"
              class="w-full sm:w-auto sm:flex-shrink-0 justify-center px-4 py-2.5 sm:py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 flex items-center space-x-1 cursor-pointer"
          >
            <span>{{ submitting ? '发送中...' : '🚀 发送' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 全部留言列表抽屉弹窗（方便查看完整长留言） -->
    <Teleport to="body">
      <transition name="fade">
        <div v-if="isDrawerOpen" class="fixed inset-0 z-[100] flex items-center justify-center p-4 font-mono">
          <div class="absolute inset-0 bg-zinc-950/70 backdrop-blur-sm" @click="isDrawerOpen = false"></div>
          <div class="relative w-full max-w-lg max-h-[78vh] bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-zinc-100">
            <div class="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
              <div class="flex items-center gap-2">
                <span class="w-1.5 h-4 bg-cyan-500 rounded-sm"></span>
                <h2 class="text-sm font-black tracking-wider">全部留言</h2>
                <span class="text-[11px] text-cyan-400 font-bold tabular-nums">({{ serverMessages.length }})</span>
              </div>
              <button
                  @click="isDrawerOpen = false"
                  class="text-xs text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer px-1.5 py-0.5"
              >
                [ 关闭 ]
              </button>
            </div>

            <div class="flex-1 overflow-y-auto p-4 space-y-3">
              <div v-if="serverMessages.length === 0" class="py-12 text-center text-xs text-zinc-500 font-sans">
                暂无留言记录
              </div>
              <div
                  v-for="(item, idx) in serverMessages"
                  :key="item.id || idx"
                  class="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800/80 flex items-start gap-3"
              >
                <div class="w-8 h-8 rounded-full overflow-hidden bg-zinc-900 border border-zinc-800 flex items-center justify-center flex-shrink-0">
                  <img
                      v-if="isImageAvatar(item.avatar)"
                      :src="getAbsoluteUrl(item.avatar)"
                      @error="handleAvatarError"
                      class="w-full h-full object-cover"
                      alt=""
                  />
                  <span v-else class="text-sm">{{ item.avatar || '🛸' }}</span>
                </div>
                <div class="flex-1 min-w-0 space-y-1">
                  <div class="flex items-center justify-between gap-2 text-[11px]">
                    <span class="font-bold text-cyan-400 truncate">{{ item.nickname || '匿名访客' }}</span>
                    <span v-if="item.createTime || item.time" class="text-[10px] text-zinc-500 flex-shrink-0 tabular-nums">
                      {{ formatDateTime(item.createTime || item.time) }}
                    </span>
                  </div>
                  <p class="text-xs text-zinc-200 font-sans leading-relaxed break-words select-text">
                    {{ item.content }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>

  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue'
import { $apiFetch } from '~/composables/useApi.js'
import { isImageAvatar, openGlobalAuth, syncAuthWithStorage, useIsLoginState, useUserInfoState } from "~/composables/userAuth.js"
import { useAssetUrl } from "~/composables/useAssetUrl.js"
import { showToast } from "~/composables/useTost.js"
import { baseEmojiList } from '~~/assets/emojis.js'

const isLoggedIn = computed(() => useIsLoginState().value)
const userInfo = useUserInfoState()
const { getAbsoluteUrl } = useAssetUrl()
const sysConfig = useSysConfigState()

const DEFAULT_BG = 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1920'
const bgLoadFailed = ref(false)
const rawCustomBg = computed(() => sysConfig.value?.messageBackgroundImage || sysConfig.value?.homeBackgroundImage || '')
watch(rawCustomBg, () => {
  bgLoadFailed.value = false
})
const boardBgImage = computed(() => {
  return (!bgLoadFailed.value && rawCustomBg.value) ? getAbsoluteUrl(rawCustomBg.value) : DEFAULT_BG
})
const handleBgError = () => {
  if (!bgLoadFailed.value) {
    bgLoadFailed.value = true
  }
}

useSeoMeta({
  title: () => `留言板 - ${sysConfig.value.siteName || "Fiee's Blog"}`,
  description: () => `在 ${sysConfig.value.siteName || "Fiee's Blog"} 弹幕留言板留下你的足迹与想法。`
})

const submitting = ref(false)
const barrageContent = ref('')
const loadingMessages = ref(true)
const loadError = ref(false)
const isPaused = ref(false)
const isDrawerOpen = ref(false)
const showEmojiPicker = ref(false)
const emojiBoxRef = ref(null)
const emojiList = ref(baseEmojiList)

const activeBarrages = ref([])
const serverMessages = ref([])

const handleAvatarError = (event) => {
  event.target.onerror = null
  event.target.src = '/logo.png'
}

const appendEmoji = (emoji) => {
  if (barrageContent.value.length + emoji.length <= 100) {
    barrageContent.value += emoji
  }
  showEmojiPicker.value = false
}

const handleClickOutside = (event) => {
  if (!showEmojiPicker.value || !emojiBoxRef.value) return
  if (!emojiBoxRef.value.contains(event.target)) {
    showEmojiPicker.value = false
  }
}

const handleKeydown = (event) => {
  if (event.key === 'Escape') {
    if (isDrawerOpen.value) isDrawerOpen.value = false
    if (showEmojiPicker.value) showEmojiPicker.value = false
  }
}

const fetchServerMessages = async () => {
  loadingMessages.value = true
  loadError.value = false
  try {
    const res = await $apiFetch('/api/v1/public/message/list')
    if (res && res.code === 200 && Array.isArray(res.data)) {
      serverMessages.value = res.data
    } else {
      loadError.value = true
      if (res?.message) showToast(res.message, 'error')
    }
  } catch (err) {
    loadError.value = true
    console.warn('留言列表加载失败:', err?.message || err)
  } finally {
    loadingMessages.value = false
  }
}

// ---------------------------------------------
// 弹幕动力学核心引擎（动态轨道 + 防重叠 + 后台自动暂停）
// ---------------------------------------------
let animationId = null
let lastFrameTime = 0
let lastMessageTime = 0
let trackCount = 8
const TOP_SAFE_OFFSET = 88
const BOTTOM_SAFE_OFFSET = 195
const TRACK_HEIGHT = 48

const updateTrackCount = () => {
  if (typeof window === 'undefined') return
  const usableHeight = Math.max(160, window.innerHeight - TOP_SAFE_OFFSET - BOTTOM_SAFE_OFFSET)
  trackCount = Math.max(3, Math.min(12, Math.floor(usableHeight / TRACK_HEIGHT)))
}

const pickAvailableTrack = () => {
  const winWidth = typeof window !== 'undefined' ? window.innerWidth : 1200
  const safeEntryX = winWidth - 260
  const freeTracks = []

  for (let t = 0; t < trackCount; t++) {
    const trackTop = TOP_SAFE_OFFSET + t * TRACK_HEIGHT
    const occupied = activeBarrages.value.some(
      b => Math.abs(b.top - trackTop) < 5 && b.left > safeEntryX
    )
    if (!occupied) freeTracks.push(t)
  }

  if (freeTracks.length > 0) {
    return freeTracks[Math.floor(Math.random() * freeTracks.length)]
  }
  return Math.floor(Math.random() * trackCount)
}

const createBarrageInstance = (author, content, avatar, isMe = false) => {
  if (typeof window === 'undefined') return
  const trackIndex = pickAvailableTrack()
  const topPosition = TOP_SAFE_OFFSET + (trackIndex * TRACK_HEIGHT)
  const startLeft = window.innerWidth + 40

  activeBarrages.value.push({
    id: Date.now() + Math.random(),
    author: author || '匿名访客',
    content,
    avatar,
    top: topPosition,
    left: startLeft,
    speed: 1.4 + Math.random() * 1.4,
    isMe,
    isHovered: false
  })
}

const runBarrageEngineLoop = (timestamp) => {
  if (isPaused.value) {
    animationId = null
    return
  }

  const now = Date.now()
  const deltaFactor = lastFrameTime ? Math.min((timestamp - lastFrameTime) / 16.667, 3) : 1
  lastFrameTime = timestamp

  let hasExpired = false
  for (let i = 0; i < activeBarrages.value.length; i++) {
    const b = activeBarrages.value[i]
    if (!b.isHovered) {
      b.left -= b.speed * deltaFactor
    }
    if (b.left <= -520) {
      hasExpired = true
    }
  }

  if (hasExpired) {
    activeBarrages.value = activeBarrages.value.filter(b => b.left > -520)
  }

  const maxVisible = Math.min(trackCount + 2, 10)
  if (activeBarrages.value.length < maxVisible && now - lastMessageTime > 1800 && serverMessages.value.length > 0) {
    const randomIndex = Math.floor(Math.random() * serverMessages.value.length)
    const item = serverMessages.value[randomIndex]
    const isCurrentUser = Boolean(
      isLoggedIn.value && userInfo.value?.nickname && item.nickname === userInfo.value.nickname
    )
    createBarrageInstance(item.nickname, item.content, item.avatar, isCurrentUser)
    lastMessageTime = now
  }

  animationId = requestAnimationFrame(runBarrageEngineLoop)
}

const startEngine = () => {
  if (typeof window === 'undefined' || animationId || isPaused.value) return
  lastFrameTime = 0
  animationId = requestAnimationFrame(runBarrageEngineLoop)
}

const stopEngine = () => {
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
  lastFrameTime = 0
}

const togglePause = () => {
  isPaused.value = !isPaused.value
  if (isPaused.value) {
    stopEngine()
  } else {
    startEngine()
  }
}

const handleVisibilityChange = () => {
  if (document.hidden) {
    stopEngine()
  } else if (!isPaused.value) {
    startEngine()
  }
}

const launchBarrage = async () => {
  if (!isLoggedIn.value) {
    showToast('请先登录后再发送留言。', 'warning')
    openGlobalAuth(true)
    return
  }
  const content = barrageContent.value.trim()
  if (!content) {
    showToast('留言内容不能为空。', 'warning')
    return
  }

  submitting.value = true
  try {
    const res = await $apiFetch('/api/v1/message/launch', {
      method: 'POST',
      body: { content }
    })

    if (res && res.code === 200) {
      createBarrageInstance(userInfo.value.nickname, content, userInfo.value.avatar, true)
      showToast('留言发送成功！', 'success')
      barrageContent.value = ''
      await fetchServerMessages()
    } else {
      showToast(res?.message || '发送失败，请稍后重试。', 'error')
    }
  } catch (err) {
    const status = err?.response?.status || err?.statusCode || err?.status
    if (status === 429 || err?.message?.includes('429')) {
      showToast('发送过于频繁，请稍后再试。', 'warning')
    } else if (status !== 401) {
      console.error('弹幕发射请求失败:', err)
      showToast('发送失败：网络异常或服务暂不可用，请稍后重试。', 'error')
    }
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  syncAuthWithStorage()
  updateTrackCount()
  window.addEventListener('resize', updateTrackCount, { passive: true })
  document.addEventListener('visibilitychange', handleVisibilityChange)
  document.addEventListener('click', handleClickOutside)
  window.addEventListener('keydown', handleKeydown)

  await fetchServerMessages()
  if (serverMessages.value.length > 0) {
    const first = serverMessages.value[0]
    const isCurrentUser = Boolean(
      isLoggedIn.value && userInfo.value?.nickname && first.nickname === userInfo.value.nickname
    )
    createBarrageInstance(first.nickname, first.content, first.avatar, isCurrentUser)
  }

  startEngine()
})

watch(isDrawerOpen, (open) => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = open ? 'hidden' : ''
  }
})

onBeforeUnmount(() => {
  stopEngine()
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  window.removeEventListener('resize', updateTrackCount)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  document.removeEventListener('click', handleClickOutside)
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s, transform 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: scale(0.98); }
</style>
