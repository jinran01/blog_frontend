<template>
  <div>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <GlobalAuthModal />
    <GlobalToast />
    <UserProfileModal />
    <ScrollToTop />
  </div>
</template>

<script setup>
import {  onMounted } from 'vue'
import { loadSystemConfig } from './composables/blogConfig.js'
onMounted(() => {
  loadSystemConfig()
})
</script>

<style>
/* 全局页面过渡微光动画 */
.page-enter-active, .page-leave-active {
  transition: all 0.3s ease;
}
.page-enter-from { opacity: 0; transform: translateY(8px); }
.page-leave-to { opacity: 0; transform: translateY(-8px); }

/* 提示框动画 */
.toast-fade-enter-active, .toast-fade-leave-active {
  transition: all 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}
.toast-fade-enter-from, .toast-fade-leave-to { opacity: 0; transform: translate(-50%, -20px); }
</style>