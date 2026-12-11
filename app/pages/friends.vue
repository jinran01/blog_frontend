<template>
  <div class="min-h-screen bg-slate-50 dark:bg-[#030408] text-slate-900 dark:text-zinc-100 font-mono flex flex-col justify-between transition-colors duration-500">

    <AppHeader />

    <div class="h-16 w-full"></div>

    <main class="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1 animate-matrix-fade bg-transparent">
      <!-- 友链页顶部看板区域 -->
      <div class="border-b border-slate-200 dark:border-zinc-800 pb-6 mb-10 relative select-none">
        <div class="absolute -top-1 -left-1 w-2 h-2 bg-purple-600 animate-pulse"></div>

        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center space-x-3">
            <span class="w-1.5 h-4 bg-purple-600 rounded-sm"></span>
            <h1 class="text-sm font-black tracking-[0.2em] text-slate-950 dark:text-zinc-100 uppercase">
              友情链接
            </h1>
            <span class="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold tracking-wider">
              量子缠绕
            </span>
          </div>

          <button
              @click="scrollToApplySection"
              class="px-4 py-2 bg-purple-500/10 hover:bg-purple-500 text-purple-600 hover:text-white border border-purple-500/20 hover:border-purple-500 rounded-lg text-[10px] font-bold transition-all duration-300 flex items-center space-x-1 cursor-pointer shadow-sm"
          >
            <span>申请友链</span>
          </button>
        </div>

        <p class="text-xs text-slate-500 dark:text-zinc-400 font-sans leading-relaxed">
          优秀独立博客与技术站点导航，排名不分先后。当前已收录 <span class="text-purple-600 dark:text-purple-400 font-bold font-mono tabular-nums">{{ friendsList.length }}</span> 个友链站点。
        </p>
      </div>

      <!-- 1. 骨架屏加载态 -->
      <div v-if="loading && friendsList.length === 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="n in 6" :key="n" class="animate-pulse bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl h-32 p-5 flex items-start space-x-4">
          <div class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-zinc-800 flex-shrink-0"></div>
          <div class="flex-1 space-y-2.5 pt-1">
            <div class="h-3.5 w-1/2 rounded bg-slate-100 dark:bg-zinc-800"></div>
            <div class="h-2.5 w-full rounded bg-slate-100 dark:bg-zinc-800"></div>
            <div class="h-2.5 w-2/3 rounded bg-slate-100 dark:bg-zinc-800"></div>
          </div>
        </div>
      </div>

      <!-- 2. 接口异常重试态 -->
      <div v-else-if="loadError && friendsList.length === 0"
           class="text-center py-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl space-y-4">
        <p class="text-xs text-slate-500 dark:text-zinc-400 font-sans">友链列表加载失败，请检查网络连接后重试。</p>
        <button
            @click="reloadFriends"
            class="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all active:scale-95 cursor-pointer"
        >
          重新加载
        </button>
      </div>

      <!-- 3. 空列表态 -->
      <div v-else-if="friendsList.length === 0"
           class="text-center py-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl space-y-4">
        <p class="text-xs text-slate-400 dark:text-zinc-500 font-sans">暂无已收录的友情链接，欢迎成为第一个友链伙伴！</p>
        <button
            @click="scrollToApplySection"
            class="px-5 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500 text-purple-600 hover:text-white border border-purple-500/20 text-xs font-bold transition-all cursor-pointer"
        >
          立即申请友链
        </button>
      </div>

      <!-- 4. 友链网格列表 -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <a
            v-for="friend in friendsList"
            :key="friend.id"
            :href="getSafeLinkUrl(friend.linkUrl)"
            target="_blank"
            rel="noopener noreferrer"
            class="group relative bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 hover:border-purple-500/30 dark:hover:border-purple-400/30 rounded-2xl p-5 shadow-sm hover:shadow-xl transition-all duration-300 flex items-start space-x-4 overflow-hidden"
        >
          <div class="absolute -top-1 -left-1 w-2 h-2 bg-purple-600/10 group-hover:bg-purple-600 transition-colors"></div>

          <div class="w-12 h-12 rounded-xl overflow-hidden bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-800 flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
            <img
                :src="getAbsoluteUrl(friend.linkAvatar) || '/logo.png'"
                :alt="friend.linkName"
                class="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
                @error="handleAvatarError"
            />
          </div>

          <div class="flex-1 min-w-0 space-y-1">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-sm font-black text-slate-900 dark:text-zinc-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors truncate font-sans">
                {{ friend.linkName }}
              </h2>
              <span class="text-[9px] font-mono opacity-25 group-hover:opacity-70 transition-opacity flex-shrink-0">↗</span>
            </div>
            <p class="text-[11px] text-slate-400 dark:text-zinc-500 line-clamp-2 font-sans leading-relaxed min-h-[2rem]">
              {{ friend.linkIntro || '这位博主很低调，还没有留下站点简介...' }}
            </p>
            <div v-if="extractHostname(friend.linkUrl)" class="text-[10px] font-mono text-slate-300 dark:text-zinc-600 group-hover:text-purple-500/70 dark:group-hover:text-purple-400/70 truncate transition-colors pt-0.5">
              {{ extractHostname(friend.linkUrl) }}
            </div>
          </div>
        </a>
      </div>

      <!-- 友链申请区 -->
      <div id="apply-section" class="mt-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-sm scroll-mt-24">
        <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-500/5 via-transparent to-transparent pointer-events-none"></div>

        <h2 class="text-sm font-black text-slate-900 dark:text-zinc-200 uppercase tracking-[0.2em] mb-6 flex items-center select-none">
          <span class="w-1.5 h-3.5 bg-purple-600 rounded-sm mr-2 animate-pulse"></span>
          友链自助申请
        </h2>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <!-- 左侧：本站信息 + 实时效果预览 -->
          <div class="lg:col-span-5 space-y-6">
            <div class="space-y-2.5">
              <div class="flex items-center justify-between">
                <p class="font-bold text-slate-800 dark:text-zinc-300 flex items-center text-xs">
                  <span class="w-1 h-3 bg-blue-500 rounded-sm mr-1.5"></span>
                  请先在贵站添加本站友链
                </p>
                <button
                    @click="copyAllSiteInfo"
                    class="text-[10px] font-bold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                >
                  [ 一键复制全部 ]
                </button>
              </div>
              <ul class="space-y-2 bg-slate-50 dark:bg-zinc-950 p-4 rounded-xl border border-slate-200/60 dark:border-zinc-800/40 font-mono text-[11px] text-slate-500 shadow-inner break-all select-text">
                <li class="flex items-center justify-between group py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900/40 transition-colors">
                  <span>- 名称：{{ siteName }}</span>
                  <button @click="copyText(siteName)" class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-purple-500 hover:text-purple-600 font-bold transition-all ml-2 cursor-pointer whitespace-nowrap">
                    [ 复制 ]
                  </button>
                </li>

                <li class="flex items-center justify-between group py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900/40 transition-colors">
                  <span>- 网址：{{ siteUrl }}</span>
                  <button @click="copyText(siteUrl)" class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-purple-500 hover:text-purple-600 font-bold transition-all ml-2 cursor-pointer whitespace-nowrap">
                    [ 复制 ]
                  </button>
                </li>

                <li class="flex items-center justify-between group py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900/40 transition-colors">
                  <span class="truncate pr-2">- 头像：{{ siteAvatar }}</span>
                  <button @click="copyText(siteAvatar)" class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-purple-500 hover:text-purple-600 font-bold transition-all ml-2 cursor-pointer whitespace-nowrap flex-shrink-0">
                    [ 复制 ]
                  </button>
                </li>

                <li class="flex items-center justify-between group py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900/40 transition-colors">
                  <span>- 订阅：{{ siteFeedUrl }}</span>
                  <button @click="copyText(siteFeedUrl)" class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-purple-500 hover:text-purple-600 font-bold transition-all ml-2 cursor-pointer whitespace-nowrap">
                    [ 复制 ]
                  </button>
                </li>

                <li class="flex items-center justify-between group py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900/40 transition-colors">
                  <span>- 简介："{{ siteIntro }}"</span>
                  <button @click="copyText(siteIntro)" class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-purple-500 hover:text-purple-600 font-bold transition-all ml-2 cursor-pointer whitespace-nowrap">
                    [ 复制 ]
                  </button>
                </li>
              </ul>
            </div>

            <!-- 实时友链卡片预览 -->
            <div class="space-y-2">
              <p class="font-bold text-slate-800 dark:text-zinc-300 flex items-center text-xs">
                <span class="w-1 h-3 bg-emerald-500 rounded-sm mr-1.5"></span>
                卡片展示实时预览
              </p>
              <div class="relative bg-slate-50/70 dark:bg-zinc-950/70 border border-dashed border-slate-200 dark:border-zinc-800 rounded-2xl p-4 flex items-start space-x-3.5 overflow-hidden">
                <div class="w-11 h-11 rounded-xl overflow-hidden bg-white dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800 flex-shrink-0">
                  <img
                      :src="previewAvatarSrc"
                      :alt="friendForm.linkName || '预览头像'"
                      class="w-full h-full object-cover"
                      @error="handleAvatarError"
                  />
                </div>
                <div class="flex-1 min-w-0 space-y-1">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-black text-slate-900 dark:text-zinc-100 truncate font-sans">
                      {{ friendForm.linkName.trim() || '您的站点名称' }}
                    </span>
                    <span class="text-[9px] font-mono opacity-40">↗</span>
                  </div>
                  <p class="text-[11px] text-slate-400 dark:text-zinc-500 line-clamp-2 font-sans leading-relaxed min-h-[2rem]">
                    {{ friendForm.linkIntro.trim() || '填写右侧表单即可实时预览友链卡片展示效果...' }}
                  </p>
                  <div class="text-[10px] font-mono text-purple-500/70 dark:text-purple-400/70 truncate">
                    {{ extractHostname(friendForm.linkUrl) || 'example.com' }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧：申请表单 -->
          <div class="lg:col-span-7 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-zinc-800/60 pt-6 lg:pt-0 lg:pl-8 flex flex-col justify-between">
            <div class="space-y-4 font-mono">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="space-y-1">
                  <label class="block text-[10px] font-black text-slate-400 tracking-wider">站点名称 <span class="text-rose-500">*</span></label>
                  <input v-model="friendForm.linkName" type="text" maxlength="40" placeholder="例如：Fiee's Blog" class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors" />
                </div>
                <div class="space-y-1">
                  <label class="block text-[10px] font-black text-slate-400 tracking-wider">站点网址 <span class="text-rose-500">*</span></label>
                  <input v-model="friendForm.linkUrl" type="url" placeholder="例如：https://www.aifiee.cn" class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors" />
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-[10px] font-black text-slate-400 tracking-wider">站点头像链接 <span class="text-rose-500">*</span></label>
                <input v-model="friendForm.linkAvatar" type="url" placeholder="例如：https://www.aifiee.cn/logo.png" class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors" />
              </div>

              <div class="space-y-1">
                <label class="block text-[10px] font-black text-slate-400 tracking-wider">联系邮箱 <span class="text-rose-500">*</span></label>
                <input v-model="friendForm.email" type="email" placeholder="例如：admin@example.com（审核结果通知）" class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors" />
              </div>

              <div class="space-y-1">
                <div class="flex items-center justify-between">
                  <label class="block text-[10px] font-black text-slate-400 tracking-wider">站点简介</label>
                  <span class="text-[10px] text-slate-400 dark:text-zinc-500 tabular-nums">{{ friendForm.linkIntro.length }} / 100</span>
                </div>
                <textarea v-model="friendForm.linkIntro" rows="2" maxlength="100" placeholder="请输入一句话简介（15-50字以内展示效果最佳...）" class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors resize-none font-sans leading-normal"></textarea>
              </div>

              <div class="pt-1 text-right">
                <button @click="submitFriendApply" :disabled="submitLoading" class="px-6 py-3 bg-slate-900 dark:bg-purple-600 hover:bg-slate-800 dark:hover:bg-purple-500 text-white font-bold rounded-xl text-xs tracking-wider transition-all duration-200 active:scale-95 disabled:opacity-40 inline-flex items-center gap-2 cursor-pointer shadow-md shadow-purple-500/10 ml-auto">
                  <span v-if="submitLoading" class="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  <span>确认提交友链</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-8 pt-6 border-t border-slate-100 dark:border-zinc-800/60 space-y-5">
          <div class="space-y-1.5">
            <p class="font-bold text-slate-800 dark:text-zinc-300 flex items-center text-xs">
              <span class="w-1 h-3 bg-purple-500 rounded-sm mr-1.5"></span>友链须知
            </p>
            <p class="text-[11px] text-slate-500 dark:text-zinc-400 font-sans leading-relaxed pl-2.5">
              本站严格遵守中华人民共和国法律法规。本着信任原则，站长会定期抽检友链状态。若发现任何违规或失效站点，欢迎前往留言板反馈或联系站长，核实后将及时清理下架。
            </p>
          </div>

          <div class="space-y-2 pt-2 border-t border-dashed border-slate-200 dark:border-zinc-800">
            <div class="text-[10px] text-rose-600 dark:text-rose-400 font-black tracking-widest uppercase font-mono flex items-center gap-1.5">
              <span class="px-1 py-0.5 border border-rose-500/30 bg-rose-500/5 rounded text-[9px]">安全免责声明</span>
            </div>
            <p class="text-[11px] text-slate-400 dark:text-zinc-500 font-sans leading-relaxed pl-1 mb-1">
              外部链入站点所产生的一切言论及业务行为均与本站无关。链入后原作者的任何变动本站无法实时获知，访问外部链接时请注意以下潜在风险：
            </p>
            <ul class="space-y-1.5 text-[11px] text-slate-600 dark:text-zinc-400 font-sans leading-relaxed list-none pl-1">
              <li class="flex items-start gap-1"><span class="text-rose-500 font-mono flex-shrink-0">├─ [01]</span><span>对方站点变更或篡改超链接指向，替换为钓鱼、广告等异常内容。</span></li>
              <li class="flex items-start gap-1"><span class="text-rose-500 font-mono flex-shrink-0">├─ [02]</span><span>对方服务器遭遇恶意攻击、劫持，或因域名到期被第三方抢注。</span></li>
              <li class="flex items-start gap-1"><span class="text-rose-500 font-mono flex-shrink-0">└─ [03]</span><span>对方站点隐私保护机制不完善可能带来的个人信息泄露风险。</span></li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { $apiFetch, useApiBase } from "~/composables/useApi.js"
import { syncAuthWithStorage } from "~/composables/userAuth.js"
import { useAssetUrl } from "~/composables/useAssetUrl.js"
import { showToast } from "~/composables/useTost.js"

const config = useRuntimeConfig()
const { getAbsoluteUrl } = useAssetUrl()
const sysConfig = useSysConfigState()
const apiBase = useApiBase()

const siteName = computed(() => sysConfig.value?.siteName || "Fiee's Blog")
const siteUrl = computed(() => String(config.public.siteUrl || 'https://www.aifiee.cn').replace(/\/$/, ''))
const siteFeedUrl = computed(() => `${siteUrl.value}/feed`)
const siteAvatar = computed(() => getAbsoluteUrl(sysConfig.value?.siteLogo) || 'https://aifiee-blog.oss-cn-beijing.aliyuncs.com/blog/images/1782719333889_1414.jpg')
const siteIntro = '长风破浪会有时，直挂云帆济沧海'

const getSafeLinkUrl = (url) => {
  if (!url || typeof url !== 'string') return '#'
  const trimmed = url.trim()
  return /^https?:\/\//i.test(trimmed) ? trimmed : '#'
}

const extractHostname = (url) => {
  if (!url || typeof url !== 'string') return ''
  try {
    return new URL(url.trim()).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

useSeoMeta({
  title: () => `友情链接 - ${siteName.value}`,
  description: () => `${siteName.value} 的友情链接与优秀技术博客导航。`
})

const loading = ref(true)
const loadError = ref(false)
const friendsList = ref([])
const submitLoading = ref(false)
const friendForm = ref({ linkName: '', linkUrl: '', linkAvatar: '', email: '', linkIntro: '' })

const previewAvatarSrc = computed(() => {
  const raw = friendForm.value.linkAvatar?.trim()
  return raw && /^https?:\/\//i.test(raw) ? raw : '/logo.png'
})

const normalizeFriendsList = (data) => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.records)) return data.records
  if (Array.isArray(data?.list)) return data.list
  return []
}

