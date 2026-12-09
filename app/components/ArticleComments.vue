<template>
  <div id="comments-section" class="space-y-4 pt-4">
    <h3 class="text-lg font-black tracking-wider flex items-center gap-2">
      <span class="w-2.5 h-2.5 bg-cyan-500 rounded-full animate-pulse"></span>
      <span>评论区</span>
      <span v-if="displayCommentCount > 0" class="text-xs font-mono font-bold text-zinc-400">
        ({{ displayCommentCount }})
      </span>
    </h3>

    <div
        class="bg-white dark:bg-zinc-950 p-5 rounded-3xl border border-zinc-200 dark:border-zinc-900 shadow-md space-y-4">
      <div v-if="!isLoggedIn"
           class="w-full flex flex-col items-center justify-center py-6 text-center text-xs space-y-3">
        <span class="text-zinc-500 dark:text-zinc-400 tracking-wide flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>登录后即可参与评论讨论
        </span>
        <button @click="openGlobalAuth(true)"
                class="px-5 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-white font-bold rounded-xl text-xs transition-opacity cursor-pointer">
          立即登录
        </button>
      </div>

      <div v-else class="space-y-3.5">
        <div class="flex items-center justify-between gap-3 pb-1">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="relative flex-shrink-0">
              <div
                  class="w-9 h-9 rounded-full overflow-hidden border border-zinc-200 dark:border-zinc-700/80 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center shadow-sm">
                <img v-if="canShowAvatar(userInfo?.avatar)"
                     :src="getAbsoluteUrl(userInfo.avatar)"
                     @error="markAvatarBroken(userInfo?.avatar)"
                     class="w-full h-full object-cover"
                     alt="当前用户头像"/>
                <span v-else class="text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  {{ (userInfo?.nickname || '友').slice(0, 1) }}
                </span>
              </div>
              <span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-zinc-950"></span>
            </div>
            <div class="min-w-0 flex flex-col">
              <span class="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate leading-snug" :title="userInfo?.nickname">
                {{ userInfo?.nickname || '已登录用户' }}
              </span>
              <span class="text-[11px] text-zinc-400 dark:text-zinc-500 leading-tight">
                已登录 · 参与文章讨论
              </span>
            </div>
          </div>
          <span class="hidden sm:inline-flex items-center gap-1 text-[11px] text-zinc-400 dark:text-zinc-500 flex-shrink-0 select-none">
            <kbd class="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-[10px]">Ctrl</kbd>
            <span>+</span>
            <kbd class="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-[10px]">Enter</kbd>
            <span>发送</span>
          </span>
        </div>

        <div class="relative">
          <textarea ref="mainTextareaRef"
                    v-model="commentContent"
                    rows="3"
                    :maxlength="MAX_COMMENT_LENGTH"
                    @keydown.ctrl.enter.prevent="submitComment"
                    @keydown.meta.enter.prevent="submitComment"
                    placeholder="写下你的想法..."
                    class="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 pb-6 text-sm focus:outline-none focus:border-cyan-500 text-zinc-900 dark:text-zinc-100 resize-y"></textarea>
          <span class="absolute right-3 bottom-2 text-[10px] font-mono"
                :class="commentContent.length >= MAX_COMMENT_LENGTH ? 'text-rose-500 font-bold' : 'text-zinc-400'">
            {{ commentContent.length }} / {{ MAX_COMMENT_LENGTH }}
          </span>
        </div>

        <div class="flex justify-between items-center relative">
          <div class="relative" @click.stop>
            <button @click="showMainEmoji = !showMainEmoji; activeReplyEmojiId = null"
                    title="插入表情"
                    aria-label="插入表情"
                    class="px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[11px] font-bold hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors bg-white dark:bg-zinc-900 cursor-pointer">
              😊
            </button>
            <div v-if="showMainEmoji"
                 class="absolute bottom-10 left-0 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-2xl shadow-xl z-30 w-64 animate-fade-in select-none">
              <div class="flex gap-1.5 border-b border-zinc-100 dark:border-zinc-900 pb-1.5 mb-1.5 overflow-x-auto text-[11px] font-bold text-zinc-400">
                <span v-for="(emojis, catName) in emojiCategories" :key="catName"
                      @click="currentTab = catName"
                      class="cursor-pointer px-1.5 py-0.5 rounded transition-colors"
                      :class="currentTab === catName ? 'text-cyan-500 bg-cyan-500/10' : 'hover:text-zinc-600 dark:hover:text-zinc-200'">
                  {{ catName }}
                </span>
              </div>
              <div class="grid grid-cols-7 gap-1 text-center text-base max-h-36 overflow-y-auto pr-1">
                <span v-for="emoji in emojiCategories[currentTab]" :key="emoji"
                      @click="appendMainEmoji(emoji)"
                      class="cursor-pointer hover:scale-125 transition-transform p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900">
                  {{ emoji }}
                </span>
              </div>
            </div>
          </div>

          <button @click="submitComment" :disabled="isSubmittingComment || !commentContent.trim()"
                  class="px-4 py-2 bg-zinc-900 dark:bg-cyan-500 text-white dark:text-black text-xs rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer">
            {{ isSubmittingComment ? '发送中...' : '发送评论' }}
          </button>
        </div>
      </div>
    </div>

    <div class="space-y-4">
      <template v-if="isInitialLoading">
        <div v-for="n in 2" :key="n"
             class="p-5 bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-zinc-900 rounded-3xl animate-pulse flex gap-3">
          <div class="w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 flex-shrink-0"></div>
          <div class="flex-1 space-y-2.5">
            <div class="flex justify-between">
              <div class="h-3.5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
              <div class="h-3 w-16 bg-zinc-200/70 dark:bg-zinc-800/70 rounded"></div>
            </div>
            <div class="h-3.5 w-full bg-zinc-200/80 dark:bg-zinc-800/80 rounded"></div>
            <div class="h-3.5 w-2/3 bg-zinc-200/80 dark:bg-zinc-800/80 rounded"></div>
          </div>
        </div>
      </template>

      <div v-for="comment in comments" :key="comment.id"
           class="p-5 bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-zinc-900 rounded-3xl space-y-3">
        <div class="flex gap-3">
          <div
              class="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-base border border-zinc-200 dark:border-zinc-800 flex-shrink-0 overflow-hidden">
            <img v-if="canShowAvatar(comment.avatar)"
                 :src="getAbsoluteUrl(comment.avatar)"
                 @error="markAvatarBroken(comment.avatar)"
                 class="w-full h-full object-cover"
                 alt="用户头像"/>
            <span v-else class="text-xs">{{ (!isImageAvatar(comment.avatar) && comment.avatar) || '🛸' }}</span>
          </div>
          <div class="flex-1 space-y-1.5 min-w-0">
            <div class="flex items-center justify-between gap-2 min-w-0">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-xs font-bold text-zinc-900 dark:text-zinc-200 truncate max-w-[110px] sm:max-w-[180px]" :title="comment.nickname">
                  {{ comment.nickname }}
                </span>
                <span v-if="isAuthor(comment)"
                      class="px-1.5 py-0.5 rounded-md bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 text-[10px] font-bold flex-shrink-0">
                  作者
                </span>
              </div>
              <span class="text-[10px] font-mono text-zinc-400 flex-shrink-0">{{ comment.time }}</span>
            </div>

            <p class="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap break-words">{{ comment.content }}</p>

            <div class="pt-0.5 flex items-center justify-end gap-2">
              <button @click="showReplyForm(comment.id, comment.nickname, 'root')"
                      class="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                      :class="(activeReplyCommentId === comment.id && replyTargetUser === comment.nickname && activeReplyId === 'root')
                        ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-cyan-500 hover:bg-cyan-500/10'">
                <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/>
                </svg>
                <span>{{ (activeReplyCommentId === comment.id && replyTargetUser === comment.nickname && activeReplyId === 'root') ? '取消回复' : '回复' }}</span>
              </button>
            </div>
          </div>
        </div>

        <div v-if="activeReplyCommentId === comment.id"
             class="mt-3 ml-4 sm:ml-12 p-3.5 sm:p-4 bg-zinc-50 dark:bg-zinc-900/60 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-2.5 animate-fade-in">
          <div class="text-[11px] text-cyan-600 dark:text-cyan-400">
            回复 <span class="font-bold">@{{ replyTargetUser }}</span>
          </div>
          <div class="relative">
            <textarea :ref="(el) => setReplyTextareaRef(el, comment.id)"
                      v-model="replyContent"
                      rows="2"
                      :maxlength="MAX_COMMENT_LENGTH"
                      :placeholder="`回复 @${replyTargetUser}...（Ctrl + Enter 发送）`"
                      @keydown.ctrl.enter.prevent="submitReply(comment.id, activeReplyId !== 'root' ? comment.replies.find(r => (r.id === activeReplyId || r.content === activeReplyId)) : undefined)"
                      @keydown.meta.enter.prevent="submitReply(comment.id, activeReplyId !== 'root' ? comment.replies.find(r => (r.id === activeReplyId || r.content === activeReplyId)) : undefined)"
                      class="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3 py-2 pb-5 text-xs focus:outline-none focus:border-cyan-500 text-zinc-900 dark:text-zinc-100 resize-y"></textarea>
            <span class="absolute right-2.5 bottom-1.5 text-[10px] font-mono"
                  :class="replyContent.length >= MAX_COMMENT_LENGTH ? 'text-rose-500 font-bold' : 'text-zinc-400'">
              {{ replyContent.length }} / {{ MAX_COMMENT_LENGTH }}
            </span>
          </div>

          <div class="flex justify-between items-center relative">
            <div class="relative" @click.stop>
              <button @click="toggleReplyEmoji(comment.id)"
                      title="插入表情"
                      aria-label="插入表情"
                      class="px-2 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 text-[10px] font-bold hover:text-cyan-500 transition-colors bg-white dark:bg-zinc-950 cursor-pointer">
                😊
              </button>
              <div v-if="activeReplyEmojiId === comment.id"
                   class="absolute bottom-9 left-0 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-2xl shadow-xl z-30 w-60 animate-fade-in select-none">
                <div class="flex gap-1.5 border-b border-zinc-100 dark:border-zinc-900 pb-1.5 mb-1.5 overflow-x-auto text-[10px] font-bold text-zinc-400">
                  <span v-for="(emojis, catName) in emojiCategories" :key="catName"
                        @click="currentTab = catName"
                        class="cursor-pointer px-1.5 py-0.5 rounded transition-colors"
                        :class="currentTab === catName ? 'text-cyan-500 bg-cyan-500/10' : 'hover:text-zinc-600 dark:hover:text-zinc-200'">
                    {{ catName }}
                  </span>
                </div>
                <div class="grid grid-cols-7 gap-1 text-center text-base max-h-32 overflow-y-auto pr-1">
                  <span v-for="emoji in emojiCategories[currentTab]" :key="emoji"
                        @click="appendReplyEmoji(emoji, comment.id)"
                        class="cursor-pointer hover:scale-125 transition-transform p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900">
                    {{ emoji }}
                  </span>
                </div>
              </div>
            </div>

            <button
                @click="submitReply(comment.id, activeReplyId !== 'root' ? comment.replies.find(r => (r.id === activeReplyId || r.content === activeReplyId)) : undefined)"
                :disabled="isSubmittingReply || !replyContent.trim()"
                class="px-3.5 py-1.5 bg-zinc-900 dark:bg-cyan-500 text-white dark:text-black text-[11px] rounded-lg font-bold disabled:opacity-50 cursor-pointer">
              {{ isSubmittingReply ? '发送中...' : '发送回复' }}
            </button>
          </div>
        </div>

        <div v-if="comment.replyTotal > 0 && !comment.repliesExpanded" class="ml-4 sm:ml-12 pt-1">
          <button
              @click="toggleReplies(comment)"
              :disabled="comment.replyLoading"
              class="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/10 px-2.5 py-1 rounded-lg bg-cyan-500/5 border border-cyan-500/15 cursor-pointer disabled:opacity-50 transition-colors">
            {{ comment.replyLoading ? '正在展开回复...' : `↳ 展开 ${comment.replyTotal} 条回复` }}
          </button>
        </div>

        <div v-if="comment.repliesExpanded && comment.replies.length > 0"
             class="ml-4 sm:ml-12 pt-2 space-y-3 border-l-2 border-zinc-100 dark:border-zinc-900/80 pl-3 sm:pl-4">
          <div v-for="reply in comment.replies" :key="reply.id"
               :class="{ 'opacity-50 pointer-events-none': comment.replyLoading }"
               class="flex gap-2 text-xs transition-opacity">
            <div
                class="w-7 h-7 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 text-xs flex-shrink-0 overflow-hidden">
              <img v-if="canShowAvatar(reply.avatar)"
                   :src="getAbsoluteUrl(reply.avatar)"
                   @error="markAvatarBroken(reply.avatar)"
                   class="w-full h-full object-cover"
                   alt="回复者头像"/>
              <span v-else class="text-[10px]">{{ (!isImageAvatar(reply.avatar) && reply.avatar) || '🛸' }}</span>
            </div>

            <div
                class="flex-1 space-y-1 bg-zinc-50/70 dark:bg-zinc-900/40 p-2.5 rounded-2xl border border-zinc-100 dark:border-zinc-900 min-w-0">
              <div class="flex items-center justify-between gap-2 min-w-0">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="font-bold text-zinc-800 dark:text-zinc-200 truncate max-w-[90px] sm:max-w-[150px]" :title="reply.nickname">
                    {{ reply.nickname }}
                  </span>
                  <span v-if="isAuthor(reply)"
                        class="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 text-[9px] font-bold flex-shrink-0">
                    作者
                  </span>
                </div>
                <span class="text-[10px] font-mono text-zinc-400 flex-shrink-0">{{ reply.time }}</span>
              </div>

              <p class="text-zinc-600 dark:text-zinc-300 leading-relaxed text-xs whitespace-pre-wrap break-words">
                <span v-if="splitReplyContent(reply.content).mention"
                      class="text-cyan-600 dark:text-cyan-400 font-semibold mr-1">{{ splitReplyContent(reply.content).mention }}</span>
                <span>{{ splitReplyContent(reply.content).body }}</span>
              </p>

              <div class="pt-0.5 flex justify-end">
                <button @click="showReplyForm(comment.id, reply.nickname, reply.id || reply.content)"
                        class="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md transition-colors cursor-pointer"
                        :class="(activeReplyCommentId === comment.id && (activeReplyId === reply.id || activeReplyId === reply.content))
                          ? 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200'
                          : 'text-zinc-500 dark:text-zinc-400 hover:text-cyan-500 hover:bg-cyan-500/10'">
                  <span>{{ (activeReplyCommentId === comment.id && (activeReplyId === reply.id || activeReplyId === reply.content)) ? '取消' : '回复' }}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1 select-none text-[10px]">
            <div v-if="Math.ceil(comment.replyTotal / comment.replyPageSize) > 1"
                 class="flex items-center space-x-2">
              <button :disabled="comment.replyPageNum === 1"
                      @click="handleReplyPageChange(comment, comment.replyPageNum - 1)"
                      class="px-2 py-0.5 border border-zinc-200 dark:border-zinc-800 rounded bg-white dark:bg-zinc-950 disabled:opacity-30 cursor-pointer">
                上一页
              </button>
              <span class="text-zinc-400 font-mono">
                {{ comment.replyPageNum }} / {{ Math.ceil(comment.replyTotal / comment.replyPageSize) }}
              </span>
              <button :disabled="comment.replyPageNum === Math.ceil(comment.replyTotal / comment.replyPageSize)"
                      @click="handleReplyPageChange(comment, comment.replyPageNum + 1)"
                      class="px-2 py-0.5 border border-zinc-200 dark:border-zinc-800 rounded bg-white dark:bg-zinc-950 disabled:opacity-30 cursor-pointer">
                下一页
              </button>
            </div>
            <button @click="toggleReplies(comment)"
                    class="ml-auto text-[11px] text-zinc-400 hover:text-cyan-500 transition-colors cursor-pointer">
              收起回复
            </button>
          </div>
        </div>
      </div>

      <div v-if="loadError && !isScrollLoading"
           class="py-8 px-4 text-center rounded-3xl border border-dashed border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/10 space-y-2.5">
        <p class="text-xs text-rose-500 dark:text-rose-400">评论加载失败，请检查网络后重试</p>
        <button @click="retryLoadComments"
                class="px-4 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:border-cyan-500/50 transition-colors cursor-pointer">
          重新加载
        </button>
      </div>

      <div
          v-else-if="!isScrollLoading && !hasMoreComments && comments.length === 0"
          class="py-10 px-4 text-center rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800/80 bg-white/50 dark:bg-zinc-950/30 text-xs text-zinc-400 dark:text-zinc-500">
        暂无评论，来发表第一条看法吧
      </div>

      <div ref="scrollSensorRef" class="w-full h-10 flex items-center justify-center text-xs text-zinc-500">
        <span v-if="isScrollLoading && comments.length > 0" class="animate-pulse text-cyan-500">正在加载更多评论...</span>
        <span v-else-if="!hasMoreComments && comments.length > 0 && !loadError" class="opacity-50">已加载全部评论</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { $apiFetch } from '~/composables/useApi.js'
