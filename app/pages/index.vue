<template>
  <!--  <div class="w-full">-->
  <div class="w-full min-h-screen bg-slate-50 dark:bg-[#030408] text-slate-900 dark:text-zinc-100 transition-colors duration-500">
    <div v-if="isOfflineMode"
         class="bg-amber-500 text-zinc-950 text-xs py-1.5 px-4 text-center font-mono font-bold tracking-wider relative z-[60] flex items-center justify-center space-x-2">
      <span class="w-2 h-2 rounded-full bg-zinc-950 animate-pulse"></span>
      <span>离线演示模式中：当前未连接到后端服务，已启用本地演示数据，您仍可切换分类与标签筛选。</span>
    </div>
    <AppHeader
        :is-scrolled="isScrolled"
        :active-category="activeCategory"
        @category-select="handleCategorySelect"
    />
    <section class="relative min-h-[100svh] w-full flex flex-col justify-center items-center overflow-hidden bg-zinc-950 py-20 sm:py-0">
      <div class="absolute inset-0 z-0 select-none pointer-events-none">
        <img
            v-if="!heroBgFailed"
            :src="heroBackgroundSrc"
            class="w-full h-full object-cover brightness-[0.35] dark:brightness-[0.18] transition-all duration-700 scale-105"
            alt="首页背景"
            fetchpriority="high"
            loading="eager"
            decoding="async"
            @error="heroBgFailed = true"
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
            class="text-[10px] tracking-[0.25em] text-slate-400 dark:text-zinc-500 font-bold mb-2 group-hover:text-cyan-400 transition-colors">向下滑动</span>
        <div
            class="w-5.5 h-9 rounded-full border border-slate-400/50 p-1 flex justify-center backdrop-blur-sm bg-black/10">
          <div class="w-1 h-2.5 bg-cyan-400 rounded-full animate-bounce"></div>
        </div>
      </div>
    </section>

    <main id="main-content" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 sm:pb-16">
      <!-- 手机端精简公告栏（桌面端由右侧侧边栏展示） -->
      <div
          v-if="noticeContent"
          class="lg:hidden mb-5 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800/80 shadow-sm flex items-start gap-2.5 text-xs">
        <span class="mt-1.5 w-2 h-2 rounded-full bg-cyan-500 animate-pulse flex-shrink-0"></span>
        <p class="text-slate-600 dark:text-zinc-300 leading-relaxed font-sans line-clamp-2">
          <span class="font-bold text-slate-900 dark:text-zinc-100 mr-1">公告：</span>{{ noticeContent }}
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

        <section class="lg:col-span-8 space-y-5 sm:space-y-8">
          <div class="space-y-3 border-b border-slate-200 dark:border-zinc-800 pb-4">
            <div class="flex flex-wrap items-center justify-between gap-2.5">
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="text-base sm:text-lg font-bold flex items-center text-slate-900 dark:text-zinc-100 transition-colors duration-300">
                  <span class="w-1.5 h-5 bg-blue-500 rounded-sm mr-2 flex-shrink-0"></span>
                  <span>{{ categoryArticleTitle }}</span>
                </h3>
                <button
                    v-if="activeCategory !== 'all'"
                    @click="handleCategorySelect('all')"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors cursor-pointer"
                    title="清除分类筛选">
                  <span>{{ activeCategory }}</span>
                  <span class="text-xs leading-none">×</span>
                </button>
                <button
                    v-if="activeTag"
                    @click="clearTagFilter"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 border border-cyan-200/80 dark:border-cyan-800/60 hover:bg-cyan-100 dark:hover:bg-cyan-900/40 transition-colors cursor-pointer"
                    title="清除标签筛选">
                  <span>#{{ activeTag }}</span>
                  <span class="text-xs leading-none">×</span>
                </button>
              </div>
              <div class="flex items-center gap-2.5">
                <span class="text-xs text-slate-400 dark:text-zinc-500">共 {{ totalArticles }} 篇</span>
                <button
                    @click="isMobileFilterOpen = true"
                    class="lg:hidden relative inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-bold text-slate-600 dark:text-zinc-300 active:scale-95 transition-all shadow-sm cursor-pointer"
                    aria-label="打开文章筛选">
                  <svg class="w-3.5 h-3.5 text-blue-500 dark:text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h18M6 12h12M10 19h4"/>
                  </svg>
                  <span>筛选</span>
                  <span v-if="activeTag || activeCategory !== 'all'"
                        class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                </button>
              </div>
            </div>

            <!-- 手机端横向可滑动分类快捷栏 -->
            <div class="lg:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1">
              <button
                  @click="handleCategorySelect('all')"
                  class="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex-shrink-0 border cursor-pointer"
                  :class="activeCategory === 'all' ? 'bg-blue-500 text-white border-blue-500 shadow-sm shadow-blue-500/20' : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-slate-200/80 dark:border-zinc-800'">
                全部
              </button>
              <button
                  v-for="cat in categories"
                  :key="cat.id"
                  @click="handleCategorySelect(cat.categoryName)"
                  class="px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex-shrink-0 border cursor-pointer"
                  :class="activeCategory === cat.categoryName ? 'bg-blue-500 text-white border-blue-500 shadow-sm shadow-blue-500/20' : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-slate-200/80 dark:border-zinc-800'">
                {{ cat.categoryName }}
              </button>
            </div>
          </div>

          <div class='space-y-4 sm:space-y-6' v-if='pendingArticles && articles.length === 0 && !isOfflineMode'>
            <div v-for="n in 3" :key="n" class="animate-pulse bg-white dark:bg-zinc-900 rounded-2xl p-4 sm:p-6 h-44 sm:h-48"></div>
          </div>

          <div v-else-if="articles.length === 0"
               class="text-center py-16 sm:py-20 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800">
            <p class="text-slate-400">暂无匹配的文章内容</p>
          </div>

          <div v-else class="space-y-4 sm:space-y-6">
            <article
                v-for="item in articles"
                :key="item.id"
                class="group bg-white dark:bg-zinc-900 rounded-2xl border border-slate-100 dark:border-zinc-800/80 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row gap-4 sm:gap-6"
            >
              <div
                  v-if="hasValidCover(item)"
                  class="w-full md:w-48 h-44 sm:h-36 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-zinc-800 relative">
                <NuxtLink :to="`/article/${item.id}`" class="block w-full h-full">
                  <img
                      :src="getAbsoluteUrl(item.coverUrl)"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      :alt="item.title"
                      loading="lazy"
                      decoding="async"
                      @error="markCoverFailed(item.id)"
                  />
                </NuxtLink>
              </div>

              <div class="flex flex-col justify-between flex-1">
                <div>
                  <div class="flex items-center space-x-3 mb-2">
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
                    <h4 class="text-base sm:text-xl font-bold mb-1.5 sm:mb-2 text-slate-900 dark:text-zinc-100 group-hover:text-blue-500 dark:group-hover:text-cyan-400 transition-colors leading-snug cursor-pointer">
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
              <p class="text-[11px] text-purple-600 dark:text-purple-400 font-mono font-bold mt-1 tracking-[0.18em]">
                破壁者 · 全栈开发</p>

              <p class="text-xs text-slate-500 dark:text-zinc-400 text-center leading-relaxed mt-4 px-2 italic border-l-2 border-purple-500/30 font-sans">
                “ 探求技术的深度，记录生活的温度 ”
              </p>

              <div
                  class="w-full grid grid-cols-3 gap-2 mt-6 pt-5 border-t border-slate-50 dark:border-zinc-800/40 font-mono text-[11px] text-center">
                <button @click="showGithub()"
                        class="flex flex-col items-center p-2 rounded-xl bg-slate-50 hover:bg-purple-500/5 dark:bg-zinc-950/40 dark:hover:bg-purple-500/10 text-slate-600 dark:text-zinc-400 hover:text-purple-500 transition-colors group cursor-pointer">
                  <img
                      src="/github_login.png"
                      alt="Github"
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
                      alt="微信"
                      class="w-5 h-5 object-contain flex-shrink-0 dark:invert transition-all duration-300"
                      loading="lazy"
                      decoding="async"
                  />
                  <span class="font-bold">微信</span>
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
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span> 运行正常
                </span>
              </div>
              <div class="flex flex-col gap-1 text-slate-500">
                <span class="text-[11px] uppercase tracking-wider text-slate-400">平台已稳定运行:</span>
                <div
                    class="font-bold bg-slate-50 dark:bg-zinc-950/60 px-3 py-1.5 rounded-lg text-center border border-slate-100 dark:border-zinc-800 text-[13px] tracking-wide text-blue-500 dark:text-cyan-400 shadow-inner">
                  {{ runTimeStr }}
                </div>
              </div>
            </div>
          </div>
        </aside>

      </div>
    </main>

    <transition name="sheet-fade">
      <div v-if="isMobileFilterOpen" class="fixed inset-0 z-[95] lg:hidden flex items-end select-none">
        <div class="absolute inset-0 bg-zinc-950/50 backdrop-blur-sm" @click="isMobileFilterOpen = false"></div>

        <div class="sheet-panel relative w-full max-h-[75dvh] bg-white dark:bg-zinc-900 border-t border-slate-200/80 dark:border-zinc-800 rounded-t-3xl shadow-2xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] flex flex-col overflow-hidden">
          <div class="w-10 h-1 rounded-full bg-slate-200 dark:bg-zinc-700 mx-auto mb-3.5"></div>
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
            <h3 class="text-sm font-black text-slate-900 dark:text-zinc-100 tracking-wider">文章筛选</h3>
            <button
                @click="isMobileFilterOpen = false"
                class="w-7 h-7 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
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
              <div class="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar pr-0.5">
                <button @click="handleMobileCategorySelect('all')"
                        class="w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer"
                        :class="activeCategory === 'all' ? 'bg-blue-50 dark:bg-blue-900/15 text-blue-500 font-bold' : 'bg-slate-50/70 dark:bg-zinc-950/30 text-slate-600 dark:text-zinc-400'">
                  <span>全部文章</span>
                  <span class="text-[10px] px-1.5 py-0.5 rounded-md font-mono bg-white dark:bg-zinc-900 text-slate-400">{{ totalAllCount }}</span>
                </button>
                <button v-for="cat in categories" :key="cat.id" @click="handleMobileCategorySelect(cat.categoryName)"
                        class="w-full text-left px-3 py-2.5 rounded-xl text-xs flex items-center justify-between transition-all cursor-pointer"
                        :class="activeCategory === cat.categoryName ? 'bg-blue-50 dark:bg-blue-900/15 text-blue-500 font-bold' : 'bg-slate-50/70 dark:bg-zinc-950/30 text-slate-600 dark:text-zinc-400'">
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
                    class="text-[11px] font-bold text-rose-500 cursor-pointer">
                  清除
                </button>
              </div>

              <div v-if="availableTags.length" class="flex flex-wrap gap-2 max-h-44 overflow-y-auto custom-scrollbar pr-0.5">
                <button
                    v-for="tag in availableTags"
                    :key="tag.name"
                    @click="handleMobileTagSelect(tag.name)"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer"
                    :class="activeTag === tag.name ? 'bg-blue-50 dark:bg-cyan-950/25 border-blue-300 dark:border-cyan-700 text-blue-500 dark:text-cyan-400' : 'bg-slate-50 dark:bg-zinc-950/40 border-slate-100 dark:border-zinc-800 text-slate-500 dark:text-zinc-400'">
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

    <MusicPlayer />
    <ChatWidget v-if="showChatWidget === '1'" />

    <footer
        class="bg-white dark:bg-zinc-900 border-t border-slate-100 dark:border-zinc-800 py-12 text-center transition-colors duration-300">
      <div
          v-if="icpRecord"
          class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-slate-400 dark:text-zinc-500 font-sans tracking-wide">

        <a href="https://beian.miit.gov.cn/"
           target="_blank"
           rel="noopener noreferrer"
           class="hover:text-cyan-500 transition-colors">
          {{ icpRecord }}
        </a>
      </div>
      <p class="text-sm text-slate-400 dark:text-zinc-500 mb-2">&copy; 2026 {{ siteName }} · 保留所有权利</p>

    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { $apiFetch } from "~/composables/useApi.js"
