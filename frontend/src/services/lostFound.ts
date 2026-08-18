import api from './api'
import type { LostFoundItem, ImageMatch } from '../types'

export const lostFoundAPI = {
  getAll: (params?: { status_filter?: string; category?: string; search?: string; skip?: number; limit?: number }) =>
    api.get<LostFoundItem[]>('/lost-found/', { params }),
  getById: (id: number) => api.get<LostFoundItem>(`/lost-found/${id}`),
  create: (data: any) => api.post<LostFoundItem>('/lost-found/', data),
  update: (id: number, data: any) => api.put<LostFoundItem>(`/lost-found/${id}`, data),
  delete: (id: number) => api.delete(`/lost-found/${id}`),
  uploadImage: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post<{ image_url: string; features: number[] }>('/lost-found/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  findMatches: (id: number) => api.get<ImageMatch[]>(`/lost-found/find-matches/${id}`),
  match: (itemId: number, matchId: number) => api.post(`/lost-found/match/${itemId}/${matchId}`),
  getMy: () => api.get<LostFoundItem[]>('/lost-found/my/'),
}
