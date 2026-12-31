<template>
  <div
      class="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 flex flex-col items-end font-mono select-none"
      :class="isChatExpanded ? 'z-50' : 'z-40'"
  >
    <transition name="chat-slide">
      <div v-if="isChatExpanded"
           class="w-[calc(100vw-32px)] sm:w-[380px] h-[min(440px,calc(100dvh-7rem))] sm:h-[480px] mb-3 sm:mb-4 bg-white/95 dark:bg-zinc-900/95 border border-slate-200/80 dark:border-zinc-800 p-4 sm:p-5 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col justify-between space-y-3 relative">

        <div class="flex justify-between items-center border-b border-slate-100 dark:border-zinc-800 pb-2">
          <h4 class="text-sm font-black text-slate-800 dark:text-zinc-200 flex items-center">
            <span class="w-1.5 h-3.5 bg-purple-500 rounded-sm mr-2 animate-pulse"></span>
            公共聊天室
          </h4>
          <span
              class="text-[10px] px-2 py-0.5 rounded bg-purple-500/10 text-purple-500 font-bold flex items-center gap-1">
            <span class="w-1 h-1 rounded-full bg-purple-500 animate-ping"></span> 在线
          </span>
        </div>

        <div ref="chatMsgPoolRef"
             @scroll.passive="handleChatScroll"
             class="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3 custom-scrollbar">
          <div v-if="isLoadingHistory && chatMessages.length === 0"
               class="h-full min-h-[160px] flex flex-col items-center justify-center text-center text-xs text-slate-400 dark:text-zinc-500 space-y-1.5 font-sans">
            <span class="animate-spin text-base">⏳</span>
            <span>正在加载聊天记录...</span>
          </div>
          <div v-else-if="chatMessages.length === 0"
               class="h-full min-h-[160px] flex flex-col items-center justify-center text-center text-xs text-slate-400 dark:text-zinc-500 space-y-1.5 font-sans">
            <span class="text-xl opacity-70">💬</span>
            <span>{{ isLoggedIn ? '暂无聊天记录，快来发起第一条消息吧' : '暂无聊天记录，登录后即可参与实时互动' }}</span>
          </div>
          <template v-else>
            <div class="flex items-center justify-center py-1 text-[10px] text-slate-400 dark:text-zinc-500 select-none">
              <span v-if="isLoadingOlderHistory" class="animate-pulse text-purple-500">⚡ 正在加载更早消息...</span>
              <button
                  v-else-if="hasMoreHistory"
                  @click="loadOlderChatHistory"
                  class="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800/80 hover:text-purple-500 transition-colors cursor-pointer"
              >
                ↑ 加载更早消息
              </button>
              <span v-else-if="hasLoadedInitialHistory" class="opacity-60">— 已展示全部历史消息 —</span>
            </div>
            <div v-for="msg in chatMessages" :key="msg.id" class="text-xs space-y-0.5">
            <div class="flex justify-between items-center text-[9px] text-slate-400">
              <span class="font-bold text-slate-600 dark:text-zinc-400">@{{ msg.username }}</span>
              <span>{{ formatDateTime(msg.time || msg.createTime) }}</span>
            </div>

            <div class="leading-relaxed break-words font-sans">
              <div v-if="msg.isAudio"
                   @click="playChatVoice(msg.content)"
                   class="inline-flex items-center space-x-3 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-950 hover:bg-slate-100/70 dark:hover:bg-zinc-900/60 border border-slate-200/60 dark:border-zinc-800/80 text-zinc-800 dark:text-zinc-200 transition-all shadow-sm max-w-[95%] select-none active:scale-[0.98] cursor-pointer group"
              >
                <div class="flex items-center space-x-[2px] h-5">
                  <span class="w-[2px] h-1.5 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                        :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-1' : '']"></span>
                  <span class="w-[2px] h-3 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                        :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-2' : '']"></span>
                  <span class="w-[2px] h-4.5 bg-zinc-500 dark:bg-zinc-400 rounded-full"
                        :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-3' : '']"></span>
                  <span class="w-[2px] h-2.5 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                        :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-4' : '']"></span>
                </div>

                <div
                    class="w-7 h-7 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center transition-transform group-hover:scale-105 shadow-inner">
                  <svg v-if="currentlyPlayingUrl === msg.content" class="w-3 h-3 fill-current" viewBox="0 0 24 24">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                  </svg>
                  <svg v-else class="w-2.5 h-3 fill-current ml-[2px]" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                </div>

                <div class="flex items-center space-x-3">
                  <div class="flex items-center space-x-[2px] h-5">
                    <span class="w-[2px] h-2.5 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                          :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-4' : '']"></span>
                    <span class="w-[2px] h-4.5 bg-zinc-500 dark:bg-zinc-400 rounded-full"
                          :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-3' : '']"></span>
                    <span class="w-[2px] h-3 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                          :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-2' : '']"></span>
                    <span class="w-[2px] h-1.5 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                          :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-1' : '']"></span>
                  </div>
                  <span
                      class="px-1.5 py-0.5 bg-zinc-200/60 dark:bg-zinc-800 text-[10px] text-zinc-600 dark:text-zinc-400 rounded font-mono tabular-nums font-bold">{{
                      msg.duration
                    }}秒</span>
                </div>
              </div>
              <div v-else
                   class="bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 px-3 py-2.5 rounded-xl border border-slate-100 dark:border-zinc-900">
                {{ msg.content }}
              </div>
            </div>
          </div>
          </template>
        </div>

        <div v-if="isLoggedIn" class="relative" ref="emojiContainerRef">
          <div v-if="showEmojiPicker"
               class="absolute bottom-11 left-0 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-2 rounded-2xl shadow-xl z-20 w-60 animate-fade-in select-none">
            <div class="grid grid-cols-7 gap-1 text-center text-base max-h-36 overflow-y-auto pr-1">
              <span v-for="emoji in emojiList" :key="emoji"
                    @click="appendEmoji(emoji)"
                    class="cursor-pointer hover:scale-125 transition-transform p-0.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900">
                {{ emoji }}
              </span>
            </div>
          </div>

          <div class="flex items-center space-x-2 px-1 py-1 text-xs">
            <button @click="showEmojiPicker = !showEmojiPicker"
                    class="px-2 py-1 rounded bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-purple-500 transition-colors cursor-pointer font-bold">
              😊 表情
            </button>
            <button
                @mousedown="startVoiceRecord"
                @mouseup="stopVoiceRecord"
                @mouseleave="cancelVoiceRecord"
                @touchstart.prevent="startVoiceRecord"
                @touchend.prevent="stopVoiceRecord"
                :class="[isRecordingVoice ? 'bg-rose-500 text-white animate-pulse border-rose-400' : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-purple-500']"
                class="px-2 py-1 rounded transition-colors cursor-pointer font-bold border border-transparent text-[10px] sm:text-[11px] truncate flex-1 text-center"
            >
              {{ isRecordingVoice ? '🎤 正在录制...' : '🎙️ 长按录音' }}
            </button>
          </div>
        </div>

        <div class="pt-2 border-t border-slate-100 dark:border-zinc-800">
          <div v-if="!isLoggedIn"
               class="flex items-center justify-between gap-2 px-3 py-2.5 bg-slate-50 dark:bg-zinc-950 rounded-xl border border-slate-100 dark:border-zinc-800/80">
            <span class="text-[11px] text-slate-500 dark:text-zinc-400 font-sans">
              🔒 登录后即可发送消息与语音
            </span>
            <button
                @click="openGlobalAuth(true)"
                class="px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-[11px] font-bold transition-all active:scale-95 cursor-pointer shadow-sm flex-shrink-0"
            >
              立即登录
            </button>
          </div>
          <div v-else class="flex gap-2 items-center">
            <input
                v-model="newChatMessage"
                @keyup.enter="submitChatMessage"
                type="text"
                placeholder="发送消息..."
                class="flex-1 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-purple-500 transition-colors text-zinc-900 dark:text-zinc-100"
            />
            <button
                @click="submitChatMessage"
                class="px-3.5 py-2 bg-zinc-900 dark:bg-purple-600 text-white rounded-xl text-xs font-bold transition-transform active:scale-95 cursor-pointer shadow-md"
            >
              发送
            </button>
          </div>
        </div>
      </div>
    </transition>

    <button
        @click="toggleChatPanel"
        :class="[isChatExpanded ? 'bg-rose-500 border-rose-400 text-white shadow-rose-500/20' : 'bg-gradient-to-tr from-purple-600 to-indigo-500 border-purple-500 text-white shadow-purple-500/20']"
        class="w-11 h-11 sm:w-14 sm:h-14 rounded-full border-4 flex items-center justify-center cursor-pointer shadow-2xl hover:scale-105 transition-all duration-300 group"
    >
      <span v-if="isChatExpanded" class="text-[11px] font-bold">收起</span>
      <span v-else class="text-base sm:text-xl group-hover:animate-pulse">💬</span>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { $apiFetch } from '~/composables/useApi.js'
