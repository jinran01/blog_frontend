<template>
  <transition name="modal-fade">
    <div
        v-if="showProfileModal"
        class="global-profile-overlay"
        @click.self="showProfileModal = false"
    >
      <div class="global-profile-window animate-modal-pop bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-zinc-100 transition-colors duration-300">
        <div class="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-blue-600"></div>
        <div class="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-blue-600"></div>

        <div class="flex justify-between items-center border-b border-slate-200 dark:border-zinc-800 pb-4 mb-4 font-mono select-none">
          <div class="flex items-center space-x-2.5">
            <span class="w-1.5 h-4 bg-blue-600 rounded-sm"></span>
            <h3 class="text-sm font-black tracking-[0.15em] text-slate-950 dark:text-zinc-100 uppercase">
              个人中心
            </h3>
          </div>
          <button
              @click="showProfileModal = false"
              class="text-sm text-slate-600 dark:text-zinc-400 hover:text-rose-600 transition-colors duration-200 cursor-pointer font-mono font-bold tracking-tight px-1"
          >
            [ × ]
          </button>
        </div>

        <!-- 顶部 Tab 切换：基本资料 / 账号安全 -->
        <div class="grid grid-cols-2 gap-1.5 p-1 mb-5 rounded-xl bg-slate-100 dark:bg-zinc-950 border border-slate-200/70 dark:border-zinc-800 font-mono text-xs select-none">
          <button
              @click="activeTab = 'profile'"
              :class="activeTab === 'profile' ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'"
              class="py-2 rounded-lg font-bold transition-all cursor-pointer"
          >
            基本资料
          </button>
          <button
              @click="activeTab = 'security'"
              :class="activeTab === 'security' ? 'bg-white dark:bg-zinc-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'"
              class="py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>账号安全</span>
            <span v-if="hasPassword === false" class="w-2 h-2 rounded-full bg-amber-500 animate-pulse" title="尚未设置本地登录密码"></span>
          </button>
        </div>

        <div v-if="activeTab === 'profile'" class="space-y-4 font-mono text-xs">
          <div class="flex flex-col items-center justify-center space-y-3 pb-2 border-b border-dashed border-slate-100 dark:border-zinc-800/60">
            <div class="relative group" :class="avatarUploading ? 'cursor-wait' : 'cursor-pointer'" @click="triggerFileSelect">
              <div class="w-20 h-20 rounded-full overflow-hidden border-2 border-blue-500/20 shadow-md group-hover:border-blue-500 transition-all duration-300 bg-slate-50 dark:bg-zinc-950 flex items-center justify-center">
                <img
                    v-if="isImageAvatar(profileForm.avatar) && !avatarLoadFailed"
                    :src="getAbsoluteUrl(profileForm.avatar)"
                    @error="avatarLoadFailed = true"
                    class="w-full h-full object-cover"
                    alt="头像预览"
                />
                <span v-else class="text-3xl">{{ (!isImageAvatar(profileForm.avatar) && profileForm.avatar) || '🛸' }}</span>
              </div>
              <div
                  v-if="avatarUploading"
                  class="absolute inset-0 bg-black/55 rounded-full flex items-center justify-center"
              >
                <span class="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
              </div>
              <div
                  v-else
                  class="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] text-white font-bold"
              >
                更换头像
              </div>
            </div>
            <input ref="fileInputRef" type="file" accept="image/*" class="hidden" @change="handleAvatarUpload"/>
          </div>

          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider">账户名</label>
            <input
                disabled
                v-model="profileForm.username"
                type="text"
                placeholder="请输入账户名..."
                class="w-full bg-slate-100 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-800/60 rounded-xl px-4 py-2.5 text-xs text-slate-400 cursor-not-allowed select-none"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider">平台昵称</label>
            <input
                v-model="profileForm.nickname"
                type="text"
                placeholder="请输入个性昵称..."
                class="w-full bg-slate-50 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
            />
          </div>

          <div class="space-y-1.5">
            <label class="block text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider">手机号</label>
            <input
                v-model="profileForm.phone"
                type="text"
                maxlength="11"
                placeholder="请输入11位手机号（留空可清除）..."
                class="w-full bg-slate-50 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
            />
          </div>

          <div class="pt-1">
            <button
                @click="submitProfileUpdate"
                :disabled="submitLoading"
                class="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold tracking-widest transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 active:scale-[0.98] cursor-pointer shadow-md shadow-blue-500/20"
            >
              <span v-if="submitLoading" class="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
              <span>保存基本资料</span>
            </button>
          </div>

          <div class="pt-3 border-t border-dashed border-slate-200 dark:border-zinc-800/80 space-y-2">
            <div class="flex justify-between items-center">
              <label class="block text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider">密保邮箱（独立验证换绑）</label>
              <span v-if="!isEmailChanged && globalUserInfo?.email" class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                已安全绑定
              </span>
            </div>
            <div class="flex gap-2">
              <input
                  v-model="emailForm.email"
                  type="email"
                  placeholder="请输入新邮箱地址..."
                  class="flex-1 bg-slate-50 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
              />
              <button
                  v-if="isEmailChanged && emailForm.email.trim()"
                  @click="sendEmailCode"
                  :disabled="countdown > 0 || codeLoading"
                  class="px-3 bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 text-white rounded-xl text-[11px] font-bold transition-all disabled:opacity-40 min-w-[92px] cursor-pointer"
              >
                {{ countdown > 0 ? `${countdown}秒` : (codeLoading ? '发送中...' : '获取验证码') }}
              </button>
            </div>

            <div class="flex gap-2 animate-matrix-fade" v-if="isEmailChanged && hasSentCode">
              <input
                  v-model="emailForm.code"
                  type="text"
                  maxlength="6"
                  placeholder="请输入6位邮箱验证码..."
                  @keyup.enter="submitEmailBind"
                  class="flex-1 bg-slate-50 dark:bg-zinc-950 border border-blue-300 dark:border-blue-700 rounded-xl px-3.5 py-2 text-xs text-zinc-900 dark:text-zinc-100 font-bold tracking-[0.25em] focus:outline-none"
              />
              <button
                  @click="submitEmailBind"
                  :disabled="emailBindLoading"
                  class="px-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[11px] font-bold transition-all disabled:opacity-50 min-w-[92px] cursor-pointer flex items-center justify-center gap-1"
              >
                <span v-if="emailBindLoading" class="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                <span>确认绑定</span>
              </button>
            </div>
          </div>
        </div>

        <!-- 账号安全 Tab：按 hasPassword 分支渲染 -->
        <div v-else class="space-y-4 font-mono text-xs">
          <div v-if="profileLoading" class="py-10 text-center text-slate-400 dark:text-zinc-500 space-y-2">
            <div class="w-5 h-5 mx-auto rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
            <div>正在同步账号安全状态...</div>
          </div>

          <div v-else-if="profileLoadError && hasPassword === null" class="py-10 text-center text-slate-400 dark:text-zinc-500 space-y-3">
            <div class="text-xs">账号安全状态同步失败，请重试。</div>
            <button
                @click="fetchLatestProfile"
                class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              重新加载
            </button>
          </div>

          <!-- 分支 A：第三方快捷登录用户，首次设置登录账号与初始密码 -->
          <template v-else-if="hasPassword === false">
            <div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-[11px] text-amber-700 dark:text-amber-300 font-sans leading-relaxed">
              您当前通过第三方快捷登录，设置登录账号和密码后，也可直接使用用户名/邮箱 + 密码登录；原 QQ / GitHub 一键登录仍保持绑定。
            </div>

            <div class="space-y-1.5">
              <label class="block text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider">登录用户名（可选）</label>
              <input
                  v-model="initialCredForm.username"
                  type="text"
                  maxlength="32"
                  placeholder="4~32位字母/数字/下划线/短横线，留空保留当前"
                  class="w-full bg-slate-50 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
              />
              <p class="text-[10px] text-slate-400 dark:text-zinc-500 font-sans">
                仅首次设置密码时可顺便修改登录用户名，支持 4~32 位字母、数字、下划线或短横线。
              </p>
            </div>

            <div class="space-y-1.5">
              <label class="block text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider">设置登录密码</label>
              <input
                  v-model="initialCredForm.newPassword"
                  type="password"
                  maxlength="20"
                  placeholder="请输入 6~20 位登录密码..."
                  class="w-full bg-slate-50 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
              />
            </div>

            <div class="space-y-1.5">
              <label class="block text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider">确认密码</label>
              <input
                  v-model="initialCredForm.confirmPassword"
                  type="password"
                  maxlength="20"
                  placeholder="请再次输入登录密码..."
                  @keyup.enter="submitInitialCredentials"
                  class="w-full bg-slate-50 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
              />
            </div>

            <div class="pt-2">
              <button
                  @click="submitInitialCredentials"
                  :disabled="securityLoading"
                  class="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-zinc-950 rounded-xl font-black tracking-widest transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 active:scale-[0.98] cursor-pointer shadow-md shadow-amber-500/20"
              >
                <span v-if="securityLoading" class="w-3 h-3 rounded-full border-2 border-zinc-950 border-t-transparent animate-spin"></span>
                <span>保存登录凭证</span>
              </button>
            </div>
          </template>

          <!-- 分支 B：已设置密码用户，走常规修改密码流程 -->
          <template v-else>
            <div class="space-y-1.5">
              <label class="block text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider">原密码</label>
              <input
                  v-model="passwordForm.oldPassword"
                  type="password"
                  placeholder="请输入当前登录密码..."
                  class="w-full bg-slate-50 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
              />
            </div>

            <div class="space-y-1.5">
              <label class="block text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider">新密码</label>
              <input
                  v-model="passwordForm.newPassword"
                  type="password"
                  maxlength="20"
                  placeholder="请输入 6~20 位新密码..."
                  class="w-full bg-slate-50 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
              />
            </div>

            <div class="space-y-1.5">
              <label class="block text-[11px] font-bold text-slate-400 dark:text-zinc-500 tracking-wider">确认新密码</label>
              <input
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  maxlength="20"
                  placeholder="请再次输入新密码..."
                  @keyup.enter="submitPasswordChange"
                  class="w-full bg-slate-50 border border-slate-200 dark:bg-zinc-950 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-blue-600 transition-colors"
              />
            </div>

            <div class="pt-2">
              <button
                  @click="submitPasswordChange"
                  :disabled="securityLoading"
                  class="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold tracking-widest transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 active:scale-[0.98] cursor-pointer shadow-md shadow-blue-500/20"
              >
                <span v-if="securityLoading" class="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                <span>修改密码</span>
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, watch, computed, onMounted, onBeforeUnmount } from 'vue'
import { $apiFetch } from "~/composables/useApi.js"
import { isImageAvatar, logoutUser, openGlobalAuth, useProfileModalState, useUserInfoState } from "~/composables/userAuth.js"
import { useAssetUrl } from "~/composables/useAssetUrl.js"
import { showToast } from "~/composables/useTost.js"

