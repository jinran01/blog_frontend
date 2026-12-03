<template>
  <div class="min-h-screen bg-slate-50 dark:bg-[#030408] text-slate-900 dark:text-zinc-100 font-mono flex flex-col justify-between transition-colors duration-500">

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

    <div class="h-16 w-full"></div>

    <main class="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1 animate-matrix-fade bg-transparent">
      <!-- 友链页顶部看板区域 -->
      <div class="border-b border-slate-200 dark:border-zinc-800 pb-6 mb-10 relative select-none">
        <div class="absolute -top-1 -left-1 w-2 h-2 bg-purple-600 animate-pulse"></div>

        <!-- 🎯 核心修改：利用 justify-between 将标题和按钮分别推向最左和最右 -->
        <div class="flex items-center justify-between mb-2">
          <!-- 左侧标题 -->
          <div class="flex items-center space-x-3">
            <span class="w-1.5 h-4 bg-purple-600 rounded-sm"></span>
            <h2 class="text-sm font-black tracking-[0.2em] text-slate-950 dark:text-zinc-100 uppercase">
              量子缠绕
            </h2>
          </div>

          <!-- 🎯 右侧红框位置：精致胶囊按钮 -->
          <button
              @click="scrollToApplySection"
              class="px-4 py-2 bg-purple-500/10 hover:bg-purple-500 text-purple-600 hover:text-white border border-purple-500/20 hover:border-purple-500 rounded-lg text-[10px] font-bold transition-all duration-300 flex items-center space-x-1 cursor-pointer shadow-sm"
          >
            <span>申请友链</span>
          </button>
        </div>

        <p class="text-xs text-slate-500 dark:text-zinc-400 font-sans leading-relaxed">
          分布式数据链节点，排名不分先后。当前集群已建立 <span class="text-purple-600 dark:text-purple-400 font-bold font-mono tabular-nums">{{ friendsList.length }}</span> 个核心信道连接。
        </p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" v-if="loading">
        <div v-for="n in 3" :key="n" class="animate-pulse bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800 rounded-2xl h-32"></div>
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <a
            v-for="friend in friendsList"
            :key="friend.id"
            :href="friend.linkUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="group relative bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 hover:border-purple-500/30 dark:hover:border-purple-400/30 rounded-2xl p-5 shadow-sm hover:shadow-xl transition-all duration-300 flex items-start space-x-4 overflow-hidden"
        >
          <div class="absolute -top-1 -left-1 w-2 h-2 bg-purple-600/10 group-hover:bg-purple-600 transition-colors"></div>

          <div class="w-12 h-12 rounded-xl overflow-hidden bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-800 flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
            <img
                :src="getAbsoluteUrl(friend.linkAvatar)"
                :alt="friend.linkName"
                class="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
                @error="handleAvatarError"
            />
          </div>

          <div class="flex-1 min-w-0 space-y-1">
            <div class="flex items-center justify-between">
              <h3 class="text-sm font-black text-slate-900 dark:text-zinc-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors truncate font-sans">
                {{ friend.linkName }}
              </h3>
              <span class="text-[9px] font-mono opacity-25 group-hover:opacity-60 transition-opacity">↗</span>
            </div>
            <p class="text-[11px] text-slate-400 dark:text-zinc-500 line-clamp-2 font-sans leading-relaxed h-8">
              {{ friend.linkIntro || '这只极客没有留下节点描述...' }}
            </p>
          </div>
        </a>
      </div>

      <div id="apply-section" class="mt-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-sm scroll-mt-24">
        <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-500/5 via-transparent to-transparent pointer-events-none"></div>

        <h3 class="text-sm font-black text-slate-900 dark:text-zinc-200 uppercase tracking-[0.2em] mb-6 flex items-center select-none">
          <span class="w-1.5 h-3.5 bg-purple-600 rounded-sm mr-2 animate-pulse"></span>
          友链自主接入控制舱
        </h3>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div class="lg:col-span-4 space-y-4">
            <div class="space-y-2">
              <p class="font-bold text-slate-800 dark:text-zinc-300 flex items-center text-xs">
                <span class="w-1 h-3 bg-blue-500 rounded-sm mr-1.5"></span>
                请先在贵站部署本站信道
              </p>
              <ul class="space-y-2 bg-slate-50 dark:bg-zinc-950 p-4 rounded-xl border border-slate-200/60 dark:border-zinc-800/40 font-mono text-[11px] text-slate-500 shadow-inner break-all select-text">
                <!-- 🎯 每一行升级为弹性横梁，加入 hover 变色提示 -->
                <li class="flex items-center justify-between group py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900/40 transition-colors">
                  <span>- 名称：Fiee's Blog</span>
                  <button @click="copyText('Fiee\'s Blog')" class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-purple-500 hover:text-purple-600 font-bold transition-all ml-2 cursor-pointer whitespace-nowrap">
                  [ 复制 ]
                  </button>
                </li>

                <li class="flex items-center justify-between group py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900/40 transition-colors">
                  <span>- 网址：https://www.aifiee.cn</span>
                  <button @click="copyText('https://www.aifiee.cn')" class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-purple-500 hover:text-purple-600 font-bold transition-all ml-2 cursor-pointer whitespace-nowrap">
                    [ 复制 ]
                  </button>
                </li>

                <li class="flex items-center justify-between group py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900/40 transition-colors">
                  <span class="truncate pr-2">- 头像：https://aifiee-blog.oss-cn-beijing.aliyuncs.com/blog/images/1782719333889_1414.jpg</span>
                  <button @click="copyText('https://aifiee-blog.oss-cn-beijing.aliyuncs.com/blog/images/1782719333889_1414.jpg')" class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-purple-500 hover:text-purple-600 font-bold transition-all ml-2 cursor-pointer whitespace-nowrap flex-shrink-0">
                    [ 复制 ]
                  </button>
                </li>
                <li class="flex items-center justify-between group py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900/40 transition-colors">
                  <span>- 订阅：https://www.aifiee.cn/feed</span>
                  <button @click="copyText('https://www.aifiee.cn/feed')" class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-purple-500 hover:text-purple-600 font-bold transition-all ml-2 cursor-pointer whitespace-nowrap">
                    [ 复制 ]
                  </button>
                </li>
                <li class="flex items-center justify-between group py-0.5 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900/40 transition-colors">
                  <span>- 简介："长风破浪会有时，直挂云帆济沧海"</span>
                  <button @click="copyText('长风破浪会有时，直挂云帆济沧海')" class="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 text-purple-500 hover:text-purple-600 font-bold transition-all ml-2 cursor-pointer whitespace-nowrap">
                  [ 复制 ]
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div class="lg:col-span-8 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-zinc-800/60 pt-6 lg:pt-0 lg:pl-8 flex flex-col justify-between">
<!--            <div v-if="!isLoggedIn" class="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 dark:bg-zinc-950/40 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 animate-matrix-fade">-->
            <!--永远为false-->
            <div v-if="false" class="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 dark:bg-zinc-950/40 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 animate-matrix-fade">

              <span class="text-xl mb-2">🔒</span>
              <p class="text-xs font-bold text-slate-800 dark:text-zinc-300 mb-3 font-mono">[接入信道已上锁 ]</p>
              <p class="text-[11px] text-slate-400 max-w-sm mb-4 font-sans leading-normal">为了防范恶意的网络爬虫，申请接入友链节点前请先取得本站的全局通行身份牌。</p>
              <button @click="openGlobalAuth(true)" class="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-[11px] rounded-xl shadow-md shadow-purple-500/10 cursor-pointer active:scale-95 transition-all font-mono tracking-widest">[ 前往登录 ]</button>
            </div>

            <div v-else class="space-y-4 font-mono">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="space-y-1">
                  <label class="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Site Name / 站点名称</label>
                  <input v-model="friendForm.linkName" type="text" placeholder="例如: Fiee's Blog" class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors" />
                </div>
                <div class="space-y-1">
                  <label class="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Site URL / 站点网址</label>
                  <input v-model="friendForm.linkUrl" type="text" placeholder="例如: https://www.aifiee.cn" class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors" />
                </div>
              </div>

              <div class="space-y-1">
                <label class="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Avatar URL / 标识头像链接</label>
                <input v-model="friendForm.linkAvatar" type="text" placeholder="例如: https://www.aifiee.cn/logo.png" class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors" />
              </div>

              <div class="space-y-1">
                <label class="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Email Address / 联络邮箱凭证</label>
                <input v-model="friendForm.email" type="email" placeholder="例如: admin@geek.com" class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors" />
              </div>

              <div class="space-y-1">
                <label class="block text-[10px] font-black text-slate-400 uppercase tracking-wider">Description / 节点简介描述</label>
                <textarea v-model="friendForm.linkIntro" rows="2" placeholder="请输入一句话简介（15-50字以内最契合网格阵列...）" class="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors resize-none font-sans leading-normal"></textarea>
              </div>

              <div class="pt-1 text-right">
                <button @click="submitFriendApply" :disabled="submitLoading" class="px-6 py-3 bg-slate-900 dark:bg-purple-600 text-white font-bold rounded-xl text-xs tracking-wider transition-all duration-200 active:scale-95 disabled:opacity-40 flex items-center inline-flex gap-2 cursor-pointer shadow-md shadow-purple-500/10 ml-auto">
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
              <span class="w-1 h-3 bg-purple-500 rounded-sm mr-1.5"></span>须知 // NOTICE
            </p>
            <p class="text-[11px] text-slate-500 dark:text-zinc-400 font-sans leading-relaxed pl-2.5">
              本站严格遵守中华人民共和国法律。本着信任原则，站长在力所能及的范围内，会通过标题过滤、友圈抽检等手段筛查风险。由于部分站点未备案或未实名，若发现任何违规节点，请立刻前往留言板或者联系站长举报，系统控制舱将静默执行永久拉黑与隔离。
            </p>
          </div>

          <div class="space-y-2 pt-2 border-t border-dashed border-slate-200 dark:border-zinc-800">
            <div class="text-[10px] text-rose-600 dark:text-rose-400 font-black tracking-widest uppercase font-mono flex items-center gap-1.5">
              <span class="px-1 py-0.5 border border-rose-500/30 bg-rose-500/5 rounded text-[9px]">安全免责声明</span>
            </div>
            <p class="text-[11px] text-slate-400 dark:text-zinc-500 font-sans leading-relaxed pl-1 mb-1">
              外部链入站点所产生的一切言论及业务行为与本站网关完全隔离。链入后原作者的任何变动，本站均不获知。因点击跳转给您造成的任何资产或隐私侵害损失，本站概不承担任何法律与连带责任。用户访问时仍需注意以下潜在风险：
            </p>
            <ul class="space-y-1.5 text-[11px] text-slate-600 dark:text-zinc-400 font-sans leading-relaxed list-none pl-1">
              <li class="flex items-start gap-1"><span class="text-rose-500 font-mono flex-shrink-0">├─ [01]</span><span>对方作者恶意更换或篡改超链接指向，替换为钓鱼、广告等无效流。</span></li>
              <li class="flex items-start gap-1"><span class="text-rose-500 font-mono flex-shrink-0">├─ [02]</span><span>对方服务器遭遇恶意攻击、注入、劫持，或因域名到期被不法分子他用。</span></li>
              <li class="flex items-start gap-1"><span class="text-rose-500 font-mono flex-shrink-0">└─ [03]</span><span>对方站点不完善的隐私保护协议导致您的个人隐私产生侵害、泄漏。</span></li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { $apiFetch, useApiBase } from "~/composables/useApi.js"
