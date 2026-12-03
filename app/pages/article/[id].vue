<template>
  <div
      class="min-h-screen bg-slate-50 dark:bg-[#030408]  text-zinc-800 dark:text-zinc-100 font-mono transition-colors duration-500 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]">

<!--    <div-->
<!--        class="fixed top-0 left-0 h-1 bg-gradient-to-r z-[100] from-cyan-500 via-blue-500 to-indigo-600 z-50 transition-all duration-100"-->
<!--        :style="{ width: `${scrollProgress}%` }"></div>-->

    <AppHeader
        v-model:dark="isDark"
        :is-scrolled="true"
        :is-logged-in="isLoggedIn"
        :user-info="userInfo"
        active-category="none"
        :site-name="sysConfig.siteName"
        :site-logo="sysConfig.siteLogo"
        :get-absolute-url="(path) => (path?.startsWith('http') ? path : `${ossHost}/${path}`)"
        :handle-logout="handleLogout"
        :open-user-profile-modal="openUserProfileModal"
    />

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

        <div id="comments-section" class="space-y-4 pt-4">
          <h3 class="text-lg font-black tracking-wider flex items-center gap-2">
            <span class="w-2.5 h-2.5 bg-cyan-500 rounded-full animate-pulse"></span>
            <span>评论区</span>
          </h3>

          <div
              class="bg-white dark:bg-zinc-950 p-5 rounded-3xl border border-zinc-200 dark:border-zinc-900 shadow-md space-y-4">
            <div v-if="!isLoggedIn"
                 class="w-full flex flex-col items-center justify-center py-6 text-center text-xs space-y-3">
              <span class="text-zinc-400 tracking-wide flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>🔒 核心传输端处于锁定态，评论需要先进行登录
              </span>
              <button @click="openGlobalAuth(true)"
                      class="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold rounded-xl text-xs cursor-pointer">
                [ 原地授权登录 ]
              </button>
            </div>

            <div v-else class="space-y-4">
              <div
                  class="flex items-center space-x-2 px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400 w-auto min-w-[100px] max-w-[160px] sm:max-w-[220px] flex-shrink-0 overflow-hidden">

                <!-- 头像固定大小，不受容器缩放影响 -->
                <div
                    class="w-7 h-7 rounded-full overflow-hidden border border-cyan-500/30 bg-zinc-950 flex-shrink-0 flex items-center justify-center">
                  <img v-if="isImgAvatar(userInfo.avatar)" :src="resolveUserAvatar(userInfo.avatar)"
                       class="w-full h-full object-cover"/>
                  <span v-else class="text-[10px]">🛸</span>
                </div>

                <!-- 文本自适应占满剩余空间，并支持超长截断 -->
                <span class="font-bold text-xs truncate flex-1 min-w-0 break-all" :title="userInfo.nickname">
    {{ userInfo.nickname }}
  </span>
              </div>
              <div>
                <textarea v-model="commentContent" rows="3"
                          placeholder="在此输入您的独到见解..."
                          class="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-cyan-500 text-zinc-900 dark:text-zinc-100"></textarea>
              </div>

              <!-- 🎯 改造点一：主评论框底部工具条 -->
              <div class="flex justify-between items-center relative">
                <!-- Emoji 选择器 -->
                <div class="relative">
                  <button @click="showMainEmoji = !showMainEmoji"
                          class="px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[11px] font-bold hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors bg-white dark:bg-zinc-900 cursor-pointer">
                    😊
                  </button>
                  <div v-if="showMainEmoji"
                       class="absolute bottom-10 left-0 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-2xl shadow-xl z-30 w-64 animate-fade-in select-none">
                    <!-- A. Tab 分类选择头 -->
                    <div class="flex gap-1.5 border-b border-zinc-100 dark:border-zinc-900 pb-1.5 mb-1.5 overflow-x-auto text-[11px] font-bold text-zinc-400">
    <span v-for="(emojis, catName) in emojiCategories" :key="catName"
          @click="currentTab = catName"
          class="cursor-pointer px-1.5 py-0.5 rounded transition-colors"
          :class="currentTab === catName ? 'text-cyan-500 bg-cyan-500/10' : 'hover:text-zinc-600 dark:hover:text-zinc-200'">
      {{ catName }}
    </span>
                    </div>

                    <!-- B. 表情矩阵流动格槽（加了 max-h-36 锁死高度，自带暗色自适应滚动条） -->
                    <div class="grid grid-cols-7 gap-1 text-center text-base max-h-36 overflow-y-auto pr-1">
    <span v-for="emoji in emojiCategories[currentTab]" :key="emoji"
          @click="appendMainEmoji(emoji)"
          class="cursor-pointer hover:scale-125 transition-transform p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900">
      {{ emoji }}
    </span>
                    </div>
                  </div>
                </div>

                <button @click="submitComment" :disabled="isSubmittingComment"
                        class="px-4 py-2 bg-zinc-900 dark:bg-cyan-500 text-white dark:text-black text-xs rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer">
                  {{ isSubmittingComment ? 'DEPLOYING...' : '发送评论' }}
                </button>
              </div>
            </div>
          </div>

          <div class="space-y-4 ">
            <div v-for="comment in comments" :key="comment.id"
                 class="p-5 bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-zinc-900 rounded-3xl space-y-3">
              <div class="flex gap-3">
                <div
                    class="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-base border border-zinc-200 dark:border-zinc-800 flex-shrink-0 overflow-hidden">
                  <img v-if="isImgAvatar(comment.avatar)" :src="resolveUserAvatar(comment.avatar)"
                       class="w-full h-full object-cover"/>
                  <span v-else class="text-xs">{{ comment.avatar || '🛸' }}</span>
                </div>
                <div class="flex-1 space-y-1 min-w-0">
                  <div class="flex items-center justify-between gap-2 min-w-0">
                    <span class="text-xs font-bold text-zinc-900 dark:text-zinc-200 truncate break-all max-w-[100px] sm:max-w-[180px]" :title="comment.nickname">
                      {{ comment.nickname }}
                    </span>
                    <span class="text-[10px] text-zinc-400 flex-shrink-0">{{ comment.time }}</span>
                  </div>

                  <p class="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 break-all">{{ comment.content }}</p>
                  <div class="pt-1 flex justify-end">
                    <button @click="showReplyForm(comment.id, comment.nickname, 'root')"
                            class="text-[10px] text-cyan-500 hover:underline px-2 py-0.5 rounded bg-cyan-500/5 cursor-pointer">
                      [ {{
                        (activeReplyCommentId === comment.id && replyTargetUser === comment.nickname && activeReplyId === 'root') ? '取消' : '回复'
                      }} ]
                    </button>
                  </div>
                </div>
              </div>

              <div v-if="activeReplyCommentId === comment.id"
                   class="mt-3 ml-12 p-4 bg-zinc-50 dark:bg-zinc-900/60 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3 animate-fade-in">
                <div class="text-[11px] text-cyan-500">ACTION_REPLY: <span class="font-bold">@{{
                    replyTargetUser
                  }}</span></div>
                <textarea v-model="replyContent" rows="2" :placeholder="`回复 @${replyTargetUser}...`"
                          class="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-cyan-500 text-zinc-900 dark:text-zinc-100"></textarea>

                <!-- 🎯 改造点二：循环体内的子回复框工具条 -->
                <div class="flex justify-between items-center relative">
                  <!-- 子回复专用的独立关联 Emoji 舱 -->
                  <div class="relative">
                    <button @click="toggleReplyEmoji(comment.id)"
                            class="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[10px] font-bold hover:text-cyan-500 transition-colors bg-white dark:bg-zinc-950 cursor-pointer">
                      😊
                    </button>
                    <div v-if="activeReplyEmojiId === comment.id"
                         class="absolute bottom-9 left-0 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-2xl shadow-xl z-30 w-60 animate-fade-in select-none">
                      <!-- A. Tab 分类选择头 -->
                      <div class="flex gap-1.5 border-b border-zinc-100 dark:border-zinc-900 pb-1.5 mb-1.5 overflow-x-auto text-[10px] font-bold text-zinc-400">
    <span v-for="(emojis, catName) in emojiCategories" :key="catName"
          @click="currentTab = catName"
          class="cursor-pointer px-1.5 py-0.5 rounded transition-colors"
          :class="currentTab === catName ? 'text-cyan-500 bg-cyan-500/10' : 'hover:text-zinc-600 dark:hover:text-zinc-200'">
      {{ catName }}
    </span>
                      </div>

                      <!-- B. 表情矩阵流动格槽 -->
                      <div class="grid grid-cols-7 gap-1 text-center text-base max-h-32 overflow-y-auto pr-1">
    <span v-for="emoji in emojiCategories[currentTab]" :key="emoji"
          @click="appendReplyEmoji(emoji)"
          class="cursor-pointer hover:scale-125 transition-transform p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900">
      {{ emoji }}
    </span>
                      </div>
                    </div>
                  </div>

                  <button
                      @click="submitReply(comment.id, activeReplyId !== 'root' ? comment.replies.find(r => (r.id === activeReplyId || r.content === activeReplyId)) : undefined)"
                      :disabled="isSubmittingReply"
                      class="px-3 py-1.5 bg-zinc-900 dark:bg-cyan-500 text-white dark:text-black text-[10px] rounded-lg font-bold disabled:opacity-50 cursor-pointer">
                    回复
                  </button>
                </div>
              </div>

              <div v-if="comment.replyTotal > 0 && !comment.hasLoadedReplies" class="ml-12 pt-1">
                <button
                    @click="loadCommentReplies(comment)"
                    :disabled="comment.replyLoading"
                    class="text-[11px] font-bold text-cyan-500 hover:underline px-2.5 py-1 rounded-lg bg-cyan-500/5 border border-cyan-500/15 cursor-pointer disabled:opacity-50 transition-colors">
                  {{ comment.replyLoading ? '⚡ 正在展开回复...' : `↳ 展开 ${comment.replyTotal} 条回复` }}
                </button>
              </div>

              <div v-if="comment.hasLoadedReplies && comment.replies.length > 0"
                   class="ml-12 pt-2 space-y-3 border-l-2 border-zinc-100 dark:border-zinc-900/80 pl-4">
                <div v-for="reply in comment.replies" :key="reply.id"
                     :class="{ 'opacity-50 pointer-events-none': comment.replyLoading }"
                     class="flex gap-2 text-xs transition-opacity">
                  <div
                      class="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 text-xs flex-shrink-0 overflow-hidden">
                    <img v-if="isImgAvatar(reply.avatar)" :src="resolveUserAvatar(reply.avatar)"
                         class="w-full h-full object-cover"/>
                    <span v-else class="text-[10px]">{{ reply.avatar || '🛸' }}</span>
                  </div>

                  <div
                      class="flex-1 space-y-0.5 bg-zinc-50/50 dark:bg-zinc-900/30 p-2.5 rounded-2xl border border-zinc-100 dark:border-zinc-900 min-w-0">
                    <div class="flex items-center justify-between gap-2 min-w-0">
                      <span class="font-bold text-zinc-800 dark:text-zinc-200 truncate break-all max-w-[80px] sm:max-w-[140px]" :title="reply.nickname">
                        {{ reply.nickname }}
                      </span>
                      <span class="text-[9px] text-zinc-400 flex-shrink-0">{{ reply.time }}</span>
                    </div>

                    <p class="text-zinc-600 dark:text-zinc-400 leading-relaxed font-sans text-xs break-all">
                      {{ reply.content }}
                    </p>

                    <div class="pt-1 flex justify-end">
                      <button @click="showReplyForm(comment.id, reply.nickname, reply.id || reply.content)"
                              class="text-[9px] text-cyan-500/80 hover:underline cursor-pointer">
                        [ {{
                          (activeReplyCommentId === comment.id && (activeReplyId === reply.id || activeReplyId === reply.content)) ? '取消' : '回复'
                        }} ]
                      </button>
                    </div>
                  </div>
                </div>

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
            <h3 class="font-bold text-zinc-900 dark:text-zinc-100 truncate break-all max-w-[160px] sm:max-w-[full] block mx-auto text-sm" :title="article?.nickname">
              {{ article ? article.nickname : 'Loading..' }}
            </h3>
            <p class="text-xs text-zinc-400 italic px-2">"技术漫客，极客控制台内容发布者。"</p>
          </div>
        </div>

        <div
            class="hidden lg:flex min-h-0 flex-col bg-white dark:bg-zinc-950 p-5 rounded-3xl border border-zinc-200 dark:border-zinc-900 shadow-md transition-all duration-300"
            :class="isDesktopTocCollapsed ? 'max-h-16' : 'max-h-[calc(100vh-28rem)]'">
          <div
              class="flex flex-shrink-0 items-center justify-between"
              :class="isDesktopTocCollapsed ? '' : 'border-b border-zinc-100 dark:border-zinc-900 pb-2'">
            <h4 class="text-xs tracking-widest text-zinc-400 uppercase">📖 文章目录</h4>
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-bold text-cyan-500 bg-cyan-500/10 px-1.5 py-0.5 rounded">{{
                  scrollProgress
                }}%</span>
              <button
                  @click="isDesktopTocCollapsed = !isDesktopTocCollapsed"
                  class="h-6 w-6 rounded-lg border border-zinc-200 dark:border-zinc-800 text-[10px] font-black text-zinc-400 transition-colors hover:border-cyan-500/40 hover:text-cyan-500 cursor-pointer"
                  :title="isDesktopTocCollapsed ? '展开目录' : '折叠目录'">
                {{ isDesktopTocCollapsed ? '+' : '-' }}
              </button>
            </div>
          </div>
          <div
              v-show="!isDesktopTocCollapsed"
              class="toc-catalog-container mt-3 min-h-0 flex-1 overflow-y-auto pr-1 text-xs">
            <MdCatalog
                v-if="articleRenderContent"
                editor-id="ctrl-blog-preview"
                scroll-element="html"
                :scroll-element-offset-top="catalogScrollOffset"
                :offset-top="catalogActiveOffset"
                class="custom-md-catalog"
                @click="syncCatalogActiveAfterClick"/>
            <div v-else class="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/30 px-4 py-6 text-center text-[11px] leading-relaxed text-zinc-400">
              目录正在同步
            </div>
          </div>
        </div>
      </aside>
    </div>

    <transition name="fade">
      <div v-if="isMobileTocOpen" class="fixed inset-0 z-[90] lg:hidden">
        <div class="absolute inset-0 bg-zinc-950/55 backdrop-blur-sm" @click="isMobileTocOpen = false"></div>
        <div class="absolute left-4 right-4 bottom-24 max-h-[58vh] overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl">
          <div class="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 px-4 py-3">
            <div class="text-xs font-black tracking-widest text-zinc-500 dark:text-zinc-400">文章目录</div>
            <button @click="isMobileTocOpen = false"
                    class="rounded-xl border border-zinc-200 dark:border-zinc-800 px-2 py-1 text-[10px] font-bold text-zinc-400 hover:text-rose-500 cursor-pointer">
              ESC
            </button>
          </div>
          <div class="max-h-[46vh] overflow-y-auto p-4">
            <MdCatalog
                v-if="articleRenderContent"
                editor-id="ctrl-blog-preview"
                scroll-element="html"
                :scroll-element-offset-top="catalogScrollOffset"
                :offset-top="catalogActiveOffset"
                class="custom-md-catalog"
                @click="isMobileTocOpen = false; syncCatalogActiveAfterClick()"/>
            <div v-else class="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/30 px-4 py-8 text-center text-xs text-zinc-400">
              目录正在同步
            </div>
          </div>
        </div>
      </div>
    </transition>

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
        <span>{{ isMobileActionMenuOpen ? 'CLOSE' : scrollProgress + '%' }}</span>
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
          ESC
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
/**
 * CtrlBlog - 极客风文章详情页 (纯 JavaScript 版本)
 */
