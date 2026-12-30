<template>
  <header class="official-header">
    <div class="header-inner">
      <!-- Agency Brand Block -->
      <div class="header-brand-block cursor-pointer" @click="handleBrandClick">
        <div class="logo-container">
          <img :src="logoUrl" alt="និយ័តករមូលបត្រកម្ពុជា" class="serc-logo-img" />
        </div>
        <div class="header-titles-col">
          <div class="title-top-row">
            <span class="khmer-agency-name font-moul">និយ័តករមូលបត្រកម្ពុជា</span>
          </div>
          <div class="english-agency-name">
            SECURITIES AND EXCHANGE REGULATOR OF CAMBODIA
          </div>
          <div class="subtitle-text" :title="subtitle">
            {{ subtitle }}
          </div>
        </div>
      </div>

      <!-- Header Actions Block -->
      <div class="header-actions-block">
        <!-- Live Clock -->
        <div class="header-clock" :title="currentDateTime">
          <v-icon icon="mdi-clock-outline" size="15" color="#d97706" class="mr-1 flex-shrink-0"></v-icon>
          <span class="clock-text clock-full">{{ currentDateTime }}</span>
          <span class="clock-text clock-short">{{ currentTimeStr }}</span>
        </div>

        <!-- Optional Extra Actions Slot -->
        <slot name="extra-actions" />

        <!-- Link to Google-Style Personal Calendar -->
        <router-link
          to="/calendar"
          :class="['nav-header-link', { 'router-link-exact-active': activePage === 'calendar' }]"
          title="ប្រតិទិនកាលវិភាគថ្នាក់ដឹកនាំ (Leadership Calendar)"
        >
          <v-icon icon="mdi-calendar-month-outline" size="16" color="#1e3a8a"></v-icon>
          <span class="label-full">ប្រតិទិនថ្នាក់ដឹកនាំ</span>
          <span class="label-short">ប្រតិទិន</span>
        </router-link>

        <!-- Link to Events Management -->
        <router-link
          v-if="!authStore.isAssistant || authStore.canCreateGeneral || authStore.isAdmin"
          to="/events"
          :class="['nav-header-link', { 'router-link-exact-active': activePage === 'events' }]"
          title="តារាងគ្រប់គ្រងកម្មវិធី (Events Directory)"
        >
          <v-icon icon="mdi-format-list-bulleted" size="16" color="#1e3a8a"></v-icon>
          <span class="label-full">តារាងកម្មវិធី</span>
          <span class="label-short">កម្មវិធី</span>
        </router-link>

        <!-- Public Display Link -->
        <router-link
          v-if="showPublicDisplay"
          to="/"
          class="public-display-link"
          title="ផ្ទាំងបង្ហាញកាលវិភាគសាធារណៈ (Public Display)"
        >
          <v-icon icon="mdi-monitor-dashboard" size="16" color="#1e3a8a"></v-icon>
          <span class="label-full">ផ្ទាំងបង្ហាញកាលវិភាគ</span>
          <span class="label-short">ផ្ទាំងបង្ហាញ</span>
        </router-link>

        <!-- Settings Menu Dropdown & Direct Link (Only for authorized users) -->
        <v-menu v-if="showSettings && authStore.canManageSettings" location="bottom end" transition="slide-y-transition">
          <template #activator="{ props }">
            <button
              v-bind="props"
              :class="['btn-header-settings', { active: activePage === 'settings' }]"
              title="ការកំណត់ប្រព័ន្ធ (Settings)"
            >
              <v-icon icon="mdi-cog-outline" size="16" color="#1e3a8a" class="mr-1"></v-icon>
              <span>ការកំណត់</span>
              <v-icon icon="mdi-chevron-down" size="14" color="#64748b" class="ml-1"></v-icon>
            </button>
          </template>
          <v-list density="compact" class="settings-menu-list elevation-4" min-width="230" theme="light">
            <div class="px-3 py-2 border-b bg-slate-50">
              <div class="font-weight-bold text-caption text-blue-900">ការកំណត់ប្រព័ន្ធ (Settings)</div>
              <div class="text-caption text-slate-500" style="font-size: 0.68rem !important;">គ្រប់គ្រងទិន្នន័យគោល និងសិទ្ធិ</div>
            </div>
            <v-list-item @click="$router.push('/settings')">
              <template #prepend>
                <v-icon icon="mdi-tune" size="17" color="#1e3a8a"></v-icon>
              </template>
              <v-list-item-title class="text-caption font-weight-medium">ផ្ទាំងកំណត់ទាំងអស់ (All Settings)</v-list-item-title>
            </v-list-item>
            <v-divider class="my-1"></v-divider>
            <v-list-item @click="$router.push('/settings?tab=types')">
              <template #prepend>
                <v-icon icon="mdi-format-list-bulleted-type" size="17" color="#2563eb"></v-icon>
              </template>
              <v-list-item-title class="text-caption font-weight-medium">ប្រភេទកម្មវិធី (Event Types)</v-list-item-title>
            </v-list-item>
            <v-list-item @click="$router.push('/settings?tab=statuses')">
              <template #prepend>
                <v-icon icon="mdi-flag-variant-outline" size="17" color="#d97706"></v-icon>
              </template>
              <v-list-item-title class="text-caption font-weight-medium">ស្ថានភាពកម្មវិធី (Event Statuses)</v-list-item-title>
            </v-list-item>
            <v-list-item @click="$router.push('/settings?tab=locations')">
              <template #prepend>
                <v-icon icon="mdi-map-marker-multiple-outline" size="17" color="#059669"></v-icon>
              </template>
              <v-list-item-title class="text-caption font-weight-medium">ទីតាំង / បន្ទប់ប្រជុំ (Locations)</v-list-item-title>
            </v-list-item>
            <v-list-item @click="$router.push('/settings?tab=permissions')">
              <template #prepend>
                <v-icon icon="mdi-shield-account-outline" size="17" color="#4f46e5"></v-icon>
              </template>
              <v-list-item-title class="text-caption font-weight-medium">សិទ្ធិអ្នកប្រើប្រាស់ (User Permissions)</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>

        <!-- Telegram Notifications Connect Button -->
        <button
          v-if="authStore.isAuthenticated"
          :class="['btn-header-telegram', { 'is-connected': telegramConnected }]"
          :title="telegramConnected ? 'Telegram បានភ្ជាប់រួចរាល់ (@' + (telegramUsername || '') + ')' : 'ភ្ជាប់ការជូនដំណឹងតាម Telegram'"
          @click="showTelegramDialog = true"
        >
          <svg class="telegram-nav-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
          </svg>
          <span class="telegram-nav-text">
            <span class="label-full">{{ telegramConnected ? 'Telegram' : 'ភ្ជាប់ Telegram' }}</span>
            <span class="label-short">Telegram</span>
          </span>
          <span v-if="telegramConnected" class="telegram-active-dot"></span>
        </button>

        <!-- User Profile Badge -->
        <div class="admin-profile-badge">
          <v-avatar size="28" color="#eff6ff" class="profile-avatar mr-2">
            <v-icon icon="mdi-account" color="#1e3a8a" size="18"></v-icon>
          </v-avatar>
          <div class="profile-text-col mr-1">
            <div class="admin-name">{{ authStore.displayName }}</div>
            <div class="admin-role">{{ computedRoleText }}</div>
          </div>
          <v-btn
            icon="mdi-logout"
            size="x-small"
            variant="text"
            color="#ef4444"
            title="ចាកចេញ (Logout)"
            @click="confirmLogout = true"
          />
        </div>
      </div>
    </div>

    <!-- Royal Decorative Stripe -->
    <div class="decorative-royal-stripe"></div>

    <!-- Built-in Logout Confirmation Dialog -->
    <v-dialog v-model="confirmLogout" max-width="380">
      <v-card class="dialog-rounded-card pa-5 text-center" theme="light">
        <v-icon icon="mdi-logout" size="40" color="#1e3a8a" class="mx-auto mb-2"></v-icon>
        <div class="text-subtitle-1 font-weight-bold text-slate-900 mb-2">ចាកចេញពីប្រព័ន្ធ?</div>
        <div class="text-caption text-slate-600 mb-4">តើអ្នកពិតជាចង់ចាកចេញពីគណនីនេះមែនទេ?</div>
        <div class="d-flex justify-center gap-2">
          <button class="btn-dialog-cancel" @click="confirmLogout = false">បោះបង់</button>
          <button class="btn-delete-confirm" @click="handleLogout">ចាកចេញ</button>
        </div>
      </v-card>
    </v-dialog>

    <!-- Telegram Connect Dialog -->
    <TelegramConnectDialog
      v-model="showTelegramDialog"
      @status-changed="onTelegramStatusChanged"
    />
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import logoUrl from '@/assets/logo.png'
import useAuthStore from '@/stores/auth'
import TelegramConnectDialog from '@/components/TelegramConnectDialog.vue'
import eventApi from '@/services/api'

