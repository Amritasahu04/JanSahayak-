const TOKEN_KEY = 'jansahayak.token'
const USER_KEY = 'jansahayak.user'
const NOTIF_KEY = 'jansahayak.readNotifications'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* storage unavailable */
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setStoredUser(user) {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
    else localStorage.removeItem(USER_KEY)
  } catch {
    /* storage unavailable */
  }
}

export function clearSession() {
  setToken(null)
  setStoredUser(null)
}

export function getReadNotificationIds() {
  try {
    const raw = localStorage.getItem(NOTIF_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function setReadNotificationIds(ids) {
  try {
    localStorage.setItem(NOTIF_KEY, JSON.stringify(ids))
  } catch {
    /* storage unavailable */
  }
}