import { useSysConfigState } from '~/composables/blogConfig.js'
import { useAssetUrl } from '~/composables/useAssetUrl.js'
import { isImageAvatar, openGlobalAuth, useIsLoginState, useUserInfoState } from '~/composables/userAuth.js'
import { showToast } from '~/composables/useTost.js'
import { allEmojis } from '~~/assets/emojis.js'

const props = defineProps({
  articleId: {
    type: [String, Number],
    required: true
  },
  authorNickname: {
    type: String,
    default: ''
  }
})

const MAX_COMMENT_LENGTH = 500

const sysConfig = useSysConfigState()
const { getAbsoluteUrl } = useAssetUrl()
const isLoggedIn = computed(() => useIsLoginState().value)
const userInfo = useUserInfoState()
const isAuditComment = computed(() => sysConfig.value.isAuditComment)

const mainTextareaRef = ref(null)
const replyTextareaRefs = {}
const setReplyTextareaRef = (el, commentId) => {
  if (el) {
    replyTextareaRefs[commentId] = el
  } else {
    delete replyTextareaRefs[commentId]
  }
}

const commentContent = ref('')
const isSubmittingComment = ref(false)

const emojiCategories = ref(allEmojis)
const currentTab = ref('😀')
const showMainEmoji = ref(false)
const activeReplyEmojiId = ref(null)

