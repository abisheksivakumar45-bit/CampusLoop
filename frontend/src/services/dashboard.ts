import api from './api'
import type { DashboardStats, RecentActivity, Recommendation } from '../types'

export const dashboardAPI = {
  getStats: () => api.get<DashboardStats>('/dashboard/stats'),
  getRecentActivity: () => api.get<RecentActivity[]>('/dashboard/recent-activity'),
  getRecommendations: () => api.get<Recommendation[]>('/dashboard/recommendations'),
}
