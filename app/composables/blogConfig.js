// // 🚀 注册全局注册锁（默认为空字符串或 '1'，根据你后端返回的类型决定）
// export const useRegisterConfigState = () => useState('global_is_register_config', () => '1')
// export const useSiteStatusState = () => useState('global_site_status_config', () => '1')
// export const useSysStartTimeState = ()=>useState('global_sys_start_time_config', () => '')
// export const useOssHostState = ()=>useState('global_oss_host_config', () => '')
// export const useNoticeContentState = ()=>useState('global_notice_content_config', () => '')
// export const useSiteNameState = ()=>useState('global_site_name_config', () => '')
// export const useShowChatWidgetState = ()=>useState('global_show_chat_Widget_config', () => '')
// export const useHomeBackgroundImageState = ()=>useState('global_home_background_image_config', () => '')

import { $apiFetch, useApiBase } from "~/composables/useApi.js";

// 🚀 1. 将所有变量降维打击，内聚成唯一一个全局对象状态
export const useSysConfigState = () => useState('global_sys_config', () => ({
    allowRegister: '1',
    siteStatus: '1',
    createSiteTime: '',
    ossHost: '',
    noticeContent: '欢迎来到我的博客！',
    siteName: 'Fiee\'s Blog',
    showChatWidget: '1',
    homeBackgroundImage: '',
    messageBackgroundImage: '',
    siteLogo: '',
    masterWechat: '',
    masterQQ: '',
    masterGithub: '',
    isAuditComment:'',
    icpRecord:'',
    maintenanceStartTime: '',
    maintenanceEndTime: '',
    ossLoaded: false,
    configLoaded: false
}))

const parseSafeTimestamp = (dateStr) => {
    if (!dateStr) return ''
    const normalized = typeof dateStr === 'string' ? dateStr.trim().replace(' ', 'T') : dateStr
    const ts = new Date(normalized).getTime()
    return Number.isNaN(ts) ? '' : ts
}

export const loadSystemConfig = async () => {
    // 服务端未配置 apiBase 时直接跳过，避免无意义的 SSR 空请求，交由客户端挂载后拉取
    if (import.meta.server && !useApiBase().value) return

    try {
        // 先拿到全局配置对象的响应式指针引用
        const config = useSysConfigState()

        // 并行拉取 OSS 域名与全局配置 K-V 字典，消除串行瀑布流延迟
        const [ossResult, configResult] = await Promise.allSettled([
            $apiFetch('/api/v1/public/system/oss-host'),
            $apiFetch('/api/v1/public/config/all')
        ])

        const res = ossResult.status === 'fulfilled' ? ossResult.value : null
        const configRes = configResult.status === 'fulfilled' ? configResult.value : null

        const nextConfig = { ...config.value }

        if (res && res.code === 200 && res.data?.host) {
            nextConfig.ossHost = String(res.data.host).replace(/\/$/, '')
            nextConfig.ossLoaded = true
        }

        if (configRes && configRes.code === 200 && configRes.data) {
            nextConfig.configLoaded = true
            if (import.meta.client) {
                localStorage.setItem("config", JSON.stringify(configRes.data))
            }

            Object.assign(nextConfig, {
                allowRegister: configRes.data.allowRegister ?? nextConfig.allowRegister,
                siteStatus: configRes.data.siteStatus ?? nextConfig.siteStatus,
                showChatWidget: configRes.data.showChatWidget ?? nextConfig.showChatWidget,
                siteName: configRes.data.siteName || nextConfig.siteName,
                noticeContent: configRes.data.noticeContent || nextConfig.noticeContent,
                homeBackgroundImage: configRes.data.homeBackgroundImage ?? nextConfig.homeBackgroundImage,
                messageBackgroundImage: configRes.data.messageBackgroundImage ?? nextConfig.messageBackgroundImage,
                siteLogo: configRes.data.siteLogo ?? nextConfig.siteLogo,
                masterWechat: configRes.data.masterWechat ?? nextConfig.masterWechat,
                masterQQ: configRes.data.masterQQ ?? nextConfig.masterQQ,
                masterGithub: configRes.data.masterGithub ?? nextConfig.masterGithub,
                // 备案
                icpRecord: configRes.data.icpRecord ?? nextConfig.icpRecord,
                // 评论是否需要审核
                isAuditComment: configRes.data.isAuditComment ?? nextConfig.isAuditComment,
                // 兼容 Safari/iOS 的站点稳定运行时间戳解析
                createSiteTime: parseSafeTimestamp(configRes.data.createSiteTime),
                // 站点维护开始与预计结束时间
                maintenanceStartTime: configRes.data.maintenanceStartTime ?? nextConfig.maintenanceStartTime,
                maintenanceEndTime: configRes.data.maintenanceEndTime ?? nextConfig.maintenanceEndTime
            })
        }

        config.value = nextConfig
    } catch (e) {
        console.error("🚨 全局参数同步降级失败:", e.message)
    }
}