const activeReplyCommentId = ref(null)
const activeReplyId = ref(null)
const replyTargetUser = ref(null)
const replyContent = ref('')
const isSubmittingReply = ref(false)

const comments = ref([])
const totalCommentsCount = ref(0)
const rootPageNum = ref(1)
const rootPageSize = ref(6)
const hasMoreComments = ref(true)
const isScrollLoading = ref(false)
const loadError = ref(false)
const scrollSensorRef = ref(null)
const brokenAvatarMap = ref({})
let bottomObserver = null

const displayCommentCount = computed(() => Math.max(totalCommentsCount.value, comments.value.length))
const isInitialLoading = computed(() => isScrollLoading.value && comments.value.length === 0)

const canShowAvatar = (avatar) => {
  return Boolean(avatar && isImageAvatar(avatar) && !brokenAvatarMap.value[avatar])
}

const markAvatarBroken = (avatar) => {
  if (!avatar) return
  brokenAvatarMap.value = { ...brokenAvatarMap.value, [avatar]: true }
}

const isAuthor = (item) => {
  return Boolean(props.authorNickname && item?.nickname && item.nickname === props.authorNickname)
}

const splitReplyContent = (content) => {
  const raw = String(content || '')
  const match = raw.match(/^(@[^\s:：]+[:：]?)\s*([\s\S]*)$/)
  if (!match) return { mention: '', body: raw }
  return { mention: match[1], body: match[2] }
}

