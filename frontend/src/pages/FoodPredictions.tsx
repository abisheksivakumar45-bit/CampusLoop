import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, TrendingUp, BarChart3, Target } from 'lucide-react'
import { foodAPI } from '../services/food'
import LoadingSpinner from '../components/LoadingSpinner'
import type { FoodPrediction } from '../types'

const FOOD_TYPE_ICONS: Record<string, string> = {
  vegetarian: 'bg-green-100 text-green-600',
  'non-vegetarian': 'bg-red-100 text-red-600',
  vegan: 'bg-emerald-100 text-emerald-600',
  bakery: 'bg-amber-100 text-amber-600',
  beverages: 'bg-blue-100 text-blue-600',
}

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  let color = 'bg-red-500'
  if (pct >= 70) color = 'bg-green-500'
  else if (pct >= 40) color = 'bg-yellow-500'

  return (
    <div className="mt-2">
      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>Confidence</span>
        <span className="font-medium text-gray-700 dark:text-gray-300">{pct}%</span>
      </div>
      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default function FoodPredictions() {
  const [predictions, setPredictions] = useState<FoodPrediction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPredictions()
  }, [])

  async function fetchPredictions() {
    setLoading(true)
    try {
      const { data } = await foodAPI.getPredictions()
      setPredictions(data)
    } catch (err) {
      console.error('Failed to fetch predictions', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to="/food"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to listings
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30">
            <TrendingUp className="h-5 w-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Food Demand Predictions</h1>
            <p className="mt-0.5 text-gray-500 dark:text-gray-400">AI-powered insights for optimal food sharing</p>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : predictions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center">
          <BarChart3 className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
          <h3 className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No predictions available</h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Predictions will appear once sufficient data is collected</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {predictions.map((pred) => (
            <div
              key={pred.food_type}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                    FOOD_TYPE_ICONS[pred.food_type] ?? 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <span className="text-lg">
                    {pred.food_type === 'vegetarian' && '🥬'}
                    {pred.food_type === 'non-vegetarian' && '🍖'}
                    {pred.food_type === 'vegan' && '🌱'}
                    {pred.food_type === 'bakery' && '🍞'}
                    {pred.food_type === 'beverages' && '☕'}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold capitalize text-gray-900 dark:text-white">
                    {pred.food_type.replace('-', ' ')}
                  </h3>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between rounded-lg bg-gray-50 dark:bg-gray-700 px-4 py-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <TrendingUp className="h-4 w-4" />
                    Predicted Demand
                  </div>
                  <span className="text-lg font-bold text-gray-900 dark:text-white">{pred.predicted_demand}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-gray-50 dark:bg-gray-700 px-4 py-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Target className="h-4 w-4" />
                    Recommended Qty
                  </div>
                  <span className="text-lg font-bold text-primary-600">{pred.recommended_quantity}</span>
                </div>
              </div>

              <ConfidenceBar value={pred.confidence} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
