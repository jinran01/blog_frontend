<template>
  <div
      class="min-h-screen bg-slate-50 dark:bg-[#030408] text-slate-900 dark:text-zinc-100 font-mono flex flex-col justify-between transition-colors duration-500 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]">

    <AppHeader />

    <!-- 顶栏占位 -->
    <div class="h-16 w-full"></div>

    <main class="max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 flex-1 animate-matrix-fade bg-transparent">
      <div class="border-b border-slate-200 dark:border-zinc-800 pb-6 mb-10 relative select-none">
        <div class="absolute -top-1 -left-1 w-2 h-2 bg-blue-600 animate-pulse"></div>
        <div class="flex items-center space-x-3 mb-2">
          <span class="w-1.5 h-4 bg-blue-600 rounded-sm"></span>
          <h1 class="text-sm font-black tracking-[0.2em] text-slate-950 dark:text-zinc-100 uppercase">
            文章归档
          </h1>
        </div>
        <p class="text-xs text-slate-400 dark:text-zinc-500 font-sans leading-relaxed">
          按年月整理的全部已发布文章时间线。当前已加载 <span
            class="text-blue-500 dark:text-cyan-400 font-bold font-mono tabular-nums">{{ loadedCount }}</span>/<span
            class="text-blue-500 dark:text-cyan-400 font-bold font-mono tabular-nums">{{ totalCount }}</span> 篇文章。
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8 select-none">
        <div class="bg-white/90 dark:bg-zinc-900/90 border border-slate-100 dark:border-zinc-800/80 rounded-2xl px-4 py-3 shadow-sm">
          <p class="text-[10px] font-black text-slate-400 dark:text-zinc-500 tracking-[0.18em]">总文章</p>
          <div class="mt-1 flex items-end justify-between gap-3">
            <span class="text-xl font-black text-slate-950 dark:text-zinc-100 tabular-nums">{{ totalCount }}</span>
            <span class="text-[10px] font-mono text-blue-500 dark:text-cyan-400">篇</span>
          </div>
        </div>
        <div class="bg-white/90 dark:bg-zinc-900/90 border border-slate-100 dark:border-zinc-800/80 rounded-2xl px-4 py-3 shadow-sm">
          <p class="text-[10px] font-black text-slate-400 dark:text-zinc-500 tracking-[0.18em]">年份跨度</p>
          <div class="mt-1 flex items-end justify-between gap-3">
            <span class="text-xl font-black text-slate-950 dark:text-zinc-100 tabular-nums">{{ archiveYearRange }}</span>
            <span class="text-[10px] font-mono text-blue-500 dark:text-cyan-400">年</span>
          </div>
        </div>
        <div class="bg-white/90 dark:bg-zinc-900/90 border border-slate-100 dark:border-zinc-800/80 rounded-2xl px-4 py-3 shadow-sm">
          <p class="text-[10px] font-black text-slate-400 dark:text-zinc-500 tracking-[0.18em]">最近更新</p>
          <div class="mt-1 flex items-end justify-between gap-3">
            <span class="text-xl font-black text-slate-950 dark:text-zinc-100 tabular-nums">{{ latestArchiveDate }}</span>
            <span class="text-[10px] font-mono text-blue-500 dark:text-cyan-400">更新</span>
          </div>
        </div>
      </div>

      <!-- 年份 + 分类吸顶筛选栏 -->
      <div
          class="sticky top-16 z-30 mb-10 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 space-y-2.5 select-none bg-slate-50/85 dark:bg-[#030408]/85 backdrop-blur-md border-y border-slate-200/60 dark:border-zinc-800/70"
      >
        <div class="flex flex-wrap items-center gap-2">
          <button
              @click="selectedYear = 'all'"
              class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 border cursor-pointer active:scale-95"
              :class="[selectedYear === 'all' ? 'bg-slate-900 text-white border-slate-950 dark:bg-white dark:text-zinc-950 dark:border-white shadow-sm' : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/60']"
          >
            全部年份
            <span class="ml-1 opacity-60 tabular-nums">{{ loadedCount }}</span>
          </button>
          <button
              v-for="yearItem in availableYears"
              :key="yearItem.year"
              @click="selectedYear = yearItem.year"
              class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 border cursor-pointer active:scale-95 tabular-nums"
              :class="[selectedYear === yearItem.year ? 'bg-slate-900 text-white border-slate-950 dark:bg-white dark:text-zinc-950 dark:border-white shadow-sm' : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/60']"
          >
            {{ yearItem.year === '未知' ? '未知年份' : `${yearItem.year} 年` }}
            <span class="ml-1 opacity-60">{{ yearItem.count }}</span>
          </button>
          <span
              v-if="totalCount > loadedCount"
              class="ml-auto text-[10px] font-sans text-slate-400 dark:text-zinc-500 tabular-nums"
          >
            已统计前 {{ loadedCount }} / {{ totalCount }} 篇
          </span>
        </div>

        <div v-if="availableCategories.length > 1" class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/50 dark:border-zinc-800/60">
          <button
              @click="selectedCategory = 'all'"
              class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border cursor-pointer"
              :class="[selectedCategory === 'all' ? 'bg-blue-500/10 text-blue-600 dark:text-cyan-400 border-blue-500/30 dark:border-cyan-500/30' : 'bg-transparent border-transparent text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300']"
          >
            全部分类
            <span class="ml-0.5 text-[10px] opacity-60 font-mono tabular-nums">{{ loadedCount }}</span>
          </button>
          <button
              v-for="cat in availableCategories"
              :key="cat.name"
              @click="selectedCategory = cat.name"
              class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all border cursor-pointer font-sans"
              :class="[selectedCategory === cat.name ? 'bg-blue-500/10 text-blue-600 dark:text-cyan-400 border-blue-500/30 dark:border-cyan-500/30' : 'bg-transparent border-transparent text-slate-400 dark:text-zinc-500 hover:text-slate-700 dark:hover:text-zinc-300']"
          >
            {{ cat.name }}
            <span class="ml-0.5 text-[10px] opacity-60 font-mono tabular-nums">{{ cat.count }}</span>
          </button>
        </div>
      </div>

      <!-- 1. 首屏加载骨架屏 -->
      <div v-if="loading && rawArticles.length === 0" class="space-y-6">
        <div v-for="n in 3" :key="n"
             class="animate-pulse bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/60 rounded-2xl p-6 h-32"></div>
      </div>

      <!-- 2. 接口异常态（支持一键重试，不再展示假数据） -->
      <div v-else-if="loadError && rawArticles.length === 0"
           class="text-center py-20 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl space-y-4">
        <p class="text-xs text-slate-500 dark:text-zinc-400 font-sans">归档数据加载失败，请检查网络连接后重试。</p>
        <button
            @click="refreshFirstArchivePage"
            class="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all active:scale-95 cursor-pointer"
        >
          重新加载
        </button>
      </div>

      <!-- 3. 筛选后为空态 -->
      <div v-else-if="timelineGroups.length === 0"
           class="text-center py-20 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl space-y-4">
        <p class="text-xs text-slate-400 dark:text-zinc-500 font-sans">暂无符合当前筛选条件的文章</p>
        <button
            v-if="selectedYear !== 'all' || selectedCategory !== 'all'"
            @click="resetFilters"
            class="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:text-blue-500 dark:hover:text-cyan-400 transition-colors cursor-pointer"
        >
          重置筛选条件
        </button>
      </div>

      <!-- 4. 年月时间线列表 -->
      <div v-else class="relative border-l-2 border-slate-200/80 dark:border-zinc-800 ml-4 pl-6 sm:pl-8 space-y-12">
        <div v-for="group in timelineGroups" :key="group.year" class="relative">
          <div
              class="absolute -left-[45px] sm:-left-[53px] top-[-6px] bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950 border-4 border-slate-50 dark:border-zinc-950 px-2.5 py-1 rounded-xl text-xs font-black tracking-wider shadow-md tabular-nums">
            {{ group.year }}
          </div>

          <div class="space-y-7 pt-8">
            <section v-for="month in group.months" :key="`${group.year}-${month.month}`" class="space-y-4">
              <div class="flex items-center gap-3 pl-1 select-none">
                <h2 class="text-xs font-black text-slate-500 dark:text-zinc-400 tracking-[0.18em] uppercase tabular-nums flex-shrink-0">
                  {{ month.month }} 月
                </h2>
                <span class="h-px flex-1 bg-slate-200/80 dark:bg-zinc-800"></span>
                <span class="text-[10px] font-mono text-slate-400 dark:text-zinc-500 tabular-nums flex-shrink-0">
                  {{ month.list.length }} 篇
                </span>
              </div>

              <NuxtLink
                  v-for="article in month.list"
                  :key="article.id"
                  :to="`/article/${article.id}`"
                  class="group relative bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 hover:border-blue-500/30 dark:hover:border-cyan-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 dark:focus-visible:ring-cyan-400/30 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-xl hover:shadow-slate-100/50 dark:hover:shadow-zinc-950/40 transition-all duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
              >
                <span
                    class="absolute -left-[31px] sm:-left-[39px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-zinc-700 border-2 border-white dark:border-zinc-950 group-hover:bg-blue-500 dark:group-hover:bg-cyan-400 group-hover:scale-125 transition-all duration-300 z-10"></span>

                <div class="flex items-start space-x-4 min-w-0">
                  <span
                      class="text-xs font-bold text-slate-400 dark:text-zinc-500 bg-slate-50 dark:bg-zinc-950 px-2 py-1 rounded-lg tabular-nums mt-0.5 flex-shrink-0 border border-transparent dark:border-zinc-800/40">
                    {{ formatDateMD(article.createTime) }}
                  </span>
                  <div class="min-w-0">
                    <h3 class="text-sm font-bold text-slate-900 dark:text-zinc-100 group-hover:text-blue-500 dark:group-hover:text-cyan-400 transition-colors line-clamp-2 sm:truncate pr-2 font-sans leading-snug">
                      {{ article.title }}
                    </h3>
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
                  <span
                      class="hidden sm:inline-flex w-6 h-6 items-center justify-center rounded-lg bg-slate-50 dark:bg-zinc-950 text-slate-300 dark:text-zinc-600 group-hover:text-blue-500 dark:group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all duration-200"
                  >
                    →
                  </span>
                </div>
              </NuxtLink>
            </section>
          </div>
        </div>
      </div>

      <!-- 底部自动触底哨兵 + 手动加载兜底按钮 -->
      <div ref="loadMoreSensorRef" class="pt-10 flex justify-center" v-if="rawArticles.length > 0">
        <button
            v-if="hasMoreArticles"
            @click="loadNextArchivePage(true)"
            :disabled="loadingMore"
            class="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-black text-slate-600 dark:text-zinc-300 hover:border-blue-500/40 dark:hover:border-cyan-400/40 hover:text-blue-500 dark:hover:text-cyan-400 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
        >
          {{ loadingMore ? '正在加载更多...' : '继续加载归档' }}
        </button>
        <span v-else class="text-[10px] font-mono text-slate-400 dark:text-zinc-500 opacity-70">
          — 已展示全部归档文章 —
        </span>
      </div>
    </main>

    <div class="w-full h-4"></div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { $apiFetch, useApiBase } from "~/composables/useApi.js"
