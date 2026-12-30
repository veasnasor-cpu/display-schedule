<template>
  <div class="serc-login-page">
    <div class="login-center-wrapper">
      <v-card class="serc-login-card" elevation="12" theme="light">
        <!-- Top Decorative Royal Stripe (Blue -> Amber -> Blue) -->
        <div class="decorative-royal-stripe"></div>

        <v-card-text class="pa-7 pa-sm-9">
          <!-- 1. Middle-Centered Logo -->
          <div class="logo-box-center mb-4">
            <div class="logo-container">
              <img :src="logoUrl" alt="និយ័តករមូលបត្រកម្ពុជា" class="serc-logo-img" />
            </div>
          </div>

          <!-- 2. Official Khmer & English Agency Headers -->
          <div class="text-center mb-5">
            <h1 class="khmer-agency-title font-moul mb-1">
              និយ័តករមូលបត្រកម្ពុជា
            </h1>
            <div class="english-agency-title mb-2">
              SECURITIES AND EXCHANGE REGULATOR OF CAMBODIA
            </div>
            
            <div class="d-inline-flex align-center official-badge">
              <span class="gold-dot mr-1"></span>
              <span>ច្រកចូលគ្រប់គ្រងកាលវិភាគ និងកម្មវិធី</span>
            </div>
          </div>

          <!-- 3. Super User Credentials Banner -->
          <div class="superuser-box mb-5">
            <div class="d-flex align-center justify-space-between">
              <div class="d-flex align-center">
                <v-icon icon="mdi-shield-crown" color="#d97706" size="22" class="mr-2"></v-icon>
                <div>
                  <div class="superuser-title">ច្រកចូល SUPER USER</div>
                  <div class="superuser-text">
                    User: <strong class="text-slate-900">sna</strong> &nbsp;|&nbsp; Pass: <strong class="text-slate-900">sna7home</strong>
                  </div>
                </div>
              </div>
              <v-btn
                size="small"
                variant="flat"
                class="btn-fill font-weight-bold"
                @click="autoFillSuperUser"
              >
                <v-icon icon="mdi-flash" size="15" class="mr-1"></v-icon>
                បំពេញ
              </v-btn>
            </div>
          </div>

          <!-- 4. Error Alert -->
          <v-alert
            v-if="errorMessage"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-4"
            closable
            @click:close="errorMessage = ''"
          >
            {{ errorMessage }}
          </v-alert>

          <!-- 5. Form Fields -->
          <v-form @submit.prevent="handleLogin">
            <div class="form-group mb-4">
              <label class="field-label mb-1 d-block">
                <v-icon icon="mdi-account" size="16" class="mr-1 text-serc-blue"></v-icon>
                ឈ្មោះគណនី (Username)
              </label>
              <v-text-field
                v-model="username"
                placeholder="បញ្ចូលឈ្មោះគណនី (ឧ. sna)"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                prepend-inner-icon="mdi-account-outline"
                hide-details="auto"
                :rules="[v => !!v || 'សូមបញ្ចូលឈ្មោះគណនី']"
                required
              />
            </div>

            <div class="form-group mb-4">
              <label class="field-label mb-1 d-block">
                <v-icon icon="mdi-lock" size="16" class="mr-1 text-serc-blue"></v-icon>
                ពាក្យសម្ងាត់ (Password)
              </label>
              <v-text-field
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="បញ្ចូលពាក្យសម្ងាត់ (ឧ. sna7home)"
                variant="outlined"
                density="comfortable"
                color="#1e3a8a"
                bg-color="#f8fafc"
                prepend-inner-icon="mdi-lock-outline"
                :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
                @click:append-inner="showPassword = !showPassword"
                hide-details="auto"
                :rules="[v => !!v || 'សូមបញ្ចូលពាក្យសម្ងាត់']"
                required
              />
            </div>

            <div class="d-flex align-center justify-space-between mb-5">
              <v-checkbox
                v-model="rememberMe"
                label="ចងចាំគណនី (Remember me)"
                color="#1e3a8a"
                density="compact"
                hide-details
                class="remember-checkbox"
              />
            </div>

            <!-- Submit Button -->
            <v-btn
              type="submit"
              block
              size="large"
              class="btn-submit"
              :loading="loading"
            >
              <v-icon icon="mdi-login-variant" class="mr-2" size="20"></v-icon>
              <span>ចូលប្រើប្រព័ន្ធ / SIGN IN</span>
            </v-btn>
          </v-form>

          <!-- 6. Back Link -->
          <div v-if="authStore.isAuthenticated" class="text-center mt-6">
            <v-btn
              variant="text"
              size="small"
              to="/"
              class="back-link text-none"
            >
              <v-icon icon="mdi-arrow-left-circle-outline" size="17" class="mr-1 text-serc-blue"></v-icon>
              ត្រឡប់ទៅផ្ទាំងបង្ហាញកាលវិភាគ (View Display Screen)
            </v-btn>
          </div>
        </v-card-text>
      </v-card>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import logoUrl from '@/assets/logo.png'
