<template>
  <div
      class="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-mono flex flex-col justify-between transition-colors duration-300">

    <header
        class="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-zinc-900/80 border-b border-slate-100 dark:border-zinc-800 backdrop-blur-md shadow-sm transition-all duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div class="flex items-center space-x-3 cursor-pointer" @click="navigateTo('/')">
          <div
              class="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 p-[1.5px] shadow-md shadow-blue-500/20 flex items-center justify-center flex-shrink-0">
            <img
                :src="getAbsoluteUrl(sysConfig.siteLogo)"
                alt="Logo"
                class="w-full h-full rounded-[7px] object-cover bg-white dark:bg-zinc-900"
            />
          </div>
          <span
              class="hidden sm:inline-block text-base sm:text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-950 via-slate-800 to-slate-900 dark:from-zinc-50 dark:via-zinc-200 dark:to-zinc-300 transition-colors duration-300 truncate max-w-[130px] sm:max-w-none tracking-wide select-none"
          >
  {{ sysConfig.siteName }}
</span>
        </div>

        <nav class="hidden md:flex items-center space-x-8">
          <NuxtLink to="/"
                    class="text-sm font-medium text-slate-600 dark:text-zinc-400 hover:text-blue-500 transition-colors">
            首页
          </NuxtLink>
          <NuxtLink to="/public" class="text-sm font-bold text-blue-500 transition-colors">归档</NuxtLink>
          <NuxtLink to="/message/borad"
                    class="text-sm font-medium text-slate-600 dark:text-zinc-400 hover:text-blue-500 transition-colors">
            留言板
          </NuxtLink>
          <NuxtLink to="/friends"
                    class="text-sm font-medium text-slate-600 dark:text-zinc-400 hover:text-blue-500 transition-colors">
            友链
          </NuxtLink>
        </nav>

        <div class="flex items-center space-x-2 sm:space-x-4">
          <div class="hidden md:flex items-center">
            <button
                v-if="!isLoggedIn"
                @click="openGlobalAuth(true)"
                class="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:border-blue-500 hover:text-blue-500 dark:border-zinc-800 dark:text-zinc-400 text-xs font-mono font-bold transition-all"
            >
              [ 登录 ]
            </button>
            <div
                v-else
                class="flex items-center space-x-2.5 px-3 py-1.5 rounded-xl border bg-slate-100/80 dark:bg-zinc-800/80 border-slate-200/60 dark:border-zinc-700/60 text-slate-700 dark:text-zinc-300 text-xs font-mono"
            >
              <span class="flex items-center gap-1.5" @click="openUserProfileModal()">
                <img
                    v-if="userInfo.avatar && (userInfo.avatar.startsWith('http') || !userInfo.avatar.includes('分'))"
                    :src="getAbsoluteUrl(userInfo.avatar)"
                    class="w-5 h-5 rounded-full object-cover border border-blue-500/20"
                    alt="User Avatar"
                />
                <span v-else>{{ userInfo.avatar || '🛸' }}</span>
                <span class="font-bold">{{ userInfo.username }}</span>
              </span>
              <span class="opacity-35">|</span>
              <a href="https://admin.aifiee.cn" target="_blank"
                 class="text-blue-500 dark:text-cyan-400 hover:underline text-[11px]">控制台 ↗</a>
              <button @click="handleLogout" class="text-rose-500 hover:underline text-[11px] ml-0.5">[ 登出 ]</button>
            </div>
          </div>

          <button
              @click="isMobileMenuExpanded = !isMobileMenuExpanded"
              class="flex md:hidden p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 transition-all duration-200 z-[70]"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path v-if="!isMobileMenuExpanded" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M4 6h16M4 12h16M4 18h16"/>
              <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <transition name="drawer-fade">
      <div v-if="isMobileMenuExpanded" class="fixed inset-0 z-[65] md:hidden flex justify-end select-none">
        <div class="absolute inset-0 bg-zinc-950/60 backdrop-blur-md" @click="isMobileMenuExpanded = false"></div>

        <div class="relative w-80 h-full bg-white dark:bg-zinc-900 shadow-[-10px_0_30px_-5px_rgba(15,23,42,0.15)] p-6 flex flex-col justify-between font-mono animate-drawer-slide z-10 border-l border-slate-100 dark:border-zinc-800">
          <!--          <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500"></div>-->

          <div class="space-y-8 pt-12">
            <div class="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-4">
              <span class="text-[10px] text-slate-400 dark:text-zinc-500 font-bold tracking-[0.2em] uppercase">长风破浪会有时，直挂云帆济沧海</span>
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>

            <div>
              <div class="text-[11px] font-black text-slate-900 dark:text-zinc-200 uppercase tracking-[0.25em] mb-4 flex items-center">
                <span class="w-1.5 h-3 bg-blue-600 rounded-sm mr-2"></span>
                导航
              </div>

              <div class="flex flex-col space-y-1.5">
                <NuxtLink
                    to="/"
                    @click="isMobileMenuExpanded = false; handleCategorySelect('all')"
                    class="group relative py-3 px-4 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-between overflow-hidden"
                    :class="['text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/40']"
                >
                  <!--                  <span v-if="activeCategory === 'all'" class="absolute left-0 top-0 bottom-0 w-1 bg-cyan-400"></span>-->
                  <span>首页</span>
                </NuxtLink>

                <NuxtLink
                    to="/public"
                    @click="isMobileMenuExpanded = false"
                    class="group relative py-3 px-4 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-between text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/40"
                >
                  <span>归档</span>
                </NuxtLink>

                <NuxtLink
                    to="/message/borad"
                    @click="isMobileMenuExpanded = false"
                    class="group relative py-3 px-4 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-between text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/40"
                >
                  <span>留言板</span>
                </NuxtLink>

                <NuxtLink
                    to="/friends"
                    @click="isMobileMenuExpanded = false"
                    class="group relative py-3 px-4 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-between text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/40"
                >
                  <span>友链</span>
                </NuxtLink>
              </div>
            </div>
          </div>

          <div class="mt-auto pt-6 border-t border-slate-100 dark:border-zinc-800 bg-gradient-to-t from-white via-white to-transparent dark:from-zinc-900 dark:via-zinc-900 pb-4">
            <div v-if="!isLoggedIn">
              <button
                  @click="isMobileMenuExpanded = false; openGlobalAuth(true)"
                  class="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all tracking-widest uppercase cursor-pointer"
              >
                登录
              </button>
            </div>

            <div v-else class="space-y-4">
              <div @click="openUserProfileModal()" class="flex items-center space-x-3 bg-slate-50/80 dark:bg-zinc-950/40 p-3.5 rounded-xl border border-slate-100 dark:border-zinc-800/60 shadow-inner relative overflow-hidden">
                <div class="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-blue-500/5 to-transparent"></div>

                <img
                    v-if="userInfo.avatar && (userInfo.avatar.startsWith('http') || !userInfo.avatar.includes('分'))"
                    :src="getAbsoluteUrl(userInfo.avatar)"
                    class="w-9 h-9 rounded-full object-cover border-2 border-purple-500/20 shadow-sm"
                    alt="Avatar"
                />
                <span v-else class="text-2xl">{{ userInfo.avatar || '🛸' }}</span>

                <div class="truncate flex-1">
                  <div class="text-xs font-black text-slate-950 dark:text-zinc-100 tracking-wide">{{ userInfo.username }}</div>
                  <div class="text-[9px] text-emerald-500 font-bold mt-0.5 uppercase tracking-[0.1em] flex items-center gap-1">
                    <span class="w-1 h-1 rounded-full bg-emerald-500"></span>
                    Authenticated
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5 text-center text-[11px]">
                <a
                    href="https://admin.aifiee.cn"
                    target="_blank"
                    class="py-3 bg-slate-900 hover:bg-slate-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white rounded-xl font-bold transition-all duration-200 active:scale-[0.97] shadow-sm flex items-center justify-center gap-1"
                >
                  控制台 ↗
                </a>
                <button
                    @click="isMobileMenuExpanded = false; handleLogout()"
                    class="py-3 border border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 font-bold rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-200 active:scale-[0.97]"
                >
                  [ 登出 ]
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <div class="h-16 w-full"></div>

    <main class="max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 flex-1 animate-matrix-fade">
      <div class="border-b border-slate-200 dark:border-zinc-800 pb-6 mb-10 relative select-none">
        <div class="absolute -top-1 -left-1 w-2 h-2 bg-blue-600 animate-pulse"></div>
        <div class="flex items-center space-x-3 mb-2">
          <span class="w-1.5 h-4 bg-blue-600 rounded-sm"></span>
          <h2 class="text-sm font-black tracking-[0.2em] text-slate-950 dark:text-zinc-100 uppercase">
            文章归档
          </h2>
        </div>
        <p class="text-xs text-slate-400 dark:text-zinc-500 font-sans leading-relaxed">
          全量博文资产时序矩阵，按年、月执行流式装填归档。当前共计 <span
            class="text-blue-500 dark:text-cyan-400 font-bold font-mono tabular-nums">{{ totalCount }}</span> 篇数据。
        </p>
      </div>

      <div class="mb-10 flex flex-wrap gap-2 select-none">
        <button
            @click="selectedYear = 'all'"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 border cursor-pointer active:scale-95"
            :class="[selectedYear === 'all' ? 'bg-slate-900 text-white border-slate-950 dark:bg-white dark:text-zinc-950 dark:border-white shadow-sm' : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50']"
        >
          全部年份
        </button>
        <button
            v-for="year in availableYears"
            :key="year"
            @click="selectedYear = year"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 border cursor-pointer active:scale-95 tabular-nums"
            :class="[selectedYear === year ? 'bg-slate-900 text-white border-slate-950 dark:bg-white dark:text-zinc-950 dark:border-white shadow-sm' : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50']"
        >
          {{ year }} 年
        </button>
      </div>

      <div class="space-y-6" v-if="loading && timelineGroups.length === 0">
        <div v-for="n in 2" :key="n"
             class="animate-pulse bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/60 rounded-2xl p-6 h-40"></div>
      </div>

      <div v-if="!loading && timelineGroups.length === 0"
           class="text-center py-20 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl">
        <p class="text-xs text-slate-400 dark:text-zinc-500">[ 暂无匹配的时序归档博文载波 ]</p>
      </div>

      <div v-else class="relative border-l-2 border-slate-200/80 dark:border-zinc-800 ml-4 pl-6 sm:pl-8 space-y-12">
        <div v-for="group in timelineGroups" :key="group.year" class="relative">
          <div
              class="absolute -left-[45px] sm:-left-[53px] top-[-6px] bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950 border-4 border-slate-50 dark:border-zinc-950 px-2.5 py-1 rounded-xl text-xs font-black tracking-wider shadow-md tabular-nums">
            {{ group.year }}
          </div>

          <div class="space-y-4 pt-8">
            <div
                v-for="article in group.list"
                :key="article.id"
                class="group relative bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 hover:border-blue-500/30 dark:hover:border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-xl hover:shadow-slate-100/50 dark:hover:shadow-zinc-950/40 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <span
                  class="absolute -left-[31px] sm:-left-[39px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-zinc-700 border-2 border-white dark:border-zinc-950 group-hover:bg-blue-500 dark:group-hover:bg-cyan-400 group-hover:scale-125 transition-all duration-300 z-10"></span>

              <div class="flex items-start space-x-4 min-w-0">
                <span
                    class="text-xs font-bold text-slate-400 dark:text-zinc-500 bg-slate-50 dark:bg-zinc-950 px-2 py-1 rounded-lg tabular-nums mt-0.5 flex-shrink-0 border border-transparent dark:border-zinc-800/40">
                  {{ formatDateMD(article.createTime) }}
                </span>
                <div class="min-w-0">
                  <NuxtLink :to="`/article/${article.id}`">
                    <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100 group-hover:text-blue-500 dark:group-hover:text-cyan-400 transition-colors cursor-pointer truncate pr-2 font-sans leading-snug">
                      {{ article.title }}
                    </h3>
                  </NuxtLink>
                  <p class="text-[11px] text-slate-400 dark:text-zinc-500 font-sans mt-1 line-clamp-1">
                    {{ article.summary }}
                  </p>
                </div>
              </div>

              <div class="flex items-center space-x-3 flex-shrink-0 justify-end">
                <span
                    class="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400 border border-blue-100/50 dark:border-blue-900/30 font-sans">
                  {{ article.categoryName || '未分类' }}
                </span>
                <span class="text-[10px] text-slate-400 dark:text-zinc-500 tabular-nums flex items-center">
                  👁️ {{ article.views || 0 }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <div class="w-full h-4"></div>
  </div>
</template>

<script setup>
import {ref, computed, onMounted} from 'vue'
import {$apiFetch} from "~/composables/useApi.js"
import {openGlobalAuth, syncAuthWithStorage, useIsLoginState} from "~/composables/userAuth.js"

const isMobileMenuExpanded = ref(false)
const userInfo = ref(useState('global_auth_user_info_data', () => ({username: '', avatar: '🛸'})))

const loading = ref(false)
const rawArticles = ref([])
const totalCount = ref(0)
const selectedYear = ref('all')

const sysConfig = useSysConfigState()
const isLoggedIn = computed(() => useIsLoginState().value)

const fetchAllArchiveData = async () => {
  loading.value = true
  try {
    const res = await $apiFetch('/api/v1/public/article/page', {
      method: 'GET',
      query: {current: 1, size: 200, status: 1}
    })
    if (res && res.code === 200 && res.data) {
      rawArticles.value = res.data.records || []
      totalCount.value = res.data.total || 0
    }
  } catch (e) {
    console.error("🚨 归档同步接口熔断降级:", e.message)
    rawArticles.value = [
      {
        id: 101,
        title: 'Spring Boot 3.4.1 实战：深度构建 AOP 全局操作日志',
        summary: '深度构建全局操作日志拦截落库配置...',
        categoryName: '后端架构',
        createTime: '2026-06-18',
        views: 3120
      },
      {
        id: 102,
        title: 'Nuxt 3 服务端渲染 (SSR) 与静态生成抉择模型',
        summary: '前台内容呈现、加载速率及 SEO 搜索引擎收录的双重挑战...',
        categoryName: '前端开发',
        createTime: '2026-04-12',
        views: 1850
      },
      {
        id: 103,
        title: 'Redis 7.0 内存击穿高频缓存击穿的流式架构防线设计',
        summary: '高并发场景下的多级缓存加固实战...',
        categoryName: '后端架构',
        createTime: '2025-11-05',
        views: 4290
      }
    ]
    totalCount.value = rawArticles.value.length
  } finally {
    loading.value = false
  }
}

const handleLogout = () => {
  localStorage.removeItem('blog_token')
  localStorage.removeItem('blog_userInfo')
  useIsLoginState().value = false
  userInfo.value = {username: '', avatar: '🛸', role: ''}
  showToast('🔒 节点凭证已安全卸载。', 'success')
}

const availableYears = computed(() => {
  const yearsSet = new Set()
  rawArticles.value.forEach(item => {
    if (item.createTime) yearsSet.add(item.createTime.substring(0, 4))
  })
  return Array.from(yearsSet).sort((a, b) => b - a)
})

const timelineGroups = computed(() => {
  const filtered = rawArticles.value.filter(item => {
    if (selectedYear.value === 'all') return true
    return item.createTime && item.createTime.startsWith(selectedYear.value)
  })
  const groupsMap = {}
  filtered.forEach(item => {
    const year = item.createTime ? item.createTime.substring(0, 4) : 'UNKNOWN'
    if (!groupsMap[year]) groupsMap[year] = []
    groupsMap[year].push(item)
  })
  return Object.keys(groupsMap).sort((a, b) => b - a).map(year => ({
    year: year,
    list: groupsMap[year].sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  }))
})

const getAbsoluteUrl = (path) => {
  if (!path || path.startsWith('http')) return path
  return `${sysConfig.value.ossHost}/${path}`
}

const formatDateMD = (dateStr) => {
  if (!dateStr || dateStr.length < 10) return '--/--'
  return dateStr.substring(5, 10).replace('-', '/')
}
const checkLocalAuth = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('blog_token')
    const user = localStorage.getItem('blog_userInfo')
    if (token && user) {
      userInfo.value = JSON.parse(user)
    }
  }
}

onMounted(() => {
  checkLocalAuth()
  fetchAllArchiveData()
  syncAuthWithStorage()
})
</script>

<style scoped>
.animate-matrix-fade {
  animation: matrixFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes matrixFade {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 🌟 移动端抽屉侧边栏平滑移入动画 */
.drawer-fade-enter-active, .drawer-fade-leave-active {
  transition: all 0.3s ease;
}

.drawer-fade-enter-from, .drawer-fade-leave-to {
  opacity: 0;
}

.animate-drawer-slide {
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.drawer-fade-enter-from .animate-drawer-slide,
.drawer-fade-leave-to .animate-drawer-slide {
  transform: translateX(100%);
}

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>