const fetchFriendsData = async () => {
  const res = await $apiFetch('/api/v1/public/links/list')
  if (res && res.code === 200) {
    return normalizeFriendsList(res.data)
  }
  throw new Error(res?.message || '获取友链列表失败')
}

const reloadFriends = async () => {
  loading.value = true
  loadError.value = false
  try {
    friendsList.value = await fetchFriendsData()
  } catch (e) {
    loadError.value = true
    console.warn('友链列表加载失败:', e?.message || e)
  } finally {
    loading.value = false
  }
}

// SSR 阶段仅在配置了有效 apiBase 时直出友链；否则保持骨架屏由客户端补拉
const { data: initialFriendsData } = await useAsyncData('friends-list-data', async () => {
  if (import.meta.server && !apiBase.value) {
    return null
  }
  try {
    return await fetchFriendsData()
  } catch {
    return null
  }
})

if (Array.isArray(initialFriendsData.value)) {
  friendsList.value = initialFriendsData.value
  loading.value = false
}

const submitFriendApply = async () => {
  const payload = {
    linkName: friendForm.value.linkName.trim(),
    linkUrl: friendForm.value.linkUrl.trim(),
    linkAvatar: friendForm.value.linkAvatar.trim(),
    email: friendForm.value.email.trim(),
    linkIntro: friendForm.value.linkIntro.trim()
  }

  if (!payload.linkName || !payload.linkUrl || !payload.linkAvatar || !payload.email) {
    showToast('提交失败：站点名称、网址、头像链接与联系邮箱不能为空。', 'warning')
    return
  }
  if (!/^https?:\/\//i.test(payload.linkUrl)) {
    showToast('校验失败：站点网址必须以 http:// 或 https:// 开头。', 'warning')
    return
  }
  if (!/^https?:\/\//i.test(payload.linkAvatar)) {
    showToast('校验失败：站点头像链接必须以 http:// 或 https:// 开头。', 'warning')
    return
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(payload.email)) {
    showToast('校验失败：请输入合法的电子邮箱格式。', 'warning')
    return
  }

  submitLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/public/links/apply', { method: 'POST', body: payload })
    if (res && res.code === 200) {
      showToast('申请友链成功！请静待站长后台审核。', 'success')
      friendForm.value = { linkName: '', linkUrl: '', linkAvatar: '', linkIntro: '', email: '' }
    } else {
      showToast(res?.message || '申请友链失败，请稍后重试。', 'error')
    }
  } catch (err) {
    console.error(err)
    showToast('网络异常，友链申请提交失败，请稍后重试。', 'error')
  } finally {
    submitLoading.value = false
  }
}

const handleAvatarError = (event) => {
  event.target.onerror = null
  event.target.src = '/logo.png'
}

const copyText = async (text) => {
  if (typeof window === 'undefined') return
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      showToast('已复制到剪贴板！', 'success')
      return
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
    if (copied) {
      showToast('已复制到剪贴板！', 'success')
    } else {
      throw new Error('copy failed')
    }
  } catch {
    showToast('复制失败，请手动选中复制。', 'error')
  }
}

const copyAllSiteInfo = () => {
  const fullText = [
    `名称：${siteName.value}`,
    `网址：${siteUrl.value}`,
    `头像：${siteAvatar.value}`,
    `订阅：${siteFeedUrl.value}`,
    `简介：${siteIntro}`
  ].join('\n')
  copyText(fullText)
}

const scrollToApplySection = () => {
  if (typeof document !== 'undefined') {
    document.getElementById('apply-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }
}

onMounted(() => {
  syncAuthWithStorage()
  if (loading.value) {
    reloadFriends()
  }
})
</script>

<style scoped>
.animate-matrix-fade {
  animation: matrixFade 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes matrixFade {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
