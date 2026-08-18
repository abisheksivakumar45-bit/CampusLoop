import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Clock,
  Users,
  Leaf,
  AlertCircle,
  CheckCircle,
  User,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { foodAPI } from '../services/food'
import { useAuthStore } from '../stores/authStore'
import { showToast } from '../components/Toast'
import LoadingSpinner from '../components/LoadingSpinner'
import type { FoodPost, FoodReservation } from '../types'

const FOOD_TYPE_COLORS: Record<string, string> = {
  vegetarian: 'bg-green-100 text-green-800',
  'non-vegetarian': 'bg-red-100 text-red-800',
  vegan: 'bg-emerald-100 text-emerald-800',
  bakery: 'bg-amber-100 text-amber-800',
  beverages: 'bg-blue-100 text-blue-800',
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  picked_up: 'bg-blue-100 text-blue-800',
}

export default function FoodDetail() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuthStore()
  const [post, setPost] = useState<FoodPost | null>(null)
  const [reservations, setReservations] = useState<FoodReservation[]>([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [reserving, setReserving] = useState(false)
  const [reserveError, setReserveError] = useState('')
  const [reserveSuccess, setReserveSuccess] = useState(false)

  const isOwner = user && post && user.id === post.organizer_id

  useEffect(() => {
    fetchPost()
  }, [id])

  useEffect(() => {
    if (isOwner) fetchReservations()
  }, [isOwner])

  async function fetchPost() {
    if (!id) return
    setLoading(true)
    try {
      const { data } = await foodAPI.getById(Number(id))
      setPost(data)
    } catch (err) {
      console.error('Failed to fetch food post', err)
    } finally {
      setLoading(false)
    }
  }

  async function fetchReservations() {
    if (!id) return
    try {
      const { data } = await foodAPI.getReservations(Number(id))
      setReservations(data)
    } catch (err) {
      console.error('Failed to fetch reservations', err)
    }
  }

  async function handleReserve() {
    if (!id) return
    setReserveError('')
    setReserving(true)
    try {
      await foodAPI.reserve(Number(id), { quantity })
      setReserveSuccess(true)
      showToast('success', `Successfully claimed ${quantity} serving${quantity > 1 ? 's' : ''}!`)
      setPost((prev) =>
        prev ? { ...prev, quantity: prev.quantity - quantity } : prev
      )
    } catch (err: any) {
      setReserveError(err.response?.data?.detail || 'Failed to reserve food')
    } finally {
      setReserving(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!post) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-400" />
        <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">Food post not found</h2>
        <Link to="/food" className="mt-4 inline-block text-sm font-medium text-primary-600 hover:text-primary-700">
          Back to listings
        </Link>
      </div>
    )
  }

  const remaining = post.quantity
  const isExpired = new Date(post.expires_at) < new Date()
  const expiresDistance = formatDistanceToNow(new Date(post.expires_at), { addSuffix: true })
  const availableDistance = formatDistanceToNow(new Date(post.available_from), { addSuffix: true })

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to="/food"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to listings
      </Link>

      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
        {post.image_url && (
          <div className="aspect-video w-full bg-gray-100 dark:bg-gray-700">
            <img src={post.image_url} alt={post.title} className="h-full w-full object-cover" />
          </div>
        )}

        <div className="p-6 lg:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{post.title}</h1>
              <div className="mt-2 flex items-center gap-3">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                    FOOD_TYPE_COLORS[post.food_type] ?? 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {post.food_type}
                </span>
                {isExpired && (
                  <span className="inline-flex items-center rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800">
                    Expired
                  </span>
                )}
              </div>
            </div>
            {post.organizer_name && (
              <div className="flex items-center gap-2 rounded-lg bg-gray-50 dark:bg-gray-700 px-3 py-2 text-sm text-gray-600 dark:text-gray-400">
                <User className="h-4 w-4" />
                {post.organizer_name}
              </div>
            )}
          </div>

          {post.description && (
            <p className="mt-6 text-gray-600 dark:text-gray-400 leading-relaxed">{post.description}</p>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg bg-gray-50 dark:bg-gray-700 px-4 py-3">
              <Users className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Quantity</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {remaining} / {post.max_quantity} remaining
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-gray-50 dark:bg-gray-700 px-4 py-3">
              <MapPin className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Location</p>
                <p className="font-medium text-gray-900 dark:text-white">{post.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-gray-50 dark:bg-gray-700 px-4 py-3">
              <Clock className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Expires</p>
                <p className="font-medium text-gray-900 dark:text-white">{expiresDistance}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-gray-50 dark:bg-gray-700 px-4 py-3">
              <Leaf className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Available from</p>
                <p className="font-medium text-gray-900 dark:text-white">{availableDistance}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-gray-50 dark:bg-gray-700 px-4 py-3">
              <Users className="h-5 w-5 text-gray-400 dark:text-gray-500" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Reservations</p>
                <p className="font-medium text-gray-900 dark:text-white">{post.reservation_count}</p>
              </div>
            </div>
          </div>

          {!isOwner && post.is_available && !isExpired && remaining > 0 && (
            <div className="mt-8 rounded-lg border border-gray-200 dark:border-gray-700 p-5">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Reserve Food</h3>
              {reserveSuccess ? (
                <div className="mt-3 flex items-center gap-2 rounded-lg bg-green-50 dark:bg-green-900/20 p-4 text-sm text-green-800 dark:text-green-400">
                  <CheckCircle className="h-5 w-5" />
                  Food reserved successfully!
                </div>
              ) : (
                <>
                  <div className="mt-3 flex items-center gap-3">
                    <label className="text-sm text-gray-600 dark:text-gray-400">Quantity:</label>
                    <input
                      type="number"
                      min={1}
                      max={remaining}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.min(Number(e.target.value) || 1, remaining))}
                      className="w-20 rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                    />
                    <button
                      onClick={handleReserve}
                      disabled={reserving || quantity < 1}
                      className="rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
                    >
                      {reserving ? 'Reserving...' : 'Reserve'}
                    </button>
                  </div>
                  {reserveError && (
                    <p className="mt-2 text-sm text-red-600">{reserveError}</p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {isOwner && (
        <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
          <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Reservations</h2>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {reservations.length === 0 ? (
              <div className="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                No reservations yet
              </div>
            ) : (
              reservations.map((r) => (
                <div key={r.id} className="flex items-center justify-between px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/30 text-sm font-medium text-primary-700 dark:text-primary-400">
                      {r.user_name?.charAt(0).toUpperCase() ?? 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{r.user_name ?? 'User'}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Qty: {r.quantity} &middot;{' '}
                        {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      STATUS_COLORS[r.status] ?? 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
