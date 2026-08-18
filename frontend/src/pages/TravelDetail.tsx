import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { MapPin, Clock, Users, Car, Bike, Footprints, ArrowLeft, Route, Timer, CheckCircle2, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { travelAPI } from '../services/travel'
import { useAuthStore } from '../stores/authStore'
import type { TravelPost, TravelMatch } from '../types'
import LoadingSpinner from '../components/LoadingSpinner'

const vehicleLabels: Record<string, string> = {
  car: 'Car',
  van: 'Van',
  bicycle: 'Bicycle',
  walking: 'Walking',
}

const vehicleBadgeColors: Record<string, string> = {
  car: 'bg-blue-100 text-blue-800',
  van: 'bg-purple-100 text-purple-800',
  bicycle: 'bg-green-100 text-green-800',
  walking: 'bg-amber-100 text-amber-800',
}

function formatDuration(seconds: number | null): string | null {
  if (seconds === null) return null
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  if (hours === 0) return `${minutes} min`
  return `${hours}h ${minutes}m`
}

function formatDistance(meters: number | null): string | null {
  if (meters === null) return null
  if (meters < 1000) return `${Math.round(meters)} m`
  return `${(meters / 1000).toFixed(1)} km`
}

function ScoreBadge({ score }: { score: number }) {
  const percentage = Math.round(score * 100)
  let color = 'bg-red-100 text-red-800'
  if (percentage >= 80) color = 'bg-green-100 text-green-800'
  else if (percentage >= 50) color = 'bg-yellow-100 text-yellow-800'

  return (
    <span className={`badge ${color}`}>
      {percentage}% match
    </span>
  )
}

export default function TravelDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [trip, setTrip] = useState<TravelPost | null>(null)
  const [matches, setMatches] = useState<TravelMatch[]>([])
  const [loading, setLoading] = useState(true)
  const [matchesLoading, setMatchesLoading] = useState(false)
  const [acceptingId, setAcceptingId] = useState<number | null>(null)
  const [acceptMessage, setAcceptMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const isOwner = user && trip && user.id === trip.user_id

  useEffect(() => {
    if (!id) return
    const fetchTrip = async () => {
      try {
        const { data } = await travelAPI.getById(Number(id))
        setTrip(data)
      } catch {
        navigate('/travel')
      } finally {
        setLoading(false)
      }
    }
    fetchTrip()
  }, [id, navigate])

  useEffect(() => {
    if (!id || !isOwner) return
    const fetchMatches = async () => {
      setMatchesLoading(true)
      try {
        const { data } = await travelAPI.getMatches(Number(id))
        setMatches(data)
      } catch {
        setMatches([])
      } finally {
        setMatchesLoading(false)
      }
    }
    fetchMatches()
  }, [id, isOwner])

  const handleAcceptMatch = async (matchId: number) => {
    setAcceptingId(matchId)
    setAcceptMessage(null)
    try {
      await travelAPI.acceptMatch(matchId)
      setAcceptMessage({ type: 'success', text: 'Match accepted successfully!' })
      setMatches((prev) => prev.map((m) => (m.id === matchId ? { ...m, status: 'accepted' } : m)))
    } catch {
      setAcceptMessage({ type: 'error', text: 'Failed to accept match. Please try again.' })
    } finally {
      setAcceptingId(null)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!trip) return null

  const badgeColor = vehicleBadgeColors[trip.vehicle_type || 'car'] || 'bg-gray-100 text-gray-800'

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate('/travel')}
        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to trips
      </button>

      <div className="card mb-6">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className={`badge ${badgeColor}`}>
                {vehicleLabels[trip.vehicle_type || 'car'] || trip.vehicle_type}
              </span>
              {!trip.is_available && (
                <span className="badge bg-red-100 text-red-800">Full</span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              {trip.starting_point} → {trip.destination}
            </h1>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 dark:bg-green-900/30">
              <Clock className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Departure</p>
              <p className="font-medium text-gray-900 dark:text-white">
                {format(new Date(trip.departure_time), 'MMM d, yyyy h:mm a')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-900/30">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Available Seats</p>
              <p className="font-medium text-gray-900 dark:text-white">{trip.available_seats}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-900/30">
              <Car className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Vehicle</p>
              <p className="font-medium text-gray-900 dark:text-white">{vehicleLabels[trip.vehicle_type || 'car'] || trip.vehicle_type}</p>
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-lg bg-gray-50 dark:bg-gray-700 p-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-green-500" />
            <span className="font-medium text-gray-900 dark:text-white">{trip.starting_point}</span>
          </div>
          <div className="ml-6 my-2 border-l-2 border-dashed border-gray-300 dark:border-gray-600 py-1" />
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-red-500" />
            <span className="font-medium text-gray-900 dark:text-white">{trip.destination}</span>
          </div>
        </div>

        {(trip.route_distance !== null || trip.route_duration !== null) && (
          <div className="mb-6 flex gap-6">
            {trip.route_distance !== null && (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Route className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                <span>Distance: {formatDistance(trip.route_distance)}</span>
              </div>
            )}
            {trip.route_duration !== null && (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Timer className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                <span>Duration: {formatDuration(trip.route_duration)}</span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Posted by</p>
            <p className="font-medium text-gray-900 dark:text-white">{trip.user_name || 'Anonymous'}</p>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500">
            Posted {format(new Date(trip.created_at), 'MMM d, yyyy')}
          </p>
        </div>
      </div>

      {isOwner && (
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Matched Trips</h2>
          {acceptMessage && (
            <div
              className={`mb-4 flex items-center gap-2 rounded-lg p-3 text-sm ${
                acceptMessage.type === 'success'
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                  : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
              }`}
            >
              {acceptMessage.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
              )}
              {acceptMessage.text}
            </div>
          )}
          {matchesLoading ? (
            <LoadingSpinner />
          ) : matches.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">No matches found yet</p>
          ) : (
            <div className="space-y-3">
              {matches.map((match) => (
                <div
                  key={match.id}
                  className="flex flex-col gap-3 rounded-lg border border-gray-200 dark:border-gray-700 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <ScoreBadge score={match.similarity_score} />
                      {match.status === 'accepted' && (
                        <span className="badge bg-green-100 text-green-800">Accepted</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <MapPin className="h-3.5 w-3.5 text-green-500" />
                      <span>{match.matched_starting_point || 'Unknown'}</span>
                      <span className="text-gray-400 dark:text-gray-500">→</span>
                      <MapPin className="h-3.5 w-3.5 text-red-500" />
                      <span>{match.matched_destination || 'Unknown'}</span>
                    </div>
                    <div className="mt-1 flex gap-4 text-xs text-gray-500 dark:text-gray-400">
                      <span>{match.matched_user_name || 'Anonymous'}</span>
                      {match.matched_departure_time && (
                        <span>{format(new Date(match.matched_departure_time), 'MMM d, h:mm a')}</span>
                      )}
                    </div>
                  </div>
                  {match.status !== 'accepted' && (
                    <button
                      onClick={() => handleAcceptMatch(match.matched_post_id)}
                      disabled={acceptingId === match.matched_post_id}
                      className="btn-success inline-flex items-center gap-2 self-start text-sm sm:self-auto"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {acceptingId === match.matched_post_id ? 'Accepting...' : 'Accept Match'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!isOwner && (
        <div className="card">
          <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">Interested in this trip?</h2>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            Create your own travel post to get matched with this route.
          </p>
          <Link to="/travel/create" className="btn-primary inline-flex items-center gap-2">
            Post a Trip
          </Link>
        </div>
      )}
    </div>
  )
}
