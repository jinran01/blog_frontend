<template>
  <div class="w-full">
    <header
        :class="[
        isScrolled
          ? 'bg-white/80 dark:bg-zinc-900/80 border-b border-slate-100 dark:border-zinc-800 backdrop-blur-md shadow-sm'
          : 'bg-transparent border-b border-transparent text-white dark:text-white'
      ]"
        class="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
    >
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div class="flex items-center space-x-3 cursor-pointer" @click="$emit('category-select', 'all')">
          <div class="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 p-[1.5px] shadow-md shadow-blue-500/20 flex items-center justify-center flex-shrink-0">
            <img
                :src="getAbsoluteUrl(siteLogo)"
                alt="Logo"
                class="w-full h-full rounded-[7px] object-cover bg-white dark:bg-zinc-900"
            />
          </div>

          <span
              :class="[isScrolled ? 'text-slate-900 dark:text-zinc-50' : 'text-white']"
              class="text-base sm:text-xl font-black transition-colors duration-300 truncate max-w-[130px] sm:max-w-[none] tracking-wide select-none"
          >
            {{ siteName }}
          </span>
        </div>

        <nav class="hidden md:flex items-center space-x-8">
          <NuxtLink
              to="/"
              class="text-sm font-bold hover:text-blue-500 transition-colors"
              :class="[
                activeCategory === 'all'
                  ? 'text-blue-500 font-extrabold'
                  : (isScrolled ? 'text-slate-600 dark:text-zinc-300' : 'text-slate-100 dark:text-slate-200')
              ]"
              @click="$emit('category-select', 'all')"
          >首页
          </NuxtLink>
          <NuxtLink
              to="/public"
              class="text-sm font-bold hover:text-blue-500 transition-colors"
              :class="[$route.path === '/public' ? 'text-blue-500' : (isScrolled ? 'text-slate-600 dark:text-zinc-300' : 'text-slate-100 dark:text-slate-200')]"
          >归档
          </NuxtLink>
          <NuxtLink
              to="/message/board"
              class="text-sm font-bold hover:text-blue-500 transition-colors"
              :class="[$route.path === '/message/board' ? 'text-blue-500' : (isScrolled ? 'text-slate-600 dark:text-zinc-300' : 'text-slate-100 dark:text-slate-200')]"
          >留言板
          </NuxtLink>
          <NuxtLink
              to="/friends"
              class="text-sm font-bold hover:text-blue-500 transition-colors"
              :class="[$route.path === '/friends' ? 'text-blue-500' : (isScrolled ? 'text-slate-600 dark:text-zinc-300' : 'text-slate-100 dark:text-slate-200')]"
          >友链
          </NuxtLink>
        </nav>

        <div class="flex items-center space-x-2 sm:space-x-4">
          <!-- 🔍 大屏（md及以上）独占：极客无缝伸缩搜索输入框 -->
          <div class="relative hidden md:block">
            <input
                v-model="searchKeyword"
                type="text"
                placeholder="搜索文章...（回车）"
                @keyup.enter="triggerSearch"
                :class="[isScrolled ? 'bg-slate-100 dark:bg-zinc-800/80 border-slate-200 dark:border-zinc-700/60 text-slate-900 dark:text-zinc-100' : 'bg-white/10 border-white/10 text-white placeholder-white/50 backdrop-blur-sm focus:bg-white/20']"
                class="w-40 focus:w-60 px-3 py-1.5 rounded-xl border text-xs transition-all duration-300 focus:outline-none focus:border-blue-500 dark:focus:border-cyan-400 font-sans shadow-inner"
            />
            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] opacity-40 font-mono pointer-events-none">↵</span>
          </div>

          <!-- 🔍 小屏（md以下）独占：小巧放大镜按钮，点击直接轰开独立搜索弹窗 -->
          <button
              @click="openDirectEmptySearchModal"
              :class="[isScrolled ? 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300' : 'bg-white/10 text-white backdrop-blur-sm hover:bg-white/20']"
              class="p-2 rounded-lg transition-all duration-200 hover:scale-105 md:hidden"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </button>

          <div class="hidden md:flex items-center">
            <button
                v-if="!isLoggedIn"
                @click="openGlobalAuth(true)"
                :class="[isScrolled ? 'border-slate-200 text-slate-600 hover:border-blue-500 hover:text-blue-500 dark:border-zinc-800 dark:text-zinc-400' : 'border-white/20 text-white hover:border-white bg-white/5 backdrop-blur-sm']"
                class="px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all"
            >
              [ 登录 ]
            </button>

            <div
                v-else
                :class="[isScrolled ? 'bg-slate-100/80 dark:bg-zinc-800/80 border-slate-200/60 dark:border-zinc-700/60 text-slate-700 dark:text-zinc-300' : 'bg-white/10 border-white/10 text-white backdrop-blur-sm']"
                class="flex items-center space-x-2.5 px-3 py-1.5 rounded-xl border text-xs font-mono min-w-0 max-w-full overflow-hidden"
            >
              <span class="inline-flex items-center gap-1.5 min-w-0 cursor-pointer select-none" @click="openUserProfileModal()">
                <img
                    v-if="isImageAvatar(userInfo?.avatar)"
                    :src="getAbsoluteUrl(userInfo.avatar)"
                    class="w-5 h-5 rounded-full object-cover border border-blue-500/20 flex-shrink-0"
                    alt="User Avatar"
                />
                <span v-else class="flex-shrink-0">{{ userInfo.avatar || '🛸' }}</span>
                <span class="font-bold truncate break-all max-w-[70px] sm:max-w-[150px]" :class="[isScrolled ? 'text-slate-900 dark:text-zinc-100' : 'text-white']" :title="userInfo.nickname">
                  {{ userInfo.nickname }}
                </span>
              </span>

              <span class="opacity-35 flex-shrink-0">|</span>
              <a href="https://admin.aifiee.cn" target="_blank" rel="noopener noreferrer" class="hover:underline text-[11px] flex-shrink-0" :class="[isScrolled ? 'text-blue-500 dark:text-cyan-400' : 'text-cyan-300 font-bold']">控制台</a>
              <span class="opacity-35 flex-shrink-0">|</span>
              <button @click="handleLogout" class="hover:underline text-[11px] ml-0.5 flex-shrink-0 font-bold whitespace-nowrap" :class="[isScrolled ? 'text-rose-500' : 'text-rose-400']">[ 登出 ]</button>
            </div>
          </div>

          <button
              @click="localDark = !localDark"
              :class="[isScrolled ? 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300' : 'bg-white/10 text-white backdrop-blur-sm hover:bg-white/20']"
              class="p-2 rounded-lg transition-all duration-200 hover:scale-105"
          >
            <svg v-if="!localDark" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M14.25 12a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"/>
            </svg>
            <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
            </svg>
          </button>

          <button
              @click="isMobileMenuExpanded = !isMobileMenuExpanded"
              :class="[isScrolled ? 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300' : 'bg-white/10 text-white backdrop-blur-sm']"
              class="flex md:hidden p-2 rounded-lg transition-all duration-200 z-[70]"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path v-if="!isMobileMenuExpanded" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
              <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- 🎯 调整二：移动端侧边栏抽屉 -->
    <transition name="drawer-fade">
      <div v-if="isMobileMenuExpanded" class="fixed inset-0 z-[65] md:hidden flex justify-end select-none">
        <div class="absolute inset-0 bg-zinc-950/60 backdrop-blur-md" @click="isMobileMenuExpanded = false"></div>

        <div class="relative w-80 h-full bg-white dark:bg-zinc-900 shadow-[-10px_0_30px_-5px_rgba(15,23,42,0.15)] p-6 flex flex-col justify-between font-mono animate-drawer-slide z-10 border-l border-slate-100 dark:border-zinc-800">
          <div class="space-y-8 pt-12">
            <div class="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-4">
              <span class="text-[10px] text-slate-400 dark:text-zinc-500 font-bold tracking-[0.2em] uppercase">长风破浪会有时，直挂云帆济沧海</span>
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>

            <div>
              <div class="text-[11px] font-black text-slate-900 dark:text-zinc-200 uppercase tracking-[0.25em] mb-4 flex items-center">
                <span class="w-1.5 h-3 bg-blue-600 rounded-sm mr-2"></span>导航
              </div>


              <div class="flex flex-col space-y-1.5">
                <NuxtLink to="/" @click="isMobileMenuExpanded = false; $emit('category-select', 'all')" class="group relative py-3 px-4 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-zinc-800/40" :class="[activeCategory === 'all' ? 'text-blue-500 bg-slate-50 dark:bg-zinc-800/50' : 'text-slate-700 dark:text-zinc-300']">
                  <span>首页</span>
                </NuxtLink>
                <NuxtLink to="/public" @click="isMobileMenuExpanded = false" class="group relative py-3 px-4 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-zinc-800/40" :class="[$route.path === '/public' ? 'text-blue-500 bg-slate-50 dark:bg-zinc-800/50' : 'text-slate-700 dark:text-zinc-300']">
                  <span>归档</span>
                </NuxtLink>
                <NuxtLink to="/message/board" @click="isMobileMenuExpanded = false" class="group relative py-3 px-4 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-zinc-800/40" :class="[$route.path === '/message/board' ? 'text-blue-500 bg-slate-50 dark:bg-zinc-800/50' : 'text-slate-700 dark:text-zinc-300']">
                  <span>留言板</span>
                </NuxtLink>
                <NuxtLink to="/friends" @click="isMobileMenuExpanded = false" class="group relative py-3 px-4 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-zinc-800/40" :class="[$route.path === '/friends' ? 'text-blue-500 bg-slate-50 dark:bg-zinc-800/50' : 'text-slate-700 dark:text-zinc-300']">
                  <span>友链</span>
                </NuxtLink>
              </div>
            </div>
          </div>

          <div class="mt-auto pt-6 border-t border-slate-100 dark:border-zinc-800 bg-gradient-to-t from-white via-white to-transparent dark:from-zinc-900 dark:via-zinc-900 pb-4">
            <div v-if="!isLoggedIn">
              <button @click="isMobileMenuExpanded = false; openGlobalAuth(true)" class="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all tracking-widest uppercase cursor-pointer">登录</button>
            </div>

            <div v-else class="space-y-4">
              <div @click="openUserProfileModal()" class="flex items-center space-x-3 bg-slate-50/80 dark:bg-zinc-950/40 p-3.5 rounded-xl border border-slate-100 dark:border-zinc-800/60 shadow-inner relative overflow-hidden">
                <img v-if="isImageAvatar(userInfo?.avatar)" :src="getAbsoluteUrl(userInfo.avatar)" class="w-9 h-9 rounded-full object-cover border-2 border-purple-500/20 shadow-sm" alt="Avatar"/>
                <span v-else class="text-2xl">{{ userInfo.avatar || '🛸' }}</span>
                <div class="truncate flex-1">
                  <div class="text-xs font-black text-slate-950 dark:text-zinc-100 tracking-wide">{{ userInfo.nickname }}</div>
                  <div class="text-[9px] text-emerald-500 font-bold mt-0.5 uppercase tracking-[0.1em] flex items-center gap-1">
                    <span class="w-1 h-1 rounded-full bg-emerald-500"></span>在线
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5 text-center text-[11px]">
                <a href="https://admin.aifiee.cn" target="_blank" rel="noopener noreferrer" class="py-3 bg-slate-900 hover:bg-slate-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white rounded-xl font-bold transition-all duration-200 active:scale-[0.97] shadow-sm flex items-center justify-center gap-1">控制台 ↗</a>
                <button @click="isMobileMenuExpanded = false; handleLogout()" class="py-3 border border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 font-bold rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-200 active:scale-[0.97]">[ 登出 ]</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- 🎯 独立的高保真 ES 全局搜索弹窗舱 (Search Modal) -->
    <transition name="drawer-fade">
      <div v-if="isSearchModalOpen" class="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4 sm:px-6 select-none">
        <div class="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm" @click="closeSearchModal"></div>

        <div class="relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[75vh] font-sans transition-all duration-300">

          <!-- 弹窗顶栏搜索框区域 -->
          <div class="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800/80 px-4 py-3 bg-slate-50/50 dark:bg-zinc-900/50">
            <div class="flex items-center flex-1 space-x-2 text-slate-400 dark:text-zinc-500">
              <span class="text-sm">🔍</span>
              <input
                  v-model="modalSearchKeyword"
                  type="text"
                  placeholder="输入关键字开始在矩阵中检索..."
                  @keyup.enter="executeSearchStream(modalSearchKeyword)"
                  class="w-full bg-transparent border-none text-xs text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none"
              />
            </div>
            <button @click="closeSearchModal" class="text-[10px] font-mono border border-slate-200 dark:border-zinc-800 px-2 py-0.5 rounded-md text-slate-400 dark:text-zinc-500 hover:text-rose-500 dark:hover:text-rose-400 transition-colors cursor-pointer">
              关闭
            </button>
          </div>

          <!-- 弹窗展示内容滚屏舱 -->
          <div class="flex-1 overflow-y-auto p-4 space-y-4">
            <div v-if="isSearchLoading" class="py-12 flex flex-col items-center justify-center text-center text-xs font-mono text-slate-400">
              <span class="animate-spin mb-2 text-lg">⏳</span>
              <span>正在穿透 ES 倒排索引矩阵...</span>
            </div>

            <div v-else-if="searchResults.length === 0" class="py-16 flex flex-col items-center justify-center text-center font-mono">
              <span class="text-3xl mb-3">👽</span>
              <h4 class="text-xs font-black text-slate-900 dark:text-zinc-200">未找到资源</h4>
              <p class="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">
                {{ modalSearchKeyword ? `未找到任何与 [${modalSearchKeyword}] 匹配的文章` : '输入任意内容激活全局索引检索' }}
              </p>
            </div>

            <div v-else class="space-y-3.5">
              <div
                  v-for="article in searchResults"
                  :key="article.id"
                  class="group border border-slate-100 dark:border-zinc-800/60 rounded-xl p-4 bg-slate-50/50 dark:bg-zinc-950/20 hover:border-blue-500 dark:hover:border-cyan-500 hover:bg-white dark:hover:bg-zinc-900 transition-all duration-200 cursor-pointer"
                  @click="navigateToArticle(article.id)"
              >
                <h4
                    class="text-sm font-black text-slate-900 dark:text-zinc-100 group-hover:text-blue-500 dark:group-hover:text-cyan-400 transition-colors leading-snug"
                    v-html="article.title"
                ></h4>
                <p
                    class="text-[11px] text-slate-400 dark:text-zinc-500 mt-1.5 line-clamp-2 leading-relaxed font-sans"
                    v-html="article.content"
                ></p>
                <div class="mt-3 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>✍️ {{ article.authorName }}</span>
                  <span class="text-blue-500 dark:text-cyan-400 group-hover:underline">阅读全文 →</span>
                </div>
              </div>
            </div>
          </div>

          <div class="border-t border-slate-100 dark:border-zinc-800/80 px-4 py-2 bg-slate-50/30 dark:bg-zinc-950/10 flex items-center justify-between text-[9px] text-slate-400 font-mono">
            <span>🔍 检索词: {{ modalSearchKeyword || '无' }}</span>
            <span>命中结果: {{ searchResults.length }} 条</span>
          </div>

        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { $apiFetch } from "~/composables/useApi.js"