import {ref, computed, onMounted, onBeforeUnmount, inject, watch, nextTick} from 'vue'
import {useRoute} from 'vue-router'
import {MdPreview, MdCatalog} from 'md-editor-v3'
import 'md-editor-v3/lib/preview.css'
import {$apiFetch, useApiBase} from "~/composables/useApi"
// 🌟 强行引入全局标准网关，斩断任何组件层级阻断，100% 实现开火弹出！
import {openGlobalAuth, syncAuthWithStorage, useIsLoginState} from "~/composables/userAuth.js"
import {showToast} from "~/composables/useTost.js";
import {allEmojis} from "~~/assets/emojis.js";

const route = useRoute()
const articleId = computed(() => route.params.id)


// ---------------------------------------------
// 1. 响应式核心状态机
// ---------------------------------------------
const loading = ref(true)
const article = ref(null)
const markdownContent = ref('')
const scrollProgress = ref(0)
const catalogScrollOffset = 104
const catalogActiveOffset = 168

const isLoggedIn = computed(()=> useIsLoginState().value)
const userInfo = useState('global_auth_user_info_data', () => ({ username: '', avatar: '🛸'}))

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

const commentContent = ref('')
const isSubmittingComment = ref(false)

// 2. 表情
const emojiCategories = ref(allEmojis)
const currentTab = ref('😀') // 默认激活第一个分类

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

