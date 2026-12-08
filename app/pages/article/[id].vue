<template>
  <div
      class="min-h-screen bg-slate-50 dark:bg-[#030408]  text-zinc-800 dark:text-zinc-100 font-mono transition-colors duration-500 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]">

<!--    <div-->
<!--        class="fixed top-0 left-0 h-1 bg-gradient-to-r z-[100] from-cyan-500 via-blue-500 to-indigo-600 z-50 transition-all duration-100"-->
<!--        :style="{ width: `${scrollProgress}%` }"></div>-->

    <AppHeader />

    <div class="max-w-7xl mx-auto pt-24 pb-24 px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <aside class="hidden lg:flex lg:col-span-1 flex-col items-center space-y-4 sticky top-24 z-30">
        <button @click="handleLike"
                class="w-12 h-12 rounded-full border shadow-sm flex items-center justify-center transition-all bg-white dark:bg-zinc-950 text-xl cursor-pointer"
                :class="isLiked && isLoggedIn? 'border-rose-500 text-rose-500 bg-rose-500/10 scale-110' : 'border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:border-rose-500/40'">
          👍
        </button>
        <a href="#comments-section"
           class="w-12 h-12 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm flex items-center justify-center text-xl text-zinc-400 hover:border-cyan-500/40 transition-all">💬</a>
        <button @click="handleStar"
                class="w-12 h-12 rounded-full border shadow-sm flex items-center justify-center transition-all bg-white dark:bg-zinc-950 text-xl cursor-pointer"
                :class="isStarred && isLoggedIn? 'border-amber-500 text-amber-500 bg-amber-500/10 scale-110' : 'border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:border-amber-500/40'">
          ⭐
        </button>
        <button @click="copyShareLink"
                class="w-12 h-12 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm flex items-center justify-center text-xl text-zinc-400 hover:border-zinc-400 transition-all cursor-pointer">
          🔗
        </button>
      </aside>

      <section class="col-span-12 lg:col-span-8 space-y-6">
        <div v-if="loading"
             class="bg-white dark:bg-zinc-950 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-900 animate-pulse space-y-6">
          <div class="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
          <div class="h-10 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
        </div>

        <article v-else-if="article"
                 class="bg-white dark:bg-zinc-950/80 p-5 md:p-8 rounded-3xl border border-zinc-200 dark:border-zinc-900 shadow-xl backdrop-blur-md">
          <header class="border-b border-zinc-200/80 dark:border-zinc-900/80 pb-5 mb-6">
            <h1 class="text-2xl md:text-3xl font-black text-zinc-900 dark:text-white leading-tight mb-4">
              {{ article.title }}
            </h1>

            <div class="flex flex-wrap items-center gap-3 text-xs text-zinc-400 dark:text-zinc-500 min-w-0">
              <span class="flex items-center space-x-1 text-zinc-700 dark:text-zinc-300 min-w-0 max-w-[80px] sm:max-w-[150px]">
                <span class="font-bold truncate break-all" :title="article.nickname">
                  {{ article.nickname }}
                </span>
              </span>
              <span class="flex-shrink-0">•</span>
              <span class="flex-shrink-0">{{ article.createTime }}</span>
              <span class="flex-shrink-0">•</span>
              <span class="px-2 py-0.5 bg-cyan-500/10 text-cyan-500 rounded text-[11px] font-bold uppercase flex-shrink-0">
                {{ article.categoryName }}
              </span>
              <span class="flex-shrink-0">•</span>
              <span class="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 text-[11px] font-bold flex-shrink-0">
                预计 {{ readingMinutes }} 分钟读完
              </span>
            </div>

            <div
                v-if="articleSummary"
                class="mt-5 rounded-2xl border border-cyan-500/15 bg-cyan-500/[0.06] dark:bg-cyan-500/[0.08] px-4 py-3.5">
              <div class="mb-1.5 flex items-center gap-2 text-[10px] font-black tracking-[0.18em] text-cyan-500 uppercase">
                <span class="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse"></span>
                本文导读
              </div>
              <p class="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 font-sans">
                {{ articleSummary }}
              </p>
            </div>
          </header>

          <div class="article-markdown-wrapper article-readable text-zinc-700 dark:text-zinc-300">
            <MdPreview editor-id="ctrl-blog-preview" :model-value="articleRenderContent" :theme="isDark ? 'dark' : 'light'"
                       class="!bg-transparent !p-0"/>
          </div>

          <div
              v-if="articleTags.length"
              class="mt-8 border-t border-dashed border-zinc-200 dark:border-zinc-900 pt-5">
            <div class="mb-3 flex items-center gap-2 text-[10px] font-black tracking-[0.18em] text-zinc-400 uppercase">
              <span class="h-1.5 w-1.5 rounded-full bg-cyan-500"></span>
              文章标签
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span
                  v-for="tag in articleTags"
                  :key="tag"
                  class="px-2.5 py-1 rounded-lg border border-zinc-200/70 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/50 text-[11px] font-bold text-zinc-500 dark:text-zinc-400 hover:border-cyan-500/40 hover:text-cyan-500 transition-colors">
                #{{ tag }}
              </span>
            </div>
          </div>

          <div
              class="mt-8 p-4 bg-zinc-50 dark:bg-[#060810] border border-zinc-200/60 dark:border-zinc-900 rounded-2xl flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center space-x-6 text-xs text-zinc-400">
              <div>浏览量 <span class="text-zinc-900 dark:text-cyan-400 font-bold ml-1">{{ localViews }}</span></div>
              <div>点赞数 <span class="text-zinc-900 dark:text-rose-400 font-bold ml-1">{{ localLikes }}</span></div>
              <div>收藏量 <span class="text-zinc-900 dark:text-amber-400 font-bold ml-1">{{ localStars }}</span></div>
            </div>
            <div class="flex items-center space-x-2">
              <button @click="handleLike"
                      class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer"
                      :class="isLiked && isLoggedIn ? 'bg-rose-500 text-white border-rose-500 shadow-md' : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'">
                👍 点赞
              </button>
              <button @click="handleStar"
                      class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer"
                      :class="isStarred && isLoggedIn? 'bg-amber-500 text-black border-amber-500 shadow-md' : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'">
                ⭐ 收藏
              </button>
            </div>
          </div>
        </article>

        <div
            class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-dashed border-zinc-200 dark:border-zinc-900 pt-4">
          <NuxtLink v-if="prevArticle" :to="`/article/${prevArticle.id}`"
                    class="group p-4 bg-zinc-50/50 dark:bg-zinc-900/20 border border-zinc-200/60 dark:border-zinc-900 rounded-2xl flex flex-col items-start justify-center transition-all hover:border-cyan-500/50">
            <span class="text-[10px] text-zinc-400 dark:text-zinc-500 mb-1 tracking-widest flex items-center"><span
                class="transform group-hover:-translate-x-1 transition-transform mr-1">←</span> 上一篇</span>
            <span class="text-xs font-bold text-zinc-700 dark:text-zinc-300 line-clamp-1">{{ prevArticle.title }}</span>
          </NuxtLink>
          <div v-else
               class="p-4 border border-dashed border-zinc-200 dark:border-zinc-900 rounded-2xl flex items-center justify-center text-xs text-zinc-400 dark:text-zinc-600 bg-zinc-50/20">
            已经是第一篇了
          </div>

          <NuxtLink v-if="nextArticle" :to="`/article/${nextArticle.id}`"
                    class="group p-4 bg-zinc-50/50 dark:bg-zinc-900/20 border border-zinc-200/60 dark:border-zinc-900 rounded-2xl flex flex-col items-end justify-center transition-all hover:border-cyan-500/50">
            <span
                class="text-[10px] text-zinc-400 dark:text-zinc-500 mb-1 tracking-widest flex items-center">下一篇 <span
                class="transform group-hover:translate-x-1 transition-transform ml-1">→</span></span>
            <span class="text-xs font-bold text-zinc-700 dark:text-zinc-300 line-clamp-1 text-right">{{
                nextArticle.title
              }}</span>
          </NuxtLink>
          <div v-else
               class="p-4 border border-dashed border-zinc-200 dark:border-zinc-900 rounded-2xl flex items-center justify-center text-xs text-zinc-400 dark:text-zinc-600 bg-zinc-50/20">
            已经是最后一篇了
          </div>
        </div>

        <ArticleComments :article-id="articleId" />
      </section>

      <aside class="col-span-12 lg:col-span-3 space-y-6 lg:sticky lg:top-24 z-20">
        <div
            class="bg-white dark:bg-zinc-950 p-5 rounded-3xl border border-zinc-200 dark:border-zinc-900 shadow-md space-y-4 overflow-hidden">
          <h4 class="text-xs tracking-widest text-zinc-400 uppercase border-b border-zinc-100 dark:border-zinc-900 pb-2">
            📄 作者信息</h4>
          <div class="flex flex-col items-center text-center space-y-2 min-w-0">
            <div class="w-14 h-14 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-500 p-0.5 shadow-md flex-shrink-0">
              <div
                  class="w-full h-full rounded-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center flex-shrink-0 shadow-inner">
                <img
                    v-if="isImageAvatar(article?.avatar)"
                    :src="getAbsoluteUrl(article.avatar)"
                    class="w-full h-full object-cover"
                    alt="Author Avatar"
                />
                <span v-else class="text-lg">{{ article?.avatar || '🧑‍💻' }}</span>
              </div>
            </div>
            <h3 class="font-bold text-zinc-900 dark:text-zinc-100 truncate break-all max-w-[160px] sm:max-w-[full] block mx-auto text-sm" :title="article?.nickname">
              {{ article ? article.nickname : '加载中...' }}
            </h3>
            <p class="text-xs text-zinc-400 italic px-2">"技术漫客，极客控制台内容发布者。"</p>
          </div>
        </div>

        <ArticleToc
            v-model:mobile-open="isMobileTocOpen"
            editor-id="ctrl-blog-preview"
            :has-content="Boolean(articleRenderContent)"
            :scroll-progress="scrollProgress"
            :scroll-offset="catalogScrollOffset"
            :active-offset="catalogActiveOffset"
        />
      </aside>
    </div>

    <transition name="fade">
      <div
          v-if="showReadingResumePrompt"
          class="fixed left-4 right-4 bottom-20 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-cyan-500/20 bg-white/92 px-4 py-3 text-xs shadow-2xl shadow-cyan-500/10 backdrop-blur-md dark:bg-zinc-950/92 sm:w-[360px] lg:left-auto lg:right-6 lg:top-20 lg:bottom-auto">
        <div class="min-w-0">
          <div class="font-black text-zinc-900 dark:text-zinc-100">检测到上次阅读位置</div>
          <div class="mt-0.5 text-[11px] text-zinc-400 dark:text-zinc-500">
            已读到 {{ savedReadingPosition?.percent || 0 }}%，可继续同步阅读轨迹
          </div>
        </div>
        <div class="flex flex-shrink-0 items-center gap-2">
          <button
              @click="resumeReadingPosition"
              class="rounded-xl bg-cyan-500 px-3 py-2 text-[11px] font-black text-black transition-all active:scale-95 cursor-pointer">
            继续
          </button>
          <button
              @click="dismissReadingResumePrompt"
              class="rounded-xl border border-zinc-200 px-2.5 py-2 text-[11px] font-bold text-zinc-400 transition-colors hover:text-rose-500 dark:border-zinc-800 cursor-pointer">
            关闭
          </button>
        </div>
      </div>
    </transition>

    <div
        v-if="article"
        class="lg:hidden fixed right-4 bottom-5 z-40 flex items-end gap-1">
      <button v-if="isMobileActionMenuOpen" @click="handleMobileLike"
              class="h-10 w-10 overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/92 dark:bg-zinc-950/92 px-0 text-[11px] font-black shadow-2xl shadow-zinc-950/10 backdrop-blur-md transition-all cursor-pointer"
              :class="isLiked && isLoggedIn ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20' : 'text-zinc-500 dark:text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500'">
        赞 {{ localLikes }}
      </button>
      <button v-if="isMobileActionMenuOpen" @click="handleMobileStar"
              class="h-10 w-10 overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/92 dark:bg-zinc-950/92 px-0 text-[11px] font-black shadow-2xl shadow-zinc-950/10 backdrop-blur-md transition-all cursor-pointer"
              :class="isStarred && isLoggedIn ? 'bg-amber-400 text-black shadow-md shadow-amber-500/20' : 'text-zinc-500 dark:text-zinc-400 hover:bg-amber-500/10 hover:text-amber-500'">
        藏 {{ localStars }}
      </button>
      <button v-if="isMobileActionMenuOpen" @click="openMobileToc"
              class="h-10 w-10 overflow-hidden rounded-2xl bg-cyan-500 px-0 text-black text-[11px] font-black shadow-md shadow-cyan-500/20 transition-all cursor-pointer active:scale-95">
        目录
      </button>
      <button v-if="isMobileActionMenuOpen" @click="handleMobileScrollToComments"
              class="h-10 w-10 overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/92 dark:bg-zinc-950/92 px-0 text-[11px] font-black text-zinc-500 dark:text-zinc-400 shadow-2xl shadow-zinc-950/10 backdrop-blur-md hover:bg-cyan-500/10 hover:text-cyan-500 transition-all cursor-pointer">
        评论
      </button>
      <button v-if="isMobileActionMenuOpen" @click="handleMobileShare"
              class="h-10 w-10 overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/92 dark:bg-zinc-950/92 px-0 text-[11px] font-black text-zinc-500 dark:text-zinc-400 shadow-2xl shadow-zinc-950/10 backdrop-blur-md hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all cursor-pointer">
        分享
      </button>
      <button
          @click="isMobileActionMenuOpen = !isMobileActionMenuOpen"
          class="h-12 w-12 rounded-2xl border border-cyan-500/30 bg-white/90 dark:bg-zinc-950/90 text-cyan-500 shadow-2xl shadow-cyan-500/10 backdrop-blur-md flex flex-col items-center justify-center text-[10px] font-black leading-none cursor-pointer active:scale-95 transition-all"
          :class="isMobileActionMenuOpen ? 'border-cyan-400 bg-cyan-500 text-black dark:bg-cyan-500' : ''"
          title="文章操作">
        <span>{{ isMobileActionMenuOpen ? '收起' : scrollProgress + '%' }}</span>
      </button>
    </div>

    <transition name="fade">
      <div
          v-if="imagePreviewOpen"
          class="fixed inset-0 z-[120] flex items-center justify-center bg-zinc-950/88 px-4 py-6 backdrop-blur-md"
          @click.self="closeImagePreview">
        <button
            @click.stop="closeImagePreview"
            class="absolute right-4 top-4 rounded-2xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-black text-white/80 backdrop-blur-md hover:border-cyan-400/50 hover:text-cyan-300 transition-colors cursor-pointer">
          关闭
        </button>
        <div class="max-w-6xl w-full">
          <img
              :src="previewImageUrl"
              :alt="previewImageAlt"
              class="mx-auto max-h-[82vh] max-w-full rounded-2xl border border-white/10 object-contain shadow-2xl shadow-black/40"
              @click.stop
          />
          <div
              v-if="previewImageAlt"
              class="mx-auto mt-3 max-w-3xl truncate text-center text-xs font-mono text-white/55">
            {{ previewImageAlt }}
          </div>
        </div>
      </div>
    </transition>

  </div>