import { openGlobalAuth, openUserProfileModal, syncAuthWithStorage, useIsLoginState } from "~/composables/userAuth.js"
import { showToast } from "~/composables/useTost.js"

// 🎯 调整四：无用状态直接蒸发，isMobileMenuExpanded 已经交由子组件内部管理
const userInfo = useState('global_auth_user_info_data', () => ({ username: '', avatar: '🛸' }))
const isDark = ref(false)

// 🎯 调整五：暗黑中枢激活！注入全局 watch 翻转，和主页保持完全对齐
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

const sysConfig = useSysConfigState()
const isLoggedIn = computed(() => useIsLoginState().value)

useSeoMeta({
  title: () => `友情链接 - ${sysConfig.value.siteName || "Fiee's Blog"}`,
  description: () => `${sysConfig.value.siteName || "Fiee's Blog"} 的友情链接与优秀技术博客导航。`
})

const submitLoading = ref(false)
const friendForm = ref({ linkName: '', linkUrl: '', linkAvatar: '', email: '', linkIntro: '' })

const mockFriendsList = [
  { id: 1, linkName: "Ctrl_Explorer", linkUrl: "https://github.com", linkIntro: "🛸 全栈大前端探索者，专注于极客动效与三维渲染。", linkAvatar: "" },
  { id: 2, linkName: "Spring_Armor", linkUrl: "https://github.com", linkIntro: "🛡️ 深入 JVM 底层与高并发内核， Sa-Token 骨灰级玩家。", linkAvatar: "" }
]

