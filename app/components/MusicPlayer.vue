<template>
  <div
      class="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 flex items-end select-none font-mono"
      :class="isPlayerExpanded ? 'z-50' : 'z-40'"
  >
    <div
        @click="isPlayerExpanded = !isPlayerExpanded"
        :class="[isAudioPlaying ? 'animate-[spin_6s_linear_infinite]' : '', isPlayerExpanded ? 'translate-x-[-15px] rotate-[-45deg] opacity-0 pointer-events-none' : '']"
        class="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-zinc-900 border-4 border-zinc-800 flex items-center justify-center cursor-pointer shadow-2xl hover:scale-105 transition-all duration-300 relative group overflow-hidden bg-[radial-gradient(circle_at_center,#333_10%,#111_80%)]"
    >
      <div
          class="absolute inset-0 border border-white/5 rounded-full bg-[linear-gradient(45deg,transparent_45%,rgba(255,255,255,0.1)_50%,transparent_55%)]"></div>
      <div
          class="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-cyan-500 border border-zinc-950 flex items-center justify-center text-[8px] text-zinc-900 font-bold">
        🎶
      </div>
      <div
          class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] text-cyan-400 font-bold">
        {{ isAudioPlaying ? '暂停' : '展开' }}
      </div>
    </div>

    <transition name="player-slide">
      <div
          v-if="isPlayerExpanded"
          class="w-64 sm:w-72 bg-zinc-900/95 dark:bg-zinc-950/95 border border-zinc-800 text-zinc-200 p-4 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col space-y-3 relative animate-fade-in"
      >
        <button
            @click="isPlayerExpanded = false"
            class="absolute top-2.5 right-3 text-zinc-500 hover:text-rose-400 text-xs transition-colors cursor-pointer"
        >
          [ 收起 ]
        </button>

        <div class="flex items-center space-x-3 pt-1">
          <div
              :class="[isAudioPlaying ? 'animate-[spin_8s_linear_infinite]' : '']"
              class="w-11 h-11 rounded-full bg-zinc-800 border-2 border-zinc-700 flex-shrink-0 flex items-center justify-center text-sm relative bg-[radial-gradient(circle_at_center,#444_20%,#222_80%)]"
          >
            💿
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-xs font-bold text-white truncate tracking-wide">
              {{ currentTrack.title }}
            </div>
            <div class="text-[10px] text-zinc-500 truncate mt-0.5">
              歌手：{{ currentTrack.artist }}
            </div>
          </div>
        </div>

        <div
            class="h-7 bg-zinc-950/60 rounded-lg border border-zinc-800/40 flex items-center justify-center px-2.5 text-[10px] text-cyan-400/90 text-center truncate transition-all"
            :title="displayLyricText"
        >
          {{ displayLyricText }}
        </div>

        <div class="space-y-1">
          <div
              @click="handleProgressSeek"
              ref="progressBarRef"
              class="w-full h-1 bg-zinc-800 rounded-full cursor-pointer relative overflow-hidden"
          >
            <div
                :style="{ width: `${audioProgress}%` }"
                class="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-200"
            ></div>
          </div>
          <div class="flex justify-between items-center text-[9px] text-zinc-500 font-mono">
            <span>{{ formatTime(audioCurrentTime) }}</span>
            <span>{{ formatTime(audioDuration) }}</span>
          </div>
        </div>

        <div class="flex items-center justify-center space-x-6">
          <button @click="handlePrevTrack"
                  class="text-xs text-zinc-400 hover:text-cyan-400 transition-colors cursor-pointer font-bold">[ 上一首 ]
          </button>
          <button
              @click="toggleAudioPlay"
              class="w-8 h-8 rounded-full bg-cyan-500 text-zinc-950 font-bold flex items-center justify-center text-xs hover:scale-105 transition-transform cursor-pointer shadow-md shadow-cyan-500/10"
          >
            {{ isAudioPlaying ? '||' : '▶' }}
          </button>
          <button @click="handleNextTrack"
                  class="text-xs text-zinc-400 hover:text-cyan-400 transition-colors cursor-pointer font-bold">[ 下一首 ]
          </button>
        </div>
      </div>
    </transition>

    <audio
        ref="audioEngine"
        :src="currentTrack.url"
        @timeupdate="onAudioTimeUpdate"
        @loadedmetadata="onAudioMetadataLoaded"
        @ended="handleNextTrack"
        @error="handleAudioError"
        preload="none"
    ></audio>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { showToast } from '~/composables/useTost.js'

const route = useRoute()
const audioEngine = ref(null)
const progressBarRef = ref(null)
const isPlayerExpanded = ref(false)

watch(() => route.fullPath, () => {
  if (import.meta.client && window.innerWidth < 1024 && isPlayerExpanded.value) {
    isPlayerExpanded.value = false
  }
})
const isAudioPlaying = ref(false)
const audioProgress = ref(0)
const audioCurrentTime = ref(0)
const audioDuration = ref(0)
const currentTrackIndex = ref(0)

const playlist = ref([])
const isMusicLoading = ref(false)
const currentLyrics = ref([])
const lyricCache = new Map()
let audioErrorSkipCount = 0

