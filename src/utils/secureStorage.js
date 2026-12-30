/**
 * Transparent ChaCha20 (RFC 8439) encryption for sensitive browser storage keys.
 * Import this module FIRST in src/main.js so it wraps Storage before stores/routers initialize.
 */

const PREFIX = 'enc:v1:'
const PROTECTED_KEYS = new Set([
  'serc_auth_token',
  'serc_auth_user',
  'serc_event_token',
  'serc_event_user',
  'token',
  'superuser',
  'user_role',
  'user_role_key',
])

const encoder = new TextEncoder()
const decoder = new TextDecoder()

function rotl32(v, c) {
  return ((v << c) | (v >>> (32 - c))) >>> 0
}

function quarterRound(s, a, b, c, d) {
  s[a] = (s[a] + s[b]) >>> 0; s[d] = rotl32(s[d] ^ s[a], 16)
  s[c] = (s[c] + s[d]) >>> 0; s[b] = rotl32(s[b] ^ s[c], 12)
  s[a] = (s[a] + s[b]) >>> 0; s[d] = rotl32(s[d] ^ s[a], 8)
  s[c] = (s[c] + s[d]) >>> 0; s[b] = rotl32(s[b] ^ s[c], 7)
}

function chacha20Block(key32, counter, nonce12) {
  const state = new Uint32Array(16)
  state[0] = 0x61707865
  state[1] = 0x3320646e
  state[2] = 0x79622d32
  state[3] = 0x6b206574

  const kv = new DataView(key32.buffer, key32.byteOffset, 32)
  for (let i = 0; i < 8; i++) state[4 + i] = kv.getUint32(i * 4, true)

  state[12] = counter >>> 0
  const nv = new DataView(nonce12.buffer, nonce12.byteOffset, 12)
  state[13] = nv.getUint32(0, true)
  state[14] = nv.getUint32(4, true)
  state[15] = nv.getUint32(8, true)

  const working = new Uint32Array(state)
  for (let i = 0; i < 10; i++) {
    quarterRound(working, 0, 4, 8, 12)
    quarterRound(working, 1, 5, 9, 13)
    quarterRound(working, 2, 6, 10, 14)
    quarterRound(working, 3, 7, 11, 15)
    quarterRound(working, 0, 5, 10, 15)
    quarterRound(working, 1, 6, 11, 12)
    quarterRound(working, 2, 7, 8, 13)
    quarterRound(working, 3, 4, 9, 14)
  }

  const out = new Uint8Array(64)
  const ov = new DataView(out.buffer)
  for (let i = 0; i < 16; i++) {
    ov.setUint32(i * 4, (working[i] + state[i]) >>> 0, true)
  }
  return out
}

function chacha20Xor(key32, nonce12, data) {
  const result = new Uint8Array(data.length)
  for (let offset = 0, counter = 1; offset < data.length; offset += 64, counter++) {
    const block = chacha20Block(key32, counter, nonce12)
    const len = Math.min(64, data.length - offset)
    for (let i = 0; i < len; i++) {
      result[offset + i] = data[offset + i] ^ block[i]
    }
  }
  return result
}

function deriveKey32(seed) {
  const bytes = encoder.encode(seed)
  const key = new Uint8Array(32)
  let h1 = 0x811c9dc5
  let h2 = 0x9e3779b9
  for (let round = 0; round < 4; round++) {
    for (let i = 0; i < bytes.length; i++) {
      h1 = Math.imul(h1 ^ bytes[i], 0x01000193) >>> 0
      h2 = Math.imul(h2 ^ ((bytes[i] + round) & 0xff), 0x85ebca6b) >>> 0
      key[(i + round * 7) % 32] ^= (h1 ^ (h2 >>> 16)) & 0xff
    }
  }
  return key
}

function bytesToBase64(bytes) {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary)
}

function base64ToBytes(b64) {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

const originSeed = typeof window !== 'undefined' ? window.location.origin : 'serc'
const envSecret = import.meta.env?.VITE_STORAGE_SECRET || 'serc-smart-office-storage-v1'
const KEY = deriveKey32(`${envSecret}::${originSeed}`)

export function encryptValue(plaintext) {
  const nonce = new Uint8Array(12)
  crypto.getRandomValues(nonce)
  const data = encoder.encode(String(plaintext))
  const cipher = chacha20Xor(KEY, nonce, data)
  const combined = new Uint8Array(12 + cipher.length)
  combined.set(nonce, 0)
  combined.set(cipher, 12)
  return PREFIX + bytesToBase64(combined)
}

export function decryptValue(stored) {
  if (typeof stored !== 'string' || !stored.startsWith(PREFIX)) {
    return stored
  }
  try {
    const combined = base64ToBytes(stored.slice(PREFIX.length))
    if (combined.length < 12) return null
    const nonce = combined.subarray(0, 12)
    const cipher = combined.subarray(12)
    return decoder.decode(chacha20Xor(KEY, nonce, cipher))
  } catch {
    return null
  }
}

function installEncryptedStorage() {
  if (typeof window === 'undefined' || window.__sercEncryptedStorageInstalled) return
  window.__sercEncryptedStorageInstalled = true

  const rawGetItem = Storage.prototype.getItem
  const rawSetItem = Storage.prototype.setItem

  Storage.prototype.setItem = function (key, value) {
    if (PROTECTED_KEYS.has(key) && value !== null && value !== undefined) {
      const str = String(value)
      const encoded = str.startsWith(PREFIX) ? str : encryptValue(str)
      return rawSetItem.call(this, key, encoded)
    }
    return rawSetItem.call(this, key, value)
  }

  Storage.prototype.getItem = function (key) {
    const val = rawGetItem.call(this, key)
    if (val === null || !PROTECTED_KEYS.has(key)) return val
    if (val.startsWith(PREFIX)) {
      return decryptValue(val)
    }
    // Transparently migrate existing plaintext values to encrypted format
    try {
      rawSetItem.call(this, key, encryptValue(val))
    } catch {
      // ignore quota errors
    }
    return val
  }

  // Encrypt any pre-existing plaintext protected keys immediately on boot
  for (const store of [window.localStorage, window.sessionStorage]) {
    try {
      for (const key of PROTECTED_KEYS) {
        const existing = rawGetItem.call(store, key)
        if (existing !== null && !existing.startsWith(PREFIX)) {
          rawSetItem.call(store, key, encryptValue(existing))
        }
      }
    } catch {
      // ignore storage access errors
    }
  }
}

installEncryptedStorage()