const apiBase = useApiBase()
const isFriendsFallback = ref(false)

const fetchFriendsData = async () => {
  if (import.meta.server && !apiBase.value) {
    return { list: [], isFallback: true }
  }
  try {
    const res = await $apiFetch('/api/v1/public/links/list')
    if (res && res.code === 200) {
      return { list: res.data || [], isFallback: false }
    }
  } catch (e) {
    console.warn("🚨 友链网关同步受限，启用本地沙箱缓存:")
  }
  return { list: mockFriendsList, isFallback: true }
}

const { data: initialFriendsData, pending: loading, refresh: refreshFriends } = await useAsyncData('friends-list-data', fetchFriendsData, {
  default: () => ({ list: [], isFallback: true })
})
const friendsList = computed(() => initialFriendsData.value?.list || [])
isFriendsFallback.value = Boolean(initialFriendsData.value?.isFallback)

const submitFriendApply = async () => {
  if (!friendForm.value.linkName.trim() || !friendForm.value.linkUrl.trim() || !friendForm.value.linkAvatar.trim() || !friendForm.value.email.trim()) {
    showToast('提交失败：名称、网址及头像为流式关键凭证，不得留空。', 'warning')
    return
  }
  if (!friendForm.value.linkUrl.startsWith('http://') && !friendForm.value.linkUrl.startsWith('https://')) {
    showToast('校验失败：网址必须以 http:// 或 https:// 协议头开头。', 'warning')
    return
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(friendForm.value.email.trim())) {
    showToast('校验failed：请输入合法的电子邮箱格式凭证。', 'warning')
    return
  }

  submitLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/public/links/apply', { method: 'POST', body: friendForm.value })
    if (res && res.code === 200) {
      showToast('🎉 申请友链成功！请静待站长后台审核。', 'success')
      friendForm.value = { linkName: '', linkUrl: '', linkAvatar: '', linkIntro: '', email: '' }
    } else {
      showToast('申请友链失败: ' + (res.message || '网关熔断'), 'error')
    }
  } catch (err) {
    console.error(err)
    showToast('🚨 传输失败：远端服务器套接字拒绝本条友链申请。', 'error')
  } finally {
    submitLoading.value = false
  }
}

