<template>
  <!-- 🎯 调整一：大底座背景深度同步主页暗黑夜空色 bg-[#030408]，并加持 transition 过渡 -->
  <div
      class="min-h-screen bg-slate-50 dark:bg-[#030408] text-slate-900 dark:text-zinc-100 font-mono flex flex-col justify-between transition-colors duration-500 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]">

    <!-- 🎯 调整二：直接注入标准 AppHeader 网关，原地平替原本 100 行繁杂的硬编码段落 -->
    <AppHeader
        v-model:dark="isDark"
        :is-scrolled="true"
        :is-logged-in="isLoggedIn"
        :user-info="userInfo"
        active-category="none"
        :site-name="sysConfig.siteName"
        :site-logo="sysConfig.siteLogo"
        :get-absolute-url="getAbsoluteUrl"
        :handle-logout="handleLogout"
        :open-user-profile-modal="openUserProfileModal"
    />

    <!-- 占位高度线槽 -->
    <div class="h-16 w-full"></div>

    <!-- 🎯 调整三：给 main 容器注入 bg-transparent，防止包裹层遮挡暗黑夜空底座 -->
    <main class="max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 flex-1 animate-matrix-fade bg-transparent">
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
import { ref, computed, onMounted, watch } from 'vue'
import { $apiFetch } from "~/composables/useApi.js"
import { openGlobalAuth, syncAuthWithStorage, useIsLoginState } from "~/composables/userAuth.js"
import { showToast } from "~/composables/useTost.js"

// 🎯 调整四：无用状态直接抹去，抽屉栏的管理权已打包上交组件内部层级管理
const userInfo = ref(useState('global_auth_user_info_data', () => ({username: '', avatar: '🛸'})))
const isDark = ref(false)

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
  showToast('🔒 凭证已安全卸载。', 'success')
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

    // 🎯 调整六：水合追溯缓存，确保归档页在首屏展现时皮肤状态不出戏
    const savedTheme = localStorage.getItem('blog_theme')
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      isDark.value = true
      document.documentElement.classList.add('dark')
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

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>