import { openGlobalAuth, syncAuthWithStorage, useIsLoginState } from '~/composables/userAuth.js'
import { showToast } from '~/composables/useTost.js'
import { baseEmojiList } from '~~/assets/emojis.js'

const config = useRuntimeConfig()
const route = useRoute()
const isLoggedIn = computed(() => useIsLoginState().value)

const isChatExpanded = ref(false)
watch(() => route.fullPath, () => {
  if (import.meta.client && window.innerWidth < 1024 && isChatExpanded.value) {
    isChatExpanded.value = false
    showEmojiPicker.value = false
  }
})
const newChatMessage = ref('')
const showEmojiPicker = ref(false)
const isRecordingVoice = ref(false)
const emojiContainerRef = ref(null)
const chatMsgPoolRef = ref(null)
const currentlyPlayingUrl = ref(null)
const emojiList = ref(baseEmojiList)

const MAX_CHAT_MESSAGES = 300
const HISTORY_PAGE_SIZE = 20
const chatMessages = ref([])
const hasLoadedInitialHistory = ref(false)
const isLoadingHistory = ref(false)
const isLoadingOlderHistory = ref(false)
const hasMoreHistory = ref(false)
const nextBeforeId = ref(null)

let wsInstance = null
let wsReconnectTimer = null
let wsReconnectAttempts = 0
let isUnmounted = false
let mediaRecorder = null
let audioChunks = []
let recordStartTime = 0
let chatVoicePlayer = null