import { syncAuthWithStorage } from "~/composables/userAuth.js"
import { useAssetUrl } from "~/composables/useAssetUrl.js"
import { showToast } from "~/composables/useTost.js"

const { getAbsoluteUrl } = useAssetUrl()
const typedText = ref('')
const activeCategory = ref('all')
const activeTag = ref('')
const isMobileFilterOpen = ref(false)
const isScrolled = ref(false)
const pageNum = ref(1)
const pageSize = ref(6)
const hasMoreArticles = ref(true)

const sysConfig = useSysConfigState()
const heroBgFailed = ref(false)
const failedCoverIds = ref(new Set())

const hasValidCover = (item) => {
  return Boolean(item?.coverUrl && getAbsoluteUrl(item.coverUrl) && !failedCoverIds.value.has(item.id))
}

const markCoverFailed = (id) => {
  const next = new Set(failedCoverIds.value)
  next.add(id)
  failedCoverIds.value = next
}

const copyContactAndToast = async (label, value, suffix = '', type = 'success') => {
  if (!value) {
    showToast(`暂未配置${label}联系方式`, 'info')
    return
  }
  let copied = false
  if (import.meta.client && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value)
      copied = true
    } catch {
      copied = false
    }
  }
  const copiedTip = copied ? '（已复制）' : ''
  showToast(`${label}：${value}${suffix}${copiedTip}`, type)
}