</template>
<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { MdPreview } from 'md-editor-v3'
import 'md-editor-v3/lib/preview.css'
import { $apiFetch, useApiBase } from "~/composables/useApi"
import { isImageAvatar, onGlobalLoginSuccess, openGlobalAuth, syncAuthWithStorage, useIsLoginState } from "~/composables/userAuth.js"
import { useTheme } from "~/composables/useTheme.js"
import { useAssetUrl } from "~/composables/useAssetUrl.js"
import { showToast } from "~/composables/useTost.js"

definePageMeta({
  key: (route) => route.fullPath
})

const route = useRoute()
const articleId = computed(() => route.params.id)
const { isDark } = useTheme()
const { getAbsoluteUrl } = useAssetUrl()

const loading = ref(true)
const article = ref(null)
const markdownContent = ref('')
const scrollProgress = ref(0)
const catalogScrollOffset = 104
const catalogActiveOffset = 168

const isLoggedIn = computed(() => useIsLoginState().value)

const normalizeTagItem = (tag) => {
  if (typeof tag === 'string') return tag.trim()
  return (tag?.tagName || tag?.name || tag?.label || tag?.title || '').trim()
}

const articleTags = computed(() => {
  const rawTags = article.value?.tags || article.value?.tagNames || article.value?.articleTags || article.value?.tagList || []
  const tagList = Array.isArray(rawTags) ? rawTags : String(rawTags).split(/[,，\s]+/)
  return [...new Set(tagList.map(normalizeTagItem).filter(Boolean))].slice(0, 8)
})