const sysConfig = useSysConfigState()
const ossHost = computed(()=>sysConfig.value.ossHost)
const allowRegister = computed(()=>sysConfig.value.allowRegister)
const siteStatus = computed(()=>sysConfig.value.siteStatus)
const isAuditComment = computed(()=>sysConfig.value.isAuditComment)

const isDark = ref(false)
const isMobileTocOpen = ref(false)
const isMobileActionMenuOpen = ref(false)
const isDesktopTocCollapsed = ref(false)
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

// 主评论框状态
const showMainEmoji = ref(false)
const appendMainEmoji = (emoji) => {
  commentContent.value += emoji
  showMainEmoji.value = false
}

// 级联回复框状态
const activeReplyEmojiId = ref(null)
const toggleReplyEmoji = (commentId) => {
  activeReplyEmojiId.value = activeReplyEmojiId.value === commentId ? null : commentId
}
const appendReplyEmoji = (emoji) => {
  replyContent.value += emoji
  activeReplyEmojiId.value = null
}

// 🎯 极客补全：监听暗黑模式切换，同步调度根标签并落库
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

const resolveUserAvatar = (avatar) => {
  if (!avatar) return '🛸'
  if (avatar.startsWith('http')) return avatar
  return `${ossHost.value}/${avatar}`
}

