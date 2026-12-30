/**
 * Auto-logout watcher when the user has no activity for 2 hours (120 minutes).
 * Mirrors the backend's SSO_IDLE_TIMEOUT_MINUTES sliding token expiry.
 */

const IDLE_MS = 2 * 60 * 60 * 1000 // 2 hours
const CHECK_INTERVAL_MS = 30 * 1000
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click']

export function startIdleTimeout({ isAuthenticated, onIdle, timeoutMs = IDLE_MS }) {
  let lastActivity = Date.now()
  let lastRecorded = 0
  let triggered = false

  const recordActivity = () => {
    const now = Date.now()
    if (now - lastRecorded < 5000) return
    lastRecorded = now
    lastActivity = now
    triggered = false
  }

  const checkIdle = () => {
    if (triggered || !isAuthenticated()) return
    if (Date.now() - lastActivity >= timeoutMs) {
      triggered = true
      onIdle()
    }
  }

  const handleVisibility = () => {
    if (document.visibilityState === 'visible') {
      checkIdle()
    }
  }

  ACTIVITY_EVENTS.forEach((evt) => window.addEventListener(evt, recordActivity, { passive: true }))
  document.addEventListener('visibilitychange', handleVisibility)
  const timer = setInterval(checkIdle, CHECK_INTERVAL_MS)

  return () => {
    clearInterval(timer)
    ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, recordActivity))
    document.removeEventListener('visibilitychange', handleVisibility)
  }
}
