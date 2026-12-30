<template>
  <v-dialog v-model="internalOpen" max-width="500" persistent theme="light">
    <v-card class="telegram-dialog-card rounded-xl overflow-hidden elevation-12">
      <!-- Gradient Header -->
      <div class="telegram-header px-6 py-4 text-white d-flex align-center justify-space-between">
        <div class="d-flex align-center">
          <div class="telegram-icon-box mr-3 d-flex align-center justify-center">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="#0088cc">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
            </svg>
          </div>
          <div>
            <div class="font-weight-bold text-subtitle-1">ការជូនដំណឹង Telegram Bot</div>
            <div class="text-caption text-blue-100" style="font-size: 0.72rem !important;">
              Telegram Notification Center
            </div>
          </div>
        </div>
        <button class="btn-close-dialog" @click="close">
          <v-icon icon="mdi-close" size="18"></v-icon>
        </button>
      </div>

      <v-card-text class="pa-6">
        <!-- Loading State -->
        <div v-if="loading" class="py-10 text-center">
          <v-progress-circular indeterminate color="#0088cc" size="44"></v-progress-circular>
          <div class="text-caption text-slate-500 mt-3 font-weight-medium">កំពុងពិនិត្យស្ថានភាព Telegram...</div>
        </div>

        <!-- 1. CONNECTED STATE -->
        <div v-else-if="status.is_connected" class="connected-view">
          <div class="connected-badge-card pa-4 rounded-lg border mb-4 text-center">
            <div class="d-inline-flex align-center justify-center success-avatar mb-2">
              <v-icon icon="mdi-check-decagram" size="32" color="#10b981"></v-icon>
            </div>
            <div class="font-weight-bold text-slate-800 text-subtitle-2">
              គណនី Telegram ត្រូវបានភ្ជាប់រួចរាល់
            </div>
            <div class="text-caption text-slate-500 mt-1">
              <span v-if="status.telegram_username" class="font-weight-bold text-blue-600">
                @{{ status.telegram_username }}
              </span>
              <span v-else>Telegram User</span>
              <span v-if="status.first_name || status.last_name"> ({{ status.first_name }} {{ status.last_name }})</span>
            </div>
          </div>

          <!-- Notification Preferences Toggles -->
          <div class="preferences-box pa-4 rounded-lg bg-slate-50 border mb-4">
            <div class="font-weight-bold text-caption text-slate-700 mb-3 text-uppercase">
              ជម្រើសនៃការជូនដំណឹង (Preferences)
            </div>

            <div class="d-flex align-center justify-space-between py-2 border-b">
              <div class="d-flex align-center">
                <v-icon icon="mdi-calendar-account" size="20" color="#2563eb" class="mr-2"></v-icon>
                <div>
                  <div class="text-body-2 font-weight-medium text-slate-800">កាលវិភាគផ្ទាល់ខ្លួន</div>
                  <div class="text-caption text-slate-500">Personal schedule & meetings</div>
                </div>
              </div>
              <v-switch
                v-model="status.subscribe_personal"
                color="#0088cc"
                hide-details
                density="compact"
                @update:model-value="savePreferences"
              ></v-switch>
            </div>

            <div class="d-flex align-center justify-space-between py-2">
              <div class="d-flex align-center">
                <v-icon icon="mdi-bullhorn-outline" size="20" color="#d97706" class="mr-2"></v-icon>
                <div>
                  <div class="text-body-2 font-weight-medium text-slate-800">កម្មវិធី និងកិច្ចប្រជុំទូទៅ</div>
                  <div class="text-caption text-slate-500">Institution-wide events</div>
                </div>
              </div>
              <v-switch
                v-model="status.subscribe_general"
                color="#0088cc"
                hide-details
                density="compact"
                @update:model-value="savePreferences"
              ></v-switch>
            </div>
          </div>

          <!-- Test & Unlink Buttons -->
          <div class="d-flex flex-column gap-2">
            <button
              class="btn-test-telegram d-flex align-center justify-center py-2 px-4 rounded-lg"
              :disabled="actionLoading"
              @click="sendTestMessage"
            >
              <v-icon icon="mdi-send-check" size="18" class="mr-2"></v-icon>
              <span>{{ actionLoading ? 'កំពុងផ្ញើ...' : 'ផ្ញើសារតេស្ត (Send Test Alert)' }}</span>
            </button>

            <button
              class="btn-unlink-telegram py-2 px-4 rounded-lg text-caption font-weight-medium text-red-600"
              :disabled="actionLoading"
              @click="unlinkAccount"
            >
              ផ្តាច់ការភ្ជាប់គណនី (Disconnect)
            </button>
          </div>
        </div>

        <!-- 2. NOT CONNECTED STATE (Connect Wizard) -->
        <div v-else class="not-connected-view text-center">
          <p class="text-caption text-slate-600 mb-4 line-height-relaxed">
            ស្កេន <b>QR Code</b> ឬចុចប៊ូតុង <b>"បើក Telegram Bot"</b> ដើម្បីភ្ជាប់គណនីរបស់អ្នកសម្រាប់ទទួលការជូនដំណឹងកាលវិភាគដោយស្វ័យប្រវត្តិ។
          </p>

          <!-- QR Code Frame -->
          <div class="qr-container pa-3 rounded-xl border d-inline-block mx-auto mb-4 bg-white elevation-1">
            <img
              v-if="connectData.qr_code_url"
              :src="connectData.qr_code_url"
              alt="Telegram Bot QR Code"
              class="qr-image rounded"
              width="200"
              height="200"
            />
            <div v-else class="qr-placeholder d-flex align-center justify-center">
              <v-progress-circular indeterminate color="#0088cc" size="32"></v-progress-circular>
            </div>
          </div>

          <!-- Open Telegram Deep-Link Button -->
          <div class="mb-3">
            <a
              :href="connectData.deep_link"
              target="_blank"
              class="btn-open-telegram d-flex align-center justify-center py-3 px-6 rounded-lg text-white font-weight-bold text-decoration-none shadow"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" class="mr-2 flex-shrink-0">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
              </svg>
              <span>បើកកម្មវិធី Telegram (Open Bot)</span>
            </a>
          </div>

          <div class="d-flex align-center justify-center text-caption text-slate-500 gap-1">
            <v-icon icon="mdi-clock-outline" size="14"></v-icon>
            <span>តំណភ្ជាប់មានសុពលភាព ១៥ នាទី</span>
            <button class="btn-refresh-token ml-2 text-blue-600 font-weight-bold" @click="fetchConnectLink">
              បង្កើតឡើងវិញ
            </button>
          </div>
        </div>
      </v-card-text>

      <!-- Feedback Alert -->
      <v-slide-y-transition>
        <div v-if="feedback.message" :class="['dialog-feedback-bar px-6 py-2 text-caption d-flex align-center', feedback.type]">
          <v-icon :icon="feedback.type === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle'" size="16" class="mr-2"></v-icon>
          <span>{{ feedback.message }}</span>
        </div>
      </v-slide-y-transition>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import eventApi from '@/services/api'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  officialId: {
    type: String,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'status-changed'])