const showProfileModal = useProfileModalState()
const { getAbsoluteUrl } = useAssetUrl()
const activeTab = ref('profile')
const profileLoading = ref(false)
const avatarUploading = ref(false)
const avatarLoadFailed = ref(false)
const submitLoading = ref(false)
const emailBindLoading = ref(false)
const securityLoading = ref(false)
const codeLoading = ref(false)
const fileInputRef = ref(null)

const countdown = ref(0)
const hasSentCode = ref(false)
let timerId = null

const globalUserInfo = useUserInfoState()
const hasPassword = ref(null)
const profileLoadError = ref(false)

const USERNAME_REGEX = /^[a-zA-Z0-9_-]{4,32}$/
const PHONE_REGEX = /^1[3-9]\d{9}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const profileForm = ref({
  username: '',
  avatar: '',
  phone: '',
  nickname: ''
})

const emailForm = ref({
  email: '',
  code: ''
})

const initialCredForm = ref({
  username: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const syncProfileToLocal = (userData) => {
  if (!userData || typeof userData !== 'object') return
  const merged = { ...(globalUserInfo.value || {}), ...userData }
  globalUserInfo.value = merged
  if (import.meta.client) {
    localStorage.setItem('blog_userInfo', JSON.stringify(merged))
  }
  profileForm.value = {
    username: merged.username || '',
    avatar: merged.avatar || '🛸',
    phone: merged.phone || '',
    nickname: merged.nickname || ''
  }
  emailForm.value = {
    email: merged.email || '',
    code: ''
  }
  if (typeof merged.hasPassword === 'boolean') {
    hasPassword.value = merged.hasPassword
  }
  initialCredForm.value.username = merged.username || ''
}

const fetchLatestProfile = async () => {
  profileLoading.value = true
  profileLoadError.value = false
  try {
    const res = await $apiFetch('/api/v1/sys/user/profile', { method: 'GET' })
    if (res && res.code === 200 && res.data) {
      syncProfileToLocal(res.data)
    } else if (hasPassword.value === null) {
      profileLoadError.value = true
    }
  } catch (err) {
    console.warn('获取个人资料失败，使用本地缓存回填:', err?.message || err)
    if (hasPassword.value === null) {
      profileLoadError.value = true
    }
  } finally {
    profileLoading.value = false
  }
}

const isEmailChanged = computed(() => {
  const currentInput = emailForm.value.email ? emailForm.value.email.trim() : ''
  const originalEmail = globalUserInfo.value?.email ? globalUserInfo.value.email.trim() : ''
  return currentInput !== originalEmail
})

const clearCountdownTimer = () => {
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
  countdown.value = 0
}

watch(() => profileForm.value.avatar, () => {
  avatarLoadFailed.value = false
})

watch(showProfileModal, (visible) => {
  if (import.meta.client) {
    document.body.style.overflow = visible ? 'hidden' : ''
  }
  if (visible) {
    activeTab.value = 'profile'
    hasSentCode.value = false
    hasPassword.value = null
    profileLoadError.value = false
    avatarLoadFailed.value = false
    clearCountdownTimer()
    initialCredForm.value = { username: globalUserInfo.value?.username || '', newPassword: '', confirmPassword: '' }
    passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
    if (globalUserInfo.value) {
      syncProfileToLocal(globalUserInfo.value)
    }
    fetchLatestProfile()
  } else {
    clearCountdownTimer()
    hasSentCode.value = false
    emailForm.value.code = ''
  }
})

const triggerFileSelect = () => {
  if (avatarUploading.value) return
  fileInputRef.value?.click()
}

const sendEmailCode = async () => {
  const targetEmail = emailForm.value.email.trim()
  if (!targetEmail) {
    showToast('获取失败：请输入电子邮箱地址。', 'warning')
    return
  }
  if (!EMAIL_REGEX.test(targetEmail)) {
    showToast('校验失败：请输入合法的电子邮箱格式。', 'warning')
    return
  }
  if (!isEmailChanged.value) {
    showToast('新邮箱与当前已绑定邮箱一致，无需重复验证。', 'info')
    return
  }

  codeLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/sys/user/profile/email/code', {
      method: 'POST',
      body: { email: targetEmail }
    })

    if (res && res.code === 200) {
      showToast('验证码已成功发送，请前往邮箱查收。', 'success')
      hasSentCode.value = true
      countdown.value = 60
      if (timerId) clearInterval(timerId)
      timerId = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
          clearInterval(timerId)
          timerId = null
        }
      }, 1000)
    } else if (res?.code === 429) {
      showToast('请求过于频繁，请稍后再试。', 'warning')
    } else {
      showToast(res?.message || '验证码发送失败，请稍后重试。', 'error')
    }
  } catch (err) {
    const status = err?.response?.status || err?.statusCode
    if (status === 429) {
      showToast('请求过于频繁，请稍后再试。', 'warning')
    } else {
      showToast(err?.data?.message || '邮件服务连接异常，请稍后重试。', 'error')
    }
  } finally {
    codeLoading.value = false
  }
}

