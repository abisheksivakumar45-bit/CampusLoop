import { create } from 'zustand'
import type { Notification } from '../types'
import { notificationsAPI } from '../services/notifications'

interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  isLoading: boolean
  fetchNotifications: () => Promise<void>
  markRead: (id: number) => Promise<void>
  markAllRead: () => Promise<void>
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  fetchNotifications: async () => {
    set({ isLoading: true })
    try {
      const { data } = await notificationsAPI.getAll()
      const unreadCount = data.filter((n) => !n.is_read).length
      set({ notifications: data, unreadCount, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  markRead: async (id) => {
    try {
      await notificationsAPI.markRead(id)
      const notifications = get().notifications.map((n) =>
        n.id === id ? { ...n, is_read: true } : n
      )
      set({ notifications, unreadCount: notifications.filter((n) => !n.is_read).length })
    } catch {}
  },

  markAllRead: async () => {
    try {
      await notificationsAPI.markAllRead()
      const notifications = get().notifications.map((n) => ({ ...n, is_read: true }))
      set({ notifications, unreadCount: 0 })
    } catch {}
  },
}))
