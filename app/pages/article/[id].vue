<script setup>
/**
 * CtrlBlog - 极客风文章详情页 (纯 JavaScript 版本)
 */
import {ref, computed, onMounted, onBeforeUnmount, inject, watch, nextTick} from 'vue'
import {useRoute} from 'vue-router'
import {MdPreview, MdCatalog} from 'md-editor-v3'
import 'md-editor-v3/lib/preview.css'
import {$apiFetch} from "~/composables/useApi"
// 🌟 强行引入全局标准网关，斩断任何组件层级阻断，100% 实现开火弹出！
import {openGlobalAuth, syncAuthWithStorage, useIsLoginState} from "~/composables/userAuth.js"
import {showToast} from "~/composables/useTost.js";

const route = useRoute()
let articleId = route.params.id


// ---------------------------------------------
// 1. 响应式核心状态机
// ---------------------------------------------
const loading = ref(true)
const article = ref(null)
const markdownContent = ref('')
const scrollProgress = ref(0)
// const ossHost = ref('https://aifiee-blog.oss-cn-beijing.aliyuncs.com')

// 这两个 Key（'global_auth_status' 等）会完美与 index.vue 保持在同一个内存区块中
const isLoggedIn = computed(()=> useIsLoginState().value)
const userInfo = ref(useState('global_auth_user_info_data', () => ({ username: '', avatar: '🛸'})))


const isLiked = ref(false)
const isStarred = ref(false)
const localLikes = ref(0)
const localStars = ref(0)
const localViews = ref(0)

const commentContent = ref('')
const isSubmittingComment = ref(false)

// 级联互动多维坐标系
const activeReplyCommentId = ref(null)
const activeReplyId = ref(null)
const replyTargetUser = ref(null)
const replyContent = ref('')
const isSubmittingReply = ref(false)

// 主评论瀑布流控制塔
const comments = ref([])
const rootPageNum = ref(1)
const rootPageSize = ref(6) // 每次滑到底部增量加载6条主评论
const hasMoreComments = ref(true)
const isScrollLoading = ref(false)

// 上一篇 / 下一篇 状态
const prevArticle = ref(null)
const nextArticle = ref(null)
// const allowRegister = ref('1')
// const siteStatus = ref('')

const sysConfig = useSysConfigState()
const ossHost = computed(()=>sysConfig.value.ossHost)
const allowRegister = computed(()=>sysConfig.value.allowRegister)
const siteStatus = computed(()=>sysConfig.value.siteStatus)
const isAuditComment = computed(()=>sysConfig.value.isAuditComment)
// 🌟 统一升级：系统基础参数及动态核心配置解算中枢线槽
// const loadSystemConfig = async () => {
//   try {
//     // A. 抓取原有的 OSS 域名
//     // const res = await $apiFetch('/api/v1/public/system/oss-host')
//     // if (res && res.code === 200) ossHost.value = res.data?.host || ''
//
//     // B. 追加：异步流拉取全局配置 K-V 字典
//     const configRes = await $apiFetch('/api/v1/public/config/all')
//     console.log(configRes.data)
//     localStorage.setItem("config", JSON.stringify(configRes.data))
//     if (configRes && configRes.code === 200 && configRes.data) {
//       if (configRes.data.allowRegister) allowRegister.value = configRes.data.allowRegister
//       if (configRes.data.siteStatus) siteStatus.value = configRes.data.siteStatus
//     }
//   }catch (e) {
//     console.log(e.message)
//     // isOfflineMode.value = true
//   }
// }

const resolveUserAvatar = (avatar) => {
  // console.log(avatar)
  if (!avatar) return '🛸'
  if (avatar.startsWith('http')) return avatar
  return `${ossHost.value}/${avatar}`
}

const isImgAvatar = (avatar) => {
  if (!avatar) return false
  return avatar.startsWith('http') || avatar.includes('/') || avatar.endsWith('.png') || avatar.endsWith('.jpg')
}


// ================== 🔄 核心数据流拉取中心 ==================

