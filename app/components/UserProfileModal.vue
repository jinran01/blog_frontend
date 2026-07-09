<template>
  <transition name="modal-fade">
    <div
        v-if="showProfileModal"
        class="global-profile-overlay"
        @click.self="showProfileModal = false"
    >
      <div class="global-profile-window animate-modal-pop">
        <div class="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-blue-600"></div>
        <div class="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-blue-600"></div>

        <div class="flex justify-between items-center border-b border-slate-200 pb-4 mb-6 font-mono select-none">
          <div class="flex items-center space-x-2.5">
            <span class="w-1.5 h-4 bg-blue-600 rounded-sm"></span>
            <h3 class="text-sm font-black tracking-[0.15em] text-slate-950 uppercase">
              个人资料
            </h3>
          </div>
          <button
              @click="showProfileModal = false"
              class="text-sm text-slate-600 hover:text-rose-600 transition-colors duration-200 cursor-pointer font-mono font-bold tracking-tight px-1"
          >
            [ × ]
          </button>
        </div>

        <div class="space-y-4 font-mono text-xs">
          <div class="flex flex-col items-center justify-center space-y-3 pb-2 border-b border-dashed border-slate-100">
            <div class="relative group cursor-pointer" @click="triggerFileSelect">
              <div class="w-20 h-20 rounded-full overflow-hidden border-2 border-blue-500/20 shadow-md group-hover:border-blue-500 transition-all duration-300 bg-slate-50 flex items-center justify-center">
                <img
                    v-if="profileForm.avatar && (profileForm.avatar.startsWith('http') || !profileForm.avatar.includes('分'))"
                    :src="getAbsoluteUrl(profileForm.avatar)"
                    class="w-full h-full object-cover"
                    alt="Preview Avatar"
                />
                <span v-else class="text-3xl">{{ profileForm.avatar || '🛸' }}</span>
              </div>
              <div class="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] text-white font-bold">
                更换头像
              </div>
            </div>
            <input ref="fileInputRef" type="file" accept="image/*" class="hidden" @change="handleAvatarUpload"/>
          </div>

          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">User_Name / 账户名</label>
            <input
                disabled="disabled"
                v-model="profileForm.username"
                type="text"
                placeholder="请输入新账户名..."
                class="w-full bg-slate-100 border border-slate-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-slate-400 cursor-not-allowed select-none"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Nickname / 平台昵称</label>
            <input
                v-model="profileForm.nickname"
                type="text"
                placeholder="请输入个性昵称..."
                class="w-full bg-slate-50 border border-slate-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mobile_Phone / 手机号</label>
            <input
                v-model="profileForm.phone"
                type="text"
                placeholder="请输入11位手机号..."
                class="w-full bg-slate-50 border border-slate-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
            />
          </div>

          <div class="space-y-1.5">
            <div class="flex justify-between items-center">
              <label class="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Email_Address / 电子邮箱</label>
              <button
                  v-if="globalUserInfo?.email"
                  @click="handleUnbindEmail"
                  class="text-[10px] font-black text-rose-500 hover:text-rose-600 hover:underline transition-colors duration-200 cursor-pointer"
              >
                [ 一键解绑邮箱 ]
              </button>
            </div>
            <div class="flex gap-2">
              <input
                  v-model="profileForm.email"
                  type="email"
                  placeholder="请输入联络邮箱..."
                  class="flex-1 bg-slate-50 border border-slate-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
              />
              <button
                  v-if="isEmailChanged"
                  @click="sendEmailCode"
                  :disabled="countdown > 0 || codeLoading"
                  class="px-3 bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 text-white rounded-xl text-[11px] font-bold transition-all disabled:opacity-40 min-w-[90px] cursor-pointer"
              >
                {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
              </button>
              <span v-else-if="globalUserInfo?.email" class="px-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-900/40 rounded-xl text-[10px] font-black flex items-center justify-center min-w-[90px]">
                已安全绑定
              </span>
            </div>
          </div>

          <div class="space-y-1.5 animate-matrix-fade" v-if="isEmailChanged && hasSentCode">
            <label class="block text-[10px] font-black text-blue-600 uppercase tracking-wider">Security_Code / 邮箱验证码</label>
            <input
                v-model="profileForm.emailCode"
                type="text"
                maxlength="6"
                placeholder="请输入邮件中的6位数字验证码..."
                class="w-full bg-slate-50 border border-blue-300 rounded-xl px-4 py-2.5 text-xs text-zinc-900 font-bold tracking-[0.3em] focus:outline-none"
            />
          </div>

          <div class="pt-2">
            <button
                @click="submitProfileUpdate"
                :disabled="submitLoading"
                class="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold tracking-widest transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 active:scale-[0.98] cursor-pointer shadow-md shadow-blue-500/20"
            >
              <span v-if="submitLoading" class="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
              <span>TRANSMIT // 确认修改资产</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { $apiFetch } from "~/composables/useApi.js"
import { useProfileModalState } from "~/composables/userAuth.js"
import { showToast } from "~/composables/useTost.js"

const showProfileModal = useProfileModalState()
const sysConfig = useSysConfigState()
const submitLoading = ref(false)
const codeLoading = ref(false)
const fileInputRef = ref(null)

// 验证码倒计时状态机锁
const countdown = ref(0)
const hasSentCode = ref(false)
let timerId = null

const globalUserInfo = useState('global_auth_user_info_data')

const profileForm = ref({
  id: '',
  username: '',
  avatar: '',
  phone: '',
  email: '',
  emailCode: '',
  nickname:''
})

// 🎯 计算属性：判定用户当前的输入与原本的绑定邮箱是否发生了实质变动
const isEmailChanged = computed(() => {
  const currentInput = profileForm.value.email ? profileForm.value.email.trim() : ''
  const originalEmail = globalUserInfo.value?.email ? globalUserInfo.value.email.trim() : ''
  return currentInput !== originalEmail
})

watch(showProfileModal, (visible) => {
  if (visible && globalUserInfo.value) {
    profileForm.value = {
      id: globalUserInfo.value.id || '',
      username: globalUserInfo.value.username || '',
      avatar: globalUserInfo.value.avatar || '🛸',
      phone: globalUserInfo.value.phone || '',
      email: globalUserInfo.value.email || '',
      emailCode: '',
      nickname: globalUserInfo.value.nickname || ''
    }
    hasSentCode.value = false
  }
})

const triggerFileSelect = () => { fileInputRef.value?.click() }

// 🚀 一键解绑物理擦除处理器 (免码)
const handleUnbindEmail = () => {
  profileForm.value.email = ''
  profileForm.value.emailCode = ''
  hasSentCode.value = false
  showToast('已就地清空邮箱字段，请点击下方 [确认修改] 按钮以同步至云端数据库。', 'info')
}

// 🚀 发送验证码前置处理
const sendEmailCode = async () => {
  if (!profileForm.value.email.trim()) {
    showToast('获取失败：请输入电子邮箱地址凭证。', 'warning')
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.value.email.trim())) {
    showToast('校验失败：请输入合法的电子邮箱格式。', 'warning')
    return
  }

  codeLoading.value = true
  try {
    // ⚡ 发送网络载波至后端邮箱节点获取短信
    const res = await $apiFetch('/api/v1/public/email/code', {
      method: 'GET',
      query: { email: profileForm.value.email.trim() }
    })

    if (res && res.code === 200) {
      showToast('🚀 验证码已成功发射！请前往您的邮箱查收。', 'success')
      hasSentCode.value = true
      countdown.value = 60
      timerId = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
          clearInterval(timerId)
        }
      }, 1000)
    } else {
      showToast('发送受限: ' + res.message, 'error')
    }
  } catch (err) {
    showToast('🚨 通道猝死：邮件服务器网关单方面重置。', 'error')
  } finally {
    codeLoading.value = false
  }
}

