import api from './api'
import type { Notification } from '../types'

export const notificationsAPI = {
  getAll: () => api.get<Notification[]>('/notifications/'),
  markRead: (id: number) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
}
