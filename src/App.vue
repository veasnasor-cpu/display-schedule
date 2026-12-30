<template>
  <v-app>
    <v-main>
      <router-view />
    </v-main>
  </v-app>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import useAuthStore from '@/stores/auth'
import { startIdleTimeout } from '@/utils/idleTimeout'
import { redirectToSsoLogin } from '@/utils/sso'

const authStore = useAuthStore()
let stopIdleWatcher = null

onMounted(() => {
  stopIdleWatcher = startIdleTimeout({
    isAuthenticated: () => Boolean(localStorage.getItem('serc_event_token')),
    onIdle: async () => {
      await authStore.logout()
      await redirectToSsoLogin('/')
    },
  })
})

onUnmounted(() => {
  if (stopIdleWatcher) stopIdleWatcher()
})
</script>
