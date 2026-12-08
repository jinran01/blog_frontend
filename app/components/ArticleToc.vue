<template>
  <!-- 桌面端目录卡片 -->
  <div
      class="hidden lg:flex min-h-0 flex-col bg-white dark:bg-zinc-950 p-5 rounded-3xl border border-zinc-200 dark:border-zinc-900 shadow-md transition-all duration-300"
      :class="isDesktopTocCollapsed ? 'max-h-16' : 'max-h-[calc(100vh-28rem)]'">
    <div
        class="flex flex-shrink-0 items-center justify-between"
        :class="isDesktopTocCollapsed ? '' : 'border-b border-zinc-100 dark:border-zinc-900 pb-2'">
      <h4 class="text-xs tracking-widest text-zinc-400 uppercase">📖 文章目录</h4>
      <div class="flex items-center gap-2">
        <span class="text-[10px] font-bold text-cyan-500 bg-cyan-500/10 px-1.5 py-0.5 rounded">{{ scrollProgress }}%</span>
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
          v-if="hasContent"
          :editor-id="editorId"
          scroll-element="html"
          :scroll-element-offset-top="scrollOffset"
          :offset-top="activeOffset"
          class="custom-md-catalog"
          @click="syncCatalogActiveAfterClick"/>
      <div v-else class="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/30 px-4 py-6 text-center text-[11px] leading-relaxed text-zinc-400">
        目录正在同步
      </div>
    </div>
  </div>

  <!-- 移动端目录抽屉（Teleport 到 body 避免受父级层叠上下文影响） -->
  <Teleport to="body">
    <transition name="fade">
      <div v-if="mobileOpen" class="fixed inset-0 z-[90] lg:hidden">
        <div class="absolute inset-0 bg-zinc-950/55 backdrop-blur-sm" @click="mobileOpen = false"></div>
        <div class="absolute left-4 right-4 bottom-24 max-h-[58vh] overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl">
          <div class="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 px-4 py-3">
            <div class="text-xs font-black tracking-widest text-zinc-500 dark:text-zinc-400">文章目录</div>
            <button @click="mobileOpen = false"
                    class="rounded-xl border border-zinc-200 dark:border-zinc-800 px-2 py-1 text-[10px] font-bold text-zinc-400 hover:text-rose-500 cursor-pointer">
              关闭
            </button>
          </div>
          <div class="max-h-[46vh] overflow-y-auto p-4">
            <MdCatalog
                v-if="hasContent"
                :editor-id="editorId"
                scroll-element="html"
                :scroll-element-offset-top="scrollOffset"
                :offset-top="activeOffset"
                class="custom-md-catalog"
                @click="mobileOpen = false; syncCatalogActiveAfterClick()"/>
            <div v-else class="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/30 px-4 py-8 text-center text-xs text-zinc-400">
              目录正在同步
            </div>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { ref } from 'vue'
import { MdCatalog } from 'md-editor-v3'

defineProps({
  editorId: { type: String, default: 'ctrl-blog-preview' },
  hasContent: { type: Boolean, default: false },
  scrollProgress: { type: Number, default: 0 },
  scrollOffset: { type: Number, default: 104 },
  activeOffset: { type: Number, default: 168 }
})

const mobileOpen = defineModel('mobileOpen', { type: Boolean, default: false })
const isDesktopTocCollapsed = ref(false)

const syncCatalogActiveAfterClick = () => {
  if (typeof window === 'undefined') return
  window.setTimeout(() => {
    window.dispatchEvent(new Event('scroll'))
    document.documentElement.dispatchEvent(new Event('scroll'))
  }, 380)
}
</script>
