<template>
  <!-- 🎯 悬浮 Top 回顶按钮（带 Transition 动画） -->
  <Transition name="fade">
    <!-- 🎯 调整：将 bottom-8 修改为 bottom-24（也可以根据聊天框高度微调为 bottom-28 或 bottom-32） -->
    <div
        v-if="showBackToTop"
        class="fixed right-4 sm:right-6 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] sm:bottom-24 z-20 flex flex-col items-center"
    >
      <button
          @click="scrollToTop"
          class="w-10 h-10 rounded-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400 shadow-lg hover:shadow-purple-500/10 hover:border-purple-500 dark:hover:border-purple-400 flex items-center justify-center transition-all duration-300 group hover:scale-105 cursor-pointer"
          title="返回顶部"
      >
        <span class="text-xs font-bold transition-transform duration-300 group-hover:-translate-y-0.5">Top</span>
      </button>
    </div>
  </Transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const showBackToTop = ref(false)

// 丝滑回顶
const scrollToTop = () => {
  if (typeof window !== 'undefined') {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }
}

// 滚动监听
const handleScroll = () => {
  if (typeof window !== 'undefined') {
    showBackToTop.value = window.scrollY > 300
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('scroll', handleScroll, { passive: true })
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', handleScroll)
  }
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s cubic-bezier(0.16, 1, 0.3, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>