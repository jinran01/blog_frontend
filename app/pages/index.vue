<template>
  <!--  <div class="w-full">-->
  <div class="w-full min-h-screen bg-slate-50 dark:bg-[#030408] transition-colors duration-500">
    <div v-if="isOfflineMode"
         class="bg-amber-500 text-zinc-950 text-xs py-1.5 px-4 text-center font-mono font-bold tracking-wider relative z-[60] flex items-center justify-center space-x-2">
      <span class="w-2 h-2 rounded-full bg-zinc-950 animate-pulse"></span>
      <span>🔌 离线演示模式中：由于未连接到后端 API，已启用高保真本地 Mock 交互，您仍可流畅切换分类筛选。</span>
    </div>
    <AppHeader
        v-model:dark="isDark"
        :is-scrolled="isScrolled"
        :is-logged-in="isLoggedIn"
        :user-info="userInfo"
        :active-category="activeCategory"
        :site-name="siteName"
        :site-logo="siteLogo"
        :get-absolute-url="getAbsoluteUrl"
        :handle-logout="handleLogout"
        :open-user-profile-modal="openUserProfileModal"
        @category-select="handleCategorySelect"
    />
    <section class="relative h-screen w-full flex flex-col justify-center items-center overflow-hidden bg-zinc-950">
      <div class="absolute inset-0 z-0 select-none pointer-events-none">
        <img
            :src="homeBackgroundImage?homeBackgroundImage:'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1920'"
            class="w-full h-full object-cover brightness-[0.35] dark:brightness-[0.18] transition-all duration-700 scale-105"
            alt="Tech Nebula"
            fetchpriority="high"
            loading="eager"
            decoding="async"
        />
        <div
            class="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/40 to-slate-50 dark:to-zinc-950 transition-colors duration-500"></div>
        <div class="absolute inset-0 grid-layer opacity-25 dark:opacity-35"></div>
        <!--        <div-->
        <!--            class="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/10 dark:bg-blue-600/5 blur-[120px] animate-pulse"></div>-->
        <!--        <div-->
        <!--            class="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-cyan-400/10 dark:bg-cyan-500/5 blur-[100px] animate-pulse"-->
        <!--            style="animation-delay: -3s;"></div>-->
        <div class="hidden md:block absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/10 dark:bg-blue-600/5 blur-[120px] animate-pulse"></div>
        <div class="hidden md:block absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-cyan-400/10 dark:bg-cyan-500/5 blur-[100px] animate-pulse" style="animation-delay: -3s;"></div>
      </div>

      <div class="relative z-10 max-w-5xl mx-auto px-6 text-center select-none flex flex-col items-center pt-12">
        <!--        <div-->
        <!--            class="inline-flex items-center space-x-2.5 mb-6 px-3 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/5 backdrop-blur-sm">-->
        <!--          <span class="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>-->
        <!--          <span class="text-[10px] tracking-[0.25em] font-mono font-bold text-cyan-400 uppercase">SYSTEM ONLINE</span>-->
        <!--        </div>-->
        <h1 class="text-3xl sm:text-6xl md:text-7xl font-black tracking-tight mb-6 text-white drop-shadow-[0_4px_16px_rgba(15,23,42,0.25)] dark:drop-shadow-[0_4px_20px_rgba(0,0,0,0.7)] leading-tight">
  <span
      class="bg-clip-text text-transparent bg-gradient-to-r from-pink-300 via-fuchsia-200 to-sky-300">
    探求技术的深度
  </span>
          <br/>
          <span
              class="text-slate-100 font-medium text-2xl sm:text-5xl md:text-6xl tracking-wide opacity-95 block mt-2">
    记录生活的温度
  </span>
        </h1>
        <p class="text-xs sm:text-base md:text-lg text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-400 to-blue-500 max-w-2xl mx-auto leading-relaxed mb-10 font-bold min-h-[1.5em]">
          {{ typedText }}<span class="animate-pulse font-black text-green-400"> _</span>
        </p>
        <button @click="scrollToContent"
                class="px-8 py-3.5 bg-gradient-to-r from-pink-400 via-fuchsia-300 to-sky-400 hover:from-pink-300 hover:to-sky-300 text-slate-900 font-black text-sm rounded-xl shadow-lg shadow-pink-500/5 flex items-center space-x-2 cursor-pointer group mb-12 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]">
          <span>向下探索</span>
          <svg class="w-4 h-4 transform group-hover:translate-y-0.5 transition-transform" fill="none"
               viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 13l-7 7-7-7"/>
          </svg>
        </button>
      </div>

      <div @click="scrollToContent"
           class="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center cursor-pointer group select-none">
        <span
            class="text-[9px] uppercase tracking-[0.3em] text-slate-400 dark:text-zinc-500 font-bold mb-2 group-hover:text-cyan-400 transition-colors">Scroll Down</span>
        <div
            class="w-5.5 h-9 rounded-full border border-slate-400/50 p-1 flex justify-center backdrop-blur-sm bg-black/10">
          <div class="w-1 h-2.5 bg-cyan-400 rounded-full animate-bounce"></div>
        </div>
      </div>
    </section>

    <main id="main-content" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">

        <section class="lg:col-span-8 space-y-8">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-zinc-800 pb-4">
            <h3 class="text-lg font-bold flex items-center text-slate-900 dark:text-zinc-100 transition-colors duration-300">
              <span class="w-1.5 h-5 bg-blue-500 rounded-sm mr-2 flex-shrink-0"></span>
              <span>{{ categoryArticleTitle }}</span>
            </h3>
            <span class="text-xs text-slate-400 dark:text-zinc-500">共 {{ totalArticles }} 篇</span>
          </div>

          <div class='space-y-6' v-if='pendingArticles && articles.length === 0 && !isOfflineMode'>
            <div v-for="n in 3" :key="n" class="animate-pulse bg-white dark:bg-zinc-900 rounded-2xl p-6 h-48"></div>
          </div>

          <div v-if="articles.length === 0"
               class="text-center py-20 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800">
            <p class="text-slate-400">暂无该分类下的文章内容</p>
          </div>

          <div v-else class="space-y-6">
            <article
                v-for="item in articles"
                :key="item.id"
                class="group bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800/80 p-6 hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row gap-6"
            >
              <div
                  class="w-full md:w-48 h-36 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-zinc-800 relative">
                <NuxtLink :to="`/article/${item.id}`" class="block w-full h-full">
                  <img
                      v-if="getAbsoluteUrl(item.coverUrl)"
                      :src="getAbsoluteUrl(item.coverUrl)?getAbsoluteUrl(item.coverUrl):''"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      :alt="item.title"
                      loading="lazy"
                      decoding="async"
                  />
                </NuxtLink>
              </div>

              <div class="flex flex-col justify-between flex-1">
                <div>
                  <div class="flex items-center space-x-3 mb-2.5">
                    <span
                        v-if="isTopArticle(item)"
                        class="text-xs font-black px-2.5 py-1 rounded-full bg-gradient-to-r from-rose-500 to-amber-400 text-white shadow-sm shadow-rose-500/10">
                      置顶
                    </span>
                    <span
                        class="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                      {{ item.categoryName || '未分类' }}
                    </span>
                    <span class="text-xs text-slate-400 dark:text-zinc-500">{{ formatDate(item.createTime) }}</span>
                  </div>

                  <NuxtLink :to="`/article/${item.id}`">
                    <h4 class="text-xl font-bold mb-2 group-hover:text-blue-500 transition-colors leading-snug cursor-pointer">
                      {{ item.title }}
                    </h4>
                  </NuxtLink>

                  <p class="text-sm text-slate-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    {{ item.summary }}
                  </p>

                  <div v-if="getArticleTags(item).length"
                       class="flex flex-wrap items-center gap-1.5 mt-3">
                    <button
                        v-for="tag in getArticleTags(item).slice(0, 4)"
                        :key="tag"
                        @click.stop="handleTagSelect(tag)"
                        class="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800/80 text-[10px] font-bold text-slate-500 dark:text-zinc-400 border border-slate-200/60 dark:border-zinc-700/60 hover:text-blue-500 hover:border-blue-300 dark:hover:text-cyan-400 dark:hover:border-cyan-700 transition-colors cursor-pointer"
                        :class="activeTag === tag ? 'text-blue-500 dark:text-cyan-400 border-blue-300 dark:border-cyan-700 bg-blue-50 dark:bg-cyan-950/20' : ''">
                      #{{ tag }}
                    </button>
                    <span
                        v-if="getArticleTags(item).length > 4"
                        class="px-2 py-0.5 rounded-md bg-slate-50 dark:bg-zinc-950/60 text-[10px] font-mono text-slate-400 dark:text-zinc-500">
                      +{{ getArticleTags(item).length - 4 }}
                    </span>
                  </div>
                </div>

                <div
                    class="flex items-center justify-between mt-4 pt-4 border-t border-slate-50 dark:border-zinc-800/50">
                  <div class="flex items-center space-x-4 text-xs text-slate-400 dark:text-zinc-500 font-mono">
                    <span class="flex items-center">
                      <svg class="w-3.5 h-3.5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path
                          stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round"
                                                                      stroke-width="2"
                                                                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                      {{ item.views || 0 }} 浏览量
                    </span>
                  </div>

                  <NuxtLink :to="`/article/${item.id}`"
                            class="inline-flex items-center text-xs font-bold text-blue-500 hover:text-blue-600 transition-colors">
                    阅读全文
                    <svg class="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" fill="none"
                         viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                    </svg>
                  </NuxtLink>
                </div>
              </div>
            </article>

            <div id="article-scroll-sensor"
                 class="w-full h-12 flex items-center justify-center text-xs font-mono text-zinc-500">
              <span v-if="pendingArticles" class="animate-pulse text-blue-500 flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
                📡 正在流式同步云端博文数据流线槽...
              </span>
              <span v-else-if="!hasMoreArticles" class="opacity-40">🏁 [ 文章加载完毕 ]</span>
            </div>
          </div>
        </section>

        <aside class="lg:col-span-4 space-y-8">
          <div
              class="border border-slate-100 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-6 rounded-2xl relative overflow-hidden shadow-sm transition-all duration-300"
          >
            <div
                class="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/10 via-blue-500/5 to-transparent pointer-events-none"></div>
            <div class="flex flex-col items-center">
              <div class="relative mb-4 group cursor-pointer">
                <img src="https://aifiee-blog.oss-cn-beijing.aliyuncs.com/blog/default/defaultAvatar.jpg"
                     class="w-[90px] h-[90px] rounded-full border-2 border-purple-500/20 dark:border-zinc-700/50 shadow-md group-hover:scale-105 group-hover:border-purple-500/50 transition-all duration-300"
                     alt="Avatar"
                     loading="lazy"
                     decoding="async"/>
                <span
                    class="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 animate-pulse"></span>
              </div>
              <h4 class="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-zinc-100 dark:to-zinc-300">
                Fiee</h4>
              <p class="text-[10px] text-purple-600 dark:text-purple-400 font-mono font-bold mt-1 uppercase tracking-[0.2em]">
                Wall breaker</p>

              <p class="text-xs text-slate-500 dark:text-zinc-400 text-center leading-relaxed mt-4 px-2 italic border-l-2 border-purple-500/30 font-sans">
                “ 探求技术的深度，记录生活的温度 ”
              </p>

              <div
                  class="w-full grid grid-cols-3 gap-2 mt-6 pt-5 border-t border-slate-50 dark:border-zinc-800/40 font-mono text-[11px] text-center">
                <button @click="showGithub()"
                        class="flex flex-col items-center p-2 rounded-xl bg-slate-50 hover:bg-purple-500/5 dark:bg-zinc-950/40 dark:hover:bg-purple-500/10 text-slate-600 dark:text-zinc-400 hover:text-purple-500 transition-colors group">
                  <img
                      src="/github_login.png"
                      alt="GitHub"
                      class="w-5 h-5 object-contain flex-shrink-0 dark:invert transition-all duration-300"
                      loading="lazy"
                      decoding="async"
                  />
                  <span class="font-bold">Github</span>
                </button>
                <button @click="showWechat()"
                        class="flex flex-col items-center p-2 rounded-xl bg-slate-50 hover:bg-emerald-500/5 dark:bg-zinc-950/40 dark:hover:bg-emerald-500/10 text-slate-600 dark:text-zinc-400 hover:text-emerald-500 transition-colors group cursor-pointer">
                  <img
                      src="/wechat.png"
                      alt="GitHub"
                      class="w-5 h-5 object-contain flex-shrink-0 dark:invert transition-all duration-300"
                      loading="lazy"
                      decoding="async"
                  />
                  <span class="font-bold">WeChat</span>
                </button>
                <button @click="showQQ()"
                        class="flex flex-col items-center p-2 rounded-xl bg-slate-50 hover:bg-blue-500/5 dark:bg-zinc-950/40 dark:hover:bg-blue-500/10 text-slate-600 dark:text-zinc-400 hover:text-blue-500 transition-colors group cursor-pointer">
                  <img
                      src="/qq_login.png"
                      alt="QQ"
                      class="w-5 h-5 object-contain flex-shrink-0 filter brightness-110"
                      loading="lazy"
                      decoding="async"
                  />
                  <span class="font-bold">QQ</span>
                </button>
              </div>
            </div>
          </div>

          <div
              class="hidden lg:block border border-slate-100 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm">
            <h4 class="text-sm font-black text-slate-400 tracking-wider uppercase mb-4 flex items-center"><span
                class="w-1 h-3.5 bg-blue-500 rounded-sm mr-2"></span>文章分类</h4>
            <div class="space-y-1">
              <button @click="handleCategorySelect('all')"
                      class="w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between transition-all cursor-pointer"
                      :class="activeCategory === 'all' ? 'bg-blue-50 dark:bg-blue-900/10 text-blue-500 font-bold' : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50 text-slate-600 dark:text-zinc-400'">
                <span>全部文章</span>
                <span class="text-xs px-2 py-0.5 rounded-md font-mono"
                      :class="activeCategory === 'all' ? 'bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400' : 'bg-slate-100 dark:bg-zinc-800 text-slate-400'">{{
                    totalAllCount
                  }}</span>
              </button>
              <button v-for="cat in categories" :key="cat.id" @click="handleCategorySelect(cat.categoryName)"
                      class="w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between transition-all cursor-pointer"
                      :class="activeCategory === cat.categoryName ? 'bg-blue-50 dark:bg-blue-900/10 text-blue-500 font-bold' : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50 text-slate-600 dark:text-zinc-400'">
                <span>{{ cat.categoryName }}</span>
                <span class="text-xs px-2 py-0.5 rounded-md font-mono"
                      :class="activeCategory === cat.categoryName ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-cyan-400' : 'bg-slate-100 dark:bg-zinc-800 text-slate-400'">{{
                    cat.count || 0
                  }}</span>
              </button>
            </div>
          </div>

          <div
              class="hidden lg:block border border-slate-100 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <h4 class="text-sm font-black text-slate-400 tracking-wider uppercase flex items-center">
                <span class="w-1 h-3.5 bg-cyan-500 rounded-sm mr-2"></span>文章标签
              </h4>
              <button
                  v-if="activeTag"
                  @click="clearTagFilter"
                  class="text-[10px] font-bold text-slate-400 dark:text-zinc-500 hover:text-rose-500 transition-colors cursor-pointer">
                清除
              </button>
            </div>

            <div v-if="availableTags.length" class="flex flex-wrap gap-2">
              <button
                  v-for="tag in availableTags"
                  :key="tag.name"
                  @click="handleTagSelect(tag.name)"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold transition-all cursor-pointer"
                  :class="activeTag === tag.name ? 'bg-blue-50 dark:bg-cyan-950/20 border-blue-300 dark:border-cyan-700 text-blue-500 dark:text-cyan-400 shadow-sm' : 'bg-slate-50 dark:bg-zinc-950/40 border-slate-100 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-blue-500 hover:border-blue-200 dark:hover:text-cyan-400 dark:hover:border-cyan-800'">
                <span>#{{ tag.name }}</span>
                <span v-if="tag.count !== undefined"
                      class="text-[10px] px-1.5 py-0.5 rounded-md font-mono"
                      :class="activeTag === tag.name ? 'bg-blue-100 dark:bg-cyan-900/40 text-blue-600 dark:text-cyan-300' : 'bg-white dark:bg-zinc-900 text-slate-400 dark:text-zinc-500'">
                  {{ tag.count }}
                </span>
              </button>
            </div>
            <p v-else class="text-xs text-slate-400 dark:text-zinc-500 py-2">暂无标签</p>
          </div>

          <div
              class="border border-slate-100 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm relative overflow-hidden">
            <h4 class="text-sm font-black text-slate-400 tracking-wider uppercase mb-4 flex items-center">
              <span class="w-1.5 h-3.5 bg-cyan-500 rounded-sm mr-2 animate-pulse"></span>
              站点公告 & 运行状态
            </h4>

            <div
                class="bg-slate-50 dark:bg-zinc-950 p-3.5 rounded-xl border border-slate-100 dark:border-zinc-800/60 mb-4">
              <p class="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed font-sans">
                {{ noticeContent }}
              </p>
            </div>

            <div class="space-y-2.5 border-t border-slate-50 dark:border-zinc-800/50 pt-3 font-mono text-xs">
              <div class="flex justify-between items-center text-slate-500">
                <span>系统状态:</span>
                <span class="text-emerald-500 font-bold flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span> RUNNING
                </span>
              </div>
              <div class="flex flex-col gap-1 text-slate-500">
                <span class="text-[11px] uppercase tracking-wider text-slate-400">平台已稳定运行:</span>
                <div
                    class="text-slate-800 dark:text-zinc-300 font-bold bg-slate-50 dark:bg-zinc-950/60 px-3 py-1.5 rounded-lg text-center border border-slate-100 dark:border-zinc-800 text-[13px] tracking-wide text-blue-500 dark:text-cyan-400 shadow-inner">
                  {{ runTimeStr }}
                </div>
              </div>
            </div>
          </div>
        </aside>

      </div>
    </main>

    <button
        @click="isMobileFilterOpen = !isMobileFilterOpen"
        class="lg:hidden fixed right-3 top-[58%] -translate-y-1/2 z-[91] w-10 h-10 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-slate-200 dark:border-zinc-800 shadow-lg backdrop-blur-md flex items-center justify-center text-blue-500 dark:text-cyan-400 active:scale-95 transition-all"
        aria-label="打开文章筛选">
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h18M6 12h12M10 19h4"/>
      </svg>
      <span v-if="activeTag || activeCategory !== 'all'"
            class="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-rose-500 border-2 border-white dark:border-zinc-900"></span>
    </button>

    <transition name="drawer-fade">
      <div v-if="isMobileFilterOpen" class="fixed inset-0 z-[90] lg:hidden select-none">
        <div class="absolute inset-0 bg-transparent" @click="isMobileFilterOpen = false"></div>

        <div class="absolute right-14 top-[58%] -translate-y-1/2 w-[min(18rem,calc(100vw-5rem))] max-h-[65vh] bg-white/95 dark:bg-zinc-900/95 border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-2xl backdrop-blur-md p-4 flex flex-col overflow-hidden">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
            <h3 class="text-xs font-black text-slate-900 dark:text-zinc-100 tracking-wider">文章筛选</h3>
            <button
                @click="isMobileFilterOpen = false"
                class="w-7 h-7 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center active:scale-95 transition-all"
                aria-label="关闭筛选">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <div class="flex-1 overflow-y-auto pt-4 space-y-5 custom-scrollbar">
            <section>
              <div class="flex items-center justify-between mb-2.5">
                <h4 class="text-[11px] font-black text-slate-400 dark:text-zinc-500 tracking-wider uppercase flex items-center">
                  <span class="w-1 h-3 bg-blue-500 rounded-sm mr-2"></span>文章分类
                </h4>
              </div>
              <div class="space-y-1 max-h-44 overflow-y-auto custom-scrollbar pr-0.5">
                <button @click="handleMobileCategorySelect('all')"
                        class="w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-all"
                        :class="activeCategory === 'all' ? 'bg-blue-50 dark:bg-blue-900/10 text-blue-500 font-bold' : 'bg-slate-50/70 dark:bg-zinc-950/30 text-slate-600 dark:text-zinc-400'">
                  <span>全部文章</span>
                  <span class="text-[10px] px-1.5 py-0.5 rounded-md font-mono bg-white dark:bg-zinc-900 text-slate-400">{{ totalAllCount }}</span>
                </button>
                <button v-for="cat in categories" :key="cat.id" @click="handleMobileCategorySelect(cat.categoryName)"
                        class="w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-all"
                        :class="activeCategory === cat.categoryName ? 'bg-blue-50 dark:bg-blue-900/10 text-blue-500 font-bold' : 'bg-slate-50/70 dark:bg-zinc-950/30 text-slate-600 dark:text-zinc-400'">
                  <span>{{ cat.categoryName }}</span>
                  <span class="text-[10px] px-1.5 py-0.5 rounded-md font-mono bg-white dark:bg-zinc-900 text-slate-400">{{ cat.count || 0 }}</span>
                </button>
              </div>
            </section>

            <section>
              <div class="flex items-center justify-between mb-2.5">
                <h4 class="text-[11px] font-black text-slate-400 dark:text-zinc-500 tracking-wider uppercase flex items-center">
                  <span class="w-1 h-3 bg-cyan-500 rounded-sm mr-2"></span>文章标签
                </h4>
                <button
                    v-if="activeTag"
                    @click="handleMobileClearTagFilter"
                    class="text-[10px] font-bold text-slate-400 dark:text-zinc-500">
                  清除
                </button>
              </div>

              <div v-if="availableTags.length" class="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto custom-scrollbar pr-0.5">
                <button
                    v-for="tag in availableTags"
                    :key="tag.name"
                    @click="handleMobileTagSelect(tag.name)"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-bold transition-all"
                    :class="activeTag === tag.name ? 'bg-blue-50 dark:bg-cyan-950/20 border-blue-300 dark:border-cyan-700 text-blue-500 dark:text-cyan-400' : 'bg-slate-50 dark:bg-zinc-950/40 border-slate-100 dark:border-zinc-800 text-slate-500 dark:text-zinc-400'">
                  <span>#{{ tag.name }}</span>
                  <span v-if="tag.count !== undefined" class="text-[10px] px-1.5 py-0.5 rounded-md font-mono bg-white dark:bg-zinc-900 text-slate-400">
                    {{ tag.count }}
                  </span>
                </button>
              </div>
              <p v-else class="text-xs text-slate-400 dark:text-zinc-500 py-2">暂无标签</p>
            </section>
          </div>
        </div>
      </div>
    </transition>

    <div class="fixed bottom-4 left-4 z-40 flex items-end select-none font-mono">
      <div
          @click="isPlayerExpanded = !isPlayerExpanded"
          :class="[isAudioPlaying ? 'animate-[spin_6s_linear_infinite]' : '', isPlayerExpanded ? 'translate-x-[-15px] rotate-[-45deg] opacity-0 pointer-events-none' : '']"
          class="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-zinc-900 border-4 border-zinc-800 flex items-center justify-center cursor-pointer shadow-2xl hover:scale-105 transition-all duration-300 relative group overflow-hidden bg-[radial-gradient(circle_at_center,#333_10%,#111_80%)]"
      >
        <div
            class="absolute inset-0 border border-white/5 rounded-full bg-[linear-gradient(45deg,transparent_45%,rgba(255,255,255,0.1)_50%,transparent_55%)]"></div>
        <div
            class="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-cyan-500 border border-zinc-950 flex items-center justify-center text-[8px] text-zinc-900 font-bold">
          🎶
        </div>
        <div
            class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] text-cyan-400 font-bold">
          {{ isAudioPlaying ? 'PAUSE' : 'OPEN' }}
        </div>
      </div>

      <transition name="player-slide">
        <div
            v-if="isPlayerExpanded"
            class="w-64 sm:w-72 bg-zinc-900/95 dark:bg-zinc-950/95 border border-zinc-800 text-zinc-200 p-4 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col space-y-3 relative animate-fade-in"
        >
          <button
              @click="isPlayerExpanded = false"
              class="absolute top-2.5 right-3 text-zinc-500 hover:text-rose-400 text-xs transition-colors cursor-pointer"
          >
            [ HIDE ]
          </button>

          <div class="flex items-center space-x-3 pt-1">
            <div
                :class="[isAudioPlaying ? 'animate-[spin_8s_linear_infinite]' : '']"
                class="w-11 h-11 rounded-full bg-zinc-800 border-2 border-zinc-700 flex-shrink-0 flex items-center justify-center text-sm relative bg-[radial-gradient(circle_at_center,#444_20%,#222_80%)]"
            >
              💿
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-bold text-white truncate tracking-wide">
                {{ currentTrack.title }}
              </div>
              <div class="text-[10px] text-zinc-500 truncate mt-0.5">
                ARTIST: {{ currentTrack.artist }}
              </div>
            </div>
          </div>

          <div
              class="h-7 bg-zinc-950/60 rounded-lg border border-zinc-800/40 flex items-center justify-center px-2.5 text-[10px] text-cyan-400/90 text-center truncate transition-all"
              :title="displayLyricText"
          >
            {{ displayLyricText }}
          </div>

          <div class="space-y-1">
            <div
                @click="handleProgressSeek"
                id="audio-progress-bar"
                class="w-full h-1 bg-zinc-800 rounded-full cursor-pointer relative overflow-hidden"
            >
              <div
                  :style="{ width: `${audioProgress}%` }"
                  class="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-200"
              ></div>
            </div>
            <div class="flex justify-between items-center text-[9px] text-zinc-500 font-mono">
              <span>{{ formatTime(audioCurrentTime) }}</span>
              <span>{{ formatTime(audioDuration) }}</span>
            </div>
          </div>

          <div class="flex items-center justify-center space-x-6">
            <button @click="handlePrevTrack"
                    class="text-xs text-zinc-400 hover:text-cyan-400 transition-colors cursor-pointer font-bold">[ PREV
              ]
            </button>
            <button
                @click="toggleAudioPlay"
                class="w-8 h-8 rounded-full bg-cyan-500 text-zinc-950 font-bold flex items-center justify-center text-xs hover:scale-105 transition-transform cursor-pointer shadow-md shadow-cyan-500/10"
            >
              {{ isAudioPlaying ? '||' : '▶' }}
            </button>
            <button @click="handleNextTrack"
                    class="text-xs text-zinc-400 hover:text-cyan-400 transition-colors cursor-pointer font-bold">[ NEXT
              ]
            </button>
          </div>
        </div>
      </transition>
      <audio
          ref="audioEngine"
          :src="currentTrack.url"
          @timeupdate="onAudioTimeUpdate"
          @loadedmetadata="onAudioMetadataLoaded"
          @ended="handleNextTrack"
          @error="handleAudioError"
          preload="none"
      ></audio>
    </div>

    <div v-if="showChatWidget==='1'" class="fixed bottom-4 right-4 z-40 flex flex-col items-end font-mono select-none">
      <transition name="chat-slide">
        <div v-if="isChatExpanded"
             class="w-[calc(100vw-32px)] sm:w-[380px] h-[440px] sm:h-[480px] mb-4 bg-white/95 dark:bg-zinc-900/95 border border-slate-200/80 dark:border-zinc-800 p-4 sm:p-5 rounded-2xl shadow-2xl backdrop-blur-md flex flex-col justify-between space-y-3 relative">

          <div class="flex justify-between items-center border-b border-slate-100 dark:border-zinc-800 pb-2">
            <h4 class="text-sm font-black text-slate-800 dark:text-zinc-200 flex items-center">
              <span class="w-1.5 h-3.5 bg-purple-500 rounded-sm mr-2 animate-pulse"></span>
              公共聊天室
            </h4>
            <span
                class="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-500 font-bold flex items-center gap-1">
              <span class="w-1 h-1 rounded-full bg-purple-500 animate-ping"></span> ONLINE_ROUTER
            </span>
          </div>

          <div id="chat-msg-pool"
               class="flex-1 overflow-y-auto pr-1 space-y-3 max-h-[310px] sm:max-h-[350px] custom-scrollbar">
            <div v-for="msg in chatMessages" :key="msg.id" class="text-xs space-y-0.5">
              <div class="flex justify-between items-center text-[9px] text-slate-400">
                <span class="font-bold text-slate-600 dark:text-zinc-400">@{{ msg.username }}</span>
                <span>{{ msg.time ? msg.time : msg.createTime }}</span>
              </div>

              <div class="leading-relaxed break-words font-sans">
                <div v-if="msg.isAudio"
                     @click="playChatVoice(msg.content)"
                     class="inline-flex items-center space-x-3 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-950 hover:bg-slate-100/70 dark:hover:bg-zinc-900/60 border border-slate-200/60 dark:border-zinc-800/80 text-zinc-800 dark:text-zinc-200 transition-all shadow-sm max-w-[95%] select-none active:scale-[0.98] cursor-pointer group"
                >
                  <div class="flex items-center space-x-[2px] h-5">
                    <span class="w-[2px] h-1.5 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                          :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-1' : '']"></span>
                    <span class="w-[2px] h-3 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                          :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-2' : '']"></span>
                    <span class="w-[2px] h-4.5 bg-zinc-500 dark:bg-zinc-400 rounded-full"
                          :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-3' : '']"></span>
                    <span class="w-[2px] h-2.5 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                          :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-4' : '']"></span>
                  </div>

                  <div
                      class="w-7 h-7 rounded-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center transition-transform group-hover:scale-105 shadow-inner">
                    <svg v-if="currentlyPlayingUrl === msg.content" class="w-3 h-3 fill-current" viewBox="0 0 24 24">
                      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                    </svg>
                    <svg v-else class="w-2.5 h-3 fill-current ml-[2px]" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>

                  <div class="flex items-center space-x-3">
                    <div class="flex items-center space-x-[2px] h-5">
                      <span class="w-[2px] h-2.5 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                            :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-4' : '']"></span>
                      <span class="w-[2px] h-4.5 bg-zinc-500 dark:bg-zinc-400 rounded-full"
                            :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-3' : '']"></span>
                      <span class="w-[2px] h-3 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                            :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-2' : '']"></span>
                      <span class="w-[2px] h-1.5 bg-zinc-400 dark:bg-zinc-500 rounded-full"
                            :class="[currentlyPlayingUrl === msg.content ? 'animate-wave-bar-1' : '']"></span>
                    </div>
                    <span
                        class="px-1.5 py-0.5 bg-zinc-200/60 dark:bg-zinc-800 text-[10px] text-zinc-600 dark:text-zinc-400 rounded font-mono tabular-nums font-bold">{{
                        msg.duration
                      }}s</span>
                  </div>
                </div>
                <div v-else
                     class="bg-slate-50 dark:bg-zinc-950 text-slate-700 dark:text-zinc-300 px-3 py-2.5 rounded-xl border border-slate-100 dark:border-zinc-900">
                  {{ msg.content }}
                </div>
              </div>
            </div>
          </div>

          <!-- 🎯 改造点：加上 ref="emojiContainerRef" -->
          <div class="relative" ref="emojiContainerRef">
            <!-- 限制高度的扁平化表情舱 -->
            <div v-if="showEmojiPicker"
                 class="absolute bottom-11 left-0 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 p-2 rounded-2xl shadow-xl z-20 w-60 animate-fade-in select-none">
              <!-- 核心滚动机舱 -->
              <div class="grid grid-cols-7 gap-1 text-center text-base max-h-36 overflow-y-auto pr-1">
      <span v-for="emoji in emojiList" :key="emoji"
            @click="appendEmoji(emoji)"
            class="cursor-pointer hover:scale-125 transition-transform p-0.5 rounded hover:bg-slate-100 dark:hover:bg-zinc-900">
        {{ emoji }}
      </span>
              </div>
            </div>

            <div class="flex items-center space-x-2 px-1 py-1 text-xs">
              <button @click="showEmojiPicker = !showEmojiPicker"
                      class="px-2 py-1 rounded bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-purple-500 transition-colors cursor-pointer font-bold">
                😊 表情
              </button>
              <button
                  @mousedown="startVoiceRecord"
                  @mouseup="stopVoiceRecord"
                  @mouseleave="cancelVoiceRecord"
                  @touchstart.prevent="startVoiceRecord"
                  @touchend.prevent="stopVoiceRecord"
                  :class="[isRecordingVoice ? 'bg-rose-500 text-white animate-pulse border-rose-400' : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 hover:text-purple-500']"
                  class="px-2 py-1 rounded transition-colors cursor-pointer font-bold border border-transparent text-[10px] sm:text-[11px] truncate flex-1 text-center"
              >
                {{ isRecordingVoice ? '🎤 正在录制...' : '🎙️ 长按录音' }}
              </button>
            </div>
          </div>

          <div class="pt-2 border-t border-slate-100 dark:border-zinc-800">
            <div v-if="!isLoggedIn"
                 class="text-center text-[10px] text-slate-400 py-2 bg-slate-50 dark:bg-zinc-950 rounded-xl">
              🔒 聊天仓锁定：请先注册或登录。
            </div>
            <div v-else class="flex gap-2 items-center">
              <input
                  v-model="newChatMessage"
                  @keyup.enter="submitChatMessage"
                  type="text"
                  placeholder="发送消息..."
                  class="flex-1 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-purple-500 transition-colors text-zinc-900 dark:text-zinc-100"
              />
              <button
                  @click="submitChatMessage"
                  class="px-3.5 py-2 bg-zinc-900 dark:bg-purple-600 text-white rounded-xl text-xs font-bold transition-transform active:scale-95 cursor-pointer shadow-md"
              >
                SEND
              </button>
            </div>
          </div>

        </div>
      </transition>

      <button
          @click="toggleChatPanel"
          :class="[isChatExpanded ? 'bg-rose-500 border-rose-400 text-white shadow-rose-500/20' : 'bg-gradient-to-tr from-purple-600 to-indigo-500 border-purple-500 text-white shadow-purple-500/20']"
          class="w-11 h-11 sm:w-14 sm:h-14 rounded-full border-4 flex items-center justify-center cursor-pointer shadow-2xl hover:scale-105 transition-all duration-300 group"
      >
        <span v-if="isChatExpanded" class="text-[10px] font-bold tracking-tighter">CLOSE</span>
        <span v-else class="text-base sm:text-xl group-hover:animate-pulse">💬</span>
      </button>
    </div>

    <footer
        class="bg-white dark:bg-zinc-900 border-t border-slate-100 dark:border-zinc-800 py-12 text-center transition-colors duration-300">
      <div
          class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-slate-400 dark:text-zinc-500 font-sans tracking-wide">

        <a href="https://beian.miit.gov.cn/"
           target="_blank"
           rel="noopener noreferrer"
           class="hover:text-cyan-500 transition-colors">
          {{ icpRecord }}
        </a>
      </div>
      <p class="text-sm text-slate-400 dark:text-zinc-500 mb-2">&copy; 2026 Fiee's Blog. All rights reserved.</p>

    </footer>
  </div>