import { syncAuthWithStorage } from "~/composables/userAuth.js"
import { showToast } from "~/composables/useTost.js"

const loading = ref(true)
const loadingMore = ref(false)
const loadError = ref(false)
const rawArticles = ref([])
const totalCount = ref(0)
const selectedYear = ref('all')
const selectedCategory = ref('all')
const archivePage = ref(1)
const archivePageSize = 30
const hasMoreArticles = ref(true)
const loadMoreSensorRef = ref(null)
let archiveObserver = null

const sysConfig = useSysConfigState()
const apiBase = useApiBase()

useSeoMeta({
  title: () => `文章归档 - ${sysConfig.value.siteName || "Fiee's Blog"}`,
  description: () => `浏览 ${sysConfig.value.siteName || "Fiee's Blog"} 按年月整理的全部技术文章时间线归档。`
})

const fetchArchivePage = async (current = 1) => {
  const res = await $apiFetch('/api/v1/public/article/page', {
    method: 'GET',
    query: { current, size: archivePageSize, status: 1 }
  })

  if (res && res.code === 200 && res.data) {
    const records = res.data.records || res.data.list || []
    return {
      records,
      total: res.data.total ?? records.length,
      hasMore: records.length >= archivePageSize
    }
  }

  throw new Error(res?.message || '获取归档列表失败')
}

