<template>
  <div
      class="min-h-screen bg-slate-50 dark:bg-[#030408] text-zinc-800 dark:text-zinc-100 font-mono transition-colors duration-500 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]">

    <div
        class="fixed top-0 left-0 h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 z-50 transition-all duration-100"
        :style="{ width: `${scrollProgress}%` }"></div>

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
import {allEmojis} from "~~/assets/emojis.js";

const route = useRoute()
let articleId = route.params.id


// ---------------------------------------------
// 1. 响应式核心状态机
// ---------------------------------------------
const loading = ref(true)
const article = ref(null)
const markdownContent = ref('')
const scrollProgress = ref(0)

const isLoggedIn = computed(()=> useIsLoginState().value)
const userInfo = ref(useState('global_auth_user_info_data', () => ({ username: '', avatar: '🛸'})))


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
        articleId: articleId,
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
      body: {articleId: Number(articleId), parentId: 0, replyCommentId: 0, content: commentContent.value.trim()}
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
    showToast('📋 分享连接已复制到系统剪切板！')
  }
}

const updateScrollMetrics = () => {
  const scrollTop = window.scrollY
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  if (docHeight > 0) scrollProgress.value = Math.floor((scrollTop / docHeight) * 100)
}

const transformContentToAbsolute = (content) => {
  if (!content || !ossHost.value) return content
  const regex = /!\[.*?\]\(((?!http).*?)\)/g
  return content.replace(regex, (match, path) => {
    return match.replace(path, `${ossHost.value}/${path}`)
  })
}
const fetchArticleDetail = async () => {
  loading.value = true
  try {
    // 1. 获取 OSS 域名
    const hostRes = await $apiFetch(`/api/v1/public/system/oss-host`).catch(() => null)
    if (hostRes && hostRes.code === 200) {
      ossHost.value = hostRes.data?.host || 'https://aifiee-blog.oss-cn-beijing.aliyuncs.com/'
    }

    // 2. 获取文章详情
    const detailRes = await $apiFetch(`/api/v1/public/article/detail/${articleId}`)
    if (detailRes && detailRes.code === 200 && detailRes.data) {
      article.value = detailRes.data
      localViews.value = detailRes.data.views || 0
      localLikes.value = detailRes.data.likes || 0
      localStars.value = detailRes.data.stars || 0
      isLiked.value = detailRes.data.isLiked || false
      isStarred.value = detailRes.data.isStarred || false
      article.value.author = detailRes.data.username
      prevArticle.value = detailRes.data.adjacentArticle?.prev || null
      nextArticle.value = detailRes.data.adjacentArticle?.next || null

      const contentPath = detailRes.data.content

      // === 核心修复逻辑：智能识别与安全请求 ===

      // 判断 contentPath 是否已经是完整的绝对 URL (如 http:// 或 https:// 开头)
      const isAbsolutePath = contentPath && (contentPath.startsWith('http://') || contentPath.startsWith('https://'))

      // 只要是绝对路径，或者相对路径以 .md 结尾（兼容带参数的 .md?xxx），都判定为 Markdown 文件
      const isMdFile = contentPath && (contentPath.endsWith('.md') || contentPath.includes('.md?') || isAbsolutePath)

      if (isMdFile) {
        // 动态计算请求地址：如果是绝对路径直接用它；否则，规范拼接 ossHost
        let fetchUrl = ''
        if (isAbsolutePath) {
          fetchUrl = contentPath
        } else {
          if (!ossHost.value || !contentPath) return // 安全守卫
          // 移除 host 末尾和 path 开头的斜杠，用单斜杠拼接，避免出现 `//` 导致解析异常
          const cleanHost = ossHost.value.replace(/\/$/, '')
          const cleanPath = contentPath.replace(/^\//, '')
          fetchUrl = `${cleanHost}/${cleanPath}`
        }

        try {
          // 发起正文拉取
          const response = await fetch(fetchUrl)
          if (response.ok) {
            const rawText = await response.text()
            markdownContent.value = transformContentToAbsolute(rawText)
          } else {
            markdownContent.value = '## 🔌 信号阻断\n云端 Markdown 物理正文拉取异常，请检查网关。'
          }
        } catch (fetchErr) {
          console.error('Fetch markdown content failed:', fetchErr)
          markdownContent.value = '## ❌ 读取失败\n内容拉取异常，可能是跨域资源共享（CORS）被拦截或网络波动。'
        }
      } else {
        // 非 Markdown 文件，直接渲染普通文本内容
        markdownContent.value = contentPath || '该文章暂无内容。'
      }
    }
  } catch (err) {
    console.warn('后端接口连接受限，激活离线降级演示...', err)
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
  checkAuthStatus()
  syncAuthWithStorage()
  fetchArticleDetail()
  loadNextRootComments()
  setupScrollSensor()
  checkSiteStatus()
  window.addEventListener('scroll', updateScrollMetrics)
})

onGlobalLoginSuccess(async () => {
  await fetchArticleDetail()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateScrollMetrics)
  if (bottomObserver) bottomObserver.disconnect()
})
</script>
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