import useAuthStore from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const username = ref('sna')
const password = ref('sna7home')
const showPassword = ref(false)
const rememberMe = ref(true)
const loading = ref(false)
const errorMessage = ref('')

const autoFillSuperUser = () => {
  username.value = 'sna'
  password.value = 'sna7home'
  errorMessage.value = ''
}

const handleLogin = async () => {
  if (!username.value || !password.value) {
    errorMessage.value = 'សូមបញ្ចូលឈ្មោះគណនី និងពាក្យសម្ងាត់!'
    return
  }

  loading.value = true
  errorMessage.value = ''

  try {
    await authStore.login(username.value, password.value)
    const redirectPath = route.query.redirect
    if (redirectPath && redirectPath !== '/login') {
      router.push(redirectPath)
    } else if (authStore.isAssistant) {
      router.push('/calendar')
    } else {
      router.push('/events')
    }
  } catch (err) {
    errorMessage.value = err.message || 'ការចូលប្រើប្រព័ន្ធមិនត្រឹមត្រូវ សូមពិនិត្យឈ្មោះ និងពាក្យសម្ងាត់!'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* Page Container following TopManagementSchedule background */
.serc-login-page {
  background-color: #2f3191 !important;
  min-height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  font-family: 'Khmer OS Siemreap', 'Khmer OS Siem Reap', 'Siemreap', sans-serif !important;
  position: fixed;
  inset: 0;
  overflow-y: auto;
  z-index: 10;
}

.login-center-wrapper {
  width: 100%;
  max-width: 480px;
  margin: auto;
}

/* Pristine White Card from TopManagementSchedule */
.serc-login-card {
  background: #ffffff !important;
  border-radius: 20px !important;
  border: 1px solid rgba(30, 58, 138, 0.12) !important;
  box-shadow: 0 20px 40px -4px rgba(0, 0, 0, 0.25) !important;
  overflow: hidden;
}

/* Royal Accent Stripe from TopManagementSchedule */
.decorative-royal-stripe {
  height: 4.5px;
  width: 100%;
  background: linear-gradient(90deg, #172554 0%, #f59e0b 50%, #172554 100%);
}

/* Centered Logo Container */
.logo-box-center {
  display: flex;
  justify-content: center;
}

.logo-container {
  width: 82px;
  height: 82px;
  padding: 6px;
  border-radius: 16px;
  background-color: #ffffff;
  border: 1px solid rgba(30, 58, 138, 0.15);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
}

.logo-container:hover {
  transform: scale(1.05);
}

.serc-logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* Typography matching TopManagementSchedule */
.khmer-agency-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: #172554 !important;
  letter-spacing: 0.02em;
}

.font-moul {
  font-family: 'Moul', 'Khmer OS Muol Light', serif !important;
}

.english-agency-title {
  font-size: 0.72rem;
  font-weight: 700;
  color: #1e3a8a !important;
  letter-spacing: 0.03em;
  line-height: 1.25;
}

.gold-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background-color: #f59e0b;
  display: inline-block;
}

.official-badge {
  font-size: 0.72rem;
  font-weight: 700;
  color: #92400e !important;
  background-color: #fef3c7 !important;
  border: 1px solid rgba(245, 158, 11, 0.35);
  padding: 0.2rem 0.65rem;
  border-radius: 6px;
}

/* Super User Box */
.superuser-box {
  background-color: #eff6ff !important;
  border: 1px dashed #bfdbfe !important;
  border-radius: 12px;
  padding: 0.75rem 1rem;
}

.superuser-title {
  color: #1e3a8a;
  font-size: 0.75rem;
  font-weight: 700;
}

.superuser-text {
  color: #475569;
  font-size: 0.75rem;
}

.btn-fill {
  background-color: #1e3a8a !important;
  color: #ffffff !important;
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 6px;
  transition: background-color 0.15s ease;
}

.btn-fill:hover {
  background-color: #172554 !important;
}

/* Form Styles */
.field-label {
  font-size: 0.8rem;
  color: #334155;
  font-weight: 600;
}

.text-serc-blue {
  color: #1e3a8a !important;
}

.remember-checkbox :deep(.v-label) {
  font-size: 0.8rem;
  color: #64748b;
}

/* Submit Action Button matching TopManagementSchedule button */
.btn-submit {
  background-color: #1e3a8a !important;
  color: #ffffff !important;
  font-size: 0.82rem;
  font-weight: 700;
  border-radius: 10px;
  height: 46px;
  box-shadow: 0 2px 6px rgba(30, 58, 138, 0.25);
  transition: background-color 0.15s ease, transform 0.15s ease;
}

.btn-submit:hover {
  background-color: #172554 !important;
  transform: translateY(-1px);
}

.back-link {
  color: #64748b;
  font-size: 0.78rem;
  font-weight: 600;
}

.back-link:hover {
  color: #1e3a8a;
}
</style>