const props = defineProps({
  badge: {
    type: String,
    default: '',
  },
  subtitle: {
    type: String,
    default: 'ប្រព័ន្ធគ្រប់គ្រងកម្មវិធី និងកិច្ចប្រជុំផ្លូវការរបស់ ន.ម.ក.',
  },
  activePage: {
    type: String,
    default: 'events',
  },
  showSettings: {
    type: Boolean,
    default: true,
  },
  showPublicDisplay: {
    type: Boolean,
    default: true,
  },
  showEventsLink: {
    type: Boolean,
    default: false,
  },
  roleText: {
    type: String,
    default: 'Super User',
  },
})

const router = useRouter()
const authStore = useAuthStore()

const currentDateTime = ref('')
const currentTimeStr = ref('')
const confirmLogout = ref(false)
const showTelegramDialog = ref(false)
const telegramConnected = ref(false)
const telegramUsername = ref('')
let clockTimer = null

const onTelegramStatusChanged = (status) => {
  telegramConnected.value = Boolean(status && status.is_connected)
  telegramUsername.value = status ? status.telegram_username : ''
}

const computedRoleText = computed(() => {
  if (props.roleText && props.roleText !== 'Super User') {
    return props.roleText
  }
  const role = authStore.userRoleText
  if (typeof role === 'object' && role !== null) {
    return role.NAME || role.name || role.NAME_KH || 'ថ្នាក់ដឹកនាំ'
  }
  return role || 'Super User'
})

