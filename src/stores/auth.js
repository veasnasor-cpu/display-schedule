import { defineStore } from 'pinia';
import eventApi from '@/services/api';
import { ssoLogout } from '@/utils/sso';

export const useAuthStore = defineStore('auth', {
  state: () => {
    let savedUser = null;
    try {
      const raw = localStorage.getItem('serc_event_user');
      if (raw) savedUser = JSON.parse(raw);
    } catch (e) {
      savedUser = null;
    }

    return {
      user: savedUser,
      token: localStorage.getItem('serc_event_token') || null,
      permissions: null,
      loading: false,
      error: null,
    };
  },

  getters: {
    isAuthenticated: (state) => Boolean(state.token),
    isAdmin: (state) => Boolean(
      state.permissions?.is_admin ||
      state.user?.admin === 1 ||
      state.user?.admin === '1' ||
      state.user?.ADMIN === 1 ||
      state.user?.ADMIN === '1' ||
      state.user?.superuser === 1 ||
      state.user?.superuser === '1'
    ),
    isOfficial: (state) => Boolean(state.permissions?.is_official),
    isAssistant: (state) => Boolean(
      state.permissions?.is_assistant &&
      !state.permissions?.is_admin &&
      !(
        state.user?.admin === 1 ||
        state.user?.admin === '1' ||
        state.user?.ADMIN === 1 ||
        state.user?.ADMIN === '1' ||
        state.user?.superuser === 1 ||
        state.user?.superuser === '1'
      )
    ),
    canManageSettings: (state) => Boolean(
      state.permissions?.can_manage_settings ||
      state.permissions?.is_admin ||
      state.user?.admin === 1 ||
      state.user?.admin === '1' ||
      state.user?.ADMIN === 1 ||
      state.user?.ADMIN === '1' ||
      state.user?.superuser === 1 ||
      state.user?.superuser === '1'
    ),
    canManageDelegations: (state) => Boolean(
      state.permissions?.can_manage_delegations ||
      state.permissions?.is_admin ||
      state.user?.admin === 1 ||
      state.user?.admin === '1' ||
      state.user?.ADMIN === 1 ||
      state.user?.ADMIN === '1' ||
      state.user?.superuser === 1 ||
      state.user?.superuser === '1'
    ),
    canCreateGeneral: (state) => Boolean(
      state.permissions?.general_permissions?.can_create ||
      state.permissions?.is_admin ||
      state.user?.admin === 1 ||
      state.user?.admin === '1' ||
      state.user?.ADMIN === 1 ||
      state.user?.ADMIN === '1' ||
      state.user?.superuser === 1 ||
      state.user?.superuser === '1'
    ),
    canEditGeneral: (state) => Boolean(
      state.permissions?.general_permissions?.can_edit ||
      state.permissions?.is_admin ||
      state.user?.admin === 1 ||
      state.user?.admin === '1' ||
      state.user?.ADMIN === 1 ||
      state.user?.ADMIN === '1' ||
      state.user?.superuser === 1 ||
      state.user?.superuser === '1'
    ),
    canDeleteGeneral: (state) => Boolean(
      state.permissions?.general_permissions?.can_delete ||
      state.permissions?.is_admin ||
      state.user?.admin === 1 ||
      state.user?.admin === '1' ||
      state.user?.ADMIN === 1 ||
      state.user?.ADMIN === '1' ||
      state.user?.superuser === 1 ||
      state.user?.superuser === '1'
    ),
    canApproveGeneral: (state) => Boolean(
      state.permissions?.general_permissions?.can_approve ||
      state.permissions?.is_admin ||
      state.user?.admin === 1 ||
      state.user?.admin === '1' ||
      state.user?.ADMIN === 1 ||
      state.user?.ADMIN === '1' ||
      state.user?.superuser === 1 ||
      state.user?.superuser === '1'
    ),
    managedOfficials: (state) => state.permissions?.managed_officials || [],
    displayName: (state) => {
      if (!state.user) return 'Super User';
      const title = (typeof state.user.title === 'string' && state.user.title) || (typeof state.user.TITLE === 'string' && state.user.TITLE) || '';
      const prefix = title ? `${title} ` : '';
      const khFirst = state.user.first_name_kh || state.user.FIRSTNAME_KH || '';
      const khLast = state.user.last_name_kh || state.user.LASTNAME_KH || '';
      const khName = `${khFirst} ${khLast}`.trim();
      if (khName) return `${prefix}${khName}`.trim();
      const enFirst = state.user.first_name || state.user.FIRSTNAME || '';
      const enLast = state.user.last_name || state.user.LASTNAME || '';
      const enName = `${enFirst} ${enLast}`.trim();
      if (enName) return `${prefix}${enName}`.trim();
      if (typeof state.user.name === 'string' && state.user.name) return state.user.name;
      if (typeof state.user.user_code === 'string' && state.user.user_code) return state.user.user_code;
      return 'Super User';
    },
    userRole: (state) => {
      if (!state.user) return 'Super User';
      const isDirectAdmin = state.user?.admin === 1 || state.user?.admin === '1' || state.user?.ADMIN === 1 || state.user?.ADMIN === '1' || state.user?.superuser === 1 || state.user?.superuser === '1';
      if (state.permissions?.is_admin || isDirectAdmin) return 'Super Administrator';
      if (state.permissions?.user?.position_name) return state.permissions.user.position_name;
      const pos = state.user.position || state.user.POSITION;
      if (pos && typeof pos === 'object') {
        return pos.NAME || pos.name || pos.NAME_KH || 'Super Administrator';
      }
      if (typeof pos === 'string' && pos) return pos;
      return state.user.position_name || 'Super Administrator';
    },
    userRoleText: (state) => {
      if (!state.user) return 'Super User';
      const isDirectAdmin = state.user?.admin === 1 || state.user?.admin === '1' || state.user?.ADMIN === 1 || state.user?.ADMIN === '1' || state.user?.superuser === 1 || state.user?.superuser === '1';
      if (state.permissions?.is_admin || isDirectAdmin) return 'Super Administrator';
      if (state.permissions?.is_assistant) {
        const list = state.permissions?.managed_officials || [];
        if (list.length === 1) {
          const target = list[0].full_name_kh || list[0].name;
          return `ជំនួយការ (${target})`;
        }
        return 'ជំនួយការថ្នាក់ដឹកនាំ (Assistant)';
      }

      // Safe position name resolution
      let posName = state.permissions?.user?.position_name || state.user.position_name;
      if (!posName) {
        const pos = state.user.position || state.user.POSITION;
        if (pos && typeof pos === 'object') {
          posName = pos.NAME || pos.name || pos.NAME_KH || null;
        } else if (typeof pos === 'string') {
          posName = pos;
        }
      }

      if (state.permissions?.is_official) {
        return posName || 'ថ្នាក់ដឹកនាំ';
      }

      const title = typeof state.user.title === 'string' ? state.user.title : null;
      return posName || title || 'មន្ត្រី (Staff)';
    },
  },

  actions: {
    clearLocalSession() {
      this.token = null;
      this.user = null;
      this.permissions = null;
      this.error = null;
      localStorage.removeItem('serc_event_token');
      localStorage.removeItem('serc_event_user');
    },

    async fetchMyPermissions() {
      if (!this.token) return null;
      try {
        const res = await eventApi.getMyPermissions();
        this.permissions = res.data || null;
        return this.permissions;
      } catch (err) {
        if (err?.status === 401) {
          this.clearLocalSession();
          throw err;
        }
        console.warn('Failed to fetch user permissions:', err);
        return null;
      }
    },

    async login(username, password) {
      this.loading = true;
      this.error = null;
      try {
        const response = await eventApi.login(username, password);
        const data = response.data || response;
        const token = data.token;
        const user = data.user || { username };

        if (!token) {
          throw new Error('No authentication token received from server');
        }

        this.token = token;
        this.user = user;

        localStorage.setItem('serc_event_token', token);
        localStorage.setItem('serc_event_user', JSON.stringify(user));

        await this.fetchMyPermissions();

        return data;
      } catch (err) {
        this.error = err.message || 'Login failed. Please verify credentials.';
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async completeSsoLogin(token, user) {
      this.token = token;
      this.user = user || {};
      localStorage.setItem('serc_event_token', token);
      localStorage.setItem('serc_event_user', JSON.stringify(this.user));
      await this.fetchMyPermissions();
    },

    async logout() {
      const currentToken = this.token;
      this.token = null;
      this.user = null;
      this.permissions = null;
      this.error = null;
      localStorage.removeItem('serc_event_token');
      localStorage.removeItem('serc_event_user');
      await ssoLogout(currentToken);
    },
  },
});

export default useAuthStore;