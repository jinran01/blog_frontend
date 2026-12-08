// 🚀 1. 声明唯一的全局响应式 Toast 核心状态
export const useToastState = () => useState('global_toast_network_state', () => ({
    show: false,
    message: '',
    type: 'success' // 支持 'success' | 'error' | 'warning' | 'info'
}))

let toastTimer = null

// 🚀 2. 封装一键开箱发射器（任意组件/页面直接调用此方法即可）
export const showToast = (message, type = 'success') => {
    if (!import.meta.client) return
    const toast = useToastState()

    if (toastTimer) {
        clearTimeout(toastTimer)
        toastTimer = null
    }

    // 注入新载波
    toast.value = {
        show: true,
        message: message,
        type: type
    }

    // 3秒后物理自动静默卸载
    toastTimer = setTimeout(() => {
        toast.value.show = false
        toastTimer = null
    }, 3000)
}