const closeAllEmojiPickers = () => {
  showMainEmoji.value = false
  activeReplyEmojiId.value = null
}

const insertTextAtCursor = (textareaEl, contentRef, text) => {
  const current = contentRef.value || ''
  if (textareaEl && typeof textareaEl.selectionStart === 'number') {
    const start = textareaEl.selectionStart
    const end = textareaEl.selectionEnd
    const nextValue = (current.slice(0, start) + text + current.slice(end)).slice(0, MAX_COMMENT_LENGTH)
    contentRef.value = nextValue
    nextTick(() => {
      const nextPos = Math.min(start + text.length, nextValue.length)
      textareaEl.focus()
      textareaEl.setSelectionRange(nextPos, nextPos)
    })
    return
  }
  contentRef.value = (current + text).slice(0, MAX_COMMENT_LENGTH)
}

const appendMainEmoji = (emoji) => {
  insertTextAtCursor(mainTextareaRef.value, commentContent, emoji)
}

const toggleReplyEmoji = (commentId) => {
  showMainEmoji.value = false
  activeReplyEmojiId.value = activeReplyEmojiId.value === commentId ? null : commentId
}

const appendReplyEmoji = (emoji, commentId) => {
  insertTextAtCursor(replyTextareaRefs[commentId], replyContent, emoji)
}

