import { useEffect, useState } from "react";
import {
  BookOpen,
  UtensilsCrossed,
  Package,
  Compass,
  ShoppingBag,
  Clock,
  Sparkles,
  TrendingUp,
  Users,
  MapPin,
} from "lucide-react";
import { dashboardAPI } from "../src/services/dashboard";
import { useAuthStore } from "../src/stores/authStore";
import StatsCard from "../src/components/StatsCard";
import LoadingSpinner from "../src/components/LoadingSpinner";
import type {
  DashboardStats,
  RecentActivity,
  Recommendation,
} from "../src/types";

const activityTypeConfig: Record<
  string,
  { color: string; icon: React.ReactNode }
> = {
  food: {
    color: "bg-emerald-100 text-emerald-700",
    icon: <UtensilsCrossed className="w-3 h-3" />,
  },
  item: {
    color: "bg-blue-100 text-blue-700",
    icon: <Package className="w-3 h-3" />,
  },
  travel: {
    color: "bg-violet-100 text-violet-700",
    icon: <MapPin className="w-3 h-3" />,
  },
  resource: {
    color: "bg-amber-100 text-amber-700",
    icon: <BookOpen className="w-3 h-3" />,
  },
};

function formatTimeAgo(date: string): string {
  const seconds = Math.floor(
    (new Date().getTime() - new Date(date).getTime()) / 1000
  );
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<RecentActivity[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [statsData, activityData, recommendationsData] =
          await Promise.all([
            dashboardAPI.getStats(),
            dashboardAPI.getRecentActivity(),
            dashboardAPI.getRecommendations(),
          ]);
        setStats(statsData);
        setActivity(activityData);
        setRecommendations(recommendationsData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-red-500 text-lg">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Resources",
      value: stats?.totalResources ?? 0,
      icon: <BookOpen className="w-5 h-5" />,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
    {
      label: "Active Resources",
      value: stats?.activeResources ?? 0,
      icon: <TrendingUp className="w-5 h-5" />,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      label: "Food Posts",
      value: stats?.foodPosts ?? 0,
      icon: <UtensilsCrossed className="w-5 h-5" />,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      label: "Items Recovered",
      value: stats?.itemsRecovered ?? 0,
      icon: <Package className="w-5 h-5" />,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      label: "Travel Posts",
      value: stats?.travelPosts ?? 0,
      icon: <MapPin className="w-5 h-5" />,
      color: "text-violet-600",
      bgColor: "bg-violet-50",
    },
    {
      label: "My Items",
      value: stats?.myItems ?? 0,
      icon: <ShoppingBag className="w-5 h-5" />,
      color: "text-pink-600",
      bgColor: "bg-pink-50",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center">
          <Users className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name ?? "there"}
          </h1>
          <p className="text-sm text-gray-500">
            Here's what's happening in your campus community
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <StatsCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Activity
            </h2>
          </div>

          {activity.length === 0 ? (
            <p className="text-gray-500 text-sm py-8 text-center">
              No recent activity
            </p>
          ) : (
            <div className="space-y-3">
              {activity.map((item) => {
                const config =
                  activityTypeConfig[item.type] ?? activityTypeConfig.resource;
                return (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 transition-colors"
                  >
                    <div className="mt-0.5 flex-shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.color}`}
                      >
                        {config.icon}
                        {item.type}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {item.title}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {item.description}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">
                      {formatTimeAgo(item.createdAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">
              Recommendations
            </h2>
          </div>

          {recommendations.length === 0 ? (
            <p className="text-gray-500 text-sm py-8 text-center">
              No recommendations yet
            </p>
          ) : (
            <div className="space-y-3">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="p-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 transition-colors space-y-2"
                >
                  <h3 className="text-sm font-semibold text-gray-900">
                    {rec.title}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {rec.description}
                  </p>
                  <p className="text-xs text-gray-400 italic">
                    {rec.reason}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
