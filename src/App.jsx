import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { Toaster } from 'react-hot-toast' // 1. L'import
import ProtectedRoute from './components/ProtectedRoute'

import Home          from './pages/Home'
import EventDetail   from './pages/EventDetail'
import EventCheckout from './pages/EventCheckout'
import Login         from './pages/Login'
import Register      from './pages/Register'
import MyTickets     from './pages/MyTickets'
import CreateEvent   from './pages/CreateEvent'
import MyEvents      from './pages/MyEvents'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  return (
    <AuthProvider>
      {/* 2. Le Toaster configurer pour ton thème Mineral Teal */}
      <Toaster 
        position="bottom-center" 
        toastOptions={{
          style: {
            background: '#008080',
            color: '#fff',
            borderRadius: '12px',
            fontSize: '10px',
            fontWeight: '900',
            textTransform: 'uppercase',
            padding: '16px'
          }
        }} 
      />

      <Routes>
        {/* Public */}
        <Route path="/"           element={<Home />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/login"      element={<Login />} />
        <Route path="/register"   element={<Register />} />

        {/* User */}
        <Route path="/my-tickets" element={
          <ProtectedRoute roles={['user']}>
            <MyTickets />
          </ProtectedRoute>
        }/>
        <Route path="/events/:id/checkout" element={
          <ProtectedRoute roles={['user']}>
            <EventCheckout />
          </ProtectedRoute>
        }/>

        {/* Organizer */}
        <Route path="/create-event" element={
          <ProtectedRoute roles={['organizer', 'admin']}>
            <CreateEvent />
          </ProtectedRoute>
        }/>
        <Route path="/my-events" element={
          <ProtectedRoute roles={['organizer', 'admin']}>
            <MyEvents />
          </ProtectedRoute>
        }/>

        {/* Admin */}
        <Route path="/admin" element={
          <ProtectedRoute roles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }/>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AuthProvider>
  )
}