</template>

<script setup>
import {ref, computed, onMounted, onBeforeUnmount, inject, nextTick, watch} from 'vue'
import {$apiFetch} from "~/composables/useApi.js"
import {openGlobalAuth, syncAuthWithStorage, useIsLoginState} from "~/composables/userAuth.js"
import {showToast} from "~/composables/useTost.js";
import {baseEmojiList} from "~~/assets/emojis.js";

// 🌟 新增：专门追踪移动端抽屉栏侧边舱响应式展开状态的状态锁
const isMobileMenuExpanded = ref(false)

// 存储最终展示的打字机文字
const typedText = ref('')

const userInfo = useState('global_auth_user_info_data', () => ({username: '', avatar: '🛸'}))
const isDark = ref(false)
const activeCategory = ref('all')
const activeTag = ref('')
const isMobileFilterOpen = ref(false)
const isScrolled = ref(false)
const pageNum = ref(1)
const pageSize = ref(6)
const hasMoreArticles = ref(true)

const isChatExpanded = ref(false)
const newChatMessage = ref('')
const showEmojiPicker = ref(false)
const isRecordingVoice = ref(false)
// 定义与模板中 ref 绑定的容器指针
const emojiContainerRef = ref(null)

const sysConfig = useSysConfigState()
const currentlyPlayingUrl = ref(null)
const emojiList = ref(baseEmojiList)

