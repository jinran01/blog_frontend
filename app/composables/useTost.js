// 🚀 1. 声明唯一的全局响应式 Toast 核心状态
export const useToastState = () => useState('global_toast_network_state', () => ({
    show: false,
    message: '',
    type: 'success' // 支持 'success' | 'error' | 'warning' | 'info'
}))

let toastTimer = null
const VALID_TOAST_TYPES = new Set(['success', 'error', 'warning', 'info'])

// 剥离消息开头的重复 Emoji/符号前缀，由 GlobalToast 统一渲染状态图标
const stripLeadingEmoji = (raw) => {
    const text = String(raw ?? '').trim()
    return text.replace(/^[\p{Extended_Pictographic}\u2600-\u27BF\uFE0F\u200D\s]+/u, '').trim()
}

// 🚀 2. 封装一键开箱发射器（任意组件/页面直接调用此方法即可）
export const showToast = (message, type = 'success') => {
    if (!import.meta.client) return
    const toast = useToastState()
    const normalizedType = VALID_TOAST_TYPES.has(type) ? type : 'info'

    if (toastTimer) {
        clearTimeout(toastTimer)
        toastTimer = null
    }

    // 注入新载波
    toast.value = {
        show: true,
        message: stripLeadingEmoji(message) || String(message ?? '').trim(),
        type: normalizedType
    }

    // 3秒后物理自动静默卸载
    toastTimer = setTimeout(() => {
        toast.value.show = false
        toastTimer = null
    }, 3000)
}