const submitEmailBind = async () => {
  const targetEmail = emailForm.value.email.trim()
  const code = emailForm.value.code.trim()

  if (!targetEmail || !EMAIL_REGEX.test(targetEmail)) {
    showToast('校验失败：请输入合法的电子邮箱格式。', 'warning')
    return
  }
  if (!/^\d{6}$/.test(code)) {
    showToast('请输入邮件中的 6 位数字验证码。', 'warning')
    return
  }

  emailBindLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/sys/user/profile/email', {
      method: 'POST',
      body: {
        email: targetEmail,
        code
      }
    })

    if (res && res.code === 200) {
      showToast('邮箱绑定成功！', 'success')
      const updatedUser = { ...(globalUserInfo.value || {}), email: targetEmail }
      globalUserInfo.value = updatedUser
      if (import.meta.client) {
        localStorage.setItem('blog_userInfo', JSON.stringify(updatedUser))
      }
      emailForm.value = { email: targetEmail, code: '' }
      hasSentCode.value = false
      countdown.value = 0
      if (timerId) {
        clearInterval(timerId)
        timerId = null
      }
    } else if (res?.code === 429) {
      showToast('请求过于频繁，请稍后再试。', 'warning')
    } else {
      showToast(res?.message || '邮箱绑定失败，请核对验证码。', 'error')
    }
  } catch (err) {
    const status = err?.response?.status || err?.statusCode
    if (status === 429) {
      showToast('请求过于频繁，请稍后再试。', 'warning')
    } else {
      showToast(err?.data?.message || '网络异常，邮箱绑定失败。', 'error')
    }
  } finally {
    emailBindLoading.value = false
  }
}

