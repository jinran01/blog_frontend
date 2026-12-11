export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    runtimeConfig: {
        public: {
            siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://www.aifiee.cn',
            apiBase: process.env.NUXT_PUBLIC_API_BASE || '',
            wssUrl: process.env.NUXT_PUBLIC_WSS_URL || process.env.WSS_URL || '',
            githubId: process.env.NUXT_PUBLIC_GITHUB_ID || process.env.GITHUB_ID || '',
            githubRedirectUri: process.env.NUXT_PUBLIC_GITHUB_REDIRECT_URI || process.env.GITHUB_REDIRECT_URI || '',
            qqId: process.env.NUXT_PUBLIC_QQ_ID || process.env.QQ_ID || '',
            qqRedirectUri: process.env.NUXT_PUBLIC_QQ_REDIRECT_URI || process.env.QQ_REDIRECT_URI || '',
            musicServer: process.env.NUXT_PUBLIC_MUSIC_SERVER || 'netease',
            musicPlaylistId: process.env.NUXT_PUBLIC_MUSIC_PLAYLIST_ID || '3778678',
            metingApi: process.env.NUXT_PUBLIC_METING_API || '',
        }
    },
    modules: [
        '@nuxtjs/tailwindcss'
    ],
    app: {
        head: {
            htmlAttrs: {
                lang: 'zh-CN'
            },
            // 1. 锁死整站全局默认标题
            title: "Fiee's Blog",
            // 防暗黑模式首屏闪白（FOUC）：在页面渲染前同步注入 dark class
            script: [
                {
                    innerHTML: `(function(){try{var t=localStorage.getItem('blog_theme')||localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`
                }
            ],
            // 2. 🌟 核心新增：在 link 数组中配置网站图标，彻底干掉浏览器的默认问号
            link: [
                {
                    rel: 'icon',
                    type: 'image/png', // 如果使用的是 .ico 文件，这里写 'image/x-icon'
                    href: '/logo.png' // 👈 对应你 public 目录下的图标文件名
                }
            ],
            meta: [
                // 🎯 1. 注入你的百度搜索验证码标签（保持你已有的资产不动）
                { name: 'baidu-site-verification', content: 'codeva-3wIzTGk4nP' },

                // 🎯 2. 全局核心相关词线槽（Keywords）：字与字之间用半角逗号“,”隔开
                {
                    name: 'keywords',
                    content: 'Fiee,Fiee\'s Blog,技术博客,Spring Boot 3,Nuxt 4,全栈开发,RabbitMQ,Sa-Token,极客架构'
                },

                // 🎯 3. 全局核心描述线槽（Description）：高度总结站点信息，建议控制在 80~120 字以内
                {
                    name: 'description',
                    content: '基于 Spring Boot 3 & Nuxt 4 极客架构的自研技术博客站，高性能缓存及消息队列异步消峰加持，深度记录后端架构、分布式微服务、大前端开发及极客氛围音乐技术实战。'
                }
            ]
        }
    }
})