const chatMessages = ref([
  {
    id: 1,
    username: "Ctrl_Explorer",
    content: "🛸 检测到本站已经完美升级为滚动加载瀑布流！",
    time: "16:42",
    isAudio: false
  },
  {
    id: 2,
    username: "Fiee_Admin",
    content: "💻 欢迎进入公共互动矩阵！点击右下角按钮即可实现随用随收。",
    time: "16:45",
    isAudio: false
  }
])

const showWechat = () => {
  showToast(`💬 微信联系信道：${masterWechat.value} (请备注来意)`, 'success')
}
const showQQ = () => {
  showToast('🐧 QQ 通信信道已挂载，请联系：' + masterQQ.value, 'success')
}
const showGithub = () => {
  showToast('💻 Github 联系信道：' + masterGithub.value, '')
}

let wsInstance = null
let wsReconnectTimer = null
let wsReconnectAttempts = 0
let isUnmounted = false
let typeWriterTimer = null
let mediaRecorder = null
let audioChunks = []
let recordStartTime = 0

// 编写判定外部点击的函数
const handleClickOutside = (event) => {
  // 如果表情框本来就没打开，或者点击的是容器内部区域，什么都不做
  if (!showEmojiPicker.value || !emojiContainerRef.value) return

  // 利用原生 contains 判定点击的 DOM 元素是否在我们的组件外面
  if (!emojiContainerRef.value.contains(event.target)) {
    showEmojiPicker.value = false // 锁死，隐藏面板
  }
}
// 1. 打字机动画核心算法
const typeWriter = (text, speed = 100) => {
  if (typeWriterTimer) {
    clearInterval(typeWriterTimer)
    typeWriterTimer = null
  }
  let index = 0
  typedText.value = '' // 先清空

  typeWriterTimer = setInterval(() => {
    if (index < text.length) {
      typedText.value += text.charAt(index)
      index++
    } else {
      clearInterval(typeWriterTimer) // 打印完毕，清除定时器
      typeWriterTimer = null
    }
  }, speed) // speed 控制打字速度，单位毫秒（默认100ms一个字）
}