const submitProfileUpdate = async () => {
  const nickname = profileForm.value.nickname.trim()
  const phone = profileForm.value.phone.trim()
  const avatar = profileForm.value.avatar

  if (!nickname) {
    showToast('修改失败：平台昵称不得为空。', 'warning')
    return
  }
  if (phone && !PHONE_REGEX.test(phone)) {
    showToast('校验失败：请输入正确的 11 位手机号码。', 'warning')
    return
  }

  submitLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/sys/user/profile/update', {
      method: 'POST',
      body: {
        nickname,
        phone,
        avatar
      }
    })

    if (res && res.code === 200) {
      showToast('个人资料修改成功！', 'success')
      const updatedUser = {
        ...(globalUserInfo.value || {}),
        nickname,
        phone,
        avatar
      }
      if (import.meta.client) {
        localStorage.setItem('blog_userInfo', JSON.stringify(updatedUser))
      }
      globalUserInfo.value = updatedUser
      profileForm.value.nickname = nickname
      profileForm.value.phone = phone
    } else {
      showToast(res?.message || '资料保存失败，请稍后重试。', 'error')
    }
  } catch (err) {
    showToast(err?.data?.message || '网络异常，资料保存失败。', 'error')
  } finally {
    submitLoading.value = false
  }
}

const MAX_AVATAR_SIZE = 2 * 1024 * 1024 // 2MB

