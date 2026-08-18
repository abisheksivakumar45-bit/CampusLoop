import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Resources from './pages/Resources'
import ResourceDetail from './pages/ResourceDetail'
import CreateResource from './pages/CreateResource'
import Food from './pages/Food'
import FoodDetail from './pages/FoodDetail'
import CreateFood from './pages/CreateFood'
import FoodPredictions from './pages/FoodPredictions'
import LostFound from './pages/LostFound'
import LostFoundDetail from './pages/LostFoundDetail'
import CreateLostFound from './pages/CreateLostFound'
import Travel from './pages/Travel'
import TravelDetail from './pages/TravelDetail'
import CreateTravel from './pages/CreateTravel'
import Notifications from './pages/Notifications'
import Admin from './pages/Admin'
import Profile from './pages/Profile'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="resources" element={<Resources />} />
        <Route path="resources/create" element={<CreateResource />} />
        <Route path="resources/:id" element={<ResourceDetail />} />
        <Route path="food" element={<Food />} />
        <Route path="food/create" element={<CreateFood />} />
        <Route path="food/predictions" element={<FoodPredictions />} />
        <Route path="food/:id" element={<FoodDetail />} />
        <Route path="lost-found" element={<LostFound />} />
        <Route path="lost-found/create" element={<CreateLostFound />} />
        <Route path="lost-found/report" element={<CreateLostFound />} />
        <Route path="lost-found/:id" element={<LostFoundDetail />} />
        <Route path="travel" element={<Travel />} />
        <Route path="travel/create" element={<CreateTravel />} />
        <Route path="travel/:id" element={<TravelDetail />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="profile" element={<Profile />} />
        <Route
          path="admin"
          element={
            <ProtectedRoute roles={['admin']}>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