// 2. 从一言接口异步获取数据
const fetchHitokoto = async () => {
  try {
    const response = await fetch('https://international.v1.hitokoto.cn/')
    if (!response.ok) throw new Error('网络请求失败')

    const data = await response.json()
    // data.hitokoto 是一言接口返回的句子主体
    // 如果你想连作者一起打印，可以改成：`${data.hitokoto} —— —— ${data.from}`
    const fullText = `${data.hitokoto} —— ${data.from}`
    // 触发打字机效果
    typeWriter(fullText, 80)
  } catch (error) {
    // 兜底策略：如果接口挂了，依然显示你原本那句很酷的话
    typeWriter('长风破浪会有时，直挂云帆济沧海', 80)
  }
}

const toggleChatPanel = async () => {
  isChatExpanded.value = !isChatExpanded.value
  if (isChatExpanded.value) {
    connectWebSocket()
    try {
      const res = await $apiFetch('/api/v1/chat/history')
      if (res && res.code === 200) {
        chatMessages.value = res.data || []
      } else {
        showToast(res.message, 'error')
      }
    } catch (e) {
      console.warn("读取历史聊天线槽受限")
    }
    nextTick(() => {
      const el = document.getElementById('chat-msg-pool')
      if (el) el.scrollTop = el.scrollHeight
    })
  }
}
const config = useRuntimeConfig()
const connectWebSocket = () => {
  if (isUnmounted) return
  const wsUrl = config.public.wssUrl
  if (!wsUrl) return
  if (wsInstance && (wsInstance.readyState === WebSocket.OPEN || wsInstance.readyState === WebSocket.CONNECTING)) {
    return
  }
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer)
    wsReconnectTimer = null
  }
  const socket = new WebSocket(wsUrl)
  wsInstance = socket
  socket.onopen = () => {
    wsReconnectAttempts = 0
  }
  socket.onmessage = (event) => {
    try {
      const dataPayload = JSON.parse(event.data)
      chatMessages.value.push(dataPayload)
      nextTick(() => {
        const el = document.getElementById('chat-msg-pool')
        if (el) el.scrollTo({top: el.scrollHeight, behavior: 'smooth'})
      })
    } catch (e) {
      console.error('弹幕解析错误')
    }
  }
  socket.onclose = () => {
    if (isUnmounted || wsInstance !== socket) return
    const delay = Math.min(3000 * Math.pow(2, wsReconnectAttempts), 30000)
    wsReconnectAttempts++
    console.warn(`⚠️ 聊天室信道断开，${Math.round(delay / 1000)}秒后尝试重连...`)
    wsReconnectTimer = setTimeout(connectWebSocket, delay)
  }
}