const isImgAvatar = (avatar) => {
  if (!avatar) return false
  return avatar.startsWith('http') || avatar.includes('/') || avatar.endsWith('.png') || avatar.endsWith('.jpg')
}


// ================== 🔄 核心数据流拉取中心 ==================

const loadNextRootComments = async () => {
  if (isScrollLoading.value || !hasMoreComments.value) return
  isScrollLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/public/comment/root-page', {
      method: 'GET',
      query: {
        articleId: articleId.value,
        current: rootPageNum.value,
        size: rootPageSize.value
      }
    })
    if (res && res.code === 200 && res.data) {
      const records = res.data.records || []

      const processedRecords = records.map((comment) => ({
        ...comment,
        replies: [],
        replyPageNum: 1,
        replyPageSize: 5,
        replyTotal: comment.totalRepliesCount || 0,
        replyLoading: false,
        hasLoadedReplies: false
      }))

      if (processedRecords.length < rootPageSize.value) {
        hasMoreComments.value = false
      }

      comments.value.push(...processedRecords)
      rootPageNum.value++
    }
  } catch (err) {
    console.warn('流式网络链路闭锁')
  } finally {
    isScrollLoading.value = false
  }
}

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
      comment.replies = res.data.records || []
      comment.hasLoadedReplies = true
    }
  } catch (err) {
    console.warn('子回复流拉取异常')
  } finally {
    comment.replyLoading = false
  }
}

