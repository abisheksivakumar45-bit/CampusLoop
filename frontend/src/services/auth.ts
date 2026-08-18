import api from './api'
import type { Token, User } from '../types'

export const authAPI = {
  login: (email: string, password: string) =>
    api.post<Token>('/auth/login', { email, password }),
  register: (data: {
    email: string; password: string; full_name: string
    role?: string; student_id?: string; department?: string
    year_of_study?: number; phone?: string
  }) => api.post<Token>('/auth/register', data),
  getMe: () => api.get<User>('/auth/me'),
  updateMe: (data: { full_name?: string; phone?: string; department?: string; year_of_study?: number }) =>
    api.put<User>('/auth/me', null, { params: data }),
}