// 确认更新全栈资产
const submitProfileUpdate = async () => {
  if (!profileForm.value.username.trim()) {
    showToast('修改失败：账户名称不得为空。', 'warning')
    return
  }

  // 🌟 核心破局判定点：只有在邮箱被【实质性修改为新邮箱】时，才强制拦截要求输入验证码
  // 如果解绑变为空串，或者根本没改动老邮箱，则直接安全豁免通过
  if (isEmailChanged.value && profileForm.value.email.trim() !== '') {
    if (!profileForm.value.emailCode.trim()) {
      showToast('拦截阻断：绑定新邮箱必须提供6位数字验证码。', 'warning')
      return
    }
  }

  submitLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/user/update', {
      method: 'POST',
      body: profileForm.value
    })

    if (res && res.code === 200) {
      showToast('🎉 个人资料修改成功！验证通过。', 'success')
      const updatedUser = { ...globalUserInfo.value, ...profileForm.value }
      localStorage.setItem('blog_userInfo', JSON.stringify(updatedUser))
      globalUserInfo.value = updatedUser
      showProfileModal.value = false
    } else {
      showToast('更新拒绝: ' + res.message, 'error')
    }
  } catch (err) {
    showToast('🚨 传输失败：远端套接字断开。', 'error')
  } finally {
    submitLoading.value = false
  }
}

