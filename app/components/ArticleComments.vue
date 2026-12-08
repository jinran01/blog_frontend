<template>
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
          <div
              class="w-7 h-7 rounded-full overflow-hidden border border-cyan-500/30 bg-zinc-950 flex-shrink-0 flex items-center justify-center">
            <img v-if="isImageAvatar(userInfo?.avatar)" :src="getAbsoluteUrl(userInfo.avatar)"
                 class="w-full h-full object-cover"/>
            <span v-else class="text-[10px]">🛸</span>
          </div>
          <span class="font-bold text-xs truncate flex-1 min-w-0 break-all" :title="userInfo?.nickname">
            {{ userInfo?.nickname }}
          </span>
        </div>
        <div>
          <textarea v-model="commentContent" rows="3"
                    placeholder="在此输入您的独到见解..."
                    class="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-cyan-500 text-zinc-900 dark:text-zinc-100"></textarea>
        </div>

        <div class="flex justify-between items-center relative">
          <div class="relative">
            <button @click="showMainEmoji = !showMainEmoji"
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

          <button @click="submitComment" :disabled="isSubmittingComment"
                  class="px-4 py-2 bg-zinc-900 dark:bg-cyan-500 text-white dark:text-black text-xs rounded-xl font-bold transition-all disabled:opacity-50 cursor-pointer">
            {{ isSubmittingComment ? '发送中...' : '发送评论' }}
          </button>
        </div>
      </div>
    </div>

    <div class="space-y-4">
      <div v-for="comment in comments" :key="comment.id"
           class="p-5 bg-white dark:bg-zinc-950/40 border border-zinc-200 dark:border-zinc-900 rounded-3xl space-y-3">
        <div class="flex gap-3">
          <div
              class="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-base border border-zinc-200 dark:border-zinc-800 flex-shrink-0 overflow-hidden">
            <img v-if="isImageAvatar(comment.avatar)" :src="getAbsoluteUrl(comment.avatar)"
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
          <div class="text-[11px] text-cyan-500">回复：<span class="font-bold">@{{ replyTargetUser }}</span></div>
          <textarea v-model="replyContent" rows="2" :placeholder="`回复 @${replyTargetUser}...`"
                    class="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-cyan-500 text-zinc-900 dark:text-zinc-100"></textarea>

          <div class="flex justify-between items-center relative">
            <div class="relative">
              <button @click="toggleReplyEmoji(comment.id)"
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
              <img v-if="isImageAvatar(reply.avatar)" :src="getAbsoluteUrl(reply.avatar)"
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
              上一页
            </button>
            <span class="text-zinc-400">页码 {{
                comment.replyPageNum
              }} / {{ Math.ceil(comment.replyTotal / comment.replyPageSize) }}</span>
            <button :disabled="comment.replyPageNum === Math.ceil(comment.replyTotal / comment.replyPageSize)"
                    @click="handleReplyPageChange(comment, comment.replyPageNum + 1)"
                    class="px-2 py-0.5 border border-zinc-200 dark:border-zinc-800 rounded bg-white dark:bg-zinc-950 disabled:opacity-30 cursor-pointer">
              下一页
            </button>
          </div>
        </div>
      </div>

      <div ref="scrollSensorRef" class="w-full h-10 flex items-center justify-center text-xs text-zinc-500">
        <span v-if="isScrollLoading" class="animate-pulse text-cyan-400">⚡加载中...</span>
        <span v-else-if="!hasMoreComments" class="opacity-40">🏁 [ 评论区加载完成 ]</span>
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
  }
})

const sysConfig = useSysConfigState()
const { getAbsoluteUrl } = useAssetUrl()
const isLoggedIn = computed(() => useIsLoginState().value)
const userInfo = useUserInfoState()
const isAuditComment = computed(() => sysConfig.value.isAuditComment)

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
const rootPageNum = ref(1)
const rootPageSize = ref(6)
const hasMoreComments = ref(true)
const isScrollLoading = ref(false)
const scrollSensorRef = ref(null)
let bottomObserver = null

const appendMainEmoji = (emoji) => {
  commentContent.value += emoji
  showMainEmoji.value = false
}

const toggleReplyEmoji = (commentId) => {
  activeReplyEmojiId.value = activeReplyEmojiId.value === commentId ? null : commentId
}

const appendReplyEmoji = (emoji) => {
  replyContent.value += emoji
  activeReplyEmojiId.value = null
}

const loadNextRootComments = async () => {
  if (isScrollLoading.value || !hasMoreComments.value) return
  isScrollLoading.value = true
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

const setupScrollSensor = () => {
  nextTick(() => {
    const sensorEl = scrollSensorRef.value
    if (!sensorEl) return
    bottomObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMoreComments.value && !isScrollLoading.value) {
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
  }
}

const submitComment = async () => {
  if (!isLoggedIn.value) {
    openGlobalAuth(true)
    return
  }
  if (!commentContent.value.trim()) return
  isSubmittingComment.value = true
  try {
    const res = await $apiFetch('/api/v1/auth/comment/launch', {
      method: 'POST',
      body: { articleId: Number(props.articleId), parentId: 0, replyCommentId: 0, content: commentContent.value.trim() }
    })
    if (res && res.code === 200) {
      commentContent.value = ''
      if (isAuditComment.value === '0') {
        showToast('🚀 主评论发射成功！已通过安全审计。')
      } else {
        showToast('待管理员审核通过', 'warning')
      }
      comments.value = []
      rootPageNum.value = 1
      hasMoreComments.value = true
      await loadNextRootComments()
    } else {
      showToast(res?.message || '评论发送失败', 'error')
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

watch(() => props.articleId, (newId, oldId) => {
  if (!newId || newId === oldId) return
  comments.value = []
  rootPageNum.value = 1
  hasMoreComments.value = true
  activeReplyCommentId.value = null
  activeReplyId.value = null
  replyTargetUser.value = null
  replyContent.value = ''
  loadNextRootComments()
})

onMounted(() => {
  loadNextRootComments()
  setupScrollSensor()
})

onBeforeUnmount(() => {
  if (bottomObserver) bottomObserver.disconnect()
})
</script>
