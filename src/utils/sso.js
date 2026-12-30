/**
 * SERC Display Schedule - SSO (PKCE S256) Client Helper
 */

const PORTAL_URL = (import.meta.env.VITE_SSO_PORTAL_URL || 'http://localhost:3000').replace(/\/+$/, '')
const SSO_API_URL = (import.meta.env.VITE_SSO_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')
const CLIENT_ID = import.meta.env.VITE_SSO_CLIENT_ID || 'display-schedule'
const STORAGE_KEY = 'sso_pkce_display_schedule'

function getRedirectUri() {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '')
  return `${window.location.origin}${base}/auth/callback`
}

function base64Url(buffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

export async function redirectToSsoLogin(returnTo = '/') {
  const state = crypto.randomUUID()
  const verifierBytes = crypto.getRandomValues(new Uint8Array(32))
  const codeVerifier = base64Url(verifierBytes)
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier))
  const codeChallenge = base64Url(hash)

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ state, codeVerifier, returnTo }))

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: getRedirectUri(),
    state,
    code_challenge: codeChallenge,
  })

  window.location.href = `${PORTAL_URL}/login?${params.toString()}`
}

export async function handleSsoCallback(query) {
  const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null')
  sessionStorage.removeItem(STORAGE_KEY)

  if (!saved || saved.state !== query.state || !query.code) {
    throw new Error('Invalid or expired SSO callback state.')
  }

  const res = await fetch(`${SSO_API_URL}/api/sso/exchange`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      code: String(query.code),
      client_id: CLIENT_ID,
      redirect_uri: getRedirectUri(),
      code_verifier: saved.codeVerifier,
    }),
  })

  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(json.message || 'SSO code exchange failed.')
  }

  const data = json.data || json
  return {
    token: data.token,
    user: data.user,
    expires_at: data.expires_at,
    returnTo: saved.returnTo || '/',
  }
}

export async function ssoLogout(token) {
  if (!token) return
  try {
    await fetch(`${SSO_API_URL}/api/sso/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: '{}',
    })
  } catch {
    // ignore network failure on logout
  }
}
