import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Filter, Star, MapPin, Clock, ChevronDown, Package, Loader2 } from 'lucide-react'
import { resourcesAPI } from '../services/resources'
import type { Resource } from '../types'

const CATEGORIES = ['all', 'electronics', 'books', 'equipment', 'transportation', 'spaces'] as const
const ITEMS_PER_PAGE = 12

function getStatusBadge(resource: Resource) {
  if (resource.is_borrowed) return { label: 'Borrowed', className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' }
  if (resource.is_available) return { label: 'Available', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' }
  return { label: 'Unavailable', className: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400' }
}

function getConditionColor(condition: string) {
  switch (condition) {
    case 'excellent': return 'text-emerald-600'
    case 'good': return 'text-blue-600'
    case 'fair': return 'text-amber-600'
    case 'poor': return 'text-red-600'
    default: return 'text-gray-600'
  }
}

function getCategoryColor(category: string) {
  switch (category) {
    case 'electronics': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    case 'books': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
    case 'equipment': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
    case 'transportation': return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400'
    case 'spaces': return 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400'
    default: return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
  }
}

export default function Resources() {
  const [resources, setResources] = useState<Resource[]>([])
  const [filteredResources, setFilteredResources] = useState<Resource[]>([])
  const [displayedResources, setDisplayedResources] = useState<Resource[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [isLoading, setIsLoading] = useState(true)
  const [displayCount, setDisplayCount] = useState(ITEMS_PER_PAGE)

  const fetchResources = useCallback(async () => {
    setIsLoading(true)
    try {
      const params: Record<string, string | number | boolean> = { available_only: true }
      if (selectedCategory !== 'all') params.category = selectedCategory
      if (searchQuery.trim()) params.search = searchQuery.trim()
      const { data } = await resourcesAPI.getAll(params as any)
      setResources(data)
      setFilteredResources(data)
      setDisplayCount(ITEMS_PER_PAGE)
    } catch {
      setResources([])
      setFilteredResources([])
    } finally {
      setIsLoading(false)
    }
  }, [selectedCategory, searchQuery])

  useEffect(() => {
    fetchResources()
  }, [fetchResources])

  useEffect(() => {
    setDisplayedResources(filteredResources.slice(0, displayCount))
  }, [filteredResources, displayCount])

  const hasMore = displayCount < filteredResources.length

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Resources</h1>
            <p className="mt-1 text-gray-500 dark:text-gray-400">Browse and borrow resources from the campus community</p>
          </div>
          <Link
            to="/resources/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Share Resource
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="pl-11 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white appearance-none cursor-pointer min-w-[180px]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          </div>
        ) : displayedResources.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">No resources found</h3>
            <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {displayedResources.map((resource) => {
                const status = getStatusBadge(resource)
                return (
                  <Link
                    key={resource.id}
                    to={`/resources/${resource.id}`}
                    className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 group dark:bg-gray-800 dark:border-gray-700"
                  >
                    <div className="h-48 bg-gray-100 dark:bg-gray-700 relative overflow-hidden">
                      {resource.image_url ? (
                        <img
                          src={resource.image_url}
                          alt={resource.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-12 h-12 text-gray-300 dark:text-gray-600" />
                        </div>
                      )}
                      <span className={`absolute top-3 left-3 px-2.5 py-1 text-xs font-semibold rounded-full ${status.className}`}>
                        {status.label}
                      </span>
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1 group-hover:text-indigo-600 transition-colors">
                          {resource.title}
                        </h3>
                        <span className={`shrink-0 px-2 py-0.5 text-xs font-medium rounded-full ${getCategoryColor(resource.category)}`}>
                          {resource.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <span className="truncate">{resource.owner_name}</span>
                        <span className="text-gray-300 dark:text-gray-600">·</span>
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                        <span className="text-amber-600 font-medium">{resource.owner_trust_score?.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-indigo-600">${resource.hourly_rate}/hr</span>
                        <span className={`capitalize font-medium ${getConditionColor(resource.condition)}`}>
                          {resource.condition}
                        </span>
                      </div>
                      {resource.location && (
                        <div className="flex items-center gap-1 mt-2 text-xs text-gray-400 dark:text-gray-500">
                          <MapPin className="w-3.5 h-3.5" />
                          <span className="truncate">{resource.location}</span>
                        </div>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>

            {hasMore && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={() => setDisplayCount((prev) => prev + ITEMS_PER_PAGE)}
                  className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <Clock className="w-4 h-4" />
                  Load More ({filteredResources.length - displayCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