const handleAvatarUpload = async (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  if (!file.type || !file.type.startsWith('image/')) {
    showToast('仅支持上传图片格式文件（JPG/PNG/WEBP/GIF）。', 'warning')
    e.target.value = ''
    return
  }
  if (file.size > MAX_AVATAR_SIZE) {
    showToast('头像图片大小不能超过 2MB。', 'warning')
    e.target.value = ''
    return
  }
  try {
    avatarUploading.value = true
    const policyRes = await $apiFetch('/api/v1/sys/oss/signature', {
      method: 'GET',
      query: { type: "image" }
    })

    if (policyRes && policyRes.code === 200 && policyRes.data) {
      const { uploadUrl, params } = policyRes.data
      const ossFormData = new FormData()

      Object.keys(params).forEach(key => {
        ossFormData.append(key, params[key])
      })

      const ext = file.name.includes('.') ? file.name.substring(file.name.lastIndexOf('.')) : '.png'
      const finalFilename = `avatar_${Date.now()}${ext}`
      const finalKey = params.dir + finalFilename

      ossFormData.set('key', finalKey)
      ossFormData.append('file', file)

      const response = await fetch(uploadUrl, { method: 'POST', body: ossFormData })

      if (response.ok) {
        profileForm.value.avatar = `${finalKey}`
        avatarLoadFailed.value = false
        showToast('头像上传成功，请点击「保存基本资料」生效！', 'success')
      } else {
        showToast('头像上传失败，存储服务拒绝接收。', 'error')
      }
    } else {
      showToast(policyRes?.message || '获取头像上传签名失败，请稍后重试。', 'error')
    }
  } catch (err) {
    showToast('头像上传失败，请稍后重试。', 'error')
    console.error(err)
  } finally {
    avatarUploading.value = false
    e.target.value = ''
  }
}

