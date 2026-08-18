import api from './api'
import type { FoodPost, FoodReservation, FoodPrediction } from '../types'

export const foodAPI = {
  getAll: (params?: { food_type?: string; available_only?: boolean; skip?: number; limit?: number }) =>
    api.get<FoodPost[]>('/food/', { params }),
  getById: (id: number) => api.get<FoodPost>(`/food/${id}`),
  create: (data: any) => api.post<FoodPost>('/food/', data),
  update: (id: number, data: any) => api.put<FoodPost>(`/food/${id}`, data),
  delete: (id: number) => api.delete(`/food/${id}`),
  reserve: (id: number, data: { quantity: number }) =>
    api.post<FoodReservation>(`/food/${id}/reserve`, data),
  getReservations: (id: number) => api.get<FoodReservation[]>(`/food/${id}/reservations`),
  getMy: () => api.get<FoodPost[]>('/food/my/'),
  getPredictions: () => api.get<FoodPrediction[]>('/food/predictions/'),
}
