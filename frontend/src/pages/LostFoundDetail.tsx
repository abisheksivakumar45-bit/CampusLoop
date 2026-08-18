import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Tag,
  IndianRupee,
  User,
  Calendar,
  Package,
  Loader2,
  CheckCircle2,
  Search,
  Link2,
} from 'lucide-react'
import { lostFoundAPI } from '../services/lostFound'
import type { LostFoundItem, ImageMatch } from '../types'

export default function LostFoundDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [item, setItem] = useState<LostFoundItem | null>(null)
  const [matches, setMatches] = useState<ImageMatch[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isMatchingLoading, setIsMatchingLoading] = useState(false)
  const [matchError, setMatchError] = useState('')

  useEffect(() => {
    if (!id) return
    fetchItem()
  }, [id])

  const fetchItem = async () => {
    setIsLoading(true)
    try {
      const { data } = await lostFoundAPI.getById(Number(id))
      setItem(data)
    } catch (error) {
      console.error('Failed to fetch item:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFindMatches = async () => {
    if (!id) return
    setIsMatchingLoading(true)
    setMatchError('')
    try {
      const { data } = await lostFoundAPI.findMatches(Number(id))
      setMatches(data)
    } catch (error) {
      setMatchError('Failed to find matches. No image available or no matches found.')
    } finally {
      setIsMatchingLoading(false)
    }
  }

  const handleMatch = async (matchId: number) => {
    if (!id) return
    try {
      await lostFoundAPI.match(Number(id), matchId)
      fetchItem()
      setMatches([])
    } catch (error) {
      console.error('Failed to confirm match:', error)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  if (!item) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <p className="text-gray-500 dark:text-gray-400">Item not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/lost-found')}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Lost & Found
        </button>

        <div className="overflow-hidden rounded-xl bg-white dark:bg-gray-800 shadow-sm">
          {item.image_url && (
            <div className="aspect-video w-full overflow-hidden bg-gray-100 dark:bg-gray-700">
              <img
                src={item.image_url}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{item.title}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      item.status === 'lost'
                        ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    }`}
                  >
                    {item.status === 'lost' ? 'Lost' : 'Found'}
                  </span>
                  <span className="rounded-full bg-gray-100 dark:bg-gray-700 px-3 py-1 text-xs font-medium capitalize text-gray-600 dark:text-gray-300">
                    {item.category}
                  </span>
                  {item.is_resolved && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 dark:bg-green-900/30 px-3 py-1 text-xs font-medium text-green-700 dark:text-green-400">
                      <CheckCircle2 className="h-3 w-3" />
                      Resolved
                    </span>
                  )}
                </div>
              </div>
              {!item.is_resolved && (
                <button
                  onClick={handleFindMatches}
                  disabled={isMatchingLoading}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
                >
                  {isMatchingLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  Find Matches
                </button>
              )}
            </div>

            {item.description && (
              <p className="mb-6 text-gray-600 dark:text-gray-400 leading-relaxed">{item.description}</p>
            )}

            <div className="grid gap-4 border-t border-gray-100 dark:border-gray-700 pt-6 sm:grid-cols-2">
              <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                <MapPin className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                <span>{item.location}</span>
              </div>
              {item.reporter_name && (
                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <User className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                  <span>Reported by {item.reporter_name}</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                <Calendar className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                <span>{formatDate(item.created_at)}</span>
              </div>
              {item.reward_amount > 0 && (
                <div className="flex items-center gap-3 text-sm text-yellow-700 dark:text-yellow-400">
                  <IndianRupee className="h-4 w-4" />
                  <span className="font-medium">Reward: ₹{item.reward_amount}</span>
                </div>
              )}
            </div>

            {item.is_resolved && item.resolved_with_id && (
              <div className="mt-6 rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 p-4">
                <div className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
                  <Link2 className="h-4 w-4" />
                  <span className="font-medium">This item has been matched and resolved.</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {matchError && (
          <div className="mt-4 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-400">
            {matchError}
          </div>
        )}

        {matches.length > 0 && (
          <div className="mt-6">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Potential Matches</h2>
            <div className="space-y-3">
              {matches.map((match) => (
                <div
                  key={match.item_id}
                  className="flex items-center gap-4 rounded-xl bg-white dark:bg-gray-800 p-4 shadow-sm"
                >
                  {match.item.image_url ? (
                    <img
                      src={match.item.image_url}
                      alt={match.item.title}
                      className="h-16 w-16 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-700">
                      <Package className="h-6 w-6 text-gray-300 dark:text-gray-500" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900 dark:text-white">{match.item.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          match.item.status === 'lost'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        }`}
                      >
                        {match.item.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{match.item.location}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-600">
                        <div
                          className="h-full rounded-full bg-primary-500"
                          style={{ width: `${match.similarity_score * 100}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        {Math.round(match.similarity_score * 100)}% match
                      </span>
                    </div>
                  </div>
                  {!item.is_resolved && (
                    <button
                      onClick={() => handleMatch(match.item_id)}
                      className="shrink-0 rounded-lg border border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/30 px-3 py-2 text-sm font-medium text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50"
                    >
                      Match Items
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