// 📡 1. 【主评论】流式滚动加载器 (瀑布流机制)
const loadNextRootComments = async () => {
  if (isScrollLoading.value || !hasMoreComments.value) return
  isScrollLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/public/comment/root-page', {
      method: 'GET',
      query: {
        articleId: articleId,
        current: rootPageNum.value,
        size: rootPageSize.value
      }
    })
    if (res && res.code === 200 && res.data) {
      const records = res.data.records || []

      // 为每条主评论卡片，原地初始化绑定私有的回复分页控制参数
      const processedRecords = records.map((comment) => ({
        ...comment,
        replies: [], // 初始子回复为空，由子分页器加载
        replyPageNum: 1,
        replyPageSize: 5,
        replyTotal: comment.totalRepliesCount || 0,
        replyLoading: false,
        hasLoadedReplies: false
      }))

      if (processedRecords.length < rootPageSize.value) {
        hasMoreComments.value = false // 斩断后续加载
      }

      // 增量追加到主评论大池
      comments.value.push(...processedRecords)
      rootPageNum.value++

      // 如果主评论名下带有回复，自发性顺带初始化加载第一页回复
      processedRecords.forEach((c) => {
        if (c.replyTotal > 0) {
          loadCommentReplies(c)
        }
      })
    }
  } catch (err) {
    console.warn('流式网络链路闭锁')
  } finally {
    isScrollLoading.value = false
  }
}

// 📡 2. 【回复流】局部精准翻页加载器
const loadCommentReplies = async (comment) => {
  comment.replyLoading = true
  try {
    const res = await $apiFetch('/api/v1/public/comment/reply-page', {
      method: 'GET',
      query: {
        parentId: comment.id,
        current: comment.replyPageNum,
        size: comment.replyPageSize
      }
    })
    if (res && res.code === 200 && res.data) {
      // 局部清空替换，实现精准的就地翻页
      comment.replies = res.data.records || []
      comment.hasLoadedReplies = true
    }
  } catch (err) {
    console.warn('子回复流拉取异常')
  } finally {
    comment.replyLoading = false
  }
}

// 📡 3. 触发局部子回复翻页动作
const handleReplyPageChange = (comment, targetPage) => {
  comment.replyPageNum = targetPage
  loadCommentReplies(comment)
}

// -----------------------------------------------------------------

// 自动滚动触底监听传感器 (IntersectionObserver 交叉感知)
let bottomObserver = null
const setupScrollSensor = () => {
  nextTick(() => {
    const sensorEl = document.getElementById('scroll-trigger-sensor')
    if (!sensorEl) return
    bottomObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMoreComments.value && !isScrollLoading.value) {
        loadNextRootComments()
      }
    }, {rootMargin: '100px'}) // 提前100像素预判加载
    bottomObserver.observe(sensorEl)
  })
}

// 发射主评论（重置到第一页瀑布流）
const submitComment = async () => {
  if (!isLoggedIn.value) {
    openGlobalAuth(true);
    return
  }
  if (!commentContent.value.trim()) return
  isSubmittingComment.value = true
  try {
    const res = await $apiFetch(`/api/v1/auth/comment/launch`, {
      method: 'POST',
      body: {articleId: Number(articleId), parentId: 0, replyCommentId: 0, content: commentContent.value.trim()}
    })
    if (res && res.code === 200) {
      commentContent.value = ''
      if (isAuditComment.value === '0'){
        showToast('🚀 主评论发射成功！已通过安全审计。')
      }else {
        showToast('🚀 待管理员审核通过','warning')
      }
      // 瀑布流复位强刷
      comments.value = []
      rootPageNum.value = 1
      hasMoreComments.value = true
      await loadNextRootComments()
    }else {
      showToast(res.message,'error')
    }
  } finally {
    isSubmittingComment.value = false
  }
}

