import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, MapPin, Clock, Users, Car, Bike, Footprints, Plus, ChevronRight, Filter } from 'lucide-react'
import { format } from 'date-fns'
import { travelAPI } from '../services/travel'
import type { TravelPost } from '../types'
import LoadingSpinner from '../components/LoadingSpinner'

const vehicleIcons: Record<string, typeof Car> = {
  car: Car,
  van: Car,
  bicycle: Bike,
  walking: Footprints,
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
  if (hours === 0) return `${minutes}min`
  return `${hours}h ${minutes}min`
}

function formatDistance(meters: number | null): string | null {
  if (meters === null) return null
  if (meters < 1000) return `${Math.round(meters)}m`
  return `${(meters / 1000).toFixed(1)}km`
}

export default function Travel() {
  const navigate = useNavigate()
  const [trips, setTrips] = useState<TravelPost[]>([])
  const [loading, setLoading] = useState(true)
  const [searchStarting, setSearchStarting] = useState('')
  const [searchDestination, setSearchDestination] = useState('')
  const [availableOnly, setAvailableOnly] = useState(false)

  const fetchTrips = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, string | boolean | number> = {}
      if (searchStarting) params.starting_point = searchStarting
      if (searchDestination) params.destination = searchDestination
      if (availableOnly) params.available_only = true
      params.limit = 50
      const { data } = await travelAPI.getAll(params)
      setTrips(data)
    } catch {
      setTrips([])
    } finally {
      setLoading(false)
    }
  }, [searchStarting, searchDestination, availableOnly])

  useEffect(() => {
    fetchTrips()
  }, [fetchTrips])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchTrips()
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Travel & Carpool</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Find or share rides with fellow students</p>
        </div>
        <Link
          to="/travel/create"
          className="btn-primary inline-flex items-center gap-2 self-start"
        >
          <Plus className="h-4 w-4" />
          Post Trip
        </Link>
      </div>

      <form onSubmit={handleSearch} className="card mb-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">From</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Starting point"
                value={searchStarting}
                onChange={(e) => setSearchStarting(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">To</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Destination"
                value={searchDestination}
                onChange={(e) => setSearchDestination(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div className="flex items-end gap-3">
            <label className="flex items-center gap-2 self-end pb-2">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Available Only</span>
            </label>
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary inline-flex w-full items-center justify-center gap-2 sm:w-auto">
              <Search className="h-4 w-4" />
              Search
            </button>
          </div>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : trips.length === 0 ? (
        <div className="card text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
            <Car className="h-8 w-8 text-gray-400 dark:text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">No trips found</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Be the first to post a trip!</p>
          <Link to="/travel/create" className="btn-primary mt-4 inline-flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Post Trip
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => {
            const VehicleIcon = vehicleIcons[trip.vehicle_type || 'car'] || Car
            const badgeColor = vehicleBadgeColors[trip.vehicle_type || 'car'] || 'bg-gray-100 text-gray-800'

            return (
              <button
                key={trip.id}
                onClick={() => navigate(`/travel/${trip.id}`)}
                className="card cursor-pointer text-left transition-all hover:shadow-md"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`badge ${badgeColor}`}>
                      <VehicleIcon className="mr-1 h-3 w-3" />
                      {trip.vehicle_type || 'car'}
                    </span>
                    {!trip.is_available && (
                      <span className="badge bg-red-100 text-red-800">Full</span>
                    )}
                  </div>
                  {trip.match_count > 0 && (
                    <span className="badge bg-emerald-100 text-emerald-800">
                      {trip.match_count} match{trip.match_count !== 1 ? 'es' : ''}
                    </span>
                  )}
                </div>

                <div className="mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="h-4 w-4 flex-shrink-0 text-green-500" />
                    <span className="truncate">{trip.starting_point}</span>
                  </div>
                  <div className="my-1 ml-4 border-l-2 border-dashed border-gray-300 dark:border-gray-600" />
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="h-4 w-4 flex-shrink-0 text-red-500" />
                    <span className="truncate">{trip.destination}</span>
                  </div>
                </div>

                <div className="mb-4 flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {format(new Date(trip.departure_time), 'MMM d, h:mm a')}
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {trip.available_seats} seat{trip.available_seats !== 1 ? 's' : ''}
                  </div>
                </div>

                {(trip.route_distance !== null || trip.route_duration !== null) && (
                  <div className="mb-4 flex gap-3 text-xs text-gray-400 dark:text-gray-500">
                    {trip.route_distance !== null && <span>{formatDistance(trip.route_distance)}</span>}
                    {trip.route_duration !== null && <span>{formatDuration(trip.route_duration)}</span>}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-4">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{trip.user_name || 'Anonymous'}</span>
                  <ChevronRight className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