const mergeArchiveRecords = (records) => {
  const existingIds = new Set(rawArticles.value.map(item => item.id))
  const uniqueNew = records.filter(item => !existingIds.has(item.id))
  rawArticles.value.push(...uniqueNew)
  return uniqueNew
}

const hydrateArchiveData = (data) => {
  rawArticles.value = data.records || []
  totalCount.value = data.total ?? rawArticles.value.length
  hasMoreArticles.value = Boolean(data.hasMore) && rawArticles.value.length < totalCount.value
  archivePage.value = hasMoreArticles.value ? 2 : 1
  loadError.value = false
}

const setupArchiveObserver = () => {
  if (!import.meta.client) return
  nextTick(() => {
    const sensorEl = loadMoreSensorRef.value
    if (!sensorEl) return
    if (archiveObserver) archiveObserver.disconnect()
    archiveObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMoreArticles.value && !loadingMore.value && !loading.value) {
        loadNextArchivePage(false)
      }
    }, { rootMargin: '200px' })
    archiveObserver.observe(sensorEl)
  })
}

const refreshFirstArchivePage = async () => {
  loading.value = true
  loadError.value = false
  try {
    const data = await fetchArchivePage(1)
    hydrateArchiveData(data)
  } catch (e) {
    loadError.value = true
    console.warn('归档数据加载失败:', e?.message || e)
  } finally {
    loading.value = false
    setupArchiveObserver()
  }
}

