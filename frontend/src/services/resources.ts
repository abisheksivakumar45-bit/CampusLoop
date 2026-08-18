import api from './api'
import type { Resource, ResourceRequest } from '../types'

export const resourcesAPI = {
  getAll: (params?: { category?: string; search?: string; available_only?: boolean; skip?: number; limit?: number }) =>
    api.get<Resource[]>('/resources/', { params }),
  getById: (id: number) => api.get<Resource>(`/resources/${id}`),
  create: (data: any) => api.post<Resource>('/resources/', data),
  update: (id: number, data: any) => api.put<Resource>(`/resources/${id}`, data),
  delete: (id: number) => api.delete(`/resources/${id}`),
  request: (id: number, data: any) => api.post<ResourceRequest>(`/resources/${id}/request`, data),
  getRequests: (id: number) => api.get<ResourceRequest[]>(`/resources/${id}/requests`),
  approveRequest: (resourceId: number, requestId: number) =>
    api.put(`/resources/${resourceId}/requests/${requestId}/approve`),
  rejectRequest: (resourceId: number, requestId: number) =>
    api.put(`/resources/${resourceId}/requests/${requestId}/reject`),
  getMy: () => api.get<Resource[]>('/resources/my/'),
}