const submitChatMessage = () => {
  const token = localStorage.getItem('blog_token')
  const user = localStorage.getItem('blog_userInfo')
  if (!token || !user) {
    useIsLoginState().value = false
    isChatExpanded.value = false
    openGlobalAuth(true)
    return;
  }
  if (!newChatMessage.value.trim()) return
  if (!isLoggedIn.value) {
    showToast('⚠️ 拦截阻断：发送需要先取得授权登录凭证。')
    return
  }
  if (!wsInstance || wsInstance.readyState !== WebSocket.OPEN) {
    showToast('🚨 传输失败：公用无线电波连接未就绪。')
    return
  }
  const payload = {username: userInfo.value.username, content: newChatMessage.value.trim()}
  wsInstance.send(JSON.stringify(payload))
  newChatMessage.value = ''
}

const appendEmoji = (emoji) => {
  newChatMessage.value += emoji
}

const startVoiceRecord = async () => {
  if (!isLoggedIn.value) {
    showToast('⚠️ 拦截阻断：请先获取授权登录凭证。')
    return
  }
  if (typeof navigator === 'undefined' || !navigator.mediaDevices) return
  try {
    const stream = await navigator.mediaDevices.getUserMedia({audio: true})
    mediaRecorder = new MediaRecorder(stream)
    audioChunks = []
    recordStartTime = Date.now()
    mediaRecorder.ondataavailable = (event) => {
      audioChunks.push(event.data)
    }
    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, {type: 'audio/mp3'})
      const duration = Math.round((Date.now() - recordStartTime) / 1000)
      if (duration < 1) {
        showToast('⚠️ 录音时间过短，信号未予装填。')
        return
      }
      try {
        const ext = '.mp3' // 语音文件固定后缀
        const filename = `voice_${Date.now()}${ext}`

        // 1. 🔍 请求后端统一的签名接口（会自动读取 yaml 里的厂商切换策略）
        // 注意：增加了 fileName 参数传给后端，路由改为统一的 /api/v1/file/signature
        const policyRes = await $apiFetch('/api/v1/sys/oss/signature', {
          method: 'GET',
          query: {type: "voice"}
        })

        if (policyRes && policyRes.code === 200) {
          const {uploadUrl, fileUrl, storageType, params} = policyRes.data

          // 2. 📦 创建空的表单容器
          const ossFormData = new FormData()

          // 3. ✨ 动态组装凭证参数（自动匹配 policy/signature 或 token）
          Object.keys(params).forEach(key => {
            ossFormData.append(key, params[key])
          })

          // 4. 🎯 计算最终要在云端保存的文件 Key
          const finalKey = params.dir + filename
          ossFormData.set('key', finalKey)

          // 5. 📎 终极避坑：把二进制音频 Blob 对象追加到表单的【最后一项】！
          ossFormData.append('file', audioBlob, filename)

          // 6. 🚀 跨过后端，直传到云存储
          const response = await fetch(uploadUrl, {method: 'POST', body: ossFormData})

          if (response.ok) {
            // 7. 🔮 核心修正：精准计算最终文件的公网绝对路径 URL
            let absoluteAudioUrl = ''
            if (storageType.toLowerCase() === 'qiniu') {
              // 七牛云最终路径 = host + key
              absoluteAudioUrl = `${params.host}${finalKey}`
            } else {
              // 阿里云最终路径 = 预估的 fileUrl + 文件名
              absoluteAudioUrl = `${fileUrl}${filename}`
            }

            // 8. 📡 执行原本的 WebSocket 广播
            if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
              const payload = {
                username: userInfo.value.username,
                content: absoluteAudioUrl, // 广播出去绝对能播放的链接
                isAudio: 1,
                duration: duration
              }
              wsInstance.send(JSON.stringify(payload))
              showToast('🚀 语音发送广播成功！')
            }
          } else {
            showToast('❌ 云存储服务器拒绝直传接收')
          }
        } else {
          showToast('❌ 无法向后端申领云存储策略签名')
        }
      } catch (uploadErr) {
        console.error(uploadErr)
        showToast('❌ 全栈链路断开，降级拒绝发送。')
      }
      stream.getTracks().forEach(track => track.stop())
    }
    mediaRecorder.start()
    isRecordingVoice.value = true
  } catch (err) {
    showToast('❌ 未探测到麦克风物理硬件或录音权限被驳回。')
  }
}