// const handleAvatarUpload = async (e) => {
//   const file = e.target.files?.[0]
//   if (!file) return
//   try {
//     submitLoading.value = true
//     const filename = `avatar_${Date.now()}_${file.name}`
//     const policyRes = await $apiFetch('/api/v1/sys/oss/signature', { method: 'GET', query: { type: "image" } })
//     if (policyRes && policyRes.code === 200) {
//       const conf = policyRes.data.params
//       const ossFormData = new FormData()
//       ossFormData.append('key', conf.dir + filename)
//       ossFormData.append('policy', conf.policy)
//       ossFormData.append('OSSAccessKeyId', conf.accessId)
//       ossFormData.append('success_action_status', '200')
//       ossFormData.append('signature', conf.signature)
//       ossFormData.append('file', file)
//       const response = await fetch(conf.host, { method: 'POST', body: ossFormData })
//       if (response.ok) {
//         profileForm.value.avatar = `${conf.dir}${filename}`
//         showToast('🚀 头像素材直传成功！')
//       }
//     }
//   } catch (err) {
//     showToast('❌ 直传错误', 'error')
//   } finally { submitLoading.value = false }
// }
const handleAvatarUpload = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  try {
    submitLoading.value = true

    // 1. 🔍 请求后端统一的签名接口（会自动读取 application.yaml 里的厂商切换策略）
    // 注意：这里的路由地址要和你后端定义的具体 @GetMapping 保持一致
    const policyRes = await $apiFetch('/api/v1/sys/oss/signature', {
      method: 'GET',
      query: { type: "image"} // 传入 fileName 供七牛云/阿里云截取后缀
    })

    if (policyRes && policyRes.code === 200) {
      const { uploadUrl, storageType, params } = policyRes.data

      // 2. 📦 创建空的表单容器
      const ossFormData = new FormData()

      // 3. ✨ 动态组装凭证参数（消灭原有的硬编码字段）
      // 这步会自动处理阿里(policy/signature)或七牛(token)所需要的专有表单字段
      Object.keys(params).forEach(key => {
        ossFormData.append(key, params[key])
      })

      // 4. 🎯 计算最终要保存的文件名（包含前缀文件夹路径）
      const ext = file.name.substring(file.name.lastIndexOf('.'))
      const finalFilename = `avatar_${Date.now()}${ext}`
      const finalKey = params.dir + finalFilename

      // 覆盖或强行指定本次直传的云端文件 Key
      ossFormData.set('key', finalKey)

      // 5. 📎 终极避坑：把真正的文件二进制对象追加到表单的【最后一项】！
      ossFormData.append('file', file)

      // 6. 🚀 跨过你的后端，直接暴力投递到云存储网关
      const response = await fetch(uploadUrl, { method: 'POST', body: ossFormData })

      if (response.ok) {
        // 7. 🎉 统一将绝对路径的公网 URL 写入 profileForm 表单，用于提交给后端保存
        if (storageType.toLowerCase() === 'qiniu') {
          // 七牛云最终路径 = host + key
          profileForm.value.avatar = `${finalKey}`
        } else {
          // 阿里云最终路径 = 预估的 fileUrl 前缀 + 文件名
          profileForm.value.avatar = `${finalKey}`
        }

        showToast('🚀 头像直传成功！')
      }
    }
  } catch (err) {
    showToast('❌ 直传错误', 'error')
    console.error(err)
  } finally {
    submitLoading.value = false
  }
}

const getAbsoluteUrl = (path) => {
  if (!path || path.startsWith('http')) return path
  return `${sysConfig.value.ossHost}/${path}`
}

onBeforeUnmount(() => { if (timerId) clearInterval(timerId) })
</script>

<style scoped>
.global-profile-overlay {
  position: fixed !important;
  top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
  width: 100vw !important; height: 100vh !important;
  background-color: rgba(15, 23, 42, 0.6) !important;
  backdrop-filter: blur(12px) !important;
  z-index: 999999 !important;
  display: flex !important; align-items: center; justify-content: center;
}
.global-profile-window {
  position: relative !important; width: 100% !important; max-width: 400px !important;
  padding: 2.2rem 2rem !important; border-radius: 1.25rem !important;
  box-shadow: 0 25px 60px -15px rgba(15, 23, 42, 0.3) !important;
  background-color: #ffffff !important; border: 1px solid #cbd5e1 !important;
}
.animate-modal-pop { animation: modalPop 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards !important; }
@keyframes modalPop { from { opacity: 0; transform: scale(0.95) translateY(12px); } to { opacity: 1; transform: scale(1) translateY(0); } }
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.2s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
</style>