const loadNextArchivePage = async (isManualClick = false) => {
  if (loadingMore.value || !hasMoreArticles.value) return
  loadingMore.value = true
  try {
    const data = await fetchArchivePage(archivePage.value)
    const added = mergeArchiveRecords(data.records)
    totalCount.value = data.total ?? totalCount.value
    hasMoreArticles.value = Boolean(data.hasMore) && rawArticles.value.length < totalCount.value
    if (hasMoreArticles.value) archivePage.value += 1

    // 手动点击加载时，如果当前处于年份/分类筛选且新加载的文章不匹配当前筛选，给出友好提示
    if (isManualClick && added.length > 0 && (selectedYear.value !== 'all' || selectedCategory.value !== 'all')) {
      const matchedInBatch = added.filter(matchesCurrentFilter).length
      if (matchedInBatch === 0) {
        showToast(`已加载 ${added.length} 篇更早文章，切换「全部年份 / 全部分类」可查看`, 'info')
      }
    }
  } catch (e) {
    showToast('加载更多归档失败，请稍后重试', 'error')
  } finally {
    loadingMore.value = false
  }
}

// SSR 阶段仅在配置了有效 apiBase 时直出首屏归档；否则保持骨架屏由客户端拉取，避免闪现空态
const { data: initialArchiveData } = await useAsyncData('archive-initial-data', async () => {
  if (import.meta.server && !apiBase.value) {
    return null
  }
  try {
    return await fetchArchivePage(1)
  } catch (e) {
    return null
  }
})

if (initialArchiveData.value) {
  hydrateArchiveData(initialArchiveData.value)
  loading.value = false
}

const compareYearsDesc = (a, b) => {
  if (a === '未知' && b === '未知') return 0
  if (a === '未知') return 1
  if (b === '未知') return -1
  return Number(b) - Number(a)
}

const compareMonthsDesc = (a, b) => {
  if (a === '--' && b === '--') return 0
  if (a === '--') return 1
  if (b === '--') return -1
  return Number(b) - Number(a)
}

