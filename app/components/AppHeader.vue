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
        <NuxtLink
            to="/"
            class="flex items-center space-x-3 cursor-pointer"
            @click="$emit('category-select', 'all')"
        >
          <div class="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 p-[1.5px] shadow-md shadow-blue-500/20 flex items-center justify-center flex-shrink-0">
            <img
                :src="logoSrc"
                alt="站点图标"
                class="w-full h-full rounded-[7px] object-cover bg-white dark:bg-zinc-900"
                @error="handleLogoError"
            />
          </div>

          <span
              :class="[isScrolled ? 'text-slate-900 dark:text-zinc-50' : 'text-white']"
              class="text-base sm:text-xl font-black transition-colors duration-300 truncate max-w-[130px] sm:max-w-[none] tracking-wide select-none"
          >
            {{ siteName }}
          </span>
        </NuxtLink>

        <nav class="hidden md:flex items-center space-x-8">
          <NuxtLink
              to="/"
              class="text-sm font-bold hover:text-blue-500 transition-colors"
              :class="[
                $route.path === '/'
                  ? 'text-blue-500 font-extrabold'
                  : (isScrolled ? 'text-slate-600 dark:text-zinc-300' : 'text-slate-100 dark:text-slate-200')
              ]"
              @click="$emit('category-select', 'all')"
          >首页
          </NuxtLink>
          <NuxtLink
              to="/public"
              class="text-sm font-bold hover:text-blue-500 transition-colors"
              :class="[$route.path === '/public' ? 'text-blue-500 font-extrabold' : (isScrolled ? 'text-slate-600 dark:text-zinc-300' : 'text-slate-100 dark:text-slate-200')]"
          >归档
          </NuxtLink>
          <NuxtLink
              to="/message/board"
              class="text-sm font-bold hover:text-blue-500 transition-colors"
              :class="[$route.path === '/message/board' ? 'text-blue-500 font-extrabold' : (isScrolled ? 'text-slate-600 dark:text-zinc-300' : 'text-slate-100 dark:text-slate-200')]"
          >留言板
          </NuxtLink>
          <NuxtLink
              to="/friends"
              class="text-sm font-bold hover:text-blue-500 transition-colors"
              :class="[$route.path === '/friends' ? 'text-blue-500 font-extrabold' : (isScrolled ? 'text-slate-600 dark:text-zinc-300' : 'text-slate-100 dark:text-slate-200')]"
          >友链
          </NuxtLink>
        </nav>

        <div class="flex items-center space-x-2 sm:space-x-4">
          <!-- 大屏搜索输入框 -->
          <div class="relative hidden md:block">
            <input
                v-model="searchKeyword"
                type="text"
                placeholder="搜索文章..."
                @keyup.enter="triggerSearch"
                :class="[isScrolled ? 'bg-slate-100 dark:bg-zinc-800/80 border-slate-200 dark:border-zinc-700/60 text-slate-900 dark:text-zinc-100' : 'bg-white/10 border-white/10 text-white placeholder-white/50 backdrop-blur-sm focus:bg-white/20']"
                class="w-44 focus:w-64 pl-3 pr-14 py-1.5 rounded-xl border text-xs transition-all duration-300 focus:outline-none focus:border-blue-500 dark:focus:border-cyan-400 font-sans shadow-inner"
            />
            <button
                type="button"
                @click="openDirectEmptySearchModal"
                :class="[isScrolled ? 'bg-white/80 dark:bg-zinc-900/80 border-slate-200 dark:border-zinc-700 text-slate-400 dark:text-zinc-400' : 'bg-white/10 border-white/15 text-white/70']"
                class="absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded border text-[10px] font-mono leading-none hover:opacity-100 transition-opacity cursor-pointer"
                title="快捷键 Ctrl+K / ⌘K 打开全文搜索"
            >
              {{ searchShortcutLabel }}
            </button>
          </div>

          <!-- 小屏搜索按钮 -->
          <button
              @click="openDirectEmptySearchModal"
              :class="[isScrolled ? 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300' : 'bg-white/10 text-white backdrop-blur-sm hover:bg-white/20']"
              class="p-2 rounded-lg transition-all duration-200 hover:scale-105 md:hidden cursor-pointer"
              aria-label="搜索文章"
              title="搜索文章"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </button>

          <div class="hidden md:flex items-center">
            <button
                v-if="!isLoggedIn"
                @click="openGlobalAuth(true)"
                :class="[
                  isScrolled
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white border-transparent shadow-sm shadow-blue-500/20'
                    : 'bg-white/15 hover:bg-white/25 text-white border-white/25 backdrop-blur-md shadow-sm'
                ]"
                class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-sans font-bold tracking-wide transition-all duration-200 hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
              <span>登录</span>
            </button>

            <div
                v-else
                :class="[isScrolled ? 'bg-slate-100/85 dark:bg-zinc-800/85 border-slate-200/70 dark:border-zinc-700/70 text-slate-700 dark:text-zinc-300' : 'bg-white/12 border-white/15 text-white backdrop-blur-md']"
                class="flex items-center gap-1.5 px-2 py-1 rounded-xl border text-xs font-sans min-w-0 max-w-full"
            >
              <button
                  type="button"
                  @click="openUserProfileModal()"
                  :class="[isScrolled ? 'hover:bg-white/80 dark:hover:bg-zinc-700/60' : 'hover:bg-white/15']"
                  class="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-lg min-w-0 cursor-pointer select-none transition-colors"
                  title="打开个人中心"
              >
                <img
                    v-if="isImageAvatar(userInfo?.avatar)"
                    :src="getAbsoluteUrl(userInfo.avatar)"
                    class="w-5 h-5 rounded-full object-cover border border-blue-500/25 flex-shrink-0"
                    alt="用户头像"
                />
                <span v-else class="flex-shrink-0 text-sm leading-none">{{ userInfo.avatar || '🛸' }}</span>
                <span class="font-bold truncate max-w-[76px] lg:max-w-[120px]" :class="[isScrolled ? 'text-slate-900 dark:text-zinc-100' : 'text-white']" :title="userInfo.nickname">
                  {{ userInfo.nickname }}
                </span>
              </button>

              <a
                  v-if="canAccessAdmin"
                  href="https://admin.aifiee.cn"
                  target="_blank"
                  rel="noopener noreferrer"
                  :class="[
                    isScrolled
                      ? 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:bg-cyan-500/15 dark:hover:bg-cyan-500/25 dark:text-cyan-300'
                      : 'bg-cyan-400/20 hover:bg-cyan-400/30 text-cyan-200'
                  ]"
                  class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold flex-shrink-0 transition-colors"
                  title="前往后台控制台"
              >
                <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                </svg>
                <span>控制台</span>
              </a>

              <button
                  type="button"
                  @click="handleLogout"
                  :class="[
                    isScrolled
                      ? 'text-slate-500 hover:text-rose-600 hover:bg-rose-500/10 dark:text-zinc-400 dark:hover:text-rose-400'
                      : 'text-white/80 hover:text-rose-200 hover:bg-rose-500/25'
                  ]"
                  class="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold flex-shrink-0 whitespace-nowrap transition-colors cursor-pointer"
                  title="退出登录"
              >
                <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
                <span>退出</span>
              </button>
            </div>
          </div>

          <button
              @click="localDark = !localDark"
              :class="[isScrolled ? 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300' : 'bg-white/10 text-white backdrop-blur-sm hover:bg-white/20']"
              class="p-2 rounded-lg transition-all duration-200 hover:scale-105 cursor-pointer"
              :aria-label="localDark ? '切换为浅色模式' : '切换为深色模式'"
              :title="localDark ? '切换为浅色模式' : '切换为深色模式'"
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
              class="flex md:hidden p-2 rounded-lg transition-all duration-200 cursor-pointer"
              :aria-label="isMobileMenuExpanded ? '关闭导航菜单' : '打开导航菜单'"
              :title="isMobileMenuExpanded ? '关闭导航菜单' : '打开导航菜单'"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path v-if="!isMobileMenuExpanded" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
              <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- 移动端侧边栏抽屉 -->
    <transition name="drawer-fade">
      <div v-if="isMobileMenuExpanded" class="fixed inset-0 z-[65] md:hidden flex justify-end select-none">
        <div class="absolute inset-0 bg-zinc-950/60 backdrop-blur-md" @click="isMobileMenuExpanded = false"></div>

        <div class="relative w-[min(20rem,84vw)] h-full bg-white dark:bg-zinc-900 shadow-[-10px_0_30px_-5px_rgba(15,23,42,0.15)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] flex flex-col justify-between font-mono animate-drawer-slide z-10 border-l border-slate-100 dark:border-zinc-800">
          <div class="space-y-6">
            <div class="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-4 pt-1">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0"></span>
                <span class="text-[11px] text-slate-500 dark:text-zinc-400 font-bold truncate">长风破浪会有时，直挂云帆济沧海</span>
              </div>
              <button
                  @click="isMobileMenuExpanded = false"
                  class="w-7 h-7 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center flex-shrink-0 active:scale-95 transition-all cursor-pointer ml-2"
                  aria-label="关闭导航菜单"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <div>
              <div class="text-[11px] font-black text-slate-900 dark:text-zinc-200 tracking-[0.25em] mb-4 flex items-center">
                <span class="w-1.5 h-3 bg-blue-600 rounded-sm mr-2"></span>导航
              </div>

              <div class="flex flex-col space-y-1.5">
                <NuxtLink to="/" @click="isMobileMenuExpanded = false; $emit('category-select', 'all')" class="group relative py-3 px-4 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-zinc-800/40" :class="[$route.path === '/' ? 'text-blue-500 bg-slate-50 dark:bg-zinc-800/50' : 'text-slate-700 dark:text-zinc-300']">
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

          <div class="mt-auto pt-6 border-t border-slate-100 dark:border-zinc-800 bg-gradient-to-t from-white via-white to-transparent dark:from-zinc-900 dark:via-zinc-900">
            <div v-if="!isLoggedIn">
              <button
                  @click="isMobileMenuExpanded = false; openGlobalAuth(true)"
                  class="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-sans font-bold rounded-xl text-xs shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all tracking-wider cursor-pointer flex items-center justify-center gap-2"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
                <span>登录 / 注册</span>
              </button>
            </div>

            <div v-else class="space-y-3.5">
              <div @click="handleMobileOpenProfile" class="flex items-center space-x-3 bg-slate-50/80 dark:bg-zinc-950/40 p-3.5 rounded-xl border border-slate-100 dark:border-zinc-800/60 shadow-inner relative overflow-hidden cursor-pointer active:scale-[0.99] transition-transform">
                <img v-if="isImageAvatar(userInfo?.avatar)" :src="getAbsoluteUrl(userInfo.avatar)" class="w-9 h-9 rounded-full object-cover border-2 border-blue-500/20 shadow-sm flex-shrink-0" alt="用户头像"/>
                <span v-else class="text-2xl flex-shrink-0">{{ userInfo.avatar || '🛸' }}</span>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5">
                    <span class="text-xs font-black text-slate-950 dark:text-zinc-100 tracking-wide truncate">{{ userInfo.nickname }}</span>
                    <span v-if="canAccessAdmin" class="px-1.5 py-0.5 rounded bg-blue-500/10 dark:bg-cyan-500/15 text-blue-600 dark:text-cyan-300 text-[9px] font-bold flex-shrink-0">管理员</span>
                  </div>
                  <div class="text-[10px] text-emerald-500 font-sans font-semibold mt-0.5 flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>在线 · 点击查看资料
                  </div>
                </div>
              </div>

              <div class="grid gap-2.5 text-center text-xs font-sans" :class="canAccessAdmin ? 'grid-cols-2' : 'grid-cols-1'">
                <a
                    v-if="canAccessAdmin"
                    href="https://admin.aifiee.cn"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl font-bold transition-all duration-200 active:scale-[0.97] shadow-sm shadow-blue-500/20 flex items-center justify-center gap-1.5"
                >
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                  </svg>
                  <span>控制台</span>
                </a>
                <button
                    @click="isMobileMenuExpanded = false; handleLogout()"
                    class="py-2.5 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 font-bold rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all duration-200 active:scale-[0.97] cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                  </svg>
                  <span>退出登录</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- 全局搜索弹窗 -->
    <transition name="modal-fade">
      <div v-if="isSearchModalOpen" class="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4 sm:px-6 select-none">
        <div class="absolute inset-0 bg-zinc-950/45 backdrop-blur-sm" @click="closeSearchModal"></div>

        <div class="modal-panel relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[75vh] font-sans transition-all duration-300">
          <!-- 弹窗顶栏搜索框区域 -->
          <div class="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-zinc-800/80 px-4 py-3 bg-slate-50/50 dark:bg-zinc-900/50">
            <div class="flex items-center flex-1 space-x-2 text-slate-400 dark:text-zinc-500 min-w-0">
              <span class="text-sm flex-shrink-0">🔍</span>
              <input
                  ref="modalSearchInputRef"
                  v-model="modalSearchKeyword"
                  type="text"
                  placeholder="输入关键词搜索文章..."
                  @keyup.enter="executeSearchStream(modalSearchKeyword)"
                  class="w-full bg-transparent border-none text-xs sm:text-sm text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none"
              />
            </div>
            <button
                @click="executeSearchStream(modalSearchKeyword)"
                :disabled="!modalSearchKeyword.trim() || isSearchLoading"
                class="px-3 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-[11px] font-bold transition-colors disabled:opacity-40 cursor-pointer flex-shrink-0"
            >
              搜索
            </button>
            <button @click="closeSearchModal" class="text-[11px] font-mono border border-slate-200 dark:border-zinc-800 px-2 py-1 rounded-lg text-slate-400 dark:text-zinc-500 hover:text-rose-500 dark:hover:text-rose-400 transition-colors cursor-pointer flex-shrink-0">
              关闭
            </button>
          </div>

          <!-- 弹窗展示内容区 -->
          <div class="flex-1 overflow-y-auto p-4 space-y-4">
            <div v-if="isSearchLoading" class="py-12 flex flex-col items-center justify-center text-center text-xs font-mono text-slate-400">
              <span class="animate-spin mb-2 text-lg">⏳</span>
              <span>正在检索文章...</span>
            </div>

            <div v-else-if="!hasSearched" class="py-14 flex flex-col items-center justify-center text-center font-sans">
              <span class="text-2xl mb-2.5 opacity-80">🔎</span>
              <h4 class="text-xs font-bold text-slate-700 dark:text-zinc-300">输入关键词开始全文搜索</h4>
              <p class="text-[11px] text-slate-400 dark:text-zinc-500 mt-1">
                支持按文章标题与正文内容检索，按回车或点击搜索按钮即可查找
              </p>
            </div>

            <div v-else-if="searchResults.length === 0" class="py-14 flex flex-col items-center justify-center text-center font-sans">
              <span class="text-2xl mb-2.5">👽</span>
              <h4 class="text-xs font-bold text-slate-900 dark:text-zinc-200">未找到匹配文章</h4>
              <p class="text-[11px] text-slate-400 dark:text-zinc-500 mt-1">
                未找到与「{{ lastSearchedKeyword }}」相关的内容，试试更换关键词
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

          <div class="border-t border-slate-100 dark:border-zinc-800/80 px-4 py-2 bg-slate-50/30 dark:bg-zinc-950/10 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>🔍 检索词：{{ lastSearchedKeyword || modalSearchKeyword || '无' }}</span>
            <span>命中结果：{{ searchResults.length }} 条</span>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { $apiFetch } from "~/composables/useApi.js"