import { useSysConfigState } from "~/composables/blogConfig.js"
import { useTheme } from "~/composables/useTheme.js"
import { useAssetUrl } from "~/composables/useAssetUrl.js"
import { isImageAvatar, logoutUser, openGlobalAuth, openUserProfileModal, useIsLoginState, useUserInfoState } from "~/composables/userAuth.js"
import { sanitizeSearchHighlight } from "~/utils/sanitize.js"

const router = useRouter()

defineEmits(['category-select'])

const props = defineProps({
  isScrolled: { type: Boolean, default: true },
  activeCategory: { type: String, default: 'none' }
})

const sysConfig = useSysConfigState()
const { isDark: localDark } = useTheme()
const { getAbsoluteUrl } = useAssetUrl()
const isLoggedIn = computed(() => useIsLoginState().value)
const userInfo = useUserInfoState()
const siteName = computed(() => sysConfig.value?.siteName || "Fiee's Blog")
const siteLogo = computed(() => sysConfig.value?.siteLogo || '')
const handleLogout = () => logoutUser('🔒 凭证已安全卸载。')

// 📡 搜索与弹窗专用响应式状态机
const searchKeyword = ref('')
const modalSearchKeyword = ref('')
const isSearchModalOpen = ref(false)
const isSearchLoading = ref(false)
const searchResults = ref([])

