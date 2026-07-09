// // 🚀 注册全局注册锁（默认为空字符串或 '1'，根据你后端返回的类型决定）
// export const useRegisterConfigState = () => useState('global_is_register_config', () => '1')
// export const useSiteStatusState = () => useState('global_site_status_config', () => '1')
// export const useSysStartTimeState = ()=>useState('global_sys_start_time_config', () => '')
// export const useOssHostState = ()=>useState('global_oss_host_config', () => '')
// export const useNoticeContentState = ()=>useState('global_notice_content_config', () => '')
// export const useSiteNameState = ()=>useState('global_site_name_config', () => '')
// export const useShowChatWidgetState = ()=>useState('global_show_chat_Widget_config', () => '')
// export const useHomeBackgroundImageState = ()=>useState('global_home_background_image_config', () => '')

import {$apiFetch} from "~/composables/useApi.js";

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
    siteLogo: '',
    masterWechat: '',
    masterQQ: '',
    masterGithub: '',
    isAuditComment:'',
    icpRecord:''
}))

export const loadSystemConfig = async () => {
    try {
        // 先拿到全局配置对象的响应式指针引用
        const config = useSysConfigState()

        // A. 抓取原有的 OSS 域名
        const res = await $apiFetch('/api/v1/public/system/oss-host')
        if (res && res.code === 200) {
            config.value.ossHost = res.data?.host || ''
        }

        // B. 异步流拉取全局配置 K-V 字典
        const configRes = await $apiFetch('/api/v1/public/config/all')
        if (configRes && configRes.code === 200 && configRes.data) {
            localStorage.setItem("config", JSON.stringify(configRes.data))

            // 🎯 极客优化：直接使用 Object.assign 或 展开运算符 将后端返回的对象静默揉入状态机
            config.value = {
                ...config.value, // 保留原有的值（如上面刚拿到的 ossHost）
                allowRegister: configRes.data.allowRegister,
                siteStatus: configRes.data.siteStatus,
                showChatWidget: configRes.data.showChatWidget,
                siteName: configRes.data.siteName,
                noticeContent: configRes.data.noticeContent,
                homeBackgroundImage: configRes.data.homeBackgroundImage,
                siteLogo: configRes.data.siteLogo,
                masterWechat:configRes.data.masterWechat,
                masterQQ:configRes.data.masterQQ,
                masterGithub:configRes.data.masterGithub,
                //备案
                icpRecord:configRes.data.icpRecord,
                //评论需否需要审核
                isAuditComment:configRes.data.isAuditComment,
                // 自动解算站点稳定运行时间戳
                createSiteTime: configRes.data.createSiteTime ? new Date(configRes.data.createSiteTime).getTime() : ''
            }

            console.log("📡 [状态中枢] 全量多变量矩阵解算装填完毕！当前站点:", config.value.siteName)
        }
    } catch (e) {
        console.error("🚨 全局参数同步降级失败:", e.message)
    }
}
