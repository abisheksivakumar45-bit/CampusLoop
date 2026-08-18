import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Clock, Users, Car, Send } from 'lucide-react'
import { travelAPI } from '../services/travel'
import { showToast } from '../components/Toast'
import type { TravelPost } from '../types'

interface FormData {
  starting_point: string
  destination: string
  departure_time: string
  available_seats: number
  vehicle_type: string
}

interface FormErrors {
  starting_point?: string
  destination?: string
  departure_time?: string
  available_seats?: string
}

const vehicleOptions = [
  { value: 'car', label: 'Car', icon: Car },
  { value: 'van', label: 'Van', icon: Car },
  { value: 'bicycle', label: 'Bicycle', icon: Car },
  { value: 'walking', label: 'Walking', icon: Car },
]

function getDefaultDateTime(): string {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 16)
}

export default function CreateTravel() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState<FormData>({
    starting_point: '',
    destination: '',
    departure_time: getDefaultDateTime(),
    available_seats: 1,
    vehicle_type: 'car',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const validate = (): boolean => {
    const newErrors: FormErrors = {}
    if (!formData.starting_point.trim()) newErrors.starting_point = 'Starting point is required'
    if (!formData.destination.trim()) newErrors.destination = 'Destination is required'
    if (!formData.departure_time) newErrors.departure_time = 'Departure time is required'
    else if (new Date(formData.departure_time) <= new Date()) newErrors.departure_time = 'Departure must be in the future'
    if (formData.available_seats < 1) newErrors.available_seats = 'At least 1 seat is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)
    if (!validate()) return

    setSubmitting(true)
    try {
      await travelAPI.create({
        starting_point: formData.starting_point.trim(),
        destination: formData.destination.trim(),
        departure_time: new Date(formData.departure_time).toISOString(),
        available_seats: formData.available_seats,
        vehicle_type: formData.vehicle_type,
      })
      showToast('success', 'Trip posted successfully! Matches will be found automatically.')
      navigate('/travel')
    } catch {
      setSubmitError('Failed to create trip. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleChange = (field: keyof FormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/travel"
        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to trips
      </Link>

      <div className="card">
        <h1 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">Post a Trip</h1>

        {submitError && (
          <div className="mb-6 rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-400">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="starting_point" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Starting Point
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-green-500" />
              <input
                id="starting_point"
                type="text"
                placeholder="e.g. Main Campus Gate"
                value={formData.starting_point}
                onChange={(e) => handleChange('starting_point', e.target.value)}
                className={`input-field pl-10 ${errors.starting_point ? 'border-red-500 focus:ring-red-500' : ''}`}
              />
            </div>
            {errors.starting_point && <p className="mt-1 text-xs text-red-600">{errors.starting_point}</p>}
          </div>

          <div>
            <label htmlFor="destination" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Destination
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500" />
              <input
                id="destination"
                type="text"
                placeholder="e.g. City Center"
                value={formData.destination}
                onChange={(e) => handleChange('destination', e.target.value)}
                className={`input-field pl-10 ${errors.destination ? 'border-red-500 focus:ring-red-500' : ''}`}
              />
            </div>
            {errors.destination && <p className="mt-1 text-xs text-red-600">{errors.destination}</p>}
          </div>

          <div>
            <label htmlFor="departure_time" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Departure Time
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                id="departure_time"
                type="datetime-local"
                value={formData.departure_time}
                onChange={(e) => handleChange('departure_time', e.target.value)}
                className={`input-field pl-10 ${errors.departure_time ? 'border-red-500 focus:ring-red-500' : ''}`}
              />
            </div>
            {errors.departure_time && <p className="mt-1 text-xs text-red-600">{errors.departure_time}</p>}
          </div>

          <div>
            <label htmlFor="available_seats" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Available Seats
            </label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                id="available_seats"
                type="number"
                min="1"
                max="20"
                value={formData.available_seats}
                onChange={(e) => handleChange('available_seats', parseInt(e.target.value) || 1)}
                className={`input-field pl-10 ${errors.available_seats ? 'border-red-500 focus:ring-red-500' : ''}`}
              />
            </div>
            {errors.available_seats && <p className="mt-1 text-xs text-red-600">{errors.available_seats}</p>}
          </div>

          <div>
            <label htmlFor="vehicle_type" className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Vehicle Type
            </label>
            <select
              id="vehicle_type"
              value={formData.vehicle_type}
              onChange={(e) => handleChange('vehicle_type', e.target.value)}
              className="input-field"
            >
              {vehicleOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary flex w-full items-center justify-center gap-2"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Posting...' : 'Post Trip'}
          </button>
        </form>
      </div>
    </div>
  )
}