const matchesCurrentFilter = (item) => {
  const yearMatch = selectedYear.value === 'all'
    || getArchiveDatePart(item.createTime, 'year') === selectedYear.value
  const catName = item.categoryName || '未分类'
  const categoryMatch = selectedCategory.value === 'all' || catName === selectedCategory.value
  return yearMatch && categoryMatch
}

const resetFilters = () => {
  selectedYear.value = 'all'
  selectedCategory.value = 'all'
}

const availableYears = computed(() => {
  const yearsMap = {}
  rawArticles.value.forEach(item => {
    const year = getArchiveDatePart(item.createTime, 'year')
    yearsMap[year] = (yearsMap[year] || 0) + 1
  })
  return Object.keys(yearsMap).sort(compareYearsDesc).map(year => ({
    year,
    count: yearsMap[year]
  }))
})

const availableCategories = computed(() => {
  const catMap = {}
  rawArticles.value.forEach(item => {
    const name = item.categoryName || '未分类'
    catMap[name] = (catMap[name] || 0) + 1
  })
  return Object.keys(catMap)
    .map(name => ({ name, count: catMap[name] }))
    .sort((a, b) => b.count - a.count)
})

const timelineGroups = computed(() => {
  const filtered = rawArticles.value.filter(matchesCurrentFilter)
  const groupsMap = {}
  filtered.forEach(item => {
    const year = getArchiveDatePart(item.createTime, 'year')
    const month = getArchiveDatePart(item.createTime, 'month')
    if (!groupsMap[year]) groupsMap[year] = {}
    if (!groupsMap[year][month]) groupsMap[year][month] = []
    groupsMap[year][month].push(item)
  })
  return Object.keys(groupsMap).sort(compareYearsDesc).map(year => ({
    year,
    months: Object.keys(groupsMap[year]).sort(compareMonthsDesc).map(month => ({
      month,
      list: groupsMap[year][month].sort((a, b) => getArchiveTimestamp(b.createTime) - getArchiveTimestamp(a.createTime))
    }))
  }))
})

const loadedCount = computed(() => rawArticles.value.length)

const sortedArchiveDates = computed(() => {
  return rawArticles.value
    .map(item => item.createTime)
    .filter(Boolean)
    .sort((a, b) => getArchiveTimestamp(b) - getArchiveTimestamp(a))
})

const archiveYearRange = computed(() => {
  const years = availableYears.value.map(item => item.year).filter(year => year !== '未知')
  if (years.length === 0) return '--'
  const latestYear = years[0]
  const earliestYear = years[years.length - 1]
  return latestYear === earliestYear ? latestYear : `${earliestYear}-${latestYear}`
})

const latestArchiveDate = computed(() => {
  const latestDate = sortedArchiveDates.value[0]
  return latestDate && latestDate.length >= 10 ? latestDate.substring(5, 10).replace('-', '/') : '--/--'
})

const formatDateMD = (dateStr) => {
  if (!dateStr || dateStr.length < 10) return '--/--'
  return dateStr.substring(5, 10).replace('-', '/')
}

const getArchiveDatePart = (dateStr, part) => {
  if (!dateStr || dateStr.length < 7) return part === 'year' ? '未知' : '--'
  return part === 'year' ? dateStr.substring(0, 4) : dateStr.substring(5, 7)
}

const getArchiveTimestamp = (dateStr) => {
  if (!dateStr) return 0
  const normalized = typeof dateStr === 'string' ? dateStr.trim().replace(' ', 'T') : dateStr
  const timestamp = new Date(normalized).getTime()
  return Number.isNaN(timestamp) ? 0 : timestamp
}

onMounted(() => {
  syncAuthWithStorage()
  if (rawArticles.value.length === 0) {
    refreshFirstArchivePage()
  } else {
    setupArchiveObserver()
  }
})

onBeforeUnmount(() => {
  if (archiveObserver) {
    archiveObserver.disconnect()
    archiveObserver = null
  }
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
</style>
