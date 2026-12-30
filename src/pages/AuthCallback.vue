<template>
  <div class="d-flex flex-column align-center justify-center min-vh-100 pa-6 text-center">
    <template v-if="error">
      <v-icon size="48" color="error" class="mb-3">mdi-alert-circle-outline</v-icon>
      <div class="text-h6 mb-2">SSO Sign-In Failed</div>
      <div class="text-body-2 text-medium-emphasis mb-4">{{ error }}</div>
      <v-btn color="primary" @click="retryLogin">Try Sign In Again</v-btn>
    </template>
    <template v-else>
      <v-progress-circular indeterminate color="primary" size="48" class="mb-4" />
      <div class="text-body-1">Completing Single Sign-On...</div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { handleSsoCallback, redirectToSsoLogin } from '@/utils/sso'
import useAuthStore from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const error = ref('')

async function retryLogin() {
  await redirectToSsoLogin('/')
}

onMounted(async () => {
  try {
    const result = await handleSsoCallback(route.query)
    await authStore.completeSsoLogin(result.token, result.user)
    const target = result.returnTo && result.returnTo !== '/auth/callback' ? result.returnTo : '/'
    router.replace(target)
  } catch (err) {
    error.value = err?.message || 'Unable to complete SSO authentication.'
  }
})
</script>
