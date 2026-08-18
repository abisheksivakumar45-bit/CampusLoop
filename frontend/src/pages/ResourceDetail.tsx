import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Star, MapPin, Clock, Package, User, Shield,
  Calendar, DollarSign, CheckCircle, XCircle, MessageSquare,
  Loader2, AlertCircle,
} from 'lucide-react'
import { resourcesAPI } from '../services/resources'
import { useAuthStore } from '../stores/authStore'
import { showToast } from '../components/Toast'
import type { Resource, ResourceRequest } from '../types'
import { format } from 'date-fns'

function getStatusBadge(resource: Resource) {
  if (resource.is_borrowed) return { label: 'Borrowed', className: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800' }
  if (resource.is_available) return { label: 'Available', className: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800' }
  return { label: 'Unavailable', className: 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:border-gray-600' }
}

function getRequestStatusBadge(status: string) {
  switch (status) {
    case 'approved': return { label: 'Approved', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' }
    case 'rejected': return { label: 'Rejected', className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' }
    case 'pending': return { label: 'Pending', className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' }
    default: return { label: status, className: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400' }
  }
}

function getConditionColor(condition: string) {
  switch (condition) {
    case 'excellent': return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20'
    case 'good': return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20'
    case 'fair': return 'text-amber-600 bg-amber-50 dark:bg-amber-900/20'
    case 'poor': return 'text-red-600 bg-red-50 dark:bg-red-900/20'
    default: return 'text-gray-600 bg-gray-50 dark:bg-gray-700'
  }
}

export default function ResourceDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [resource, setResource] = useState<Resource | null>(null)
  const [requests, setRequests] = useState<ResourceRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showBorrowModal, setShowBorrowModal] = useState(false)
  const [borrowForm, setBorrowForm] = useState({ message: '', start_date: '', end_date: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [actionLoading, setActionLoading] = useState<number | null>(null)
  const [error, setError] = useState('')

  const isOwner = user?.id === resource?.owner_id

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return
      setIsLoading(true)
      try {
        const { data } = await resourcesAPI.getById(Number(id))
        setResource(data)
        if (user?.id === data.owner_id) {
          try {
            const { data: reqData } = await resourcesAPI.getRequests(Number(id))
            setRequests(reqData)
          } catch {}
        }
      } catch {
        setError('Failed to load resource')
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [id, user])

  const handleBorrowRequest = async () => {
    if (!resource || !id) return
    setIsSubmitting(true)
    setError('')
    try {
      await resourcesAPI.request(Number(id), {
        message: borrowForm.message || undefined,
        start_date: borrowForm.start_date || undefined,
        end_date: borrowForm.end_date || undefined,
      })
      setShowBorrowModal(false)
      setBorrowForm({ message: '', start_date: '', end_date: '' })
      showToast('success', 'Borrow request sent successfully!')
      const { data } = await resourcesAPI.getById(Number(id))
      setResource(data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit request')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleApprove = async (requestId: number) => {
    if (!resource) return
    setActionLoading(requestId)
    try {
      await resourcesAPI.approveRequest(resource.id, requestId)
      showToast('success', 'Request approved!')
      setRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: 'approved' } : r))
      )
      const { data } = await resourcesAPI.getById(resource.id)
      setResource(data)
    } catch {
      setActionLoading(null)
    }
  }

  const handleReject = async (requestId: number) => {
    if (!resource) return
    setActionLoading(requestId)
    try {
      await resourcesAPI.rejectRequest(resource.id, requestId)
      showToast('info', 'Request rejected')
      setRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: 'rejected' } : r))
      )
    } catch {
      setActionLoading(null)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    )
  }

  if (error && !resource) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400">{error}</p>
          <Link to="/resources" className="mt-4 inline-block text-indigo-600 hover:underline">
            Back to Resources
          </Link>
        </div>
      </div>
    )
  }

  if (!resource) return null

  const status = getStatusBadge(resource)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm dark:bg-gray-800 dark:border-gray-700">
          <div className="md:flex">
            <div className="md:w-1/2 h-72 md:h-auto bg-gray-100 dark:bg-gray-700 relative">
              {resource.image_url ? (
                <img
                  src={resource.image_url}
                  alt={resource.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[300px] flex items-center justify-center">
                  <Package className="w-20 h-20 text-gray-300 dark:text-gray-600" />
                </div>
              )}
              <span className={`absolute top-4 left-4 px-3 py-1.5 text-sm font-semibold rounded-full border ${status.className}`}>
                {status.label}
              </span>
            </div>

            <div className="md:w-1/2 p-6 md:p-8">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{resource.title}</h1>
                <span className="shrink-0 px-3 py-1 text-sm font-medium rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 capitalize">
                  {resource.category}
                </span>
              </div>

              {resource.description && (
                <p className="text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">{resource.description}</p>
              )}

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-indigo-500" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Hourly Rate</p>
                    <p className="font-semibold text-gray-900 dark:text-white">${resource.hourly_rate}/hr</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-indigo-500" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Deposit</p>
                    <p className="font-semibold text-gray-900 dark:text-white">${resource.deposit_amount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-indigo-500" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Condition</p>
                    <p className={`font-semibold capitalize ${getConditionColor(resource.condition).split(' ')[0]}`}>
                      {resource.condition}
                    </p>
                  </div>
                </div>
                {resource.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-indigo-500" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Location</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{resource.location}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 dark:border-gray-700 pt-5 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                    <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{resource.owner_name}</p>
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span className="text-sm text-amber-600 font-medium">{resource.owner_trust_score?.toFixed(1)}</span>
                      <span className="text-gray-300 dark:text-gray-600 mx-1">·</span>
                      <Clock className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {format(new Date(resource.created_at), 'MMM d, yyyy')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {!isOwner && resource.is_available && !resource.is_borrowed && (
                <button
                  onClick={() => setShowBorrowModal(true)}
                  className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Request to Borrow
                </button>
              )}
              {resource.is_borrowed && (
                <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg text-red-700 dark:text-red-400 text-sm font-medium">
                  <AlertCircle className="w-4 h-4" />
                  Currently borrowed
                </div>
              )}
            </div>
          </div>
        </div>

        {isOwner && requests.length > 0 && (
          <div className="mt-8 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm dark:bg-gray-800 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-500" />
              Incoming Requests ({requests.length})
            </h2>
            <div className="space-y-4">
              {requests.map((req) => {
                const reqStatus = getRequestStatusBadge(req.status)
                return (
                  <div key={req.id} className="border border-gray-100 dark:border-gray-700 rounded-xl p-5 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                          <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{req.requester_name}</p>
                          <span className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-full ${reqStatus.className}`}>
                            {reqStatus.label}
                          </span>
                        </div>
                      </div>
                      {req.status === 'pending' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleApprove(req.id)}
                            disabled={actionLoading === req.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
                          >
                            {actionLoading === req.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(req.id)}
                            disabled={actionLoading === req.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                          >
                            {actionLoading === req.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <XCircle className="w-4 h-4" />
                            )}
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                    {req.message && (
                      <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 rounded-lg p-3">{req.message}</p>
                    )}
                    <div className="mt-3 flex items-center gap-4 text-xs text-gray-400 dark:text-gray-500">
                      {req.start_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {format(new Date(req.start_date), 'MMM d, yyyy')}
                        </span>
                      )}
                      {req.end_date && (
                        <span className="flex items-center gap-1">
                          → {format(new Date(req.end_date), 'MMM d, yyyy')}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {showBorrowModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => !isSubmitting && setShowBorrowModal(false)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Request to Borrow</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{resource.title}</p>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg text-red-700 dark:text-red-400 text-sm mb-4">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
                  <textarea
                    value={borrowForm.message}
                    onChange={(e) => setBorrowForm((prev) => ({ ...prev, message: e.target.value }))}
                    placeholder="Tell the owner why you need this..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none transition-colors dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={borrowForm.start_date}
                      onChange={(e) => setBorrowForm((prev) => ({ ...prev, start_date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
                    <input
                      type="date"
                      value={borrowForm.end_date}
                      onChange={(e) => setBorrowForm((prev) => ({ ...prev, end_date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-6 pt-0">
              <button
                onClick={() => setShowBorrowModal(false)}
                disabled={isSubmitting}
                className="flex-1 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleBorrowRequest}
                disabled={isSubmitting}
                className="flex-1 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