const handleClickOutside = (event) => {
  if (!showEmojiPicker.value || !emojiContainerRef.value) return
  if (!emojiContainerRef.value.contains(event.target)) {
    showEmojiPicker.value = false
  }
}

const resetHistoryState = () => {
  chatMessages.value = []
  hasLoadedInitialHistory.value = false
  isLoadingHistory.value = false
  isLoadingOlderHistory.value = false
  hasMoreHistory.value = false
  nextBeforeId.value = null
}

const parseHistoryResponse = (data) => {
  if (Array.isArray(data)) {
    return { records: data, hasMore: false, nextBeforeId: null }
  }
  const records = Array.isArray(data?.records) ? data.records : []
  const hasMore = Boolean(data?.hasMore)
  const cursor = data?.nextBeforeId ?? (hasMore && records.length > 0 ? records[0]?.id ?? null : null)
  return { records, hasMore, nextBeforeId: cursor }
}

const mergeUniqueMessages = (existing, incoming, mode = 'append') => {
  const seenIds = new Set(existing.map(m => m?.id).filter(id => id !== undefined && id !== null))
  const uniqueIncoming = incoming.filter((m) => {
    if (m?.id === undefined || m?.id === null) return true
    if (seenIds.has(m.id)) return false
    seenIds.add(m.id)
    return true
  })
  return mode === 'prepend'
    ? [...uniqueIncoming, ...existing]
    : [...existing, ...uniqueIncoming]
}

const scrollToBottom = (smooth = false) => {
  nextTick(() => {
    const el = chatMsgPoolRef.value
    if (!el) return
    if (smooth) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    } else {
      el.scrollTop = el.scrollHeight
    }
  })
}