const loadNextRootComments = async () => {
  if (isScrollLoading.value || !hasMoreComments.value) return
  isScrollLoading.value = true
  loadError.value = false
  try {
    const res = await $apiFetch('/api/v1/public/comment/root-page', {
      method: 'GET',
      query: {
        articleId: props.articleId,
        current: rootPageNum.value,
        size: rootPageSize.value
      }
    })
    if (res && res.code === 200 && res.data) {
      const records = res.data.records || []
      if (typeof res.data.total === 'number') {
        totalCommentsCount.value = res.data.total
      }
      const processedRecords = records.map((comment) => ({
        ...comment,
        replies: [],
        replyPageNum: 1,
        replyPageSize: 5,
        replyTotal: comment.totalRepliesCount || 0,
        replyLoading: false,
        hasLoadedReplies: false,
        repliesExpanded: false
      }))

      if (processedRecords.length < rootPageSize.value) {
        hasMoreComments.value = false
      }

      comments.value.push(...processedRecords)
      rootPageNum.value++
    } else {
      loadError.value = true
    }
  } catch (err) {
    console.warn('评论列表加载失败:', err)
    loadError.value = true
  } finally {
    isScrollLoading.value = false
  }
}

const retryLoadComments = () => {
  loadError.value = false
  loadNextRootComments()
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
      comment.repliesExpanded = true
    } else {
      showToast(res?.message || '回复加载失败', 'error')
    }
  } catch (err) {
    console.warn('子回复拉取异常:', err)
    showToast('回复加载失败，请稍后重试', 'error')
  } finally {
    comment.replyLoading = false
  }
}

