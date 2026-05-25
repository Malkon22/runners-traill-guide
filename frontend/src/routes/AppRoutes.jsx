import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import Home from '../pages/Home/Home'
import Login from '../pages/Login/Login'
import Register from '../pages/Register/Register'
import Dashboard from '../pages/Dashboard/Dashboard'
import Trails from '../pages/Trails/Trails'
import TrailDetail from '../pages/TrailDetail/TrailDetail'
import Reviews from '../pages/Reviews/Reviews'
import AddReview from '../pages/AddReview/AddReview'
import Favorites from '../pages/Favorites/Favorites'
import Admin from '../pages/Admin/Admin'
import ProtectedRoute from './ProtectedRoute'

function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  if (loading) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/trails" element={<Trails />} />
        <Route path="/trails/:id" element={<TrailDetail />} />
        <Route path="/trails/:id/reviews" element={<Reviews />} />
        <Route
          path="/trails/:id/reviews/add"
          element={<ProtectedRoute><AddReview /></ProtectedRoute>}
        />
        <Route
          path="/favorites"
          element={<ProtectedRoute><Favorites /></ProtectedRoute>}
        />
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />}
        />
        <Route
          path="/dashboard"
          element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
        />
        <Route
          path="/admin"
          element={<AdminRoute><Admin /></AdminRoute>}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
