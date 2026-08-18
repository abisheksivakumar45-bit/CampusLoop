import { useEffect, useState } from 'react'
import { Package, Apple, MapPin, Car, TrendingUp, Clock } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { dashboardAPI } from '../services/dashboard'
import StatsCard from '../components/StatsCard'
import type { DashboardStats, RecentActivity, Recommendation } from '../types'
import { formatDistanceToNow } from 'date-fns'

const activityColors: Record<string, string> = {
  resource: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  food: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  lost_found: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  travel: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
}

export default function Dashboard() {
  const { user } = useAuthStore()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [activity, setActivity] = useState<RecentActivity[]>([])
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, activityRes, recsRes] = await Promise.all([
          dashboardAPI.getStats(),
          dashboardAPI.getRecentActivity(),
          dashboardAPI.getRecommendations(),
        ])
        setStats(statsRes.data)
        setActivity(activityRes.data)
        setRecommendations(recsRes.data)
      } catch {} finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.full_name?.split(' ')[0]}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Here's what's happening on campus today.</p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatsCard title="Total Resources" value={stats.total_resources} icon={Package} color="text-blue-600" />
          <StatsCard title="Active Resources" value={stats.active_resources} icon={TrendingUp} color="text-green-600" />
          <StatsCard title="Food Posts" value={stats.total_food_posts} icon={Apple} color="text-orange-600" />
          <StatsCard title="Items Recovered" value={stats.items_recovered} icon={MapPin} color="text-purple-600" />
          <StatsCard title="Travel Posts" value={stats.total_travel_posts} icon={Car} color="text-cyan-600" />
          <StatsCard title="My Items" value={stats.my_resources + stats.my_food_posts + stats.my_lost_found + stats.my_travel_posts} icon={Clock} color="text-gray-600" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {activity.length === 0 && (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No recent activity.</p>
            )}
            {activity.map((item, i) => (
              <div key={i} className="card flex items-start gap-3">
                <span className={`badge ${activityColors[item.type] || 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'}`}>
                  {item.type.replace('_', ' ')}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900 dark:text-white truncate">{item.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>
                </div>
                {item.created_at && (
                  <span className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">
                    {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recommendations</h2>
          <div className="space-y-3">
            {recommendations.length === 0 && (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No recommendations yet.</p>
            )}
            {recommendations.map((rec, i) => (
              <div key={i} className="card">
                <p className="font-medium text-sm text-gray-900 dark:text-white">{rec.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{rec.description}</p>
                <p className="text-xs text-primary-600 mt-2">{rec.reason}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