const stopVoiceRecord = () => {
  if (mediaRecorder && isRecordingVoice.value) {
    mediaRecorder.stop()
    isRecordingVoice.value = false
  }
}

const cancelVoiceRecord = () => {
  if (mediaRecorder && isRecordingVoice.value) {
    isRecordingVoice.value = false
    mediaRecorder.stream.getTracks().forEach(track => track.stop())
    mediaRecorder = null
    showToast('🛑 录制已紧急中断取消。')
  }
}

let chatVoicePlayer = null
const playChatVoice = (audioUrl) => {
  if (!audioUrl) return
  if (typeof window !== 'undefined') {
    if (!chatVoicePlayer) chatVoicePlayer = new Audio()
    if (currentlyPlayingUrl.value === audioUrl) {
      chatVoicePlayer.pause()
      currentlyPlayingUrl.value = null
      return
    }
    chatVoicePlayer.pause()
    chatVoicePlayer.currentTime = 0
    chatVoicePlayer.src = audioUrl
    chatVoicePlayer.load()
    currentlyPlayingUrl.value = audioUrl
    chatVoicePlayer.oncanplaythrough = () => {
      chatVoicePlayer.play().then(() => {
        console.log("📡 OSS_AUDIO_STREAM_PLAYING_SUCCESS")
      }).catch((err) => {
        console.error(err)
        currentlyPlayingUrl.value = null
        showToast('⚠️ 浏览器安全保护：请先在页面任意位置点击一下以激活音频授权。')
      })
    }
    chatVoicePlayer.onended = () => {
      currentlyPlayingUrl.value = null
    }
    chatVoicePlayer.onerror = () => {
      currentlyPlayingUrl.value = null
      showToast('❌ 语音流拉取失败：请确保存储桶已开放公共读权限。')
    }
  }
}

// ================== 🎛️ 音乐播放器原子状态机 ==================
const audioEngine = ref(null)
const isPlayerExpanded = ref(false)
const isAudioPlaying = ref(false)
const audioProgress = ref(0)
const audioCurrentTime = ref(0)
const audioDuration = ref(0)
const currentTrackIndex = ref(0)

const playlist = ref([])
const isMusicLoading = ref(false)
const currentLyrics = ref([])
const lyricCache = new Map()
let audioErrorSkipCount = 0

const parseLrc = (lrcText) => {
  if (!lrcText || typeof lrcText !== 'string') return []
  const lines = lrcText.split(/\r?\n/)
  const result = []
  const timeTagRegex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g

  for (const rawLine of lines) {
    const matches = [...rawLine.matchAll(timeTagRegex)]
    if (!matches.length) continue
    const text = rawLine.replace(timeTagRegex, '').trim()
    if (!text) continue

    for (const match of matches) {
      const minutes = Number(match[1])
      const seconds = Number(match[2])
      const msStr = match[3] || '0'
      const fraction = Number(msStr.padEnd(3, '0')) / 1000
      result.push({
        time: minutes * 60 + seconds + fraction,
        text
      })
    }
  }

  return result.sort((a, b) => a.time - b.time)
}

const loadCurrentTrackLyrics = async (lrcUrl) => {
  if (!lrcUrl) {
    currentLyrics.value = []
    return
  }
  if (lyricCache.has(lrcUrl)) {
    currentLyrics.value = lyricCache.get(lrcUrl)
    return
  }
  try {
    const res = await $fetch('/music-api/lyric', { query: { url: lrcUrl } })
    const parsed = res?.code === 200 ? parseLrc(res.lrc) : []
    lyricCache.set(lrcUrl, parsed)
    // 确保异步返回时当前仍处于同一首歌
    if (currentTrack.value.lrc === lrcUrl) {
      currentLyrics.value = parsed
    }
  } catch {
    if (currentTrack.value.lrc === lrcUrl) {
      currentLyrics.value = []
    }
  }
}

const loadMusicPlaylist = async () => {
  if (isMusicLoading.value || playlist.value.length > 0) return
  isMusicLoading.value = true
  try {
    const res = await $fetch('/music-api/playlist')
    if (res && res.code === 200 && Array.isArray(res.data) && res.data.length > 0) {
      playlist.value = res.data
    }
  } catch (err) {
    console.warn('歌单拉取失败:', err?.message || err)
  } finally {
    isMusicLoading.value = false
  }
}

const currentTrack = computed(() => playlist.value[currentTrackIndex.value] || {
  title: isMusicLoading.value ? "正在同步歌单..." : "未知载波",
  artist: isMusicLoading.value ? "Loading" : "Unknown",
  url: "",
  lrc: ""
})

watch(() => currentTrack.value.lrc, (newLrcUrl) => {
  if (import.meta.client) {
    loadCurrentTrackLyrics(newLrcUrl)
  }
})

const currentLyricLine = computed(() => {
  const list = currentLyrics.value
  if (!list.length) return ''
  const t = audioCurrentTime.value + 0.25
  let active = ''
  for (let i = 0; i < list.length; i++) {
    if (list[i].time <= t) {
      active = list[i].text
    } else {
      break
    }
  }
  return active || list[0].text
})

const displayLyricText = computed(() => {
  if (!isAudioPlaying.value) {
    return currentLyricLine.value || '💤 播放器处于挂起静默状态'
  }
  return currentLyricLine.value || '🎵 纯音乐，请欣赏...'
})

const toggleAudioPlay = () => {
  if (!audioEngine.value || !currentTrack.value.url) return
  if (isAudioPlaying.value) {
    audioEngine.value.pause()
    isAudioPlaying.value = false
  } else {
    audioEngine.value.play().then(() => {
      isAudioPlaying.value = true
      audioErrorSkipCount = 0
    }).catch(() => {
      showToast('⚠️ 浏览器安全拦截或当前歌曲不可播，请尝试切歌。', 'warning')
    })
  }
}

const handleAudioError = () => {
  if (!isAudioPlaying.value || playlist.value.length <= 1) {
    isAudioPlaying.value = false
    return
  }
  // 防止网易云 VIP/失效链接死循环跳歌，最多连续自动跳过 3 首
  if (audioErrorSkipCount < 3) {
    audioErrorSkipCount++
    handleNextTrack()
  } else {
    isAudioPlaying.value = false
    audioErrorSkipCount = 0
    showToast('⚠️ 当前歌单音频源暂不可用，请稍后再试。', 'warning')
  }
}

const onAudioTimeUpdate = () => {
  if (!audioEngine.value) return
  audioCurrentTime.value = audioEngine.value.currentTime
  if (audioDuration.value > 0) {
    audioProgress.value = (audioCurrentTime.value / audioDuration.value) * 100
  }
}