import { useSysConfigState } from "~/composables/blogConfig.js"
import { useTheme } from "~/composables/useTheme.js"
import { useAssetUrl } from "~/composables/useAssetUrl.js"
import { hasAdminAccess, isImageAvatar, logoutUser, openGlobalAuth, openUserProfileModal, useIsLoginState, useUserInfoState } from "~/composables/userAuth.js"
import { sanitizeSearchHighlight } from "~/utils/sanitize.js"

const router = useRouter()

defineEmits(['category-select'])

defineProps({
  isScrolled: { type: Boolean, default: true },
  activeCategory: { type: String, default: 'none' }
})

const sysConfig = useSysConfigState()
const { isDark: localDark } = useTheme()
const { getAbsoluteUrl } = useAssetUrl()
const isLoggedIn = computed(() => useIsLoginState().value)
const userInfo = useUserInfoState()
const canAccessAdmin = computed(() => isLoggedIn.value && hasAdminAccess(userInfo.value))
const siteName = computed(() => sysConfig.value?.siteName || "Fiee's Blog")
const siteLogo = computed(() => sysConfig.value?.siteLogo || '')
const logoLoadFailed = ref(false)
const logoSrc = computed(() => {
  if (logoLoadFailed.value || !siteLogo.value) return '/logo.png'
  return getAbsoluteUrl(siteLogo.value) || '/logo.png'
})
const handleLogoError = () => {
  logoLoadFailed.value = true
}

