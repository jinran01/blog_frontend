<template>
  <div class="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-mono flex flex-col justify-between transition-colors duration-300">

    <header class="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-zinc-900 border-b border-slate-100 dark:border-zinc-800 shadow-sm transition-all duration-300">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div class="flex items-center space-x-3 cursor-pointer" @click="navigateTo('/')">
          <div class="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 p-[1.5px] shadow-md shadow-blue-500/20 flex items-center justify-center flex-shrink-0">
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
          <NuxtLink to="/" class="text-sm font-medium text-slate-600 dark:text-zinc-400 hover:text-blue-500 transition-colors">首页</NuxtLink>
          <NuxtLink to="/public" class="text-sm font-medium text-slate-600 dark:text-zinc-400 hover:text-blue-500 transition-colors">归档</NuxtLink>
          <NuxtLink to="/message/borad" class="text-sm font-medium text-slate-600 dark:text-zinc-400 hover:text-blue-500 transition-colors">留言板</NuxtLink>
          <NuxtLink to="/friends" class="text-sm font-bold text-blue-500 transition-colors">友链</NuxtLink>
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
                 class="flex items-center space-x-2.5 px-3 py-1.5 rounded-xl border bg-slate-50 dark:bg-zinc-800/80 border-slate-200/60 dark:border-zinc-700/60 text-slate-700 dark:text-zinc-300 text-xs font-mono"
            >
              <span class="flex items-center gap-1.5" @click="openUserProfileModal()">
                <img
                    v-if="userInfo.avatar && (userInfo.avatar.startsWith('http') || !userInfo.avatar.includes('分'))"
                    :src="getAbsoluteUrl(userInfo.avatar)"
                    class="w-5 h-5 rounded-full object-cover border border-blue-500/20"
                    alt="User Avatar"
                />
                <span v-else>{{ userInfo.avatar || '🛸' }}</span>
                <span class="font-bold text-slate-900 dark:text-zinc-200">{{ userInfo.username }}</span>
              </span>
              <span class="opacity-35">|</span>
              <a href="https://admin.aifiee.cn" target="_blank" class="text-blue-500 dark:text-cyan-400 hover:underline text-[11px]">控制台 ↗</a>
              <button @click="handleLogout" class="text-rose-500 hover:underline text-[11px] ml-0.5">[ 登出 ]</button>
            </div>
          </div>

          <button
              @click="isDark = !isDark"
              class="p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 transition-all duration-200 hover:scale-105"
          >
            <svg v-if="!isDark" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M14.25 12a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"/>
            </svg>
            <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
            </svg>
          </button>

          <button
              @click="isMobileMenuExpanded = !isMobileMenuExpanded"
              class="flex md:hidden p-2 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 transition-all duration-200 z-[70]"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path v-if="!isMobileMenuExpanded" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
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
                    @click="isMobileMenuExpanded = false"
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

    <main class="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 flex-1 animate-matrix-fade">
      <div class="border-b border-slate-200 dark:border-zinc-800 pb-6 mb-10 relative select-none">
        <div class="absolute -top-1 -left-1 w-2 h-2 bg-purple-600 animate-pulse"></div>
        <div class="flex items-center space-x-3 mb-2">
          <span class="w-1.5 h-4 bg-purple-600 rounded-sm"></span>
          <h2 class="text-sm font-black tracking-[0.2em] text-slate-950 dark:text-zinc-100 uppercase">
            量子缠绕
          </h2>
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
            class="group relative bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 hover:border-purple-500/30 dark:hover:border-purple-400/30 rounded-2xl p-5 shadow-sm hover:shadow-xl transition-all duration-300 flex items-start space-x-4 overflow-hidden"
        >
          <div class="absolute -top-1 -left-1 w-2 h-2 bg-purple-600/10 group-hover:bg-purple-600 transition-colors"></div>

          <div class="w-12 h-12 rounded-xl overflow-hidden bg-slate-50 dark:bg-zinc-950 border border-slate-100 dark:border-zinc-800 flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
            <img
                :src="getAbsoluteUrl(friend.linkAvatar)"
                :alt="friend.name"
                class="w-full h-full object-cover"
                @error="(e) => e.target.src = 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"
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

      <div class="mt-16 bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-sm">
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
              <ul class="space-y-1.5 bg-slate-50 dark:bg-zinc-950 p-4 rounded-xl border border-slate-200/60 dark:border-zinc-800/40 font-mono text-[11px] text-slate-500 shadow-inner break-all select-all">
                <li>- 名称：Fiee's Blog</li>
                <li>- 网址：https://www.aifiee.cn</li>
                <li>- 头像：https://aifiee-blog.oss-cn-beijing.aliyuncs.com/blog/images/1782719333889_1414.jpg</li>
                <li>- 简介："长风破浪会有时，直挂云帆济沧海"</li>
              </ul>
            </div>
          </div>

          <div class="lg:col-span-8 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-zinc-800/60 pt-6 lg:pt-0 lg:pl-8 flex flex-col justify-between">

            <div v-if="!isLoggedIn" class="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 dark:bg-zinc-950/40 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 animate-matrix-fade">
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
              <span class="w-1 h-3 bg-purple-500 rounded-sm mr-1.5"></span>
              须知 // NOTICE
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
              <li class="flex items-start gap-1">
                <span class="text-rose-500 font-mono flex-shrink-0">├─ [01]</span>
                <span>对方作者恶意更换或篡改超链接指向，替换为钓鱼、广告等无效流。</span>
              </li>
              <li class="flex items-start gap-1">
                <span class="text-rose-500 font-mono flex-shrink-0">├─ [02]</span>
                <span>对方服务器遭遇恶意攻击、注入、劫持，或因域名到期被不法分子他用。</span>
              </li>
              <li class="flex items-start gap-1">
                <span class="text-rose-500 font-mono flex-shrink-0">└─ [03]</span>
                <span>对方站点不完善的隐私保护协议导致您的个人隐私产生侵害、泄漏。</span>
              </li>
            </ul>
          </div>

        </div>
      </div>

    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from '#app'
