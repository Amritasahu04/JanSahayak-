import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '../api/authApi.js'
import { UNAUTHORIZED_EVENT, normalizeError } from '../api/client.js'
import {
  clearSession,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from '../lib/storage.js'
import { ROLES } from '../lib/constants.js'

export const AuthContext = createContext(null)

const homeFor = (role) => (role === ROLES.ADMIN ? '/admin' : '/citizen')

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser())
  const [status, setStatus] = useState(() => (getToken() ? 'loading' : 'guest'))

  const logout = useCallback(() => {
    clearSession()
    setUser(null)
    setStatus('guest')
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null)
      setStatus('guest')
    }
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  useEffect(() => {
    let active = true
    const token = getToken()
    if (!token) {
      setStatus('guest')
      return () => {
        active = false
      }
    }
    authApi
      .fetchMe()
      .then((profile) => {
        if (!active) return
        setUser(profile)
        setStoredUser(profile)
        setStatus('authenticated')
      })
      .catch(() => {
        if (!active) return
        clearSession()
        setUser(null)
        setStatus('guest')
      })
    return () => {
      active = false
    }
  }, [])

  const applySession = useCallback(({ token, user: profile }) => {
    setToken(token)
    setStoredUser(profile)
    setUser(profile)
    setStatus('authenticated')
    return profile
  }, [])

  const login = useCallback(
    async (credentials) => {
      const data = await authApi.login(credentials)
      return applySession(data)
    },
    [applySession],
  )

  const register = useCallback(
    async (payload) => {
      const data = await authApi.register(payload)
      return applySession(data)
    },
    [applySession],
  )

  const refresh = useCallback(async () => {
    const profile = await authApi.fetchMe()
    setUser(profile)
    setStoredUser(profile)
    return profile
  }, [])

  const updateLocalUser = useCallback((partial) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...partial }
      setStoredUser(next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated' && Boolean(user),
      isAdmin: user?.role === ROLES.ADMIN,
      isCitizen: user?.role === ROLES.CITIZEN,
      isLoading: status === 'loading',
      homePath: homeFor(user?.role),
      login,
      register,
      logout,
      refresh,
      updateLocalUser,
      normalizeError,
    }),
    [user, status, login, register, logout, refresh, updateLocalUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
