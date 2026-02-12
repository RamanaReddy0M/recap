import axios, { type InternalAxiosRequestConfig } from 'axios'
import { toast } from 'sonner'
import type { ApiError } from '@/types/api'
import { useAuthStore } from '@/stores/authStore'
import { API } from './constants'

export const api = axios.create({
  baseURL: API.getBaseURL(),
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const skipAuth = config.url?.includes(API.paths.fathom.authenticate)
  if (!skipAuth) {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const data = err.response?.data as ApiError | undefined
    const message = data?.message ?? err.message ?? 'Something went wrong'
    const isAuthTokenError =
      data?.type?.startsWith('auth.token') === true

    if (isAuthTokenError) {
      useAuthStore.getState().disconnect()
      toast.error('Session expired. Please reconnect your Fathom account.', {
        duration: Infinity,
        action: {
          label: 'Reconnect',
          onClick: () => {
            window.location.href = '/'
          },
        },
      })
      setTimeout(() => {
        window.location.href = '/'
      }, 1500)
    } else {
      toast.error(message)
    }

    return Promise.reject(err)
  }
)