const loadChatHistory = async (force = false) => {
  if (isLoadingHistory.value) return
  if (hasLoadedInitialHistory.value && !force) {
    scrollToBottom(false)
    return
  }
  isLoadingHistory.value = true
  try {
    const res = await $apiFetch('/api/v1/chat/history', {
      query: { size: HISTORY_PAGE_SIZE },
      skipAuthRedirect: true
    })
    if (res && res.code === 200) {
      const { records, hasMore, nextBeforeId: cursor } = parseHistoryResponse(res.data)
      chatMessages.value = force
        ? records.slice(-MAX_CHAT_MESSAGES)
        : mergeUniqueMessages(chatMessages.value, records, 'prepend').slice(-MAX_CHAT_MESSAGES)
      hasMoreHistory.value = hasMore
      nextBeforeId.value = cursor
      hasLoadedInitialHistory.value = true
    } else if (res?.message && res?.code !== 401) {
      showToast(res.message, 'error')
    }
  } catch (e) {
    console.warn('读取历史聊天记录受限')
  } finally {
    isLoadingHistory.value = false
  }
  scrollToBottom(false)
}

const loadOlderChatHistory = async () => {
  if (isLoadingOlderHistory.value || isLoadingHistory.value || !hasMoreHistory.value || nextBeforeId.value == null) {
    return
  }
  if (chatMessages.value.length >= MAX_CHAT_MESSAGES) {
    hasMoreHistory.value = false
    nextBeforeId.value = null
    return
  }
  const el = chatMsgPoolRef.value
  const prevScrollHeight = el ? el.scrollHeight : 0
  const prevScrollTop = el ? el.scrollTop : 0

  isLoadingOlderHistory.value = true
  try {
    const res = await $apiFetch('/api/v1/chat/history', {
      query: {
        beforeId: nextBeforeId.value,
        size: HISTORY_PAGE_SIZE
      },
      skipAuthRedirect: true
    })
    if (res && res.code === 200) {
      const { records, hasMore, nextBeforeId: cursor } = parseHistoryResponse(res.data)
      let reachedLimit = false
      if (records.length > 0) {
        const merged = mergeUniqueMessages(chatMessages.value, records, 'prepend')
        if (merged.length >= MAX_CHAT_MESSAGES) {
          chatMessages.value = merged.slice(-MAX_CHAT_MESSAGES)
          reachedLimit = true
        } else {
          chatMessages.value = merged
        }
      }
      hasMoreHistory.value = !reachedLimit && hasMore && records.length > 0
      nextBeforeId.value = hasMoreHistory.value ? cursor : null

      await nextTick()
      if (el) {
        el.scrollTop = prevScrollTop + (el.scrollHeight - prevScrollHeight)
      }
    } else if (res?.message && res?.code !== 401) {
      showToast(res.message, 'error')
    }
  } catch (e) {
    console.warn('加载更早聊天记录失败')
  } finally {
    isLoadingOlderHistory.value = false
  }
}

const handleChatScroll = () => {
  const el = chatMsgPoolRef.value
  if (!el) return
  if (el.scrollTop <= 36 && hasMoreHistory.value && !isLoadingOlderHistory.value && !isLoadingHistory.value) {
    loadOlderChatHistory()
  }
}

const toggleChatPanel = async () => {
  isChatExpanded.value = !isChatExpanded.value
  if (isChatExpanded.value) {
    connectWebSocket()
    await loadChatHistory(false)
  }
}

const buildAuthenticatedWsUrl = (baseWsUrl) => {
  if (!baseWsUrl) return ''
  if (!import.meta.client) return baseWsUrl
  const rawToken = localStorage.getItem('blog_token')
  const cleanToken = rawToken ? rawToken.trim().replace(/^Bearer\s+/i, '') : ''
  if (!cleanToken) return baseWsUrl
  const separator = baseWsUrl.includes('?') ? '&' : '?'
  return `${baseWsUrl}${separator}token=${encodeURIComponent(cleanToken)}`
}

const closeWebSocket = () => {
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer)
    wsReconnectTimer = null
  }
  if (wsInstance) {
    wsInstance.onclose = null
    wsInstance.close()
    wsInstance = null
  }
}

