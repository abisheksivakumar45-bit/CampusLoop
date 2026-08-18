import api from './api'
import type { TravelPost, TravelMatch } from '../types'

export const travelAPI = {
  getAll: (params?: { starting_point?: string; destination?: string; available_only?: boolean; skip?: number; limit?: number }) =>
    api.get<TravelPost[]>('/travel/', { params }),
  getById: (id: number) => api.get<TravelPost>(`/travel/${id}`),
  create: (data: any) => api.post<TravelPost>('/travel/', data),
  update: (id: number, data: any) => api.put<TravelPost>(`/travel/${id}`, data),
  delete: (id: number) => api.delete(`/travel/${id}`),
  getMatches: (id: number) => api.get<TravelMatch[]>(`/travel/${id}/matches`),
  acceptMatch: (matchId: number) => api.post(`/travel/matches/${matchId}/accept`),
  getMy: () => api.get<TravelPost[]>('/travel/my/'),
}
