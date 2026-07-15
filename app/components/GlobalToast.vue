<template>
  <Transition name="global-toast-fade">
    <div
        v-if="toast.show"
        class="global-toast-container bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-100 transition-colors duration-300"
        :class="[`toast-type-${toast.type}`]"
    >
      <span class="toast-icon">
        <template v-if="toast.type === 'success'">🎉</template>
        <template v-else-if="toast.type === 'error'">🚨</template>
        <template v-else-if="toast.type === 'warning'">⚠️</template>
        <template v-else></template>
      </span>

      <span class="toast-text">{{ toast.message }}</span>
    </div>
  </Transition>
</template>

<script setup>
import { useToastState } from '../composables/useTost.js'

// 精准绑定全局唯一的响应式指针
const toast = useToastState()
</script>

<style scoped>
.global-toast-container {
  position: fixed !important;
  top: 1.5rem !important;
  left: 50% !important;
  transform: translateX(-50%) !important;
  z-index: 9999999 !important; /* 物理极限最高权重，绝对踩在任何弹窗和 Header 之上 */

  display: flex !important;
  align-items: center !important;
  gap: 0.6rem !important;

  padding: 0.75rem 1.25rem !important;
  border-radius: 0.75rem !important;
  font-family: monospace !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  letter-spacing: 0.05em !important;
  box-shadow: 0 20px 40px -15px rgba(15, 23, 42, 0.3) !important;

  /* 🎯 调整二：删除了写死的 #ffffff / #cbd5e1 / #0f172a 原生属性，全量释放给模板层的 Tailwind 代理 */
}

.toast-text {
  white-space: nowrap !important;
}

/* 根据不同状态微调前置指示颜色或边框 */
.toast-type-error {
  border-color: #f43f5e !important;
}
.toast-type-warning {
  border-color: #eab308 !important;
}

/* 🌟 丝滑无重载的过渡变档动画 */
.global-toast-fade-enter-active,
.global-toast-fade-leave-active {
  transition: all 0.35s cubic-bezier(0.18, 0.89, 0.32, 1.28) !important;
}

.global-toast-fade-enter-from,
.global-toast-fade-leave-to {
  opacity: 0 !important;
  transform: translate(-50%, -20px) !important; /* 从上方轻微平滑弹入 */
}
</style>