const connectWebSocket = (forceReconnect = false) => {
  if (isUnmounted) return
  const baseWsUrl = config.public.wssUrl
  if (!baseWsUrl) return
  if (forceReconnect) {
    closeWebSocket()
    wsReconnectAttempts = 0
  }
  if (wsInstance && (wsInstance.readyState === WebSocket.OPEN || wsInstance.readyState === WebSocket.CONNECTING)) {
    return
  }
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer)
    wsReconnectTimer = null
  }
  const socket = new WebSocket(buildAuthenticatedWsUrl(baseWsUrl))
  wsInstance = socket
  socket.onopen = () => {
    wsReconnectAttempts = 0
  }
  socket.onmessage = (event) => {
    try {
      const dataPayload = JSON.parse(event.data)
      if (dataPayload?.type === 'error') {
        if (dataPayload.code === 401) {
          if (import.meta.client) {
            localStorage.removeItem('blog_token')
            localStorage.removeItem('blog_userInfo')
          }
          syncAuthWithStorage()
          showToast(dataPayload.message || '登录状态已失效，请重新登录后发言', 'warning')
          openGlobalAuth(true)
        } else {
          showToast(dataPayload.message || '消息发送失败', 'error')
        }
        return
      }
      chatMessages.value = mergeUniqueMessages(chatMessages.value, [dataPayload], 'append')
      if (chatMessages.value.length > MAX_CHAT_MESSAGES) {
        chatMessages.value.splice(0, chatMessages.value.length - MAX_CHAT_MESSAGES)
      }
      scrollToBottom(true)
    } catch (e) {
      console.error('消息解析错误')
    }
  }
  socket.onclose = () => {
    if (isUnmounted || wsInstance !== socket) return
    const delay = Math.min(3000 * Math.pow(2, wsReconnectAttempts), 30000)
    wsReconnectAttempts++
    console.warn(`⚠️ 聊天室连接断开，${Math.round(delay / 1000)}秒后尝试重连...`)
    wsReconnectTimer = setTimeout(() => connectWebSocket(false), delay)
  }
}

watch(isLoggedIn, async (loggedIn) => {
  if (!import.meta.client) return
  if (loggedIn) {
    if (isChatExpanded.value || wsInstance) {
      connectWebSocket(true)
    }
    if (isChatExpanded.value) {
      await loadChatHistory(true)
    }
  } else {
    closeWebSocket()
    resetHistoryState()
  }
})

const submitChatMessage = () => {
  const token = localStorage.getItem('blog_token')
  const user = localStorage.getItem('blog_userInfo')
  if (!token || !user) {
    useIsLoginState().value = false
    isChatExpanded.value = false
    openGlobalAuth(true)
    return
  }
  if (!newChatMessage.value.trim()) return
  if (!isLoggedIn.value) {
    showToast('请先登录后再发送消息。', 'warning')
    return
  }
  if (!wsInstance || wsInstance.readyState !== WebSocket.OPEN) {
    showToast('发送失败：聊天室连接尚未就绪。', 'error')
    return
  }
  const payload = { content: newChatMessage.value.trim(), isAudio: 0 }
  wsInstance.send(JSON.stringify(payload))
  newChatMessage.value = ''
}

const appendEmoji = (emoji) => {
  newChatMessage.value += emoji
}

const startVoiceRecord = async () => {
  if (!isLoggedIn.value) {
    showToast('请先登录后再发送语音。', 'warning')
    return
  }
  if (typeof navigator === 'undefined' || !navigator.mediaDevices) return
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    mediaRecorder = new MediaRecorder(stream)
    audioChunks = []
    recordStartTime = Date.now()
    mediaRecorder.ondataavailable = (event) => {
      audioChunks.push(event.data)
    }
    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/mp3' })
      const duration = Math.round((Date.now() - recordStartTime) / 1000)
      if (duration < 1) {
        showToast('录音时间过短，请长按重试。', 'warning')
        stream.getTracks().forEach(track => track.stop())
        return
      }
      try {
        const ext = '.mp3'
        const filename = `voice_${Date.now()}${ext}`
        const policyRes = await $apiFetch('/api/v1/sys/oss/signature', {
          method: 'GET',
          query: { type: 'voice' }
        })

        if (policyRes && policyRes.code === 200) {
          const { uploadUrl, fileUrl, storageType, params } = policyRes.data
          const ossFormData = new FormData()
          Object.keys(params).forEach(key => {
            ossFormData.append(key, params[key])
          })
          const finalKey = params.dir + filename
          ossFormData.set('key', finalKey)
          ossFormData.append('file', audioBlob, filename)

          const response = await fetch(uploadUrl, { method: 'POST', body: ossFormData })

          if (response.ok) {
            let absoluteAudioUrl = ''
            if (storageType.toLowerCase() === 'qiniu') {
              absoluteAudioUrl = `${params.host}${finalKey}`
            } else {
              absoluteAudioUrl = `${fileUrl}${filename}`
            }

            if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
              const payload = {
                content: absoluteAudioUrl,
                isAudio: 1,
                duration
              }
              wsInstance.send(JSON.stringify(payload))
              showToast('语音发送成功！', 'success')
            }
          } else {
            showToast('语音上传失败，云存储拒绝接收。', 'error')
          }
        } else {
          showToast('无法获取云存储上传签名。', 'error')
        }
      } catch (uploadErr) {
        console.error(uploadErr)
        showToast('网络异常，语音发送失败。', 'error')
      }
      stream.getTracks().forEach(track => track.stop())
    }
    mediaRecorder.start()
    isRecordingVoice.value = true
  } catch (err) {
    showToast('未检测到麦克风设备或录音权限被拒绝。', 'error')
  }
}

