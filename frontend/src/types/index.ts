export interface User {
  id: number
  email: string
  full_name: string
  role: string
  student_id: string | null
  department: string | null
  year_of_study: number | null
  phone: string | null
  avatar_url: string | null
  is_verified: boolean
  trust_score: number
  created_at: string
}

export interface Token {
  access_token: string
  token_type: string
  user: User
}

export interface Resource {
  id: number
  title: string
  description: string | null
  category: string
  image_url: string | null
  owner_id: number
  owner_name: string | null
  owner_trust_score: number | null
  is_available: boolean
  is_borrowed: boolean
  borrowed_by_id: number | null
  location: string | null
  hourly_rate: number
  deposit_amount: number
  condition: string
  created_at: string
  request_count: number
}

export interface ResourceRequest {
  id: number
  resource_id: number
  requester_id: number
  requester_name: string | null
  status: string
  message: string | null
  start_date: string | null
  end_date: string | null
  created_at: string
}

export interface FoodPost {
  id: number
  title: string
  description: string | null
  organizer_id: number
  organizer_name: string | null
  food_type: string
  quantity: number
  max_quantity: number
  location: string
  latitude: number | null
  longitude: number | null
  available_from: string
  expires_at: string
  is_available: boolean
  image_url: string | null
  created_at: string
  reservation_count: number
}

export interface FoodReservation {
  id: number
  food_post_id: number
  user_id: number
  user_name: string | null
  quantity: number
  status: string
  created_at: string
}

export interface FoodPrediction {
  food_type: string
  predicted_demand: number
  recommended_quantity: number
  confidence: number
}

export interface LostFoundItem {
  id: number
  title: string
  description: string | null
  category: string
  status: string
  reporter_id: number
  reporter_name: string | null
  location: string
  latitude: number | null
  longitude: number | null
  image_url: string | null
  reward_amount: number
  is_resolved: boolean
  resolved_with_id: number | null
  similarity_score?: number
  created_at: string
}

export interface ImageMatch {
  item_id: number
  similarity_score: number
  item: LostFoundItem
}

export interface TravelPost {
  id: number
  user_id: number
  user_name: string | null
  starting_point: string
  destination: string
  start_latitude: number | null
  start_longitude: number | null
  dest_latitude: number | null
  dest_longitude: number | null
  departure_time: string
  available_seats: number
  vehicle_type: string | null
  is_available: boolean
  route_distance: number | null
  route_duration: number | null
  created_at: string
  match_count: number
}

export interface TravelMatch {
  id: number
  travel_post_id: number
  matched_post_id: number
  matched_user_name: string | null
  matched_starting_point: string | null
  matched_destination: string | null
  matched_departure_time: string | null
  similarity_score: number
  status: string
  created_at: string
}

export interface Notification {
  id: number
  title: string
  message: string
  type: string
  reference_id: number | null
  reference_type: string | null
  is_read: boolean
  created_at: string
}

export interface Rating {
  id: number
  rater_id: number
  rater_name: string | null
  rated_id: number
  score: number
  comment: string | null
  reference_type: string | null
  reference_id: number | null
  created_at: string
}

export interface DashboardStats {
  total_users: number
  total_resources: number
  active_resources: number
  total_food_posts: number
  food_rescued: number
  total_lost_found: number
  items_recovered: number
  total_travel_posts: number
  travel_matches: number
  my_resources: number
  my_food_posts: number
  my_lost_found: number
  my_travel_posts: number
  unread_notifications: number
}

export interface AdminStats {
  total_users: number
  verified_users: number
  total_resources: number
  active_resources: number
  total_food_posts: number
  food_rescued: number
  total_lost_found: number
  items_recovered: number
  total_travel_posts: number
  active_travel: number
  users_by_role: Record<string, number>
  resources_by_category: Record<string, number>
  food_by_type: Record<string, number>
}

export interface RecentActivity {
  type: string
  title: string
  description: string
  created_at: string | null
}

export interface Recommendation {
  type: string
  title: string
  description: string
  reason: string
}