const handleLogout = () => logoutUser('已安全退出登录。')

// 搜索与弹窗状态
const searchKeyword = ref('')
const modalSearchKeyword = ref('')
const lastSearchedKeyword = ref('')
const modalSearchInputRef = ref(null)
const isSearchModalOpen = ref(false)
const isSearchLoading = ref(false)
const hasSearched = ref(false)
const searchResults = ref([])
const isMobileMenuExpanded = ref(false)
const searchShortcutLabel = ref('Ctrl K')

const focusModalSearchInput = () => {
  nextTick(() => {
    modalSearchInputRef.value?.focus()
  })
}

const executeSearchStream = async (keyword) => {
  const trimmed = String(keyword || '').trim()
  if (!trimmed) return
  isSearchLoading.value = true
  hasSearched.value = true
  lastSearchedKeyword.value = trimmed

  try {
    const res = await $apiFetch('/api/v1/public/search/article', {
      method: 'GET',
      query: { keyword: trimmed }
    })

    if (res && res.code === 200 && Array.isArray(res.data)) {
      searchResults.value = res.data.map(item => ({
        ...item,
        title: sanitizeSearchHighlight(item.title),
        content: sanitizeSearchHighlight(item.content)
      }))
      searchKeyword.value = ''
    } else {
      searchResults.value = []
    }
  } catch (err) {
    console.error('🚨 搜索请求异常:', err?.message || err)
    searchResults.value = []
  } finally {
    isSearchLoading.value = false
  }
}