const stopVoiceRecord = () => {
  if (mediaRecorder && isRecordingVoice.value) {
    mediaRecorder.stop()
    isRecordingVoice.value = false
  }
}

const cancelVoiceRecord = () => {
  if (mediaRecorder && isRecordingVoice.value) {
    isRecordingVoice.value = false
    mediaRecorder.ondataavailable = null
    mediaRecorder.onstop = null
    if (mediaRecorder.state !== 'inactive') {
      try { mediaRecorder.stop() } catch {}
    }
    mediaRecorder.stream.getTracks().forEach(track => track.stop())
    audioChunks = []
    mediaRecorder = null
    showToast('已取消语音录制。', 'info')
  }
}

const playChatVoice = (audioUrl) => {
  if (!audioUrl) return
  if (typeof window !== 'undefined') {
    if (!chatVoicePlayer) chatVoicePlayer = new Audio()
    if (currentlyPlayingUrl.value === audioUrl) {
      chatVoicePlayer.pause()
      currentlyPlayingUrl.value = null
      return
    }
    chatVoicePlayer.pause()
    chatVoicePlayer.currentTime = 0
    chatVoicePlayer.src = audioUrl
    chatVoicePlayer.load()
    currentlyPlayingUrl.value = audioUrl
    chatVoicePlayer.oncanplaythrough = () => {
      chatVoicePlayer.play().catch((err) => {
        console.error(err)
        currentlyPlayingUrl.value = null
        showToast('浏览器安全保护：请先点击页面任意位置以激活音频播放。', 'warning')
      })
    }
    chatVoicePlayer.onended = () => {
      currentlyPlayingUrl.value = null
    }
    chatVoicePlayer.onerror = () => {
      currentlyPlayingUrl.value = null
      showToast('语音播放失败，请稍后重试。', 'error')
    }
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  isUnmounted = true
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer)
    wsReconnectTimer = null
  }
  if (wsInstance) {
    wsInstance.onclose = null
    wsInstance.close()
    wsInstance = null
  }
  if (mediaRecorder) {
    mediaRecorder.ondataavailable = null
    mediaRecorder.onstop = null
    mediaRecorder.stream?.getTracks().forEach(track => track.stop())
    mediaRecorder = null
  }
  if (chatVoicePlayer) {
    chatVoicePlayer.pause()
    chatVoicePlayer.src = ''
    chatVoicePlayer = null
  }
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.chat-slide-enter-active, .chat-slide-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.chat-slide-enter-from, .chat-slide-leave-to {
  opacity: 0;
  transform: translateY(30px) scale(0.9);
}

@keyframes waveJump1 {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(3.2); }
}
@keyframes waveJump2 {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(2.4); }
}
@keyframes waveJump3 {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(4.0); }
}
@keyframes waveJump4 {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(1.8); }
}

.animate-wave-bar-1 { animation: waveJump1 0.7s ease-in-out infinite; }
.animate-wave-bar-2 { animation: waveJump2 0.55s ease-in-out infinite alternate; }
.animate-wave-bar-3 { animation: waveJump3 0.8s ease-in-out infinite; }
.animate-wave-bar-4 { animation: waveJump4 0.6s ease-in-out infinite alternate; }

.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.2);
  border-radius: 9999px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(156, 163, 175, 0.4);
}
</style>
