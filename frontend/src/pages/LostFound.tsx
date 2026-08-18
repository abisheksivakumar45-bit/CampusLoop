import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Plus, Package, Tag, IndianRupee, Loader2 } from 'lucide-react'
import { lostFoundAPI } from '../services/lostFound'
import type { LostFoundItem } from '../types'

const CATEGORIES = ['all', 'bags', 'personal', 'electronics', 'documents'] as const
const STATUS_TABS = ['all', 'lost', 'found'] as const

const categoryLabels: Record<string, string> = {
  bags: 'Bags',
  personal: 'Personal',
  electronics: 'Electronics',
  documents: 'Documents',
}

export default function LostFound() {
  const [items, setItems] = useState<LostFoundItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchItems()
  }, [statusFilter, categoryFilter])

  const fetchItems = async () => {
    setIsLoading(true)
    try {
      const params: Record<string, string> = {}
      if (statusFilter !== 'all') params.status_filter = statusFilter
      if (categoryFilter !== 'all') params.category = categoryFilter
      if (search.trim()) params.search = search.trim()
      const { data } = await lostFoundAPI.getAll(params)
      setItems(data)
    } catch (error) {
      console.error('Failed to fetch items:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchItems()
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Lost & Found</h1>
            <p className="mt-1 text-gray-500 dark:text-gray-400">Report and find lost items on campus</p>
          </div>
          <Link
            to="/lost-found/report"
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Report Item
          </Link>
        </div>

        <div className="mb-6 rounded-xl bg-white dark:bg-gray-800 p-4 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex gap-1 rounded-lg bg-gray-100 dark:bg-gray-700 p-1">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-md px-4 py-2 text-sm font-medium capitalize transition-colors ${
                    statusFilter === tab
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearch} className="flex flex-1 gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search items..."
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 py-2 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white dark:placeholder-gray-400"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
              >
                Search
              </button>
            </form>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  categoryFilter === cat
                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {cat === 'all' ? 'All Categories' : categoryLabels[cat]}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center">
            <Package className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
            <p className="mt-4 text-lg font-medium text-gray-500 dark:text-gray-400">No items found</p>
            <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">Try adjusting your filters or report an item</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Link
                key={item.id}
                to={`/lost-found/${item.id}`}
                className="group overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow-sm transition-shadow hover:shadow-md"
              >
                {item.image_url ? (
                  <div className="aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-700">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center bg-gray-100 dark:bg-gray-700">
                    <Package className="h-12 w-12 text-gray-300 dark:text-gray-600" />
                  </div>
                )}

                <div className="p-4">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">{item.title}</h3>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.status === 'lost'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5" />
                      <span className="capitalize">{item.category}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      <span className="truncate">{item.location}</span>
                    </div>
                    {item.reporter_name && (
                      <p className="text-xs text-gray-400">Reported by {item.reporter_name}</p>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                    <span className="text-xs text-gray-400">{formatDate(item.created_at)}</span>
                    {item.reward_amount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-yellow-50 px-2 py-0.5 text-xs font-medium text-yellow-700">
                        <IndianRupee className="h-3 w-3" />
                        {item.reward_amount} reward
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