const handleBrandClick = () => {
  if (props.activePage === 'settings') {
    router.push('/events')
  } else {
    router.push('/')
  }
}

const handleLogout = () => {
  authStore.logout()
  confirmLogout.value = false
  router.push('/login')
}

onMounted(async () => {
  if (authStore.isAuthenticated && !authStore.permissions) {
    try {
      await authStore.fetchMyPermissions()
    } catch (e) {
      console.warn('Failed to load permissions in AdminHeader:', e)
    }
  }

  // Check Telegram status
  if (authStore.isAuthenticated) {
    try {
      const res = await eventApi.getTelegramStatus()
      if (res.status === 'success' && res.data) {
        telegramConnected.value = Boolean(res.data.is_connected)
        telegramUsername.value = res.data.telegram_username || ''
      }
    } catch (e) {
      // Ignore
    }
  }

  const updateClock = () => {
    const now = new Date()
    const day = String(now.getDate()).padStart(2, '0')
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const year = now.getFullYear()
    const dmy = `${day}/${month}/${year}`
    const timeStr = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
    const shortTime = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    const khmerWeekdays = ['ថ្ងៃអាទិត្យ', 'ថ្ងៃចន្ទ', 'ថ្ងៃអង្គារ', 'ថ្ងៃពុធ', 'ថ្ងៃព្រហស្បតិ៍', 'ថ្ងៃសុក្រ', 'ថ្ងៃសៅរ៍']
    const weekday = khmerWeekdays[now.getDay()]
    currentDateTime.value = `${weekday}, ${dmy}, ${timeStr}`
    currentTimeStr.value = shortTime
  }
  updateClock()
  clockTimer = setInterval(updateClock, 1000)
})

onUnmounted(() => {
  if (clockTimer) {
    clearInterval(clockTimer)
  }
})
</script>

