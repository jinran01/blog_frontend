<template>
  <Transition name="global-toast-fade">
    <div
        v-if="toast.show"
        @click="toast.show = false"
        role="status"
        aria-live="polite"
        class="global-toast-container bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border text-slate-800 dark:text-zinc-100 cursor-pointer transition-colors duration-300"
        :class="toastContainerClass"
    >
      <span class="toast-icon-badge" :class="toastIconClass" aria-hidden="true">
        <svg v-if="toast.type === 'success'" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        <svg v-else-if="toast.type === 'error'" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
        <svg v-else-if="toast.type === 'warning'" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v4m0 4h.01" />
        </svg>
        <svg v-else class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 16v-4m0-4h.01" />
        </svg>
      </span>

      <span class="toast-text">{{ toast.message }}</span>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from 'vue'
import { useToastState } from '../composables/useTost.js'

const toast = useToastState()

const toastContainerClass = computed(() => {
  switch (toast.value.type) {
    case 'error':
      return 'border-rose-200/90 dark:border-rose-500/40'
    case 'warning':
      return 'border-amber-200/90 dark:border-amber-500/40'
    case 'info':
      return 'border-sky-200/90 dark:border-sky-500/40'
    default:
      return 'border-emerald-200/90 dark:border-emerald-500/40'
  }
})

const toastIconClass = computed(() => {
  switch (toast.value.type) {
    case 'error':
      return 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
    case 'warning':
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
    case 'info':
      return 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
    default:
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
  }
})
</script>

<style scoped>
.global-toast-container {
  position: fixed !important;
  top: 1.5rem !important;
  left: 50% !important;
  transform: translateX(-50%) !important;
  z-index: 9999999 !important;

  display: flex !important;
  align-items: center !important;
  gap: 0.625rem !important;
  max-width: calc(100vw - 2rem) !important;

  padding: 0.65rem 1.1rem !important;
  border-radius: 0.875rem !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  line-height: 1.45 !important;
  box-shadow: 0 18px 38px -14px rgba(15, 23, 42, 0.28) !important;
}

.toast-icon-badge {
  width: 1.35rem;
  height: 1.35rem;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.toast-text {
  word-break: break-word;
}

.global-toast-fade-enter-active,
.global-toast-fade-leave-active {
  transition: all 0.3s cubic-bezier(0.18, 0.89, 0.32, 1.28) !important;
}

.global-toast-fade-enter-from,
.global-toast-fade-leave-to {
  opacity: 0 !important;
  transform: translate(-50%, -18px) !important;
}
</style>