const handleLogout = () => {
  localStorage.removeItem('blog_token')
  localStorage.removeItem('blog_userInfo')
  useIsLoginState().value = false
  userInfo.value = { username: '', avatar: '🛸', role: '' }
  showToast('🔒 凭证已安全卸载。', 'success')
}

const getAbsoluteUrl = (path) => {
  if (!path || path.startsWith('http')) return path
  return `${sysConfig.value.ossHost}/${path}`
}

const handleAvatarError = (event) => {
  event.target.onerror = null
  event.target.src = '/logo.png'
}

const checkLocalAuth = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('blog_token')
    const user = localStorage.getItem('blog_userInfo')
    if (token && user) {
      userInfo.value = JSON.parse(user)
    }

    // 🎯 调整七：初始化挂载时完美追溯历史皮肤状态
    const savedTheme = localStorage.getItem('blog_theme')
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      isDark.value = true
      document.documentElement.classList.add('dark')
    }
  }
}
// ⚡ 极客剪贴板快速分流器
const copyText = (text) => {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('📋 数据已同步至系统剪贴板！', 'success')
    }).catch(() => {
      showToast('❌ 复制失败：请检查浏览器权限。', 'error')
    })
  }
}
// 🎯 核心新增：锚点平滑穿梭控制
const scrollToApplySection = () => {
  if (typeof document !== 'undefined') {
    const element = document.getElementById('apply-section')
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth', // 👈 丝滑滚动
        block: 'start'      // 👈 顶部对齐
      })
    }
  }
}
onMounted(() => {
  checkLocalAuth()
  syncAuthWithStorage()
  if (isFriendsFallback.value || friendsList.value.length === 0) {
    refreshFriends()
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

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
