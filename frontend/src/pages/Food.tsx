import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, MapPin, Clock, Users, Leaf, ChevronDown, TrendingUp } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { foodAPI } from '../services/food'
import { useAuthStore } from '../stores/authStore'
import LoadingSpinner from '../components/LoadingSpinner'
import type { FoodPost } from '../types'

const FOOD_TYPES = [
  { value: '', label: 'All' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'non-vegetarian', label: 'Non-Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'beverages', label: 'Beverages' },
]

const FOOD_TYPE_COLORS: Record<string, string> = {
  vegetarian: 'bg-green-100 text-green-800',
  'non-vegetarian': 'bg-red-100 text-red-800',
  vegan: 'bg-emerald-100 text-emerald-800',
  bakery: 'bg-amber-100 text-amber-800',
  beverages: 'bg-blue-100 text-blue-800',
}

export default function Food() {
  const [posts, setPosts] = useState<FoodPost[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const { user } = useAuthStore()

  useEffect(() => {
    fetchPosts()
  }, [filter])

  async function fetchPosts() {
    setLoading(true)
    try {
      const params: Record<string, string | boolean> = { available_only: true }
      if (filter) params.food_type = filter
      const { data } = await foodAPI.getAll(params)
      setPosts(data)
    } catch (err) {
      console.error('Failed to fetch food posts', err)
    } finally {
      setLoading(false)
    }
  }

  const canPostFood = user?.role === 'organizer' || user?.role === 'admin'
  const currentLabel = FOOD_TYPES.find((f) => f.value === filter)?.label ?? 'All'

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Food Rescue</h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">Share surplus food, reduce waste on campus</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/food/predictions"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
          >
            <TrendingUp className="h-4 w-4" />
            Predictions
          </Link>
          {canPostFood && (
            <Link
              to="/food/create"
              className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" />
              Post Food
            </Link>
          )}
        </div>
      </div>

      <div className="relative mb-6">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
        >
          <Leaf className="h-4 w-4" />
          {currentLabel}
          <ChevronDown className="h-4 w-4" />
        </button>
        {dropdownOpen && (
          <div className="absolute z-10 mt-1 w-48 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 py-1 shadow-lg">
            {FOOD_TYPES.map((ft) => (
              <button
                key={ft.value}
                onClick={() => {
                  setFilter(ft.value)
                  setDropdownOpen(false)
                }}
                className={`block w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${
                  filter === ft.value ? 'font-medium text-primary-600 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                {ft.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center">
          <Leaf className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
          <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No food posts available</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Check back later or adjust your filters</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.id}
              to={`/food/${post.id}`}
              className="group overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm transition hover:shadow-md"
            >
              {post.image_url && (
                <div className="aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-700">
                  <img
                    src={post.image_url}
                    alt={post.title}
                    className="h-full w-full object-cover transition group-hover:scale-105"
                  />
                </div>
              )}
              <div className="p-5">
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-1 group-hover:text-primary-600">
                    {post.title}
                  </h3>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      FOOD_TYPE_COLORS[post.food_type] ?? 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {post.food_type}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-500" />
                    <span>
                      {post.quantity} / {post.max_quantity} remaining
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-500" />
                    <span className="truncate">{post.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-500" />
                    <span>
                      Expires{' '}
                      {formatDistanceToNow(new Date(post.expires_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>

                {post.organizer_name && (
                  <div className="mt-4 border-t border-gray-100 dark:border-gray-700 pt-3 text-xs text-gray-500 dark:text-gray-400">
                    Posted by <span className="font-medium text-gray-700 dark:text-gray-300">{post.organizer_name}</span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