const parseLrc = (lrcText) => {
  if (!lrcText || typeof lrcText !== 'string') return []
  const lines = lrcText.split(/\r?\n/)
  const result = []
  const timeTagRegex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g

  for (const rawLine of lines) {
    const matches = [...rawLine.matchAll(timeTagRegex)]
    if (!matches.length) continue
    const text = rawLine.replace(timeTagRegex, '').trim()
    if (!text) continue

    for (const match of matches) {
      const minutes = Number(match[1])
      const seconds = Number(match[2])
      const msStr = match[3] || '0'
      const fraction = Number(msStr.padEnd(3, '0')) / 1000
      result.push({
        time: minutes * 60 + seconds + fraction,
        text
      })
    }
  }

  return result.sort((a, b) => a.time - b.time)
}

const loadCurrentTrackLyrics = async (lrcUrl) => {
  if (!lrcUrl) {
    currentLyrics.value = []
    return
  }
  if (lyricCache.has(lrcUrl)) {
    currentLyrics.value = lyricCache.get(lrcUrl)
    return
  }
  try {
    const res = await $fetch('/music-api/lyric', { query: { url: lrcUrl } })
    const parsed = res?.code === 200 ? parseLrc(res.lrc) : []
    lyricCache.set(lrcUrl, parsed)
    if (currentTrack.value.lrc === lrcUrl) {
      currentLyrics.value = parsed
    }
  } catch {
    if (currentTrack.value.lrc === lrcUrl) {
      currentLyrics.value = []
    }
  }
}

const loadMusicPlaylist = async () => {
  if (isMusicLoading.value || playlist.value.length > 0) return
  isMusicLoading.value = true
  try {
    const res = await $fetch('/music-api/playlist')
    if (res && res.code === 200 && Array.isArray(res.data) && res.data.length > 0) {
      playlist.value = res.data
    }
  } catch (err) {
    console.warn('歌单拉取失败:', err?.message || err)
  } finally {
    isMusicLoading.value = false
  }
}

const currentTrack = computed(() => playlist.value[currentTrackIndex.value] || {
  title: isMusicLoading.value ? '正在同步歌单...' : '暂无歌曲',
  artist: isMusicLoading.value ? '加载中' : '未知歌手',
  url: '',
  lrc: ''
})

watch(() => currentTrack.value.lrc, (newLrcUrl) => {
  if (import.meta.client) {
    loadCurrentTrackLyrics(newLrcUrl)
  }
})

const currentLyricLine = computed(() => {
  const list = currentLyrics.value
  if (!list.length) return ''
  const t = audioCurrentTime.value + 0.25
  let active = ''
  for (let i = 0; i < list.length; i++) {
    if (list[i].time <= t) {
      active = list[i].text
    } else {
      break
    }
  }
  return active || list[0].text
})

const displayLyricText = computed(() => {
  if (!isAudioPlaying.value) {
    return currentLyricLine.value || '💤 播放器处于挂起静默状态'
  }
  return currentLyricLine.value || '🎵 纯音乐，请欣赏...'
})

const toggleAudioPlay = () => {
  if (!audioEngine.value || !currentTrack.value.url) return
  if (isAudioPlaying.value) {
    audioEngine.value.pause()
    isAudioPlaying.value = false
  } else {
    audioEngine.value.play().then(() => {
      isAudioPlaying.value = true
      audioErrorSkipCount = 0
    }).catch(() => {
      showToast('浏览器安全拦截或当前歌曲不可播，请尝试切歌。', 'warning')
    })
  }
}

const handleAudioError = () => {
  if (!isAudioPlaying.value || playlist.value.length <= 1) {
    isAudioPlaying.value = false
    return
  }
  if (audioErrorSkipCount < 3) {
    audioErrorSkipCount++
    handleNextTrack()
  } else {
    isAudioPlaying.value = false
    audioErrorSkipCount = 0
    showToast('当前歌单音频源暂不可用，请稍后再试。', 'warning')
  }
}

const onAudioTimeUpdate = () => {
  if (!audioEngine.value) return
  audioCurrentTime.value = audioEngine.value.currentTime
  if (audioDuration.value > 0) {
    audioProgress.value = (audioCurrentTime.value / audioDuration.value) * 100
  }
}

const onAudioMetadataLoaded = () => {
  if (!audioEngine.value) return
  audioDuration.value = audioEngine.value.duration
}

const handleProgressSeek = (e) => {
  const bar = progressBarRef.value
  if (!bar || !audioEngine.value || audioDuration.value === 0) return
  const rect = bar.getBoundingClientRect()
  const clickX = e.clientX - rect.left
  const percentage = Math.max(0, Math.min(1, clickX / rect.width))
  audioEngine.value.currentTime = percentage * audioDuration.value
  audioProgress.value = percentage * 100
}

const handleNextTrack = () => {
  if (!playlist.value.length) return
  currentTrackIndex.value = (currentTrackIndex.value + 1) % playlist.value.length
  isAudioPlaying.value = false
  nextTick(() => {
    if (audioEngine.value) {
      audioEngine.value.load()
      toggleAudioPlay()
    }
  })
}

const handlePrevTrack = () => {
  if (!playlist.value.length) return
  currentTrackIndex.value = (currentTrackIndex.value - 1 + playlist.value.length) % playlist.value.length
  isAudioPlaying.value = false
  nextTick(() => {
    if (audioEngine.value) {
      audioEngine.value.load()
      toggleAudioPlay()
    }
  })
}

const formatTime = (secs) => {
  if (isNaN(secs)) return '00:00'
  const m = Math.floor(secs / 60)
  const s = Math.floor(secs % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

onMounted(() => {
  loadMusicPlaylist()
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

.player-slide-enter-active, .player-slide-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.player-slide-enter-from, .player-slide-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}
</style>