import { $apiFetch } from "~/composables/useApi.js"
import { openGlobalAuth, syncAuthWithStorage, useIsLoginState } from "~/composables/userAuth.js"
import { showToast } from "~/composables/useTost.js"

const router = useRouter()
const isMobileMenuExpanded = ref(false)
const userInfo = ref(useState('global_auth_user_info_data', () => ({ username: '', avatar: '🛸' })))
const isDark = ref(false)

const loading = ref(false)
const friendsList = ref([])
const sysConfig = useSysConfigState()
const isLoggedIn = computed(() => useIsLoginState().value)

const submitLoading = ref(false)
const friendForm = ref({ linkName: '', linkUrl: '', linkAvatar: '',email:'', linkIntro: '' })

const fetchFriendsData = async () => {
  loading.value = true
  try {
    const res = await $apiFetch('/api/v1/public/links/list')
    if (res && res.code === 200) {
      friendsList.value = res.data || []
    }
  } catch (e) {
    console.warn("🚨 友链网关同步受限，启用本地沙箱缓存:")
    friendsList.value = [
      { id: 1, name: "Ctrl_Explorer", url: "https://github.com", description: "🛸 全栈大前端探索者，专注于极客动效与三维渲染。", avatar: "" },
      { id: 2, name: "Spring_Armor", url: "https://github.com", description: "🛡️ 深入 JVM 底层与高并发内核， Sa-Token 骨灰级玩家。", avatar: "" }
    ]
  } finally {
    loading.value = false
  }
}

const submitFriendApply = async () => {
  if (!friendForm.value.linkName.trim() || !friendForm.value.linkUrl.trim() || !friendForm.value.linkAvatar.trim() || !friendForm.value.email.trim()) {
    showToast('提交失败：名称、网址及头像为流式关键凭证，不得留空。', 'warning')
    return
  }
  if (!friendForm.value.linkUrl.startsWith('http://') && !friendForm.value.linkUrl.startsWith('https://')) {
    showToast('校验失败：网址必须以 http:// 或 https:// 协议头开头。', 'warning')
    return
  }
  // C. 邮箱正则安全过滤线
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(friendForm.value.email.trim())) {
    showToast('校验失败：请输入合法的电子邮箱格式凭证。', 'warning')
    return
  }

  submitLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/public/links/apply', { method: 'POST', body: friendForm.value })
    if (res && res.code === 200) {
      showToast('🎉 载波发射成功！节点数据已安全落库，请静待站长后台一键审核通过。', 'success')
      friendForm.value = { linkName: '', linkUrl: '', linkAvatar: '', linkIntro: '' ,email: ''}
    } else {
      showToast('落库拒绝: ' + (res.message || '网关熔断'), 'error')
    }
  } catch (err) {
    console.error(err)
    showToast('🚨 传输失败：远端服务器套接字拒绝本条友链申请信号。', 'error')
  } finally {
    submitLoading.value = false
  }
}

const handleLogout = () => {
  localStorage.removeItem('blog_token')
  localStorage.removeItem('blog_userInfo')
  useIsLoginState().value = false
  userInfo.value = { username: '', avatar: '🛸', role: '' }
  showToast('🔒 节点凭证已安全卸载。', 'success')
}

const getAbsoluteUrl = (path) => {
  if (!path || path.startsWith('http')) return path
  return `${sysConfig.value.ossHost}/${path}`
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
  fetchFriendsData()
  checkLocalAuth()
  syncAuthWithStorage()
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

.drawer-fade-enter-active, .drawer-fade-leave-active { transition: all 0.3s ease; }
.drawer-fade-enter-from, .drawer-fade-leave-to { opacity: 0; }
.animate-drawer-slide { transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.drawer-fade-enter-from .animate-drawer-slide,
.drawer-fade-leave-to .animate-drawer-slide { transform: translateX(100%); }

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>