const articleSummary = computed(() => {
  const rawSummary = article.value?.summary || article.value?.excerpt || article.value?.description || ''
  return String(rawSummary).trim()
})

const normalizeHeadingText = (text) => {
  return String(text || '')
      .replace(/^[#\s]+/, '')
      .replace(/<[^>]+>/g, '')
      .replace(/[*_`~\[\]'"“”‘’]/g, '')
      .replace(/\s+/g, '')
      .trim()
      .toLowerCase()
}

const stripDuplicateLeadingTitle = (content) => {
  const source = String(content || '')
  const pageTitle = normalizeHeadingText(article.value?.title)
  if (!source || !pageTitle) return source

  const firstHeadingMatch = source.match(/^(\s|\uFEFF)*(#{1,3})[ \t]+([^\r\n]+?)[ \t]*#*[ \t]*(?:\r?\n|$)/)
  if (!firstHeadingMatch) return source

  const contentTitle = normalizeHeadingText(firstHeadingMatch[3])
  if (contentTitle !== pageTitle) return source

  return source.slice(firstHeadingMatch[0].length).replace(/^\s*\r?\n/, '')
}

const articleRenderContent = computed(() => {
  return stripDuplicateLeadingTitle(markdownContent.value)
})

const plainMarkdownText = computed(() => {
  return articleRenderContent.value
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`[^`]*`/g, ' ')
      .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
      .replace(/\[[^\]]*]\([^)]*\)/g, ' ')
      .replace(/[#>*_~\-|]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
})

const readingMinutes = computed(() => {
  const text = plainMarkdownText.value || articleSummary.value || article.value?.title || ''
  const cjkCount = (text.match(/[\u4e00-\u9fa5]/g) || []).length
  const latinWordCount = (text.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length
  const estimatedWords = cjkCount + latinWordCount
  return Math.max(1, Math.ceil(estimatedWords / 420))
})

const isLiked = ref(false)
const isStarred = ref(false)
const localLikes = ref(0)
const localStars = ref(0)
const localViews = ref(0)

// 上一篇 / 下一篇 状态
const prevArticle = ref(null)
const nextArticle = ref(null)

const sysConfig = useSysConfigState()
const ossHost = computed(() => sysConfig.value.ossHost)

const isMobileTocOpen = ref(false)
const isMobileActionMenuOpen = ref(false)
const imagePreviewOpen = ref(false)
const previewImageUrl = ref('')
const previewImageAlt = ref('')
const imagePreviewClosing = ref(false)
let imagePreviewCloseTimer = null
const showReadingResumePrompt = ref(false)
const savedReadingPosition = ref(null)
const isScrollMetricsReady = ref(false)
let readingSaveTimer = null
let readingResumeCheckTimer = null
let readingResumeAutoHideTimer = null
let scrollMetricsReadyTimer = null
let previousScrollRestoration = null
const READING_POSITION_EXPIRE_MS = 30 * 24 * 60 * 60 * 1000
const READING_RESUME_AUTO_HIDE_MS = 8000

const handleLike = async () => {
  if (!isLoggedIn.value) {
    openGlobalAuth(true);
    return
  }
  try {
    const res = await $apiFetch(`/api/v1/article/like/${articleId.value}`, {method: 'POST'})
    if (res && res.code === 200) {
      isLiked.value = res.data.isLiked;
      localLikes.value = res.data.likes;
      showToast(isLiked.value ? '👍 已录入共鸣槽！' : '♻️ 已取消共鸣。')
    } else {
      showToast(res.message)
    }
  } catch (e) {
    showToast('❌ 点赞失败')
  }
}

const handleStar = async () => {
  if (!isLoggedIn.value) {
    openGlobalAuth(true);
    return
  }
  try {
    const res = await $apiFetch(`/api/v1/article/star/${articleId.value}`, {method: 'POST'})
    if (res && res.code === 200) {
      isStarred.value = res.data.isStarred;
      localStars.value = res.data.stars;
      showToast(isStarred.value ? '⭐ 建立持久化索引成功！' : '♻️ 已释放索引。')
    } else {
      showToast(res.message)
    }
  } catch (e) {
    showToast('❌ 收藏失败')
  }
}

const copyTextToClipboard = async (text) => {
  if (typeof window === 'undefined') return false
  if (navigator.clipboard?.writeText && window.isSecureContext) {
    await navigator.clipboard.writeText(text)
    return true
  }

  const dummy = document.createElement('textarea')
  dummy.value = text
  dummy.setAttribute('readonly', '')
  dummy.style.position = 'fixed'
  dummy.style.opacity = '0'
  document.body.appendChild(dummy)
  dummy.select()
  const copied = document.execCommand('copy')
  document.body.removeChild(dummy)
  return copied
}

const copyShareLink = async () => {
  if (typeof window !== 'undefined') {
    try {
      const copied = await copyTextToClipboard(window.location.href)
      if (!copied) throw new Error('Clipboard write returned false')
      showToast('📋 分享链接已复制到系统剪贴板！')
      return
    } catch (e) {
      console.warn('Clipboard API unavailable, using legacy fallback')
    }
    const dummy = document.createElement('input');
    document.body.appendChild(dummy);
    dummy.value = window.location.href;
    dummy.select();
    document.execCommand('copy');
    document.body.removeChild(dummy)
    showToast('📋 分享链接已复制到系统剪贴板！')
  }
}

const readingPositionKey = () => `article_reading_position_${articleId.value}`

const clearReadingPosition = () => {
  if (typeof window === 'undefined') return
  localStorage.removeItem(readingPositionKey())
  savedReadingPosition.value = null
  showReadingResumePrompt.value = false
  clearReadingResumeAutoHideTimer()
}

const clearReadingResumeAutoHideTimer = () => {
  if (!readingResumeAutoHideTimer) return
  clearTimeout(readingResumeAutoHideTimer)
  readingResumeAutoHideTimer = null
}

const scheduleReadingResumeAutoHide = () => {
  if (typeof window === 'undefined') return
  clearReadingResumeAutoHideTimer()
  readingResumeAutoHideTimer = window.setTimeout(() => {
    showReadingResumePrompt.value = false
    readingResumeAutoHideTimer = null
  }, READING_RESUME_AUTO_HIDE_MS)
}

const saveReadingPosition = () => {
  if (typeof window === 'undefined' || !articleId.value) return
  if (scrollProgress.value >= 95) {
    clearReadingPosition()
    return
  }
  if (scrollProgress.value < 5 || window.scrollY < 120) return

  localStorage.setItem(readingPositionKey(), JSON.stringify({
    scrollY: window.scrollY,
    percent: scrollProgress.value,
    updatedAt: Date.now()
  }))
}

const scheduleSaveReadingPosition = () => {
  if (typeof window === 'undefined' || !isScrollMetricsReady.value) return
  if (readingSaveTimer) clearTimeout(readingSaveTimer)
  readingSaveTimer = window.setTimeout(saveReadingPosition, 800)
}

const checkReadingPosition = () => {
  if (typeof window === 'undefined' || !articleId.value) return
  try {
    const raw = localStorage.getItem(readingPositionKey())
    if (!raw) return
    const position = JSON.parse(raw)
    const isExpired = Date.now() - Number(position.updatedAt || 0) > READING_POSITION_EXPIRE_MS
    const percent = Number(position.percent || 0)
    const scrollY = Number(position.scrollY || 0)

    if (isExpired || percent >= 95) {
      clearReadingPosition()
      return
    }
    if (percent > 5 && percent < 95 && scrollY > 120) {
      savedReadingPosition.value = {
        scrollY,
        percent: Math.floor(percent),
        updatedAt: position.updatedAt
      }
      showReadingResumePrompt.value = true
      scheduleReadingResumeAutoHide()
    }
  } catch (e) {
    clearReadingPosition()
  }
}

const scheduleReadingPositionCheck = () => {
  if (typeof window === 'undefined') return
  if (readingResumeCheckTimer) clearTimeout(readingResumeCheckTimer)
  readingResumeCheckTimer = window.setTimeout(checkReadingPosition, 450)
}

const resumeReadingPosition = () => {
  if (typeof window === 'undefined' || !savedReadingPosition.value) return
  clearReadingResumeAutoHideTimer()
  showReadingResumePrompt.value = false
  window.scrollTo({
    top: savedReadingPosition.value.scrollY,
    behavior: 'smooth'
  })
}

const dismissReadingResumePrompt = () => {
  clearReadingResumeAutoHideTimer()
  showReadingResumePrompt.value = false
}

const updateScrollMetrics = () => {
  if (!isScrollMetricsReady.value || loading.value) {
    scrollProgress.value = 0
    return
  }
  const scrollTop = window.scrollY
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  if (docHeight <= 0) {
    scrollProgress.value = 0
    return
  }
  const nextProgress = Math.floor((scrollTop / docHeight) * 100)
  scrollProgress.value = Math.min(100, Math.max(0, nextProgress))
  scheduleSaveReadingPosition()
}

const scrollToComments = () => {
  if (typeof window === 'undefined') return
  document.getElementById('comments-section')?.scrollIntoView({behavior: 'smooth', block: 'start'})
}

const closeMobileActionMenu = () => {
  isMobileActionMenuOpen.value = false
}

const handleMobileLike = async () => {
  await handleLike()
  closeMobileActionMenu()
}

const handleMobileStar = async () => {
  await handleStar()
  closeMobileActionMenu()
}

const handleMobileScrollToComments = () => {
  scrollToComments()
  closeMobileActionMenu()
}

const openMobileToc = () => {
  isMobileTocOpen.value = true
  closeMobileActionMenu()
}

const handleMobileShare = async () => {
  await copyShareLink()
  closeMobileActionMenu()
}

const openImagePreview = (img) => {
  if (imagePreviewClosing.value) return
  if (imagePreviewCloseTimer) {
    clearTimeout(imagePreviewCloseTimer)
    imagePreviewCloseTimer = null
  }
  previewImageUrl.value = img.currentSrc || img.src
  previewImageAlt.value = img.alt || article.value?.title || '文章图片'
  imagePreviewOpen.value = true
}

const closeImagePreview = () => {
  if (!imagePreviewOpen.value || imagePreviewClosing.value) return
  imagePreviewClosing.value = true
  imagePreviewOpen.value = false
  if (imagePreviewCloseTimer) clearTimeout(imagePreviewCloseTimer)
  imagePreviewCloseTimer = setTimeout(() => {
    previewImageUrl.value = ''
    previewImageAlt.value = ''
    imagePreviewClosing.value = false
    imagePreviewCloseTimer = null
  }, 320)
}

const enhanceArticleImages = () => {
  if (typeof window === 'undefined') return
  nextTick(() => {
    document.querySelectorAll('.article-markdown-wrapper img').forEach((img) => {
      if (img.dataset.previewReady === 'true') return
      img.dataset.previewReady = 'true'
      img.classList.add('article-previewable-image')
      const previewHandler = (event) => {
        event.preventDefault()
        event.stopPropagation()
        openImagePreview(img)
      }
      img.__articlePreviewHandler = previewHandler
      img.addEventListener('click', previewHandler)
    })
  })
}

const cleanupArticleImages = () => {
  if (typeof window === 'undefined') return
  document.querySelectorAll('.article-markdown-wrapper img').forEach((img) => {
    if (img.__articlePreviewHandler) {
      img.removeEventListener('click', img.__articlePreviewHandler)
      delete img.__articlePreviewHandler
    }
  })
}

const handlePreviewKeydown = (event) => {
  if (event.key === 'Escape' && imagePreviewOpen.value) closeImagePreview()
}

const transformContentToAbsolute = (content, host = ossHost.value) => {
  if (!content || !host) return content
  const cleanHost = String(host).replace(/\/$/, '')
  const regex = /!\[.*?\]\(((?!http).*?)\)/g
  return content.replace(regex, (match, path) => {
    const cleanPath = String(path).replace(/^\//, '')
    return match.replace(path, `${cleanHost}/${cleanPath}`)
  })
}

const scheduleScrollMetricsReady = () => {
  if (typeof window === 'undefined') return
  if (scrollMetricsReadyTimer) clearTimeout(scrollMetricsReadyTimer)
  scrollMetricsReadyTimer = window.setTimeout(() => {
    isScrollMetricsReady.value = true
    updateScrollMetrics()
    scrollMetricsReadyTimer = null
  }, 260)
}

const createFallbackArticlePayload = (id) => ({
  article: {
    id,
    title: '我的个人博客CtrlBlog正式上线！全栈开发踩坑全记录',
    categoryName: '项目实战',
    createTime: '2小时前',
    author: 'Fiee_ctrl',
    nickname: 'Fiee_ctrl',
    tags: ['Spring Boot', 'Vue3', 'Redis', 'Nuxt4']
  },
  markdownContent: `### ✨ AI 智能摘要\n本文作者分享了全栈开发个人博客项目的历程...\n\n## 项目的技术选型\n* **后端技术栈**：Spring Boot 3 + Spring Security + Redis\n* **前端技术栈**：Nuxt 4 + Tailwind CSS + md-editor-v3`,
  views: 0,
  likes: 0,
  stars: 0,
  isLiked: false,
  isStarred: false,
  prevArticle: null,
  nextArticle: null,
  isFallback: true
})

const loadArticlePayload = async (id) => {
  // 1. 优先复用全局配置中的 OSS 域名，不存在时再补拉
  let currentOssHost = sysConfig.value.ossHost
  if (!currentOssHost) {
    const hostRes = await $apiFetch('/api/v1/public/system/oss-host').catch(() => null)
    if (hostRes && hostRes.code === 200 && hostRes.data?.host) {
      currentOssHost = String(hostRes.data.host).replace(/\/$/, '')
      sysConfig.value.ossHost = currentOssHost
    }
  }

  // 2. 获取文章详情
  const detailRes = await $apiFetch(`/api/v1/public/article/detail/${id}`)
  if (detailRes && detailRes.code === 200 && detailRes.data) {
    const data = {
      ...detailRes.data,
      author: detailRes.data.username
    }
    const contentPath = data.content
    const isAbsolutePath = contentPath && (contentPath.startsWith('http://') || contentPath.startsWith('https://'))
    const isMdFile = contentPath && (contentPath.endsWith('.md') || contentPath.includes('.md?') || isAbsolutePath)

    let contentText = contentPath || '该文章暂无内容。'
    if (isMdFile) {
      let fetchUrl = ''
      if (isAbsolutePath) {
        fetchUrl = contentPath
      } else if (currentOssHost && contentPath) {
        const cleanHost = currentOssHost.replace(/\/$/, '')
        const cleanPath = contentPath.replace(/^\//, '')
        fetchUrl = `${cleanHost}/${cleanPath}`
      }

      if (fetchUrl) {
        try {
          const rawText = await $fetch(fetchUrl, {
            responseType: 'text',
            timeout: import.meta.server ? 5000 : undefined
          })
          contentText = transformContentToAbsolute(rawText, currentOssHost)
        } catch (fetchErr) {
          console.error('Fetch markdown content failed:', fetchErr)
          contentText = '## ❌ 读取失败\n内容拉取异常，可能是跨域资源共享（CORS）被拦截或网络波动。'
        }
      }
    }

    return {
      article: data,
      markdownContent: contentText,
      views: data.views || 0,
      likes: data.likes || 0,
      stars: data.stars || 0,
      isLiked: data.isLiked || false,
      isStarred: data.isStarred || false,
      prevArticle: data.adjacentArticle?.prev || null,
      nextArticle: data.adjacentArticle?.next || null,
      isFallback: false
    }
  }
  return null
}

const isArticleFallback = ref(false)

const applyArticlePayload = (payload) => {
  if (!payload) return
  article.value = payload.article
  markdownContent.value = payload.markdownContent
  localViews.value = payload.views
  localLikes.value = payload.likes
  localStars.value = payload.stars
  isLiked.value = payload.isLiked
  isStarred.value = payload.isStarred
  prevArticle.value = payload.prevArticle
  nextArticle.value = payload.nextArticle
  isArticleFallback.value = Boolean(payload.isFallback)
}

// SSR 阶段仅在配置了 apiBase 时直出文章详情与 Markdown 正文，避免无 apiBase 时自调用或闪烁占位数据
const apiBase = useApiBase()
const { data: ssrArticleData } = await useAsyncData(
  `article-detail-${route.params.id}`,
  async () => {
    if (import.meta.server && !apiBase.value) {
      return null
    }
    try {
      return await loadArticlePayload(articleId.value)
    } catch (err) {
      console.warn('SSR 文章详情拉取降级:', err?.message || err)
      return null
    }
  }
)

if (ssrArticleData.value) {
  applyArticlePayload(ssrArticleData.value)
  loading.value = false
}

// 动态注入每篇文章的 SEO 元信息（标题、描述、关键词、OpenGraph）
const articleCoverUrl = computed(() => {
  const cover = article.value?.coverUrl
  if (!cover) return undefined
  if (cover.startsWith('http')) return cover
  return ossHost.value ? `${String(ossHost.value).replace(/\/$/, '')}/${cover.replace(/^\//, '')}` : undefined
})

useSeoMeta({
  title: () => article.value?.title
    ? `${article.value.title} - ${sysConfig.value.siteName || "Fiee's Blog"}`
    : (sysConfig.value.siteName || "Fiee's Blog"),
  description: () => articleSummary.value || plainMarkdownText.value.slice(0, 150) || `${sysConfig.value.siteName || "Fiee's Blog"} 技术文章详情`,
  keywords: () => [article.value?.categoryName, ...articleTags.value].filter(Boolean).join(','),
  ogTitle: () => article.value?.title || sysConfig.value.siteName || "Fiee's Blog",
  ogDescription: () => articleSummary.value || plainMarkdownText.value.slice(0, 150) || '',
  ogType: 'article',
  ogImage: () => articleCoverUrl.value
})

const fetchArticleDetail = async () => {
  loading.value = true
  isScrollMetricsReady.value = false
  scrollProgress.value = 0
  try {
    const payload = await loadArticlePayload(articleId.value)
    if (payload) {
      applyArticlePayload(payload)
    }
  } catch (err) {
    console.warn('后端接口连接受限，激活离线降级演示...', err)
    applyArticlePayload(createFallbackArticlePayload(articleId.value))
  } finally {
    loading.value = false
    nextTick(scheduleScrollMetricsReady)
  }
}

onMounted(() => {
  if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
    previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
  }
  syncAuthWithStorage()
  // 若 SSR 阶段未能直连后端或登录态需要刷新点赞/收藏状态，则在客户端补拉一次
  if (isArticleFallback.value || !article.value || isLoggedIn.value) {
    fetchArticleDetail()
  } else {
    enhanceArticleImages()
    scheduleScrollMetricsReady()
    scheduleReadingPositionCheck()
  }
  window.addEventListener('scroll', updateScrollMetrics, { passive: true })
  window.addEventListener('keydown', handlePreviewKeydown)
})

onGlobalLoginSuccess(async () => {
  await fetchArticleDetail()
})

watch(articleRenderContent, () => {
  cleanupArticleImages()
  enhanceArticleImages()
  scheduleReadingPositionCheck()
})

onBeforeUnmount(() => {
  if (typeof window !== 'undefined' && previousScrollRestoration && 'scrollRestoration' in window.history) {
    window.history.scrollRestoration = previousScrollRestoration
  }
  window.removeEventListener('scroll', updateScrollMetrics)
  window.removeEventListener('keydown', handlePreviewKeydown)
  cleanupArticleImages()
  if (imagePreviewCloseTimer) clearTimeout(imagePreviewCloseTimer)
  if (readingSaveTimer) clearTimeout(readingSaveTimer)
  if (readingResumeCheckTimer) clearTimeout(readingResumeCheckTimer)
  if (readingResumeAutoHideTimer) clearTimeout(readingResumeAutoHideTimer)
  if (scrollMetricsReadyTimer) clearTimeout(scrollMetricsReadyTimer)
})
</script>
<style>
html {
  scroll-padding-top: 104px;
}

.custom-md-catalog .md-editor-catalog-link {
  position: relative;
  font-family: monospace !important;
  font-size: 12px !important;
  color: #71717a !important;
  padding: 4px 8px 4px 12px !important;
  transition: all 0.2s ease-in-out;
  border-left: 0 !important;
  border-radius: 8px;
  display: block;
}

.custom-md-catalog .md-editor-catalog-indicator {
  display: none !important;
}

.custom-md-catalog .md-editor-catalog-link span {
  color: inherit !important;
}

.custom-md-catalog .md-editor-catalog-active {
  position: relative !important;
  background: transparent !important;
}

.custom-md-catalog .md-editor-catalog-active:not(:has(.md-editor-catalog-active)) > .md-editor-catalog-link {
  color: #06b6d4 !important;
  font-weight: 700 !important;
  background-color: rgba(6, 182, 212, 0.05);
}

.custom-md-catalog .md-editor-catalog-link.md-editor-catalog-active {
  color: #06b6d4 !important;
  font-weight: 700 !important;
  background-color: rgba(6, 182, 212, 0.05);
}

.custom-md-catalog .md-editor-catalog-active::before,
.custom-md-catalog .md-editor-catalog-active::after,
.toc-catalog-container .md-editor-catalog-active::before,
.toc-catalog-container .md-editor-catalog-active::after {
  display: none !important;
  content: none !important;
}

.custom-md-catalog .md-editor-catalog-active:not(:has(.md-editor-catalog-active)) > .md-editor-catalog-link,
.custom-md-catalog .md-editor-catalog-link.md-editor-catalog-active,
.custom-md-catalog .md-editor-catalog-link:hover {
  color: #06b6d4 !important;
}

.custom-md-catalog .md-editor-catalog-active:has(.md-editor-catalog-active) > .md-editor-catalog-link {
  color: #71717a !important;
  font-weight: 400 !important;
  background-color: transparent;
}

.custom-md-catalog .md-editor-catalog-active:not(:has(.md-editor-catalog-active)) > .md-editor-catalog-link::before,
.custom-md-catalog .md-editor-catalog-link.md-editor-catalog-active::before {
  position: absolute;
  top: 6px;
  bottom: 6px;
  left: 3px;
  width: 3px;
  border-radius: 999px;
  background: #06b6d4;
  content: "";
}

.custom-md-catalog .md-editor-catalog-active:has(.md-editor-catalog-active) > .md-editor-catalog-link::before {
  content: none;
}

.toc-catalog-container {
  position: relative;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: rgba(6, 182, 212, 0.38) transparent;
}

.toc-catalog-container::-webkit-scrollbar {
  width: 4px;
}

.toc-catalog-container::-webkit-scrollbar-track {
  background: transparent;
}

.toc-catalog-container::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(6, 182, 212, 0.35);
}

.toc-catalog-container:hover::-webkit-scrollbar-thumb {
  background: rgba(6, 182, 212, 0.58);
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.dark :deep(.md-editor) {
  background: transparent !important;
}

.dark :deep(.md-editor-preview-wrapper) {
  padding: 0 !important;
}

.article-readable .md-editor-preview-wrapper,
.article-readable .md-editor-preview {
  max-width: 76ch;
  margin: 0 auto;
  color: inherit !important;
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 15.5px;
  line-height: 1.9;
}

.article-readable .md-editor-preview h1,
.article-readable .md-editor-preview h2,
.article-readable .md-editor-preview h3,
.article-readable .md-editor-preview h4 {
  color: inherit;
  letter-spacing: 0;
  scroll-margin-top: 104px;
}

.article-readable .md-editor-preview p {
  margin: 1em 0;
}

.article-readable .md-editor-preview img {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 1.5rem auto;
  border-radius: 1rem;
  border: 1px solid rgba(113, 113, 122, 0.18);
  box-shadow: 0 18px 45px -28px rgba(15, 23, 42, 0.45);
}

.article-readable .md-editor-preview img.article-previewable-image {
  cursor: zoom-in;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.article-readable .md-editor-preview img.article-previewable-image:hover {
  border-color: rgba(6, 182, 212, 0.45);
  box-shadow: 0 22px 55px -30px rgba(6, 182, 212, 0.45);
  transform: translateY(-1px);
}

.article-readable .md-editor-preview blockquote {
  border-left-color: #06b6d4;
  background: rgba(6, 182, 212, 0.06);
  border-radius: 0 0.75rem 0.75rem 0;
}

.article-readable .md-editor-preview .md-editor-code {
  margin: 1.6rem 0;
  overflow: hidden;
  border: 1px solid rgba(113, 113, 122, 0.2);
  border-radius: 1rem;
  background: #272b33;
  box-shadow: 0 18px 45px -32px rgba(15, 23, 42, 0.55);
}

.article-readable .md-editor-preview .md-editor-code .md-editor-code-head {
  height: 38px;
  margin: 0;
  border-radius: 0;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
  background: #252932;
}

.article-readable .md-editor-preview .md-editor-code pre {
  margin: 0;
  border: 0;
  border-radius: 0;
  background: #272b33;
  overflow: auto;
}

.article-readable .md-editor-preview .md-editor-code code {
  background: transparent;
}

.article-readable .md-editor-preview .md-editor-code .md-editor-code-action {
  opacity: 0.78;
  transition: opacity 0.2s ease;
}

.article-readable .md-editor-preview .md-editor-code:hover .md-editor-code-action {
  opacity: 1;
}

@media (max-width: 768px) {
  .article-readable .md-editor-preview-wrapper,
  .article-readable .md-editor-preview {
    max-width: 100%;
    font-size: 15px;
    line-height: 1.85;
  }
}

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
</style>