<style scoped>
.official-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background-color: #ffffff !important;
  border-bottom: 1px solid rgba(30, 58, 138, 0.1);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  backdrop-filter: blur(12px);
  width: 100%;
}

.header-inner {
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding: 0 1rem;
  height: 62px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  box-sizing: border-box;
}

.header-brand-block {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
  flex-shrink: 0;
  cursor: pointer;
}

.logo-container {
  padding: 3px;
  border-radius: 10px;
  background-color: #ffffff;
  border: 1px solid rgba(30, 58, 138, 0.15);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.logo-container:hover {
  transform: scale(1.05);
}

.serc-logo-img {
  width: 40px;
  height: 40px;
  object-fit: contain;
}

.header-titles-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.title-top-row {
  display: flex;
  align-items: center;
  min-width: 0;
}

.khmer-agency-name {
  font-size: 0.92rem;
  font-weight: 700;
  color: #172554 !important;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.font-moul {
  font-family: 'Moul', 'Khmer OS Muol Light', serif !important;
}

.english-agency-name {
  font-size: 0.68rem;
  font-weight: 700;
  color: #1e3a8a !important;
  letter-spacing: 0.02em;
  line-height: 1.2;
  margin: 0.05rem 0 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 340px;
}

.subtitle-text {
  font-size: 0.68rem;
  font-weight: 500;
  color: #64748b !important;
  margin: 0.05rem 0 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 300px;
}

/* Responsively hide/adjust brand items on smaller screens */
@media (max-width: 1400px) {
  .english-agency-name {
    display: none;
  }
  .subtitle-text {
    max-width: 220px;
  }
}

@media (max-width: 1100px) {
  .subtitle-text {
    display: none;
  }
}

.header-actions-block {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
  margin-left: auto;
}

/* Universal action button baseline styling */
.header-clock,
.nav-header-link,
.public-display-link,
.btn-header-settings,
.btn-header-telegram,
.admin-profile-badge {
  display: inline-flex !important;
  align-items: center !important;
  height: 34px !important;
  box-sizing: border-box !important;
  white-space: nowrap !important;
  flex-shrink: 0 !important;
  border-radius: 8px !important;
  font-size: 0.74rem !important;
  font-weight: 700 !important;
}

/* Live Clock */
.header-clock {
  padding: 0 0.55rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
}

.clock-text {
  font-size: 0.73rem;
  font-weight: 600;
  color: #334155;
  white-space: nowrap;
}

.clock-full {
  display: none;
}
.clock-short {
  display: inline;
}

@media (min-width: 1600px) {
  .clock-full {
    display: inline;
  }
  .clock-short {
    display: none;
  }
}

@media (max-width: 1260px) {
  .header-clock {
    display: none !important;
  }
}

/* Responsive labels */
.label-full {
  display: inline;
}
.label-short {
  display: none;
}

@media (max-width: 1440px) {
  .label-full {
    display: none !important;
  }
  .label-short {
    display: inline !important;
  }
}

/* Navigation links */
.nav-header-link {
  gap: 0.3rem;
  padding: 0 0.55rem;
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1e3a8a !important;
  text-decoration: none;
  transition: all 0.15s ease;
}

.nav-header-link:hover {
  background-color: #dbeafe;
}

.public-display-link {
  gap: 0.3rem;
  padding: 0 0.55rem;
  background-color: #f1f5f9;
  border: 1px solid #e2e8f0;
  color: #1e3a8a !important;
  text-decoration: none;
  transition: all 0.15s ease;
}

.public-display-link:hover {
  background-color: #e2e8f0;
}

.btn-header-settings {
  gap: 0.2rem;
  padding: 0 0.55rem;
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1e3a8a !important;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-header-settings:hover {
  background-color: #dbeafe;
  border-color: #93c5fd;
}

.btn-header-settings.active {
  background-color: #fef3c7;
  border-color: #fde68a;
  color: #92400e !important;
}

.settings-menu-list {
  border-radius: 12px !important;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

/* Telegram Button */
.btn-header-telegram {
  gap: 0.3rem;
  padding: 0 0.55rem;
  background-color: #f0f9ff;
  border: 1px solid #bae6fd;
  color: #0284c7;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-header-telegram:hover {
  background-color: #e0f2fe;
  border-color: #7dd3fc;
}

.btn-header-telegram.is-connected {
  background-color: #f0fdf4;
  border-color: #bbf7d0;
  color: #15803d;
}

.btn-header-telegram.is-connected:hover {
  background-color: #dcfce7;
  border-color: #86efac;
}

.telegram-nav-icon {
  flex-shrink: 0;
  color: #0088cc;
}

.btn-header-telegram.is-connected .telegram-nav-icon {
  color: #10b981;
}

.telegram-nav-text {
  white-space: nowrap;
}

.telegram-active-dot {
  width: 7px;
  height: 7px;
  background-color: #10b981;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.3);
}

/* Profile Badge */
.admin-profile-badge {
  padding: 0 0.45rem;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
}

.profile-avatar {
  flex-shrink: 0;
}

.profile-text-col {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.admin-name {
  font-size: 0.74rem;
  font-weight: 700;
  color: #1e293b;
  max-width: 105px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.admin-role {
  font-size: 0.62rem;
  color: #d97706;
  font-weight: 700;
  text-transform: uppercase;
  max-width: 105px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 1400px) {
  .admin-role {
    display: none;
  }
}

.decorative-royal-stripe {
  height: 4px;
  width: 100%;
  background: linear-gradient(90deg, #172554 0%, #f59e0b 50%, #172554 100%);
}

.dialog-rounded-card {
  background: #ffffff !important;
  border-radius: 20px !important;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25) !important;
  border: 1px solid rgba(30, 58, 138, 0.15) !important;
  color: #0f172a !important;
}

.btn-dialog-cancel {
  padding: 0.45rem 1rem;
  border-radius: 8px;
  background: #ffffff !important;
  border: 1px solid #cbd5e1 !important;
  color: #475569 !important;
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  margin-right: 0.65rem;
  transition: all 0.15s ease;
}

.btn-dialog-cancel:hover {
  background-color: #f1f5f9 !important;
}

.btn-delete-confirm {
  padding: 0.48rem 1.25rem;
  border-radius: 8px;
  background: #ef4444 !important;
  color: #ffffff !important;
  font-size: 0.75rem;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.btn-delete-confirm:hover {
  background-color: #dc2626 !important;
}

@media (max-width: 768px) {
  .label-full, .label-short, .profile-text-col {
    display: none !important;
  }
}

@media (max-width: 600px) {
  .header-inner {
    padding: 0 0.5rem !important;
    height: 52px !important;
    gap: 0.35rem !important;
  }
  .header-brand-block {
    gap: 0.45rem !important;
  }
  .logo-container {
    padding: 2px !important;
    border-radius: 8px !important;
  }
  .serc-logo-img {
    width: 30px !important;
    height: 30px !important;
  }
  .khmer-agency-name {
    font-size: 0.8rem !important;
    max-width: 170px !important;
  }
  .header-actions-block {
    gap: 0.25rem !important;
  }
  .nav-header-link,
  .public-display-link,
  .btn-header-telegram,
  .btn-header-settings {
    height: 32px !important;
    padding: 0 0.4rem !important;
  }
  .admin-profile-badge {
    height: 32px !important;
    padding: 0 0.3rem !important;
  }
  .profile-avatar {
    margin-right: 0.2rem !important;
  }
}

@media (max-width: 480px) {
  .header-inner {
    padding: 0 0.35rem !important;
    gap: 0.25rem !important;
  }
  .khmer-agency-name {
    font-size: 0.72rem !important;
    max-width: 135px !important;
  }
  /* On very compact screens, hide the current page link since the user is already on it */
  .nav-header-link.router-link-exact-active {
    display: none !important;
  }
  .nav-header-link,
  .public-display-link,
  .btn-header-telegram,
  .btn-header-settings {
    height: 30px !important;
    padding: 0 0.35rem !important;
  }
  .admin-profile-badge {
    height: 30px !important;
    padding: 0 0.2rem !important;
  }
}
</style>