const toggleReplies = (comment) => {
  if (comment.repliesExpanded) {
    comment.repliesExpanded = false
    return
  }
  if (comment.hasLoadedReplies) {
    comment.repliesExpanded = true
    return
  }
  loadCommentReplies(comment)
}

const handleReplyPageChange = (comment, targetPage) => {
  comment.replyPageNum = targetPage
  loadCommentReplies(comment)
}

const setupScrollSensor = () => {
  nextTick(() => {
    const sensorEl = scrollSensorRef.value
    if (!sensorEl) return
    if (bottomObserver) bottomObserver.disconnect()
    bottomObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMoreComments.value && !isScrollLoading.value && !loadError.value) {
        loadNextRootComments()
      }
    }, { rootMargin: '100px' })
    bottomObserver.observe(sensorEl)
  })
}

const showReplyForm = (rootCommentId, targetUsername, replyId = null) => {
  if (!isLoggedIn.value) {
    openGlobalAuth(true)
    return
  }
  activeReplyEmojiId.value = null
  if (activeReplyCommentId.value === rootCommentId && replyTargetUser.value === targetUsername && activeReplyId.value === replyId) {
    activeReplyCommentId.value = null
    activeReplyId.value = null
    replyTargetUser.value = null
    replyContent.value = ''
  } else {
    activeReplyCommentId.value = rootCommentId
    activeReplyId.value = replyId
    replyTargetUser.value = targetUsername
    replyContent.value = ''
    nextTick(() => {
      replyTextareaRefs[rootCommentId]?.focus()
    })
  }
}

