import { useEffect, useState } from 'react'
import { Bell, BellOff, Check, CheckCheck } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useNotificationStore } from '../stores/notificationStore'

const typeColors: Record<string, string> = {
  resource_request: 'text-blue-500',
  resource_approved: 'text-green-500',
  resource_rejected: 'text-red-500',
  food_available: 'text-orange-500',
  food_reserved: 'text-orange-500',
  item_matched: 'text-purple-500',
  travel_match: 'text-cyan-500',
  match_accepted: 'text-green-500',
  account_verified: 'text-green-500',
  welcome: 'text-blue-500',
}

export default function Notifications() {
  const { notifications, fetchNotifications, markRead, markAllRead } = useNotificationStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications().finally(() => setLoading(false))
  }, [])

  const handleClick = async (id: number, isRead: boolean) => {
    if (!isRead) {
      await markRead(id)
    }
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="text-sm font-medium text-primary-600 hover:text-primary-700">
            Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-12">
          <BellOff className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((n) => (
            <button
              key={n.id}
              onClick={() => handleClick(n.id, n.is_read)}
              className={`w-full text-left p-4 rounded-xl border transition-all hover:shadow-md ${
                n.is_read
                  ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                  : 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 flex-shrink-0 ${typeColors[n.type] || 'text-gray-500'}`}>
                  {n.is_read ? <Bell className="w-5 h-5" /> : <CheckCheck className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-semibold ${n.is_read ? 'text-gray-700 dark:text-gray-300' : 'text-gray-900 dark:text-white'}`}>
                      {n.title}
                    </p>
                    {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">{n.message}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
