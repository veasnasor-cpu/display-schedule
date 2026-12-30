/**
 * router/index.js
 *
 * Manual routes for ./src/pages/*.vue
 */

// Composables
import { createRouter, createWebHistory } from 'vue-router'
import Index from '@/pages/index.vue'
import TopManagementSchedule from '@/pages/TopManagementSchedule.vue'
import Login from '@/pages/Login.vue'
import AuthCallback from '@/pages/AuthCallback.vue'
import EventManagement from '@/pages/EventManagement.vue'
import SettingsPage from '@/pages/SettingsPage.vue'
import PersonalCalendar from '@/pages/PersonalCalendar.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'DisplayHome',
      component: Index,
      meta: { requiresAuth: true },
    },
    {
      path: '/top-management',
      name: 'TopManagement',
      component: TopManagementSchedule,
    },
    {
      path: '/dg-schedule',
      name: 'DgSchedule',
      component: TopManagementSchedule,
    },
    {
      path: '/login',
      name: 'Login',
      component: Login,
    },
    {
      path: '/auth/callback',
      name: 'AuthCallback',
      component: AuthCallback,
    },
    {
      path: '/calendar',
      name: 'PersonalCalendar',
      component: PersonalCalendar,
      meta: { requiresAuth: true },
    },
    {
      path: '/personal-calendar',
      redirect: '/calendar',
    },
    {
      path: '/events',
      name: 'EventManagement',
      component: EventManagement,
      meta: { requiresAuth: true },
    },
    {
      path: '/manage-events',
      redirect: '/events',
    },
    {
      path: '/settings',
      name: 'Settings',
      component: SettingsPage,
      meta: { requiresAuth: true },
    },
    {
      path: '/event-settings',
      redirect: '/settings',
    },
  ],
})

import useAuthStore from '@/stores/auth'
import { redirectToSsoLogin } from '@/utils/sso'

// Navigation Guard: Check token and permissions for routes
router.beforeEach(async (to, from, next) => {
  if (to.path === '/auth/callback') {
    return next()
  }

  const authStore = useAuthStore()
  const token = localStorage.getItem('serc_event_token')

  if (!token && (to.meta.requiresAuth || to.path === '/login')) {
    if (import.meta.env.VITE_SSO_PORTAL_URL) {
      const redirectTarget = to.path === '/login'
        ? (to.query.redirect ? String(to.query.redirect) : '/')
        : (to.fullPath || '/')
      await redirectToSsoLogin(redirectTarget)
      return next(false)
    }
    if (to.meta.requiresAuth) {
      return next({ path: '/login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : { redirect: '/' } })
    }
  }

  if (token) {
    if (!authStore.token) {
      authStore.token = token
    }
    if (!authStore.permissions) {
      try {
        await authStore.fetchMyPermissions()
      } catch (e) {
        if (e?.status === 401) {
          authStore.clearLocalSession()
          if (import.meta.env.VITE_SSO_PORTAL_URL) {
            await redirectToSsoLogin(to.fullPath || '/')
            return next(false)
          }
          return next({ path: '/login', query: { redirect: to.fullPath || '/' } })
        }
        console.warn('Navigation guard permissions fetch failed:', e)
      }
    }

    if (to.path === '/login') {
      const redirect = to.query.redirect
      if (redirect && redirect !== '/login') {
        return next(redirect)
      }
      if (authStore.isAssistant) {
        return next('/calendar')
      }
      return next('/events')
    }

    if (to.path === '/events' && authStore.isAssistant && !authStore.canCreateGeneral && !authStore.canEditGeneral) {
      return next('/calendar')
    }

    if (to.path === '/settings' && !authStore.canManageSettings && !authStore.isAdmin) {
      return next('/calendar')
    }
  }

  next()
})

export default router