const onAudioMetadataLoaded = () => {
  if (!audioEngine.value) return
  audioDuration.value = audioEngine.value.duration
}

const handleProgressSeek = (e) => {
  const bar = document.getElementById('audio-progress-bar')
  if (!bar || !audioEngine.value || audioDuration.value === 0) return
  const rect = bar.getBoundingClientRect()
  const clickX = e.clientX - rect.left
  const percentage = Math.max(0, Math.min(1, clickX / rect.width))
  audioEngine.value.currentTime = percentage * audioDuration.value
  audioProgress.value = percentage * 100
}

const handleNextTrack = () => {
  if (!playlist.value.length) return
  currentTrackIndex.value = (currentTrackIndex.value + 1) % playlist.value.length
  isAudioPlaying.value = false
  nextTick(() => {
    if (audioEngine.value) {
      audioEngine.value.load();
      toggleAudioPlay();
    }
  })
}

const handlePrevTrack = () => {
  if (!playlist.value.length) return
  currentTrackIndex.value = (currentTrackIndex.value - 1 + playlist.value.length) % playlist.value.length
  isAudioPlaying.value = false
  nextTick(() => {
    if (audioEngine.value) {
      audioEngine.value.load();
      toggleAudioPlay();
    }
  })
}

const formatTime = (secs) => {
  if (isNaN(secs)) return "00:00"
  const m = Math.floor(secs / 60)
  const s = Math.floor(secs % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

const pendingArticles = ref(false)
const isOfflineMode = ref(false)

const checkLocalAuth = () => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('blog_token')
    const user = localStorage.getItem('blog_userInfo')
    if (token && user) {
      userInfo.value = JSON.parse(user)
    }
  }
}

const handleLogout = () => {
  localStorage.removeItem('blog_token')
  localStorage.removeItem('blog_userInfo')
  useIsLoginState().value = false
  userInfo.value = {username: '', avatar: '🛸', role: ''}
  showToast('🔒 凭证已安全卸载。')
}

const mockArticles = [
  {
    id: 1,
    istop: 1,
    title: 'Spring Boot 3.4.1 实战：深度构建 AOP 全局操作日志拦截落库',
    summary: '本文将带您由浅入深地解析 Spring 3.4.1 环境下如何通过 AOP、AspectJ、自定义注解结合异步线程池...',
    categoryName: '后端架构',
    tags: ['Spring Boot', 'AOP', '日志'],
    coverUrl: '',
    createTime: '2026-06-18',
    views: 3120
  },
  {
    id: 2,
    title: 'Nuxt 3 服务端渲染 (SSR) 与静态生成 (SSG) 在前台博客建设中的抉择',
    summary: '在前台内容呈现、加载速率及 SEO 搜索引擎收录的双重挑战下，如何选择最适合博客门户的渲染模式？...',
    categoryName: '前端开发',
    tags: ['Nuxt', 'SSR', 'SEO'],
    coverUrl: '',
    createTime: '2026-06-15',
    views: 1850
  }
]

const categoriesList = ref([])
const articleRecords = ref([])
const totalArticlesCount = ref(0)
const discoveredTags = ref([])
const tagsList = ref([])

const normalizeArticleRecords = (records) => {
  if (Array.isArray(records)) return records
  if (records && typeof records === 'object') return Object.values(records)
  return []
}

const normalizeTagRecords = (records) => {
  const rawRecords = records?.records || records?.list || records
  const tagRecords = normalizeArticleRecords(rawRecords)
  return tagRecords.map((tag) => {
    if (typeof tag === 'string') return {name: tag}
    return {
      name: normalizeTagItem(tag),
      count: tag?.count ?? tag?.articleCount ?? tag?.total
    }
  }).filter(tag => tag.name)
}

const normalizeTagItem = (tag) => {
  if (typeof tag === 'string') return tag.trim()
  return (tag?.tagName || tag?.name || tag?.label || tag?.title || '').trim()
}

const getArticleTags = (article) => {
  const rawTags = article?.tags || article?.tagNames || article?.articleTags || article?.tagList || []
  const tagList = Array.isArray(rawTags) ? rawTags : String(rawTags).split(/[,，\s]+/)
  return [...new Set(tagList.map(normalizeTagItem).filter(Boolean))]
}

const mergeDiscoveredTags = (records) => {
  const nextTags = records.flatMap(item => getArticleTags(item))
  discoveredTags.value = [...new Set([...discoveredTags.value, ...nextTags])]
}

const fetchInitialHomeData = async () => {
  const [categoryResult, articleResult, tagResult] = await Promise.allSettled([
    $apiFetch('/api/v1/public/category/list'),
    $apiFetch('/api/v1/public/article/page', {
      method: 'GET',
      query: {current: 1, size: pageSize.value, status: 1}
    }),
    $apiFetch('/api/v1/public/tag/list')
  ])

  const categoryRes = categoryResult.status === 'fulfilled' ? categoryResult.value : null
  const articleRes = articleResult.status === 'fulfilled' ? articleResult.value : null
  const tagRes = tagResult.status === 'fulfilled' ? tagResult.value : null
  const records = articleRes?.code === 200 ? normalizeArticleRecords(articleRes.data?.records) : []

  return {
    categories: categoryRes?.code === 200 ? (categoryRes.data || []) : [],
    articles: records,
    tags: tagRes?.code === 200 ? normalizeTagRecords(tagRes.data) : [],
    total: articleRes?.code === 200 ? (articleRes.data?.total || 0) : 0,
    hasMore: articleRes?.code === 200 ? records.length >= pageSize.value : true
  }
}

const {data: initialHomeData} = await useAsyncData('home-initial-data', fetchInitialHomeData)
const initialHomeState = initialHomeData.value || {categories: [], articles: [], tags: [], total: 0, hasMore: true}

categoriesList.value = initialHomeState.categories
articleRecords.value = initialHomeState.articles
tagsList.value = initialHomeState.tags
totalArticlesCount.value = initialHomeState.total
hasMoreArticles.value = initialHomeState.hasMore
mergeDiscoveredTags(initialHomeState.articles)
if (articleRecords.value.length > 0) pageNum.value = 2

const loadCategories = async () => {
  try {
    const res = await $apiFetch('/api/v1/public/category/list')
    if (res && res.code === 200) categoriesList.value = res.data || []
  } catch (e) {
    isOfflineMode.value = true
  }
}

const loadNextArticlesPage = async () => {
  if (pendingArticles.value || !hasMoreArticles.value) return
  pendingArticles.value = true
  try {
    const activeCatId = activeCategory.value === 'all' ? undefined : categoriesList.value.find(c => c.categoryName === activeCategory.value)?.id
    const res = await $apiFetch('/api/v1/public/article/page', {
      method: 'GET',
      query: {
        current: pageNum.value,
        size: pageSize.value,
        categoryId: activeCatId,
        tagName: activeTag.value || undefined,
        status: 1
      }
    })
    if (res && res.code === 200 && res.data) {
      const rawRecords = res.data.records || res.data.list || (Array.isArray(res.data) ? res.data : [])
      const records = normalizeArticleRecords(rawRecords)
      if (records.length < pageSize.value) {
        hasMoreArticles.value = false
      }
      articleRecords.value.push(...records)
      mergeDiscoveredTags(records)
      totalArticlesCount.value = res.data.total ?? totalArticlesCount.value
      pageNum.value++

      if (totalArticlesCount.value > 0 && articleRecords.value.length >= totalArticlesCount.value) {
        hasMoreArticles.value = false
      }
    }
  } catch (e) {
    isOfflineMode.value = true
    hasMoreArticles.value = false
  } finally {
    pendingArticles.value = false
    nextTick(() => {
      setupArticleScrollSensor()
    })
  }
}

const categories = computed(() => {
  if (isOfflineMode.value) return [{id: 1, categoryName: '后端架构', count: 2}, {
    id: 2,
    categoryName: '前端开发',
    count: 1
  }]
  return categoriesList.value
})

const isTopArticle = (article) => article?.istop === 1 || article?.istop === '1' || article?.istop === true

const sortTopArticlesFirst = (records) => {
  return [...records].sort((a, b) => Number(isTopArticle(b)) - Number(isTopArticle(a)))
}

const articles = computed(() => {
  if (isOfflineMode.value) {
    const categoryMatchedArticles = activeCategory.value === 'all'
        ? mockArticles
        : mockArticles.filter(item => item.categoryName === activeCategory.value)
    const tagMatchedArticles = activeTag.value
        ? categoryMatchedArticles.filter(item => getArticleTags(item).includes(activeTag.value))
        : categoryMatchedArticles
    return sortTopArticlesFirst(tagMatchedArticles)
  }
  return sortTopArticlesFirst(articleRecords.value)
})