const internalOpen = ref(false)
const loading = ref(false)
const actionLoading = ref(false)

const status = ref({
  is_connected: false,
  telegram_username: null,
  first_name: null,
  last_name: null,
  subscribe_personal: true,
  subscribe_general: true,
})

const connectData = ref({
  deep_link: '',
  qr_code_url: '',
  token: '',
})

const feedback = ref({
  message: '',
  type: 'success',
})

let pollInterval = null

watch(() => props.modelValue, (newVal) => {
  internalOpen.value = newVal
  if (newVal) {
    loadData()
  } else {
    stopPolling()
  }
})

watch(internalOpen, (newVal) => {
  emit('update:modelValue', newVal)
  if (!newVal) {
    stopPolling()
  }
})

async function loadData() {
  loading.value = true
  feedback.value.message = ''
  try {
    const res = await eventApi.getTelegramStatus(props.officialId)
    if (res.status === 'success' && res.data) {
      status.value = res.data
      emit('status-changed', res.data)

      if (!status.value.is_connected) {
        await fetchConnectLink()
        startPolling()
      } else {
        stopPolling()
      }
    }
  } catch (err) {
    console.error('Failed to load Telegram status', err)
  } finally {
    loading.value = false
  }
}

async function fetchConnectLink() {
  try {
    const res = await eventApi.getTelegramConnectLink(props.officialId)
    if (res.status === 'success' && res.data) {
      connectData.value = res.data
    }
  } catch (err) {
    console.error('Failed to fetch connect link', err)
  }
}