const submitComment = async () => {
  if (!isLoggedIn.value) {
    openGlobalAuth(true)
    return
  }
  if (!commentContent.value.trim() || isSubmittingComment.value) return
  isSubmittingComment.value = true
  try {
    const res = await $apiFetch('/api/v1/auth/comment/launch', {
      method: 'POST',
      body: { articleId: Number(props.articleId), parentId: 0, replyCommentId: 0, content: commentContent.value.trim() }
    })
    if (res && res.code === 200) {
      commentContent.value = ''
      closeAllEmojiPickers()
      if (isAuditComment.value === '0') {
        showToast('评论发送成功', 'success')
        comments.value = []
        rootPageNum.value = 1
        hasMoreComments.value = true
        loadError.value = false
        await loadNextRootComments()
      } else {
        showToast('评论已提交，等待管理员审核', 'warning')
      }
    } else {
      showToast(res?.message || '评论发送失败', 'error')
    }
  } catch (err) {
    console.warn('评论发送异常:', err)
    showToast('评论发送失败，请稍后重试', 'error')
  } finally {
    isSubmittingComment.value = false
  }
}

const submitReply = async (rootCommentId, targetRow) => {
  if (!replyContent.value.trim() || isSubmittingReply.value) return
  isSubmittingReply.value = true
  try {
    const prefix = replyTargetUser.value ? `@${replyTargetUser.value}: ` : ''
    const res = await $apiFetch('/api/v1/auth/comment/launch', {
      method: 'POST',
      body: {
        articleId: Number(props.articleId),
        parentId: rootCommentId,
        replyCommentId: targetRow ? targetRow.id : rootCommentId,
        content: prefix + replyContent.value.trim()
      }
    })
    if (res && res.code === 200) {
      replyContent.value = ''
      activeReplyCommentId.value = null
      activeReplyId.value = null
      replyTargetUser.value = null
      closeAllEmojiPickers()

      if (isAuditComment.value === '0') {
        showToast('回复成功', 'success')
        const comment = comments.value.find(c => c.id === rootCommentId)
        if (comment) {
          comment.replyTotal++
          comment.replyPageNum = 1
          await loadCommentReplies(comment)
        }
      } else {
        showToast('回复已提交，等待管理员审核', 'warning')
      }
    } else {
      showToast(res?.message || '回复失败', 'error')
    }
  } catch (e) {
    showToast('回复失败，请稍后重试', 'error')
  } finally {
    isSubmittingReply.value = false
  }
}

watch(() => props.articleId, (newId, oldId) => {
  if (!newId || newId === oldId) return
  comments.value = []
  totalCommentsCount.value = 0
  rootPageNum.value = 1
  hasMoreComments.value = true
  loadError.value = false
  activeReplyCommentId.value = null
  activeReplyId.value = null
  replyTargetUser.value = null
  replyContent.value = ''
  closeAllEmojiPickers()
  loadNextRootComments()
})

onMounted(() => {
  loadNextRootComments()
  setupScrollSensor()
  if (typeof document !== 'undefined') {
    document.addEventListener('click', closeAllEmojiPickers)
  }
})

onBeforeUnmount(() => {
  if (bottomObserver) bottomObserver.disconnect()
  if (typeof document !== 'undefined') {
    document.removeEventListener('click', closeAllEmojiPickers)
  }
})
</script>