const triggerSearch = async () => {
  const keyword = searchKeyword.value.trim()
  if (!keyword) return
  modalSearchKeyword.value = keyword
  isSearchModalOpen.value = true
  focusModalSearchInput()
  await executeSearchStream(keyword)
}

const openDirectEmptySearchModal = () => {
  searchKeyword.value = ''
  modalSearchKeyword.value = ''
  lastSearchedKeyword.value = ''
  searchResults.value = []
  hasSearched.value = false
  isSearchModalOpen.value = true
  focusModalSearchInput()
}

const navigateToArticle = (id) => {
  closeSearchModal()
  router.push(`/article/${id}`)
}

const closeSearchModal = () => {
  isSearchModalOpen.value = false
  searchResults.value = []
  hasSearched.value = false
  lastSearchedKeyword.value = ''
}

const handleMobileOpenProfile = () => {
  isMobileMenuExpanded.value = false
  openUserProfileModal()
}

const handleKeydown = (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (!isSearchModalOpen.value) {
      openDirectEmptySearchModal()
    } else {
      focusModalSearchInput()
    }
    return
  }
  if (e.key === 'Escape') {
    if (isSearchModalOpen.value) {
      closeSearchModal()
    } else if (isMobileMenuExpanded.value) {
      isMobileMenuExpanded.value = false
    }
  }
}

onMounted(() => {
  if (typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) {
    searchShortcutLabel.value = '⌘K'
  }
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.25s ease;
}

.drawer-fade-enter-active .animate-drawer-slide,
.drawer-fade-leave-active .animate-drawer-slide {
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

.drawer-fade-enter-from .animate-drawer-slide,
.drawer-fade-leave-to .animate-drawer-slide {
  transform: translateX(100%);
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.22s ease;
}

.modal-fade-enter-active .modal-panel,
.modal-fade-leave-active .modal-panel {
  transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .modal-panel,
.modal-fade-leave-to .modal-panel {
  transform: translateY(-10px) scale(0.98);
}
</style>
