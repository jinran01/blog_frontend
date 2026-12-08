import { useRuntimeConfig, useState } from '#app'
import {openGlobalAuth, useIsLoginState} from "~/composables/userAuth.js";

/**
 * 🎯 1. 声明并共享全局响应式的 API 根路径状态
 */
export const useApiBase = () => {
    const config = useRuntimeConfig()
    const apiBase = useState('api_base', () => config.public.apiBase || '')


    // 仅在开发环境的客户端挂载时，允许本地调试覆盖 API 地址；生产禁止覆盖
    if (import.meta.dev && import.meta.client) {
        const saved = localStorage.getItem('api_base')
        if (saved) {
            apiBase.value = saved
        }
    }
    return apiBase
}

/**
 * 🎯 2. 声明全局共享的 API 调试日志流
 */
export const useApiLogs = () => {
    return useState('api_logs', () => [])
}

/**
 * 🎯 3. 辅助函数：统一日志格式化工具 (内部使用)
 */
const logToHUD = (url, status, startTime, error = null) => {
    if (!import.meta.client) return
    const apiLogs = useApiLogs()
    const latency = startTime ? `${Date.now() - startTime}ms` : '0ms'

    apiLogs.value.unshift({
        endpoint: url,
        status: status || 'ERR',
        latency,
        time: new Date().toLocaleTimeString(),
        error: error?.message || error
    })

    if (apiLogs.value.length > 15) {
        apiLogs.value.pop()
    }
}

/**
 * 🎯 4. 核心 A：专用于【页面初始化/数据展示】的组合式请求 (GET 专用)
 * - 底座采用 useFetch，完美支持 SSR
 */
export const useApiFetch = (url, options = {}) => {
    const apiBase = useApiBase()
    let startTime = 0

    return useFetch(url, {
        // 🟢 修复：通过 computed/函数 方式传递 baseURL，防止 SSR 阶段对象解析死锁
        baseURL: () => apiBase.value,
        ...options,

        onRequest({ options }) {
            startTime = Date.now()
            if (import.meta.client) {
                const token = localStorage.getItem('blog_token')
                if (token) {
                    const headers = new Headers(options.headers || {})
                    headers.set('Authorization', token)
                    options.headers = headers
                }
            }
        },

        onResponse({ response }) {
            logToHUD(url, response.status, startTime)
        },

        onResponseError({ response, error }) {
            logToHUD(url, response?.status, startTime, error)
            if (response?.status === 401) {
                console.warn('🚨 [Sa-Token 审计拦截]：当前访问身份未授权！')
            }
        }
    })
}

/**
 * 🎯 5. 核心 B：专用于【用户点击交互、表单提交】的硬核行为客户端 (POST/PUT/DELETE 专用)
 * - 底座采用原生的 $fetch，彻底杜绝点击事件中混用 Composable 导致的各种诡异报错与重复发包
 */
export const $apiFetch = async (url, options = {}) => {
    const apiBase = useApiBase()
    const isAbsoluteUrl = typeof url === 'string' && /^https?:\/\//i.test(url)

    // 🛡️ 防止 SSR 递归爆炸：服务端未配置绝对 apiBase 时，禁止对相对路径（如 /api/...）发起 Nitro 内部自调用
    // 否则会落入 [...slug].vue 触发 app.vue 再次请求，形成 2^N 无限递归导致内存飙升 OOM
    if (import.meta.server && !isAbsoluteUrl && !apiBase.value) {
        return null
    }

    let startTime = Date.now()

    try {
        // 统一提取客户端 Token
        const headers = { ...options.headers }
        if (import.meta.client) {
            const token = localStorage.getItem('blog_token')
            if (token) {
                headers['Authorization'] = token
            }
        }

        // 🟢 关键：直接基于纯净的 $fetch 运行；服务端增加默认超时避免慢请求堆积内存
        const { skipAuthRedirect = false, ...fetchOptions } = options
        const res = await $fetch(url, {
            baseURL: apiBase.value,
            timeout: import.meta.server ? 5000 : undefined,
            ...fetchOptions,
            headers
        })
        if (res?.code === 401) {
            if (import.meta.client) {
                localStorage.removeItem('blog_token')
                localStorage.removeItem('blog_userInfo')
                if (!skipAuthRedirect) {
                    openGlobalAuth(true)
                }
            }
            useIsLoginState().value = false
        }
        // 记录成功 HUD 日志
        logToHUD(url, 200, startTime)
        return res

    } catch (err) {
        console.error(err)
        const status = err?.response?.status || err?.statusCode || 'ERR'
        logToHUD(url, status, startTime, err)

        if (status === 401) {
            console.warn('🚨 [Sa-Token 审计拦截]：当前点击操作未取得有效授权！')
            if (import.meta.client) {
                localStorage.removeItem('blog_token')
                localStorage.removeItem('blog_userInfo')
                if (!options.skipAuthRedirect) {
                    openGlobalAuth(true)
                }
            }
            useIsLoginState().value = false
        }
        // 继续抛出异常，让前端组件的 catch 块能够捕捉到（例如 429 限流）
        throw err
    }
}