// 发射级联回复
const submitReply = async (rootCommentId, targetRow) => {
  if (!replyContent.value.trim()) return
  isSubmittingReply.value = true
  try {
    const prefix = replyTargetUser.value ? `@${replyTargetUser.value}: ` : ''
    const res = await $apiFetch(`/api/v1/auth/comment/launch`, {
      method: 'POST',
      body: {
        articleId: Number(articleId),
        parentId: rootCommentId,
        replyCommentId: targetRow ? targetRow.id : rootCommentId,
        content: prefix + replyContent.value.trim()
      }
    })
    if (res && res.code === 200) {
      showToast('✅ 级联回复部署成功！')
      replyContent.value = ''
      activeReplyCommentId.value = null
      activeReplyId.value = null
      replyTargetUser.value = null

      // 强行刷回该卡片回复的第一页，并让计数自增
      const comment = comments.value.find(c => c.id === rootCommentId)
      if (comment) {
        comment.replyTotal++
        comment.replyPageNum = 1
        await loadCommentReplies(comment)
      }
    }
  } catch (e) {
    showToast('❌ 级联回复失败')
  } finally {
    isSubmittingReply.value = false
  }
}

const checkAuthStatus = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('blog_token')
    const user = localStorage.getItem('blog_userInfo')
    if (token && user) {
      isLoggedIn.value = true
      userInfo.value = JSON.parse(user)
    }
  }
}

const showReplyForm = (rootCommentId, targetUsername, replyId = null) => {
  if (!isLoggedIn.value) {
    openGlobalAuth(true);
    return
  }
  if (activeReplyCommentId.value === rootCommentId && replyTargetUser.value === targetUsername && activeReplyId.value === replyId) {
    activeReplyCommentId.value = null;
    activeReplyId.value = null;
    replyTargetUser.value = null;
    replyContent.value = ''
  } else {
    activeReplyCommentId.value = rootCommentId;
    activeReplyId.value = replyId;
    replyTargetUser.value = targetUsername;
    replyContent.value = ''
  }
}