const showWechat = () => {
  copyContactAndToast('微信', masterWechat.value || 'Acolasia0107', '，请备注来意', 'success')
}
const showQQ = () => {
  copyContactAndToast('QQ', masterQQ.value, '', 'success')
}
const showGithub = () => {
  copyContactAndToast('Github', masterGithub.value || 'jinran07', '', 'info')
}

let typeWriterTimer = null

const typeWriter = (text, speed = 100) => {
  if (typeWriterTimer) {
    clearInterval(typeWriterTimer)
    typeWriterTimer = null
  }
  let index = 0
  typedText.value = ''

  typeWriterTimer = setInterval(() => {
    if (index < text.length) {
      typedText.value += text.charAt(index)
      index++
    } else {
      clearInterval(typeWriterTimer)
      typeWriterTimer = null
    }
  }, speed)
}

const fetchHitokoto = async () => {
  try {
    const response = await fetch('https://international.v1.hitokoto.cn/')
    if (!response.ok) throw new Error('网络请求失败')
    const data = await response.json()
    typeWriter(`${data.hitokoto} —— ${data.from}`, 80)
  } catch (error) {
    typeWriter('长风破浪会有时，直挂云帆济沧海', 80)
  }
}

const pendingArticles = ref(false)
const isOfflineMode = ref(false)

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