const handleReplyPageChange = (comment, targetPage) => {
  comment.replyPageNum = targetPage
  loadCommentReplies(comment)
}

let bottomObserver = null
const setupScrollSensor = () => {
  nextTick(() => {
    const sensorEl = document.getElementById('scroll-trigger-sensor')
    if (!sensorEl) return
    bottomObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMoreComments.value && !isScrollLoading.value) {
        loadNextRootComments()
      }
    }, {rootMargin: '100px'})
    bottomObserver.observe(sensorEl)
  })
}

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
      body: {articleId: Number(articleId.value), parentId: 0, replyCommentId: 0, content: commentContent.value.trim()}
    })
    if (res && res.code === 200) {
      commentContent.value = ''
      if (isAuditComment.value === '0'){
        showToast('🚀 主评论发射成功！已通过安全审计。')
      }else {
        showToast('待管理员审核通过','warning')
      }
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

const submitReply = async (rootCommentId, targetRow) => {
  if (!replyContent.value.trim()) return
  isSubmittingReply.value = true
  try {
    const prefix = replyTargetUser.value ? `@${replyTargetUser.value}: ` : ''
    const res = await $apiFetch(`/api/v1/auth/comment/launch`, {
      method: 'POST',
      body: {
        articleId: Number(articleId.value),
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
      userInfo.value = JSON.parse(user)
    }

    const savedTheme = localStorage.getItem('blog_theme')
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      isDark.value = true
      document.documentElement.classList.add('dark')
    }
  }
}

const showReplyForm = (rootCommentId, targetUsername, replyId = null) => {
  if (!isLoggedIn.value) {
    openGlobalAuth(true);
    return
  }
  // 🎯 清理表情框状态
  activeReplyEmojiId.value = null;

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

const syncCatalogActiveAfterClick = () => {
  if (typeof window === 'undefined') return
  window.setTimeout(() => {
    window.dispatchEvent(new Event('scroll'))
    document.documentElement.dispatchEvent(new Event('scroll'))
  }, 380)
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
// const fetchArticleDetail = async () => {
//   loading.value = true
//   try {
//     const hostRes = await $apiFetch(`/api/v1/public/system/oss-host`).catch(() => null)
//     if (hostRes && hostRes.code === 200) ossHost.value = hostRes.data?.host || 'https://aifiee-blog.oss-cn-beijing.aliyuncs.com/'
//
//     const detailRes = await $apiFetch(`/api/v1/public/article/detail/${articleId}`)
//     if (detailRes && detailRes.code === 200 && detailRes.data) {
//       article.value = detailRes.data
//       localViews.value = detailRes.data.views || 0
//       localLikes.value = detailRes.data.likes || 0
//       localStars.value = detailRes.data.stars || 0
//       isLiked.value = detailRes.data.isLiked || false
//       isStarred.value = detailRes.data.isStarred || false
//       article.value.author = detailRes.data.username
//       prevArticle.value = detailRes.data.adjacentArticle?.prev || null
//       nextArticle.value = detailRes.data.adjacentArticle?.next || null
//
//       const contentPath = detailRes.data.content
//       const isMdFile = contentPath && (contentPath.endsWith('.md') || contentPath.includes('.com/'));
//       // 安全守卫：确保必须的参数都存在，否则不发起请求
//       if (!ossHost.value || !contentPath) {
//         return
//       }
//       if (isMdFile) {
//         const response = await fetch(ossHost.value + '/' + contentPath)
//         if (response.ok) {
//           const rawText = await response.text()
//           markdownContent.value = transformContentToAbsolute(rawText)
//         } else {
//           markdownContent.value = '## 🔌 信号阻断\n云端 Markdown 物理正文拉取异常，请检查网关。'
//         }
//       } else {
//         markdownContent.value = contentPath || '该文章暂无内容。'
//       }
//     }
//   } catch (err) {
//     console.warn('后端接口连接受限，激活离线降级演示...')
//     article.value = {
//       id: articleId,
//       title: '我的个人博客CtrlBlog正式上线！全栈开发踩坑全记录',
//       categoryName: '项目实战',
//       createTime: '2小时前',
//       author: 'Fiee_ctrl',
//       tags: ['Spring Boot', 'Vue3', 'Redis', 'Nuxt4']
//     }
//     markdownContent.value = `### ✨ AI 智能摘要\n本文作者分享了全栈开发个人博客项目的历程...\n\n## 项目的技术选型\n* **后端技术栈**：Spring Boot 3 + Spring Security + Redis\n* **前端技术栈**：Nuxt 4 + Tailwind CSS + md-editor-v3`
//   } finally {
//     loading.value = false
//   }
// }

const handleLogout = () => {
  localStorage.removeItem('blog_token');
  localStorage.removeItem('blog_userInfo')
  useIsLoginState().value = false
  userInfo.value = {username: '', avatar: '🛸'};
  showToast('🔒 凭证已安全卸载。')
}

// const openUserProfileModal = () => {
//   showToast('🧑‍💻 用户主页模块装填中...', 'info')
// }

const checkSiteStatus = async ()=>{
  if (siteStatus?.value!=='1'){
    navigateTo('/maintenance')
  }
}

onMounted( () => {
  if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
    previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
  }
  checkAuthStatus()
  syncAuthWithStorage()
  // 若 SSR 阶段未能直连后端或登录态需要刷新点赞/收藏状态，则在客户端补拉一次
  if (isArticleFallback.value || !article.value || isLoggedIn.value) {
    fetchArticleDetail()
  } else {
    enhanceArticleImages()
    scheduleScrollMetricsReady()
    scheduleReadingPositionCheck()
  }
  loadNextRootComments()
  setupScrollSensor()
  checkSiteStatus()
  window.addEventListener('scroll', updateScrollMetrics, {passive: true})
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
  if (bottomObserver) bottomObserver.disconnect()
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