const handleLike = async () => {
  if (!isLoggedIn.value) {
    openGlobalAuth(true);
    return
  }
  try {
    const res = await $apiFetch(`/api/v1/article/like/${articleId}`, {method: 'POST'})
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
    const res = await $apiFetch(`/api/v1/article/star/${articleId}`, {method: 'POST'})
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

const copyShareLink = () => {
  if (typeof window !== 'undefined') {
    const dummy = document.createElement('input');
    document.body.appendChild(dummy);
    dummy.value = window.location.href;
    dummy.select();
    document.execCommand('copy');
    document.body.removeChild(dummy)
    showToast('📋 分享载波已复制到极客剪切板！')
  }
}

const updateScrollMetrics = () => {
  const scrollTop = window.scrollY
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  if (docHeight > 0) scrollProgress.value = Math.floor((scrollTop / docHeight) * 100)
}

// 相对路径转换与图片复水
const transformContentToAbsolute = (content) => {
  if (!content || !ossHost.value) return content
  const regex = /!\[.*?\]\(((?!http).*?)\)/g
  return content.replace(regex, (match, path) => {
    return match.replace(path, `${ossHost.value}/${path}`)
  })
}

// 📡 4. 【核心改写】获取后端数据并异步异步解析 OSS 绝对路径正文[cite: 10]
const fetchArticleDetail = async () => {
  loading.value = true
  try {
    // A. 预先动态咬合拉取 OSS 域名基准前缀
    const hostRes = await $apiFetch(`/api/v1/public/system/oss-host`).catch(() => null)
    if (hostRes && hostRes.code === 200) ossHost.value = hostRes.data?.host || 'https://aifiee-blog.oss-cn-beijing.aliyuncs.com/'

    // B. 获取文章详情元数据
    const detailRes = await $apiFetch(`/api/v1/public/article/detail/${articleId}`)
    if (detailRes && detailRes.code === 200 && detailRes.data) {
      article.value = detailRes.data
      localViews.value = detailRes.data.views || 0
      localLikes.value = detailRes.data.likes || 0
      localStars.value = detailRes.data.stars || 0
      isLiked.value = detailRes.data.isLiked || false
      isStarred.value = detailRes.data.isStarred || false
      article.value.author = detailRes.data.username
      // article.value.createTime = detailRes.data.createTime
      // article.value.categoryName = detailRes.data.categoryName
      prevArticle.value = detailRes.data.adjacentArticle?.prev || null
      nextArticle.value = detailRes.data.adjacentArticle?.next || null
      // 🌟 核心改写点：后端的 content 此时已改写为绝对路径格式（例如 https://.../xx.md）[cite: 10]
      const contentPath = detailRes.data.content
      const isMdFile = contentPath && (contentPath.endsWith('.md') || contentPath.includes('.com/'));

      if (isMdFile) {
        // 直接针对 OSS 绝对路径发射纯净的 fetch 网络流拉取 MD 字符串[cite: 10]
        const response = await fetch(ossHost.value + '/' + contentPath)
        if (response.ok) {
          const rawText = await response.text()
          // 局部图片复水绝对路径转换并上架渲染
          markdownContent.value = transformContentToAbsolute(rawText)
        } else {
          markdownContent.value = '## 🔌 信号阻断\n云端 Markdown 物理正文拉取异常，请检查网关。'
        }
      } else {
        // 如果后端传回的是富文本或纯文本兜底
        markdownContent.value = contentPath || '该文章暂无内容。'
      }
    }else {
      showToast(res.message)
    }
  } catch (err) {
    console.warn('后端接口连接受限，激活离线降级演示...')
    article.value = {
      id: articleId,
      title: '我的个人博客CtrlBlog正式上线！全栈开发踩坑全记录',
      categoryName: '项目实战',
      createTime: '2小时前',
      author: 'Fiee_ctrl',
      tags: ['Spring Boot', 'Vue3', 'Redis', 'Nuxt4']
    }
    markdownContent.value = `### ✨ AI 智能摘要\n本文作者分享了全栈开发个人博客项目的历程...\n\n## 项目的技术选型\n* **后端技术栈**：Spring Boot 3 + Spring Security + Redis\n* **前端技术栈**：Nuxt 4 + Tailwind CSS + md-editor-v3`
  } finally {
    loading.value = false
  }
}


const handleLogout = () => {
  localStorage.removeItem('blog_token');
  localStorage.removeItem('blog_userInfo')
  useIsLoginState().value = false
  userInfo.value = {username: '', avatar: '🛸'};
  showToast('🔒 节点选线已安全拆除。')
}
const checkSiteStatus = async ()=>{
  if (siteStatus?.value!=='1'){
    navigateTo('/maintenance')
  }
}
onMounted(async () => {
  checkAuthStatus()
  syncAuthWithStorage()
  await fetchArticleDetail()
  await loadNextRootComments() // 加载首屏主评论
  await loadSystemConfig()
  setupScrollSensor() // 挂载瀑布流交叉感知传感器
  await checkSiteStatus()
  window.addEventListener('scroll', updateScrollMetrics)
})
// 🟢 极客无刷新连接：一旦收到弹窗登录成功的信号，首页立刻原位洗牌、重刷数据！
onGlobalLoginSuccess(async () => {
  await fetchArticleDetail()
  // 1. 清空未登录状态下的老文章缓存
  // articleRecords.value = []
  // 2. 页码重新从第 1 页算起
  // pageNum.value = 1
  // 3. 重新释放无限滚动瀑布流的锁
  // hasMoreArticles.value = true

  // 4. 重新执行你原有的配置拉取和文章拉取（此时 useApi 内部已经可以抓到最新写入 localStorage 的 Token 了）
  // await loadSystemConfig()
  // await loadNextArticlesPage()
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateScrollMetrics)
  if (bottomObserver) bottomObserver.disconnect()
})
</script>

<template>
  <div
      class="min-h-screen bg-slate-50 dark:bg-[#030408] text-zinc-800 dark:text-zinc-100 font-mono transition-colors duration-500 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]">

    <div
        class="fixed top-0 left-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 z-50 transition-all duration-100"
        :style="{ width: `${scrollProgress}%` }"></div>

    <header
        class="fixed top-0 w-full z-40 border-b border-zinc-200/60 dark:border-zinc-900/60 bg-white/70 dark:bg-[#030408]/70 backdrop-blur-md">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        <NuxtLink to="/"
                  class="flex items-center space-x-2 text-sm tracking-widest text-zinc-900 dark:text-zinc-100 hover:text-cyan-500 transition-colors group flex-shrink-0">
          <span class="transform group-hover:-translate-x-1 transition-transform">←</span><span>返回</span>
        </NuxtLink>

        <div class="flex items-center space-x-4 min-w-0">
          <button v-if="!isLoggedIn" @click="openGlobalAuth(true)"
                  class="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-cyan-400 hover:text-cyan-400 text-xs font-bold transition-all text-zinc-700 dark:text-zinc-300 flex-shrink-0">
            [ 登录 / 注册 ]
          </button>

          <div v-else
               class="bg-zinc-100 dark:bg-white/10 border border-zinc-200 dark:border-white/10 flex items-center space-x-1.5 sm:space-x-2.5 px-2 sm:px-3 py-1.5 rounded-xl text-xs shadow-sm min-w-0 max-w-full overflow-hidden">

            <div @click="openUserProfileModal()" class="flex items-center gap-1 sm:gap-1.5 min-w-0 cursor-pointer select-none">
              <div
                  class="w-5 h-5 rounded-full overflow-hidden border border-cyan-500/30 bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0" >
                <img v-if="isImgAvatar(userInfo.avatar)" :src="resolveUserAvatar(userInfo.avatar)"
                     class="w-full h-full object-cover"/>
                <span v-else class="text-[10px]">{{ userInfo.avatar || '🛸' }}</span>
              </div>

              <span class="font-bold text-zinc-700 dark:text-zinc-200 truncate max-w-[50px] sm:max-w-[120px]" :title="userInfo.username">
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
                <span class="font-bold truncate break-all" :title="article.author">
                  {{ article.author }}
                </span>
              </span>

              <span class="flex-shrink-0">•</span>
              <span class="flex-shrink-0">{{ article.createTime }}</span>
              <span class="flex-shrink-0">•</span>
              <span class="px-2 py-0.5 bg-cyan-500/10 text-cyan-500 rounded text-[11px] font-bold uppercase flex-shrink-0">
                {{ article.categoryName }}
              </span>
            </div>
          </header>

          <div class="article-markdown-wrapper text-zinc-700 dark:text-zinc-300">
            <MdPreview editor-id="ctrl-blog-preview" :model-value="markdownContent" theme="dark"
                       class="!bg-transparent !p-0"/>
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
                👍 RESONATE
              </button>
              <button @click="handleStar"
                      class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer"
                      :class="isStarred && isLoggedIn? 'bg-amber-500 text-black border-amber-500 shadow-md' : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'">
                ⭐ STAR
              </button>
            </div>
          </div>
        </article>

        <!-- 上一篇/下一篇 -->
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

        <!-- ==================== 💬 核心评论及回复混编舱 ==================== -->
        <div id="comments-section" class="space-y-4 pt-4">
          <h3 class="text-lg font-black tracking-wider flex items-center gap-2">
            <span class="w-2.5 h-2.5 bg-cyan-500 rounded-full animate-pulse"></span>
            <span>评论区</span>
          </h3>

          <!-- 1. 顶置主发布面板 -->
          <div
              class="bg-white dark:bg-zinc-950 p-5 rounded-3xl border border-zinc-200 dark:border-zinc-900 shadow-md space-y-4">
            <div v-if="!isLoggedIn"
                 class="w-full flex flex-col items-center justify-center py-6 text-center text-xs space-y-3">
              <span class="text-zinc-400 tracking-wide flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>🔒 核心传输端处于锁定态，部署评论信号需要全栈身份鉴权
              </span>
              <button @click="openGlobalAuth(true)"
                      class="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold rounded-xl text-xs cursor-pointer">
                [ 原地授权登录 ]
              </button>
            </div>

            <div v-else class="space-y-4">
              <div
                  class="flex items-center space-x-2 px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400 max-w-[140px] sm:max-w-[200px] min-w-0 overflow-hidden">

                <div
                    class="w-7 h-7 rounded-full overflow-hidden border border-cyan-500/30 bg-zinc-950 flex-shrink-0 flex items-center justify-center">
                  <img v-if="isImgAvatar(userInfo.avatar)" :src="resolveUserAvatar(userInfo.avatar)"
                       class="w-full h-full object-cover"/>
                  <span v-else class="text-[10px]">🛸</span>
                </div>

                <span class="font-bold truncate text-xs w-0 flex-grow break-all" :title="userInfo.username">
                  {{ userInfo.username }}
                </span>
              </div>
              <div>
                <textarea v-model="commentContent" rows="3"
                          placeholder="在此输入您的独到见解，通过安全中枢审计部署发射..."
                          class="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-cyan-500 text-zinc-900 dark:text-zinc-100"></textarea>
              </div>
              <div class="flex justify-end">
                <button @click="submitComment" :disabled="isSubmittingComment"
                        class="px-4 py-2 bg-zinc-900 dark:bg-cyan-500 text-white dark:text-black text-xs rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer">
                  {{ isSubmittingComment ? 'DEPLOYING...' : '发送评论' }}
                </button>
              </div>
            </div>
          </div>

          <!-- 2. 主评论大池 (瀑布流底座) -->
          <div class="space-y-4 ">
            <div v-for="comment in comments" :key="comment.id"
                 class="p-5 bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-zinc-900 rounded-3xl space-y-3">
              <!-- 一级单卡 -->
              <div class="flex gap-3">
                <div
                    class="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-base border border-zinc-200 dark:border-zinc-800 flex-shrink-0 overflow-hidden">
                  <img v-if="isImgAvatar(comment.avatar)" :src="resolveUserAvatar(comment.avatar)"
                       class="w-full h-full object-cover"/>
                  <span v-else class="text-xs">{{ comment.avatar || '🛸' }}</span>
                </div>
                <div class="flex-1 space-y-1 min-w-0"> <!-- 🎯 优化点一：给父级卡片追加 min-w-0，释放子元素的截断特权 -->

                  <!-- 🎯 优化点二：头部横梁（追加 min-w-0 允许内宿） -->
                  <div class="flex items-center justify-between gap-2 min-w-0">

                    <!-- 🎯 优化点三：作者名字线槽
                         1. inline-block：保证截断属性在普通文本节点上能精准吃上力。
                         2. max-w-[100px] sm:max-w-[180px]：手机窄屏下锁定名字最宽 100px（约 6-7 个中文字符或短串数字），超过自动变省略号；电脑宽屏自动解封。
                         3. truncate break-all：强行斩断连续数字/长英文字符串在排版流上的刚性原生宽度。
                    -->
                    <span class="text-xs font-bold text-zinc-900 dark:text-zinc-200 truncate break-all max-w-[100px] sm:max-w-[180px]" :title="comment.author">
        {{ comment.author }}
      </span>

                    <!-- 🎯 优化点四：给评论时间打上 flex-shrink-0（不压缩），防止它在窄屏下被用户名强行挤扁变形 -->
                    <span class="text-[10px] text-zinc-400 flex-shrink-0">{{ comment.time }}</span>
                  </div>

                  <p class="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 break-all">{{ comment.content }}</p>
                  <div class="pt-1 flex justify-end">
                    <button @click="showReplyForm(comment.id, comment.author, 'root')"
                            class="text-[10px] text-cyan-500 hover:underline px-2 py-0.5 rounded bg-cyan-500/5 cursor-pointer">
                      [ {{
                        (activeReplyCommentId === comment.id && replyTargetUser === comment.author && activeReplyId === 'root') ? '取消' : '回复'
                      }} ]
                    </button>
                  </div>
                </div>
              </div>

              <!-- 内嵌就地回复线舱 -->
              <div v-if="activeReplyCommentId === comment.id"
                   class="mt-3 ml-12 p-4 bg-zinc-50 dark:bg-zinc-900/60 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3 animate-fade-in">
                <div class="text-[11px] text-cyan-500">ACTION_REPLY: <span class="font-bold">@{{
                    replyTargetUser
                  }}</span></div>
                <textarea v-model="replyContent" rows="2" :placeholder="`回复 @${replyTargetUser}...`"
                          class="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-cyan-500 text-zinc-900 dark:text-zinc-100"></textarea>
                <div class="flex justify-end">
                  <button
                      @click="submitReply(comment.id, activeReplyId !== 'root' ? comment.replies.find(r => (r.id === activeReplyId || r.content === activeReplyId)) : undefined)"
                      :disabled="isSubmittingReply"
                      class="px-3 py-1.5 bg-zinc-900 dark:bg-cyan-500 text-white dark:text-black text-[10px] rounded-lg font-bold disabled:opacity-50 cursor-pointer">
                    SUBMIT_REPLY
                  </button>
                </div>
              </div>

              <!-- 二级回复流 -->
              <div v-if="comment.hasLoadedReplies && comment.replies.length > 0"
                   class="ml-12 pt-2 space-y-3 border-l-2 border-zinc-100 dark:border-zinc-900/80 pl-4">
                <div v-loading="comment.replyLoading" v-for="reply in comment.replies" :key="reply.id"
                     class="flex gap-2 text-xs">
                  <div
                      class="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 text-xs flex-shrink-0 overflow-hidden">
                    <img v-if="isImgAvatar(reply.avatar)" :src="resolveUserAvatar(reply.avatar)"
                         class="w-full h-full object-cover"/>
                    <span v-else class="text-[10px]">{{ reply.avatar || '🛸' }}</span>
                  </div>

                  <!-- 🎯 优化点一：给二级回复的气泡大底座追加 min-w-0，彻底激活内部元素的弹性收缩特权 -->
                  <div
                      class="flex-1 space-y-0.5 bg-zinc-50/50 dark:bg-zinc-900/30 p-2.5 rounded-2xl border border-zinc-100 dark:border-zinc-900 min-w-0">

                    <!-- 🎯 优化点二：两端对齐横梁追加 min-w-0 和 gap-2 间距保护 -->
                    <div class="flex items-center justify-between gap-2 min-w-0">
                      <!-- 🎯 优化点三：二级作者名字防线
                           1. inline-block：确保单行截断属性在纯文本节点上能精准吃上力。
                           2. max-w-[80px] sm:max-w-[140px]：因为二级评论整体内缩了 ml-12，所以手机端的最大宽度要比一级评论更严苛（限缩至 80px 约 5 个汉字或一短串数字），超过自动变省略号。
                           3. truncate break-all：强行切断长串连续数字或英文字母的原生撑开特权。
                      -->
                      <span class="font-bold text-zinc-800 dark:text-zinc-200 truncate break-all max-w-[80px] sm:max-w-[140px]" :title="reply.author">
          {{ reply.author }}
        </span>

                      <!-- 🎯 优化点四：给二级评论时间打上 flex-shrink-0（不压缩），防止它在窄屏下被用户名无情挤扁 -->
                      <span class="text-[9px] text-zinc-400 flex-shrink-0">{{ reply.time }}</span>
                    </div>

                    <!-- 🎯 优化点五：顺手给二级回复的正文 `p` 标签也追加 `break-all`，预防有人在回复里狂敲超长无空格数字或英文字母撑爆气泡 -->
                    <p class="text-zinc-600 dark:text-zinc-400 leading-relaxed font-sans text-xs break-all">
                      {{ reply.content }}
                    </p>

                    <div class="pt-1 flex justify-end">
                      <button @click="showReplyForm(comment.id, reply.author, reply.id || reply.content)"
                              class="text-[9px] text-cyan-500/80 hover:underline cursor-pointer">
                        [ {{
                          (activeReplyCommentId === comment.id && (activeReplyId === reply.id || activeReplyId === reply.content)) ? '取消' : '回复'
                        }} ]
                      </button>
                    </div>
                  </div>
                </div>

                <!-- 分页键区保持原样 -->
                <div v-if="Math.ceil(comment.replyTotal / comment.replyPageSize) > 1"
                     class="flex items-center space-x-2 pt-2 select-none text-[10px]">
                  <button :disabled="comment.replyPageNum === 1"
                          @click="handleReplyPageChange(comment, comment.replyPageNum - 1)"
                          class="px-2 py-0.5 border border-zinc-200 dark:border-zinc-800 rounded bg-white dark:bg-zinc-950 disabled:opacity-30 cursor-pointer">
                    PREV
                  </button>
                  <span class="text-zinc-400">页码 {{
                      comment.replyPageNum
                    }} / {{ Math.ceil(comment.replyTotal / comment.replyPageSize) }}</span>
                  <button :disabled="comment.replyPageNum === Math.ceil(comment.replyTotal / comment.replyPageSize)"
                          @click="handleReplyPageChange(comment, comment.replyPageNum + 1)"
                          class="px-2 py-0.5 border border-zinc-200 dark:border-zinc-800 rounded bg-white dark:bg-zinc-950 disabled:opacity-30 cursor-pointer">
                    NEXT
                  </button>
                </div>
              </div>
            </div>

            <div id="scroll-trigger-sensor" class="w-full h-10 flex items-center justify-center text-xs text-zinc-500">
              <span v-if="isScrollLoading" class="animate-pulse text-cyan-400">⚡加载中...</span>
              <span v-else-if="!hasMoreComments" class="opacity-40">🏁 [ 评论区加载完成 ]</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 右悬浮 -->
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
                    v-if="isImgAvatar(article?.avatar)"
                    :src="resolveUserAvatar(article.avatar)"
                    class="w-full h-full object-cover"
                    alt="Author Avatar"
                />
                <span v-else class="text-lg">{{ article?.avatar || '🧑‍💻' }}</span>
              </div>
            </div>

            <h3 class="font-bold text-zinc-900 dark:text-zinc-100 truncate break-all max-w-[160px] sm:max-w-full block mx-auto text-sm" :title="article?.author">
              {{ article ? article.author : 'Loading..' }}
            </h3>

            <p class="text-xs text-zinc-400 italic px-2">"技术漫客，极客控制台内容发布者。"</p>
          </div>
        </div>

        <div
            class="bg-white dark:bg-zinc-950 p-5 rounded-3xl border border-zinc-200 dark:border-zinc-900 shadow-md space-y-3">
          <div class="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 pb-2">
            <h4 class="text-xs tracking-widest text-zinc-400 uppercase">📖 文章目录</h4>
            <span class="text-[10px] font-bold text-cyan-500 bg-cyan-500/10 px-1.5 py-0.5 rounded">{{
                scrollProgress
              }}%</span>
          </div>
          <div class="toc-catalog-container text-xs">
            <MdCatalog editor-id="ctrl-blog-preview" scroll-element="html" class="custom-md-catalog"/>
          </div>
        </div>
      </aside>
    </div>

  </div>
</template>

<style>
.custom-md-catalog .md-editor-catalog-link {
  font-family: monospace !important;
  font-size: 12px !important;
  color: #71717a !important;
  padding: 4px 0 4px 8px !important;
  transition: all 0.2s ease-in-out;
  border-left: 1px solid rgba(120, 120, 120, 0.1);
  display: block;
}

.custom-md-catalog .md-editor-catalog-active > .md-editor-catalog-link {
  color: #06b6d4 !important;
  font-weight: 700 !important;
  border-left: 2px solid #06b6d4 !important;
  background-color: rgba(6, 182, 212, 0.05);
  padding-left: 10px !important;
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