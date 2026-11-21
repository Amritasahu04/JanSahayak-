import { Routes, Route } from 'react-router-dom'

import { PublicLayout } from './components/layout/PublicLayout.jsx'
import { PortalLayout } from './components/layout/PortalLayout.jsx'
import { ProtectedRoute, GuestRoute } from './components/Guard.jsx'
import { ScrollToTop } from './components/ScrollToTop.jsx'

import Landing from './pages/public/Landing.jsx'
import About from './pages/public/About.jsx'
import HowItWorks from './pages/public/HowItWorks.jsx'
import Contact from './pages/public/Contact.jsx'
import ExploreMap from './pages/public/ExploreMap.jsx'

import Login from './pages/auth/Login.jsx'
import Register from './pages/auth/Register.jsx'

import CitizenDashboard from './pages/citizen/Dashboard.jsx'
import NewComplaint from './pages/citizen/NewComplaint.jsx'
import MyComplaints from './pages/citizen/MyComplaints.jsx'
import CitizenComplaintDetail from './pages/citizen/ComplaintDetail.jsx'
import Profile from './pages/citizen/Profile.jsx'

import AdminDashboard from './pages/admin/Dashboard.jsx'
import AdminComplaints from './pages/admin/Complaints.jsx'
import AdminComplaintDetail from './pages/admin/ComplaintDetail.jsx'
import Departments from './pages/admin/Departments.jsx'
import Users from './pages/admin/Users.jsx'
import Analytics from './pages/admin/Analytics.jsx'
import CityMap from './pages/admin/CityMap.jsx'
import Intelligence from './pages/admin/Intelligence.jsx'

import NotificationsPage from './pages/Notifications.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Landing />} />
          <Route path="about" element={<About />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="contact" element={<Contact />} />
        </Route>

        <Route path="/explore-map" element={<ExploreMap />} />

        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />

        <Route
          path="/citizen"
          element={
            <ProtectedRoute role="citizen">
              <PortalLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<CitizenDashboard />} />
          <Route path="complaints" element={<MyComplaints />} />
          <Route path="complaints/new" element={<NewComplaint />} />
          <Route path="complaints/:id" element={<CitizenComplaintDetail />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <PortalLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="complaints" element={<AdminComplaints />} />
          <Route path="complaints/:id" element={<AdminComplaintDetail />} />
          <Route path="departments" element={<Departments />} />
          <Route path="users" element={<Users />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="map" element={<CityMap />} />
          <Route path="intelligence" element={<Intelligence />} />
        </Route>

        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <PortalLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<NotificationsPage />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
