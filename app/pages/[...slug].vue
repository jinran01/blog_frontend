<template>
  <div class="w-full min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between font-mono select-none relative overflow-hidden">

    <div class="absolute inset-0 z-0 pointer-events-none opacity-25">
      <div class="absolute inset-0 grid-layer"></div>
      <div class="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[120px] animate-pulse"></div>
      <div class="absolute bottom-1/3 right-1/4 w-[400px] h-[400px] rounded-full bg-purple-500/10 blur-[100px] animate-pulse" style="animation-delay: -3s;"></div>
    </div>

<!--    <header class="relative z-10 max-w-7xl mx-auto px-6 w-full h-20 flex items-center justify-between border-b border-zinc-900/60 backdrop-blur-sm">-->
<!--      <div class="flex items-center space-x-3">-->
<!--        <div class="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white font-black text-xs shadow-md shadow-blue-500/10">-->
<!--          X-->
<!--        </div>-->
<!--        <span class="text-xs font-bold tracking-[0.2em] uppercase text-zinc-400">-->
<!--          Fiee's Blog // Router Sentinel-->
<!--        </span>-->
<!--      </div>-->
<!--      <div class="flex items-center space-x-2 text-[10px] bg-zinc-900/80 px-3 py-1 rounded-full border border-zinc-800">-->
<!--        <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>-->
<!--        <span class="text-rose-500 font-bold tracking-widest uppercase">SIGNAL_LOST_404</span>-->
<!--      </div>-->
<!--    </header>-->

    <main class="relative z-10 flex-1 max-w-3xl mx-auto px-6 flex flex-col justify-center items-center text-center space-y-8">

      <div class="relative group select-all">
        <h1 class="text-7xl sm:text-9xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-zinc-800 via-zinc-400 to-zinc-900 opacity-20 filter blur-[1px] absolute translate-y-2">
          404
        </h1>
        <h1 class="text-7xl sm:text-9xl font-black tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-cyan-300 to-purple-500 drop-shadow-[0_4px_20px_rgba(59,130,246,0.3)] animate-pulse">
          404
        </h1>
      </div>

      <div class="space-y-2">
        <h3 class="text-sm font-bold tracking-[0.15em] uppercase text-zinc-200">
          🚨 目标路由节点不存在或已被物理抹除
        </h3>
        <p class="text-xs text-zinc-500 max-w-md mx-auto font-sans leading-relaxed">
          您所访问的 URL 不存在或者已被禁止访问。
        </p>
      </div>

      <div class="w-full max-w-md bg-zinc-950/80 border border-zinc-900 rounded-xl p-4 text-left space-y-1 text-[11px] font-mono text-zinc-500 shadow-inner">
        <p><span class="text-rose-500">[ERROR]</span> HTTP_STATUS_CODE: 404 Not Found</p>
        <p><span class="text-zinc-600">[TRACE]</span> Request path parsing failed...</p>
        <p><span class="text-purple-400">[ROUTE]</span> Slug resolving matched placeholder fallback</p>
        <p class="text-blue-400 animate-pulse"><span class="text-zinc-600">[READY]</span> Redirect beacon emitter online // awaiting_action</p>
      </div>

      <div class="pt-2 flex gap-4">
        <button
            @click="navigateTo('/')"
            class="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-500/10 transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center space-x-1.5"
        >
          <span>🏠 返回前台控制大厅</span>
        </button>

        <button
            @click="goBackHistory"
            class="px-5 py-2.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white text-xs font-bold rounded-xl transition-colors active:scale-95 cursor-pointer"
        >
          [ ← 撤回上一级目录 ]
        </button>
      </div>

    </main>

    <footer class="relative z-10 max-w-7xl mx-auto px-6 w-full h-16 flex items-center justify-center border-t border-zinc-900/40 text-[11px] text-zinc-600 font-mono">
      <span>© 2026 www.aifiee.cn. All rights reserved.</span>
    </footer>
  </div>
</template>

<script setup>
// 服务端明确返回 HTTP 404 状态码，避免 Soft 404 影响搜索引擎收录
const event = useRequestEvent()
if (event) {
  setResponseStatus(event, 404, 'Not Found')
}

useSeoMeta({
  title: "404 - 页面不存在 - Fiee's Blog",
  robots: 'noindex, nofollow'
})

// 在 Nuxt 4 中，内置方法如 navigateTo、useRouter 均已全局自动按需注入，直接调用即可
const goBackHistory = () => {
  if (typeof window !== 'undefined') {
    // 撤回上一级浏览历史信道
    window.history.back()
  }
}
</script>

<style scoped>
.grid-layer {
  background-image: linear-gradient(rgba(59, 130, 246, 0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.015) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(circle at center, black 40%, transparent 95%);
}
</style>