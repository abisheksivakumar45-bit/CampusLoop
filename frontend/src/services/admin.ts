import api from './api'
import type { AdminStats, User } from '../types'

export const adminAPI = {
  getUsers: () => api.get<User[]>('/admin/users'),
  verifyUser: (id: number) => api.put(`/admin/users/${id}/verify`),
  updateRole: (id: number, role: string) => api.put(`/admin/users/${id}/role`, null, { params: { role } }),
  getStats: () => api.get<AdminStats>('/admin/stats'),
  getAnalytics: () => api.get('/admin/analytics'),
}
