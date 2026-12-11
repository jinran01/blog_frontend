// import {localStorage} from ""localStorage
import Cookies from 'js-cookie'
import { $apiFetch } from '~/composables/useApi.js'
import { showToast } from '~/composables/useTost.js'

const createDefaultUserInfo = () => ({ username: '', nickname: '', avatar: '🛸', role: '' })

// 🚀 1. 独占的全局响应式显隐锁
export const useAuthModalState = () => useState('global_auth_modal_visible_state', () => false)

// 🚀 2. 独占的全局响应式视图锁（true为登录，false为注册）
export const useAuthViewState = () => useState('global_auth_view_mode_state', () => true)
export const useIsLoginState = () => useState('global_is_login_state', () => false)
export const useUserInfoState = () => useState('global_auth_user_info_data', createDefaultUserInfo)

// 🖼️ 统一判断头像值是否为图片地址（区分真实图片路径与 Emoji 字符）
export const isImageAvatar = (avatar) => {
    if (!avatar || typeof avatar !== 'string') return false
    const trimmed = avatar.trim()
    return /^https?:\/\//i.test(trimmed)
        || trimmed.startsWith('/')
        || trimmed.includes('/')
        || /\.(png|jpe?g|gif|webp|svg|avif)(\?.*)?$/i.test(trimmed)
}

// 🛡️ 判断当前用户是否拥有后台控制台访问权限（普通用户默认隐藏）
export const hasAdminAccess = (user) => {
    if (!user || typeof user !== 'object') return false
    if (user.isAdmin === true) return true
    const roleList = [
        ...(Array.isArray(user.roles) ? user.roles : []),
        ...(Array.isArray(user.roleCodes) ? user.roleCodes : []),
        ...(Array.isArray(user.roleName) ? user.roleName : []),
        user.role,
        user.roleCode
    ]
        .filter(Boolean)
        .map((r) => String(r).trim().toLowerCase())
    return roleList.some((r) => r === 'admin' || r === 'super_admin' || r === 'role_admin' || r.includes('管理员'))
}

const AUTH_REDIRECT_STORAGE_KEY = 'blog_auth_redirect'

const isSafeAuthRedirect = (path) => {
    return typeof path === 'string'
        && path.startsWith('/')
        && !path.startsWith('//')
        && !path.startsWith('/auth/callback')
        && !path.startsWith('/auth/qq-callback')
}

export const saveAuthRedirect = (path) => {
    if (!import.meta.client) return
    const target = path || `${window.location.pathname}${window.location.search}${window.location.hash}`
    if (isSafeAuthRedirect(target)) {
        localStorage.setItem(AUTH_REDIRECT_STORAGE_KEY, target)
    }
}

export const consumeAuthRedirect = (fallback = '/') => {
    if (!import.meta.client) return fallback
    const target = localStorage.getItem(AUTH_REDIRECT_STORAGE_KEY)
    localStorage.removeItem(AUTH_REDIRECT_STORAGE_KEY)
    return isSafeAuthRedirect(target) ? target : fallback
}

// 🌟 核心新增：客户端主动复水探测中枢
// 这个方法负责安全地去浏览器缓存里扒出令牌与用户信息，并同步全局状态！
export const syncAuthWithStorage = () => {
    if (import.meta.client) {
        const token = localStorage.getItem('blog_token')
        const rawUser = localStorage.getItem('blog_userInfo')
        Cookies.remove("Authorization")
        if (token && rawUser) {
            try {
                const parsedUser = JSON.parse(rawUser)
                if (parsedUser && typeof parsedUser === 'object') {
                    useUserInfoState().value = parsedUser
                    useIsLoginState().value = true
                    return
                }
            } catch (err) {
                console.warn('🚨 本地用户信息缓存损坏，已自动清理:', err?.message || err)
            }
            localStorage.removeItem('blog_token')
            localStorage.removeItem('blog_userInfo')
        }
        useUserInfoState().value = createDefaultUserInfo()
        useIsLoginState().value = false
    }
}

// 🔒 统一登出：先通知后端销毁会话，再清理本地凭证与全局状态
export const logoutUser = async (toastMsg = '已安全退出登录。') => {
    try {
        if (import.meta.client && localStorage.getItem('blog_token')) {
            await $apiFetch('/api/v1/sys/logout', {
                method: 'POST',
                skipAuthRedirect: true
            })
        }
    } catch (err) {
        console.warn('🚨 后端登出接口调用异常，继续执行本地凭证清理:', err?.message || err)
    } finally {
        if (import.meta.client) {
            localStorage.removeItem('blog_token')
            localStorage.removeItem('blog_userInfo')
            Cookies.remove("Authorization")
        }
        useIsLoginState().value = false
        useUserInfoState().value = createDefaultUserInfo()
        if (toastMsg) {
            showToast(toastMsg, 'success')
        }
    }
}
// 🚀 3. 全网唯一的原子级一键唤醒发射器
export const openGlobalAuth = (toLogin = true) => {
    // 强行锁定并修改全局状态值
    useAuthModalState().value = true
    useAuthViewState().value = toLogin
}

// 🚀 建立全网唯一的无刷新数据复水回调容器
const refreshCallbacks = new Set()

// 🟢 提供给首页或后代页面注册自己刷新逻辑的钩子（仅客户端注册，避免 SSR 模块级单例跨请求污染）
export const onGlobalLoginSuccess = (callback) => {
    if (!import.meta.client) return
    if (typeof callback === 'function') {
        refreshCallbacks.add(callback)
        // 🛡️ 组件卸载时自动移除，防止多页面切换产生内存泄漏
        onBeforeUnmount(() => {
            refreshCallbacks.delete(callback)
        })
    }
}

// 🛰️ 提供给登录弹窗成功登录时，一键轰击执行所有注册的代码
export const emitLoginSuccessRefresh = () => {
    if (!import.meta.client) return
    refreshCallbacks.forEach(cb => {
        try { cb() } catch (e) { console.error("🚨 刷新流挂起:", e.message) }
    })
}

// ================== 👤 个人资料弹窗控制网关 ==================
// 1. 独占的个人资料弹窗显隐锁
export const useProfileModalState = () => useState('global_profile_modal_visible_state', () => false)

// 2. 一键唤醒个人资料主控舱
export const openUserProfileModal = () => {
    useProfileModalState().value = true
}