const submitInitialCredentials = async () => {
  const trimmedUsername = initialCredForm.value.username ? initialCredForm.value.username.trim() : ''
  const newPassword = initialCredForm.value.newPassword || ''
  const confirmPassword = initialCredForm.value.confirmPassword || ''

  if (trimmedUsername && !USERNAME_REGEX.test(trimmedUsername)) {
    showToast('用户名格式不合法：需为 4~32 位字母、数字、下划线或短横线。', 'warning')
    return
  }
  if (newPassword.length < 6 || newPassword.length > 20) {
    showToast('登录密码长度需在 6 ~ 20 位之间。', 'warning')
    return
  }
  if (newPassword !== confirmPassword) {
    showToast('两次输入的密码不一致，请核对。', 'warning')
    return
  }

  securityLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/sys/user/profile/credentials', {
      method: 'POST',
      body: {
        username: trimmedUsername,
        newPassword
      }
    })

    if (res && res.code === 200) {
      showToast('设置成功！后续也可直接使用用户名/邮箱 + 密码登录。', 'success')
      initialCredForm.value.newPassword = ''
      initialCredForm.value.confirmPassword = ''
      await fetchLatestProfile()
    } else if (res?.code === 429) {
      showToast('请求过于频繁，请稍后再试。', 'warning')
    } else {
      showToast(res?.message || '设置失败，请稍后重试。', 'error')
    }
  } catch (err) {
    const status = err?.response?.status || err?.statusCode
    if (status === 429) {
      showToast('请求过于频繁，请稍后再试。', 'warning')
    } else {
      showToast(err?.data?.message || '网络异常，登录凭证设置失败。', 'error')
    }
  } finally {
    securityLoading.value = false
  }
}

const submitPasswordChange = async () => {
  const oldPassword = passwordForm.value.oldPassword || ''
  const newPassword = passwordForm.value.newPassword || ''
  const confirmPassword = passwordForm.value.confirmPassword || ''

  if (!oldPassword.trim()) {
    showToast('请输入原密码。', 'warning')
    return
  }
  if (newPassword.length < 6 || newPassword.length > 20) {
    showToast('新密码长度需在 6 ~ 20 位之间。', 'warning')
    return
  }
  if (newPassword !== confirmPassword) {
    showToast('两次输入的新密码不一致，请核对。', 'warning')
    return
  }

  securityLoading.value = true
  try {
    const res = await $apiFetch('/api/v1/sys/user/profile/password', {
      method: 'POST',
      body: {
        oldPassword,
        newPassword
      }
    })

    if (res && res.code === 200) {
      passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
      showProfileModal.value = false
      await logoutUser('密码修改成功，请使用新密码重新登录。')
      openGlobalAuth(true)
    } else {
      showToast(res?.message || '密码修改失败，请检查原密码是否正确。', 'error')
    }
  } catch (err) {
    showToast(err?.data?.message || '网络异常，密码修改失败。', 'error')
  } finally {
    securityLoading.value = false
  }
}

const handleKeydown = (event) => {
  if (event.key === 'Escape' && showProfileModal.value) {
    showProfileModal.value = false
  }
}

onMounted(() => {
  if (import.meta.client) {
    window.addEventListener('keydown', handleKeydown)
  }
})

onBeforeUnmount(() => {
  clearCountdownTimer()
  if (import.meta.client) {
    window.removeEventListener('keydown', handleKeydown)
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
.global-profile-overlay {
  position: fixed !important;
  top: 0 !important; left: 0 !important; right: 0 !important; bottom: 0 !important;
  width: 100vw !important; height: 100vh !important;
  padding: 1rem !important;
  background-color: rgba(15, 23, 42, 0.6) !important;
  backdrop-filter: blur(12px) !important;
  z-index: 999999 !important;
  display: flex !important; align-items: flex-start; justify-content: center;
  overflow-y: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.global-profile-overlay::-webkit-scrollbar {
  display: none;
}
/* 🎯 调整六：抹去原生写死的白色背景及浅灰色边框，全量交由上层类名代理 */
.global-profile-window {
  position: relative !important; width: 100% !important; max-width: 420px !important;
  margin: auto !important;
  padding: 1.75rem 1.75rem !important; border-radius: 1.25rem !important;
  box-shadow: 0 25px 60px -15px rgba(15, 23, 42, 0.3) !important;
  overflow: visible !important;
}
.animate-modal-pop { animation: modalPop 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards !important; }
@keyframes modalPop { from { opacity: 0; transform: scale(0.95) translateY(12px); } to { opacity: 1; transform: scale(1) translateY(0); } }
.modal-fade-enter-active, .modal-fade-leave-active { transition: opacity 0.2s ease; }
.modal-fade-enter-from, .modal-fade-leave-to { opacity: 0; }
</style>