// 📡 异步执行穿透 ES 的全文网络流检索
const executeSearchStream = async (keyword) => {
  if (!keyword.trim()) return
  isSearchLoading.value = true

  try {
    const res = await $apiFetch('/api/v1/public/search/article', {
      method: 'GET',
      query: { keyword: keyword.trim() }
    })

    if (res && res.code === 200 && res.data) {
      searchResults.value = res.data.map(item => ({
        ...item,
        title: sanitizeSearchHighlight(item.title),
        content: sanitizeSearchHighlight(item.content)
      }))
      // keyword.value=""
      searchKeyword.value = ''
      // modalSearchKeyword.value = ''
    } else {
      searchResults.value = []
    }
  } catch (err) {
    console.error("🚨 弹窗端 ES 搜索流异常断开:", err.message)
    searchResults.value = []
  } finally {
    isSearchLoading.value = false
  }
}

// 🎯 大屏输入框回车：正常触发同步并启动弹窗查询
const triggerSearch = async () => {
  const keyword = searchKeyword.value.trim()
  if (!keyword) return

  modalSearchKeyword.value = keyword
  isSearchModalOpen.value = true

  await executeSearchStream(keyword)
}

// 🎯 小屏专属机制：小屏下点击放大镜，直接开启“干净空白”的搜索大舱，由弹窗内部 input 接管输入
const openDirectEmptySearchModal = () => {
  searchKeyword.value = ''
  modalSearchKeyword.value = ''
  searchResults.value = []
  isSearchModalOpen.value = true
}

const navigateToArticle = (id) => {
  closeSearchModal()
  router.push(`/article/${id}`)
}

const closeSearchModal = () => {
  isSearchModalOpen.value = false
  searchResults.value = []
}

const handleKeydown = (e) => {
  if (e.key === 'Escape' && isSearchModalOpen.value) {
    closeSearchModal()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})

const isMobileMenuExpanded = ref(false)
</script>