let articleRequestSeq = 0

const loadNextArticlesPage = async () => {
  if (pendingArticles.value || !hasMoreArticles.value) return
  const requestSeq = ++articleRequestSeq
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
    if (requestSeq !== articleRequestSeq) return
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
    if (requestSeq !== articleRequestSeq) return
    isOfflineMode.value = true
    hasMoreArticles.value = false
  } finally {
    if (requestSeq === articleRequestSeq) {
      pendingArticles.value = false
      nextTick(() => {
        setupArticleScrollSensor()
      })
    }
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

const formatDate = (dateStr) => dateStr ? dateStr.substring(0, 10) : '-'

const resetArticlePagination = () => {
  articleRequestSeq++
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
  if (!tag) return
  if (activeTag.value === tag) {
    await clearTagFilter()
    return
  }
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
  if (typeof window === 'undefined') return
  const mainEl = document.getElementById('main-content')
  if (!mainEl) return
  const targetTop = mainEl.getBoundingClientRect().top + window.scrollY
  window.scrollTo({
    top: Math.max(0, Math.round(targetTop)),
    behavior: 'smooth'
  })
}

const runTimeStr = ref('00天 00时 00分 00秒')
let runTimer = null
const handleWindowScroll = () => {
  isScrolled.value = window.scrollY > 50
}

const calculateSystemRunTime = () => {
  if (!createSiteTime.value) return
  const diff = Date.now() - Number(createSiteTime.value)
  if (Number.isNaN(diff) || diff <= 0) return
  const oneDay = 24 * 60 * 60 * 1000, oneHour = 60 * 60 * 1000, oneMinute = 60 * 1000
  const days = Math.floor(diff / oneDay), hours = Math.floor((diff % oneDay) / oneHour),
      minutes = Math.floor((diff % oneHour) / oneMinute), seconds = Math.floor((diff % oneMinute) / 1000)
  const formatNum = (num) => String(num).padStart(2, '0')
  runTimeStr.value = `${formatNum(days)}天 ${formatNum(hours)}时 ${formatNum(minutes)}分 ${formatNum(seconds)}秒`
}

const showChatWidget = computed(() => sysConfig.value.showChatWidget)
const createSiteTime = computed(() => sysConfig.value.createSiteTime)
const noticeContent = computed(() => sysConfig.value.noticeContent)
const siteName = computed(() => sysConfig.value.siteName)

useSeoMeta({
  title: () => siteName.value || "Fiee's Blog",
  ogTitle: () => siteName.value || "Fiee's Blog",
  ogType: 'website'
})
const homeBackgroundImage = computed(() => sysConfig.value.homeBackgroundImage)
const heroBackgroundSrc = computed(() => (
  homeBackgroundImage.value
    ? getAbsoluteUrl(homeBackgroundImage.value)
    : 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1920'
))
const masterWechat = computed(() => sysConfig.value.masterWechat)
const masterQQ = computed(() => sysConfig.value.masterQQ)
const masterGithub = computed(() => sysConfig.value.masterGithub)
const icpRecord = computed(() => sysConfig.value.icpRecord)

onMounted(() => {
  calculateSystemRunTime()
  syncAuthWithStorage()
  fetchHitokoto()

  if (typeof window !== 'undefined') {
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
})

onBeforeUnmount(() => {
  if (runTimer) {
    clearInterval(runTimer)
    runTimer = null
  }
  if (typeWriterTimer) {
    clearInterval(typeWriterTimer)
    typeWriterTimer = null
  }
  if (articleObserver) articleObserver.disconnect()
  window.removeEventListener('scroll', handleWindowScroll)
})
</script>

<style scoped>
.grid-layer {
  background-image: linear-gradient(rgba(59, 130, 246, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.04) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(circle at center, black 40%, transparent 95%);
}

.sheet-fade-enter-active, .sheet-fade-leave-active {
  transition: opacity 0.25s ease;
}

.sheet-fade-enter-active .sheet-panel,
.sheet-fade-leave-active .sheet-panel {
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.sheet-fade-enter-from, .sheet-fade-leave-to {
  opacity: 0;
}

.sheet-fade-enter-from .sheet-panel,
.sheet-fade-leave-to .sheet-panel {
  transform: translateY(100%);
}

.no-scrollbar {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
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