function startPolling() {
  stopPolling()
  // Poll every 3 seconds to auto-detect when official taps /start
  pollInterval = setInterval(async () => {
    try {
      const res = await eventApi.getTelegramStatus(props.officialId)
      if (res.status === 'success' && res.data && res.data.is_connected) {
        status.value = res.data
        stopPolling()
        showFeedback('🎉 គណនី Telegram ត្រូវបានភ្ជាប់ដោយជោគជ័យ!', 'success')
        emit('status-changed', res.data)
      }
    } catch (e) {
      // Ignore poll error
    }
  }, 3000)
}

function stopPolling() {
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
}

async function savePreferences() {
  try {
    await eventApi.updateTelegramPreferences({
      subscribe_personal: status.value.subscribe_personal,
      subscribe_general: status.value.subscribe_general,
    }, props.officialId)
    showFeedback('បានរក្សាទុកជម្រើសជូនដំណឹង', 'success')
  } catch (err) {
    showFeedback('បរាជ័យក្នុងការរក្សាទុកជម្រើស', 'error')
  }
}

async function sendTestMessage() {
  actionLoading.value = true
  feedback.value.message = ''
  try {
    const res = await eventApi.sendTelegramTest(props.officialId)
    if (res.status === 'success') {
      showFeedback('✅ បានផ្ញើសារតេស្តទៅកាន់ Telegram របស់អ្នកហើយ!', 'success')
    } else {
      showFeedback(res.message || 'បរាជ័យក្នុងការផ្ញើសារតេស្ត', 'error')
    }
  } catch (err) {
    showFeedback(err.message || 'បរាជ័យក្នុងការផ្ញើសារតេស្ត', 'error')
  } finally {
    actionLoading.value = false
  }
}

async function unlinkAccount() {
  if (!confirm('តើអ្នកពិតជាចង់ផ្តាច់គណនី Telegram នេះមែនទេ?')) return

  actionLoading.value = true
  try {
    await eventApi.unlinkTelegram(props.officialId)
    status.value.is_connected = false
    status.value.chat_id = null
    status.value.telegram_username = null
    showFeedback('បានផ្តាច់គណនី Telegram រួចរាល់', 'success')
    emit('status-changed', status.value)
    await fetchConnectLink()
    startPolling()
  } catch (err) {
    showFeedback('បរាជ័យក្នុងការផ្តាច់គណនី', 'error')
  } finally {
    actionLoading.value = false
  }
}

function showFeedback(msg, type = 'success') {
  feedback.value = { message: msg, type }
  setTimeout(() => {
    if (feedback.value.message === msg) {
      feedback.value.message = ''
    }
  }, 5000)
}

function close() {
  internalOpen.value = false
}

onUnmounted(() => {
  stopPolling()
})
</script>

<style scoped>
.telegram-dialog-card {
  font-family: inherit;
  border: 1px solid #e2e8f0;
}

.telegram-header {
  background: linear-gradient(135deg, #1e3a8a 0%, #0088cc 100%);
}

.telegram-icon-box {
  width: 40px;
  height: 40px;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.btn-close-dialog {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s ease;
}

.btn-close-dialog:hover {
  background: rgba(255, 255, 255, 0.35);
}

.connected-badge-card {
  background: #f0fdf4;
  border-color: #bbf7d0 !important;
}

.success-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #dcfce7;
}

.btn-test-telegram {
  background: #f1f5f9;
  color: #1e293b;
  border: 1px solid #cbd5e1;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-test-telegram:hover:not(:disabled) {
  background: #e2e8f0;
  border-color: #94a3b8;
}

.btn-unlink-telegram {
  background: transparent;
  border: none;
  cursor: pointer;
  transition: color 0.15s ease;
}

.btn-unlink-telegram:hover:not(:disabled) {
  text-decoration: underline;
}

.qr-container {
  width: 216px;
  height: 216px;
  border-color: #e2e8f0;
}

.qr-image {
  display: block;
}

.btn-open-telegram {
  background: linear-gradient(135deg, #0088cc 0%, #006699 100%);
  font-size: 0.92rem;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.btn-open-telegram:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 15px -3px rgba(0, 136, 204, 0.4);
}

.btn-refresh-token {
  background: none;
  border: none;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
}

.dialog-feedback-bar {
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

.dialog-feedback-bar.success {
  background: #ecfdf5;
  color: #065f46;
}

.dialog-feedback-bar.error {
  background: #fef2f2;
  color: #991b1b;
}
</style>