const totalAllCount = computed(() => categories.value.reduce((sum, item) => sum + (item.count || 0), 0))
const totalArticles = computed(() => isOfflineMode.value ? articles.value.length : totalArticlesCount.value)
const categoryArticleTitle = computed(() => activeCategory.value === 'all' ? '最新文章' : `分类：${activeCategory.value}`)
const availableTags = computed(() => {
  if (isOfflineMode.value) {
    return [...new Set(mockArticles.flatMap(item => getArticleTags(item)))].map(name => ({name}))
  }
  if (tagsList.value.length > 0) return tagsList.value
  return discoveredTags.value.map(name => ({name}))
})

const getAbsoluteUrl = (path) => {
  if (!path || path.startsWith('http')) return path
  return `${ossHost.value}/${path}`
}

const formatDate = (dateStr) => dateStr ? dateStr.substring(0, 10) : '-'

const resetArticlePagination = () => {
  articleRecords.value = []
  pageNum.value = 1
  hasMoreArticles.value = true
  pendingArticles.value = false
}

const loadTags = async () => {
  try {
    const res = await $apiFetch('/api/v1/public/tag/list')
    if (res && res.code === 200) tagsList.value = normalizeTagRecords(res.data)
  } catch (e) {
    if (tagsList.value.length === 0) {
      tagsList.value = discoveredTags.value.map(name => ({name}))
    }
  }
}

let articleObserver = null
const setupArticleScrollSensor = () => {
  nextTick(() => {
    const sensorEl = document.getElementById('article-scroll-sensor')
    if (!sensorEl) return
    if (articleObserver) {
      articleObserver.disconnect()
    }
    articleObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMoreArticles.value && !pendingArticles.value && !isOfflineMode.value) {
        loadNextArticlesPage()
      }
    }, {rootMargin: '200px'})
    articleObserver.observe(sensorEl)
  })
}

const resetArticleObserver = () => {
  setupArticleScrollSensor()
}

const handleCategorySelect = async (categoryName) => {
  activeCategory.value = categoryName
  resetArticlePagination()
  if (typeof window !== 'undefined' && window.scrollY < window.innerHeight - 100) scrollToContent()
  await loadNextArticlesPage()
  resetArticleObserver()
}

const handleTagSelect = async (tag) => {
  if (!tag || activeTag.value === tag) return
  activeTag.value = tag
  resetArticlePagination()
  if (typeof window !== 'undefined' && window.scrollY < window.innerHeight - 100) scrollToContent()
  await loadNextArticlesPage()
  resetArticleObserver()
}

const clearTagFilter = async () => {
  if (!activeTag.value) return
  activeTag.value = ''
  resetArticlePagination()
  await loadNextArticlesPage()
  resetArticleObserver()
}

const handleMobileCategorySelect = async (categoryName) => {
  await handleCategorySelect(categoryName)
  isMobileFilterOpen.value = false
}

const handleMobileTagSelect = async (tag) => {
  if (activeTag.value !== tag) {
    await handleTagSelect(tag)
  }
  isMobileFilterOpen.value = false
}

const handleMobileClearTagFilter = async () => {
  await clearTagFilter()
  isMobileFilterOpen.value = false
}

const scrollToContent = () => {
  document.getElementById('main-content')?.scrollIntoView({behavior: 'smooth'})
}

const runTimeStr = ref('00天 00时 00分 00秒')
let runTimer = null
const handleWindowScroll = () => {
  isScrolled.value = window.scrollY > 50
}

const calculateSystemRunTime = () => {
  const diff = Date.now() - createSiteTime.value
  if (diff <= 0) return
  const oneDay = 24 * 60 * 60 * 1000, oneHour = 60 * 60 * 1000, oneMinute = 60 * 1000
  const days = Math.floor(diff / oneDay), hours = Math.floor((diff % oneDay) / oneHour),
      minutes = Math.floor((diff % oneHour) / oneMinute), seconds = Math.floor((diff % oneMinute) / 1000)
  const formatNum = (num) => String(num).padStart(2, '0')
  runTimeStr.value = `${formatNum(days)}天 ${formatNum(hours)}时 ${formatNum(minutes)}分 ${formatNum(seconds)}秒`
}

const isLoggedIn = computed(() => useIsLoginState().value)
const siteStatus = computed(() => sysConfig.value.siteStatus)
const showChatWidget = computed(() => sysConfig.value.showChatWidget)
const ossHost = computed(() => sysConfig.value.ossHost)
const createSiteTime = computed(() => sysConfig.value.createSiteTime)
const noticeContent = computed(() => sysConfig.value.noticeContent)
const siteName = computed(() => sysConfig.value.siteName)

useSeoMeta({
  title: () => siteName.value || "Fiee's Blog",
  ogTitle: () => siteName.value || "Fiee's Blog",
  ogType: 'website'
})
const siteLogo = computed(() => sysConfig.value.siteLogo)
const homeBackgroundImage = computed(() => sysConfig.value.homeBackgroundImage)
const masterWechat = computed(() => sysConfig.value.masterWechat)
const masterQQ = computed(() => sysConfig.value.masterQQ)
const masterGithub = computed(() => sysConfig.value.masterGithub)
const icpRecord = computed(() => sysConfig.value.icpRecord)

const checkSiteStatus = () => {
  if (siteStatus.value !== '1') navigateTo('/maintenance')
}
// 🎯 补全二：建立全局 DOM 状态联动监听机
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
}, {immediate: false}) // 监听翻转

onMounted(() => {
  checkLocalAuth()
  calculateSystemRunTime()
  syncAuthWithStorage()
  fetchHitokoto()
  checkSiteStatus()

  // 🎯 补全三：页面初始化挂载时，读取本地缓存或操作系统默认皮肤，防止刷新时白屏闪烁
  if (typeof window !== 'undefined') {
    const savedTheme = localStorage.getItem('theme') || localStorage.getItem('blog_theme')
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      isDark.value = true
      document.documentElement.classList.add('dark')
    } else {
      isDark.value = false
      document.documentElement.classList.remove('dark')
    }

    runTimer = setInterval(calculateSystemRunTime, 1000)
    window.addEventListener('scroll', handleWindowScroll, {passive: true})
    handleWindowScroll()
  }
  if (categoriesList.value.length === 0) loadCategories()
  if (tagsList.value.length === 0) loadTags()
  if (articleRecords.value.length === 0) {
    loadNextArticlesPage()
  } else {
    setupArticleScrollSensor()
  }
  loadMusicPlaylist()
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  isUnmounted = true
  if (runTimer) {
    clearInterval(runTimer)
    runTimer = null
  }
  if (typeWriterTimer) {
    clearInterval(typeWriterTimer)
    typeWriterTimer = null
  }
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer)
    wsReconnectTimer = null
  }
  if (articleObserver) articleObserver.disconnect()
  if (wsInstance) {
    wsInstance.onclose = null
    wsInstance.close()
    wsInstance = null
  }
  // 别忘了在组件卸载时移除全局监听，防止内存泄漏
  window.removeEventListener('scroll', handleWindowScroll)
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.grid-layer {
  background-image: linear-gradient(rgba(59, 130, 246, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.04) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(circle at center, black 40%, transparent 95%);
}

/* 🌟 新增：移动端抽屉栏过渡切换动效网关 */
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

.toast-fade-enter-active, .toast-fade-leave-active {
  transition: opacity 0.25s, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.toast-fade-enter-from, .toast-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -10px);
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

.player-slide-enter-active, .player-slide-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.player-slide-enter-from, .player-slide-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.95);
}

.chat-slide-enter-active, .chat-slide-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.chat-slide-enter-from, .chat-slide-leave-to {
  opacity: 0;
  transform: translateY(30px) scale(0.9);
}

@keyframes waveJump1 {
  0%, 100% {
    transform: scaleY(1);
  }
  50% {
    transform: scaleY(3.2);
  }
}

@keyframes waveJump2 {
  0%, 100% {
    transform: scaleY(1);
  }
  50% {
    transform: scaleY(2.4);
  }
}

@keyframes waveJump3 {
  0%, 100% {
    transform: scaleY(1);
  }
  50% {
    transform: scaleY(4.0);
  }
}

@keyframes waveJump4 {
  0%, 100% {
    transform: scaleY(1);
  }
  50% {
    transform: scaleY(1.8);
  }
}

.animate-wave-bar-1 {
  animation: waveJump1 0.7s ease-in-out infinite;
}

.animate-wave-bar-2 {
  animation: waveJump2 0.55s ease-in-out infinite alternate;
}

.animate-wave-bar-3 {
  animation: waveJump3 0.8s ease-in-out infinite;
}

.animate-wave-bar-4 {
  animation: waveJump4 0.6s ease-in-out infinite alternate;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.2);
  border-radius: 9999px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(156, 163, 175, 0.4);
}
</style>