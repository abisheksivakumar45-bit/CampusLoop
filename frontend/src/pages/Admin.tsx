import { useEffect, useState } from 'react'
import { Users, BarChart3, Activity, Shield, BookOpen, UtensilsCrossed, MapPin, Plane, Check } from 'lucide-react'
import { adminAPI } from '../services/admin'
import type { User, AdminStats } from '../types'

type Tab = 'users' | 'stats' | 'analytics'

interface AnalyticsData {
  daily_users: Record<string, number>
  daily_resources: Record<string, number>
  daily_food: Record<string, number>
}

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
  { id: 'stats', label: 'Stats', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'analytics', label: 'Analytics', icon: <Activity className="w-4 h-4" /> },
]

export default function Admin() {
  const [activeTab, setActiveTab] = useState<Tab>('users')
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [activeTab])

  const fetchData = async () => {
    setLoading(true)
    try {
      switch (activeTab) {
        case 'users': {
          const { data } = await adminAPI.getUsers()
          setUsers(data)
          break
        }
        case 'stats': {
          const { data } = await adminAPI.getStats()
          setStats(data)
          break
        }
        case 'analytics': {
          const { data } = await adminAPI.getAnalytics()
          setAnalytics(data)
          break
        }
      }
    } catch {} finally {
      setLoading(false)
    }
  }

  const handleVerifyUser = async (userId: number) => {
    try {
      await adminAPI.verifyUser(userId)
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, is_verified: true } : u)))
    } catch {}
  }

  const handleRoleChange = async (userId: number, newRole: string) => {
    try {
      await adminAPI.updateRole(userId, newRole)
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)))
    } catch {}
  }

  const statCards = stats
    ? [
        { label: 'Total Users', value: stats.total_users, icon: <Users className="w-5 h-5" />, color: 'bg-blue-500' },
        { label: 'Verified Users', value: stats.verified_users, icon: <Shield className="w-5 h-5" />, color: 'bg-green-500' },
        { label: 'Resources', value: stats.total_resources, icon: <BookOpen className="w-5 h-5" />, color: 'bg-purple-500' },
        { label: 'Food Posts', value: stats.total_food_posts, icon: <UtensilsCrossed className="w-5 h-5" />, color: 'bg-orange-500' },
        { label: 'Lost & Found', value: stats.total_lost_found, icon: <MapPin className="w-5 h-5" />, color: 'bg-red-500' },
        { label: 'Travel', value: stats.total_travel_posts, icon: <Plane className="w-5 h-5" />, color: 'bg-cyan-500' },
      ]
    : []

  const renderBarChart = (data: Record<string, number>, color: string, label: string) => {
    const entries = Object.entries(data)
    if (entries.length === 0) {
        return <p className="text-gray-500 dark:text-gray-400 text-center py-4">No data available</p>
    }
    const maxCount = Math.max(...entries.map(([, count]) => count), 1)

    return (
      <div>
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">{label}</h3>
        <div className="flex items-end gap-1 h-32">
          {entries.slice(-14).map(([date, count], index) => (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div
                className={`w-full rounded-t ${color} transition-all duration-300`}
                style={{
                  height: `${(count / maxCount) * 100}%`,
                  minHeight: count > 0 ? '4px' : '0px',
                }}
              />
              <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 truncate w-full text-center">
                {new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Admin Panel</h1>

      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : (
        <>
          {activeTab === 'users' && (
            <div className="card overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Name</th>
                      <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Email</th>
                      <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Role</th>
                      <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Verified</th>
                      <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Trust</th>
                      <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{u.full_name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{u.email}</td>
                        <td className="px-6 py-4">
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                            className="text-sm bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:text-white"
                          >
                            <option value="student">Student</option>
                            <option value="faculty">Faculty</option>
                            <option value="organizer">Organizer</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          {u.is_verified ? (
                            <span className="badge bg-green-100 text-green-700">
                              <Check className="w-3 h-3 mr-1" /> Verified
                            </span>
                          ) : (
                            <span className="badge bg-gray-100 text-gray-600">Unverified</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{u.trust_score}</td>
                        <td className="px-6 py-4 text-right">
                          {!u.is_verified && (
                            <button
                              onClick={() => handleVerifyUser(u.id)}
                              className="btn-primary text-xs px-3 py-1"
                            >
                              <Check className="w-3 h-3 mr-1 inline" /> Verify
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {users.length === 0 && <p className="text-center text-gray-500 dark:text-gray-400 py-8">No users found</p>}
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {statCards.map((card) => (
                <div key={card.label} className="card">
                  <div className="flex items-center gap-3">
                    <div className={`${card.color} p-2 rounded-lg text-white`}>{card.icon}</div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'analytics' && analytics && (
            <div className="space-y-6">
              <div className="card">{renderBarChart(analytics.daily_users, 'bg-blue-500', 'Daily Active Users')}</div>
              <div className="card">{renderBarChart(analytics.daily_resources, 'bg-purple-500', 'Daily Resources Shared')}</div>
              <div className="card">{renderBarChart(analytics.daily_food, 'bg-orange-500', 'Daily Food Posts')}</div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
