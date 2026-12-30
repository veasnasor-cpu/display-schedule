import { redirectToSsoLogin } from '@/utils/sso';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/event-api';

function getAuthHeader() {
  const token = localStorage.getItem('serc_event_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...getAuthHeader(),
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type');
  let data = null;
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    if (response.status === 401 && localStorage.getItem('serc_event_token')) {
      localStorage.removeItem('serc_event_token');
      localStorage.removeItem('serc_event_user');
      if (import.meta.env.VITE_SSO_PORTAL_URL && !window.location.pathname.endsWith('/auth/callback')) {
        const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
        const relPath = window.location.pathname.startsWith(base)
          ? (window.location.pathname.slice(base.length) || '/')
          : window.location.pathname;
        redirectToSsoLogin(relPath + window.location.search);
      }
    }
    const errorMsg = (data && (data.message || data.error)) || (typeof data === 'string' ? data : `Request failed with status ${response.status}`);
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const eventApi = {
  // Authentication
  async login(username, password) {
    const data = await request('/login', {
      method: 'POST',
      body: JSON.stringify({
        email: username,
        username: username,
        password: password,
      }),
    });
    return data;
  },

  // Events CRUD
  getEvents(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qs = query.toString();
    return request(qs ? `/events?${qs}` : '/events');
  },

  getEvent(id) {
    return request(`/events/${id}`);
  },

  createEvent(payload) {
    return request('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateEvent(id, payload) {
    return request(`/events/${id}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteEvent(id) {
    return request(`/events/${id}`, {
      method: 'DELETE',
    });
  },

  changeStatus(id, status, note = '') {
    return request(`/change-status/${id}`, {
      method: 'POST',
      body: JSON.stringify({ status, note }),
    });
  },

  // Participants
  getParticipants(eventId) {
    return request(`/events/${eventId}/participants`);
  },

  addParticipant(eventId, payload) {
    return request(`/events/${eventId}/participants`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteParticipant(eventId, participantId) {
    return request(`/events/${eventId}/participants/${participantId}`, {
      method: 'DELETE',
    });
  },

  updateAttendance(eventId, participantId, attendanceStatus) {
    return request(`/events/${eventId}/participants/${participantId}/attendance`, {
      method: 'POST',
      body: JSON.stringify({ attendance_status: attendanceStatus }),
    });
  },

  // Requirements
  getRequirements(eventId) {
    return request(`/events/${eventId}/requirements`);
  },

  addRequirement(eventId, payload) {
    return request(`/events/${eventId}/requirements`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteRequirement(eventId, requirementId) {
    return request(`/events/${eventId}/requirements/${requirementId}`, {
      method: 'DELETE',
    });
  },

  // Audit Logs & Notifications
  getActivityLogs(eventId) {
    return request(`/events/${eventId}/activity-logs`);
  },

  getNotifications(eventId) {
    return request(`/events/${eventId}/notifications`);
  },

  sendNotification(eventId, payload) {
    return request(`/events/${eventId}/send-notification`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Master Data
  getEventTypes(all = false) {
    return request(all ? '/event-types?all=1' : '/event-types');
  },

  getPublicEventTypes() {
    return request('/public-types');
  },

  createEventType(payload) {
    return request('/event-types', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateEventType(id, payload) {
    return request(`/event-types/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteEventType(id) {
    return request(`/event-types/${id}`, {
      method: 'DELETE',
    });
  },

  getLocations(all = false) {
    return request(all ? '/locations?all=1' : '/locations');
  },

  getPublicLocations() {
    return request('/public-locations');
  },

  createLocation(payload) {
    return request('/locations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateLocation(id, payload) {
    return request(`/locations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteLocation(id) {
    return request(`/locations/${id}`, {
      method: 'DELETE',
    });
  },

  getMasterRequirements() {
    return request('/requirements');
  },

  getEventStatuses(all = false) {
    return request(all ? '/event-statuses?all=1' : '/event-statuses');
  },

  createEventStatus(payload) {
    return request('/event-statuses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateEventStatus(id, payload) {
    return request(`/event-statuses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteEventStatus(id) {
    return request(`/event-statuses/${id}`, {
      method: 'DELETE',
    });
  },

  // User Permissions
  getEventPermissions() {
    return request('/event-permissions');
  },

  createEventPermission(payload) {
    return request('/event-permissions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateEventPermission(id, payload) {
    return request(`/event-permissions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteEventPermission(id) {
    return request(`/event-permissions/${id}`, {
      method: 'DELETE',
    });
  },

  getDepartments(syncHrm = false) {
    return request(syncHrm ? '/departments?sync_hrm=1' : '/departments');
  },

  getUsers(search = '') {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    return request(`/users${qs}`);
  },

  // Public / Display
  getDisplaySchedule(date = '') {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/display${qs}`);
  },

  getCalendar(start = '', end = '') {
    const query = new URLSearchParams();
    if (start) query.append('start', start);
    if (end) query.append('end', end);
    const qs = query.toString();
    return request(qs ? `/calendar?${qs}` : '/calendar');
  },

  // ── Leadership Officials (Positions 3, 4, 5) ─────────────────────────
  getOfficials(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qs = query.toString();
    return request(qs ? `/officials?${qs}` : '/officials');
  },

  getMyManagedOfficials() {
    return request('/my-managed-officials');
  },

  getMyPermissions() {
    return request('/my-permissions');
  },

  getLeadershipSchedule(date = '', positionGroup = '') {
    const query = new URLSearchParams();
    if (date) query.append('date', date);
    if (positionGroup) query.append('position_group', positionGroup);
    const qs = query.toString();
    return request(qs ? `/leadership-schedule?${qs}` : '/leadership-schedule');
  },

  // ── Personal Events CRUD ───────────────────────────────────────────────
  getPersonalEvents(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qs = query.toString();
    return request(qs ? `/personal-events?${qs}` : '/personal-events');
  },

  getPersonalEvent(id) {
    return request(`/personal-events/${id}`);
  },

  createPersonalEvent(payload) {
    return request('/personal-events', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updatePersonalEvent(id, payload) {
    return request(`/personal-events/${id}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deletePersonalEvent(id) {
    return request(`/personal-events/${id}`, {
      method: 'DELETE',
    });
  },

  // ── Personal Event Delegation Permissions ──────────────────────────────
  getPersonalPermissions(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    const qs = query.toString();
    return request(qs ? `/personal-permissions?${qs}` : '/personal-permissions');
  },

  createPersonalPermission(payload) {
    return request('/personal-permissions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updatePersonalPermission(id, payload) {
    return request(`/personal-permissions/${id}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deletePersonalPermission(id) {
    return request(`/personal-permissions/${id}`, {
      method: 'DELETE',
    });
  },

  // ── Telegram Notification Subscriptions ───────────────────────────────
  getTelegramStatus(officialId = null) {
    const qs = officialId ? `?official_id=${encodeURIComponent(officialId)}` : '';
    return request(`/telegram/status${qs}`);
  },

  getTelegramConnectLink(officialId = null) {
    const qs = officialId ? `?official_id=${encodeURIComponent(officialId)}` : '';
    return request(`/telegram/connect-link${qs}`);
  },

  updateTelegramPreferences(payload, officialId = null) {
    const body = { ...payload };
    if (officialId) body.official_id = officialId;
    return request('/telegram/preferences', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  unlinkTelegram(officialId = null) {
    return request('/telegram/unlink', {
      method: 'POST',
      body: JSON.stringify({ official_id: officialId }),
    });
  },

  sendTelegramTest(officialId = null) {
    return request('/telegram/test', {
      method: 'POST',
      body: JSON.stringify({ official_id: officialId }),
    });
  },
};

export default eventApi;