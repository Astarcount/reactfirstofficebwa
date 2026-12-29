
import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import Browse from './pages/Browse'
import CityDetails from './pages/CityDetails'
import Details from './pages/Details'
import BookOffice from './pages/BookOffice'
import SuccessBooking from './pages/SuccessBooking'
import CheckBooking from './pages/CheckBooking'
import './pages/OfficePages.css'

const AuthPage = lazy(() => import('./account/AuthPage'))
const PrivateArea = lazy(() => import('./account/PrivateArea'))

function App() {

  return (
    <BrowserRouter>
     <Routes>
      <Route path="/" element={<Browse />} />
      <Route path="/index.html" element={<Navigate to="/" replace />} />
      <Route path="/public/index.html" element={<Navigate to="/" replace />} />
      <Route path="/office/:slug" element={<Details/>} />
      <Route path="/office/:slug/book" element={<BookOffice/>} />
      <Route path="/city/:slug" element={<CityDetails />} />
      <Route path="/success-booking" element={<SuccessBooking />} />
      <Route
        path="/success-booking/check-booking"
        element={<Navigate to="/check-booking" replace />}
      />
      <Route path="/check-booking" element={<CheckBooking />} />
      <Route element={<Suspense fallback={<p role="status">Memuat halaman…</p>}><Outlet /></Suspense>}>
        <Route path="/login" element={<AuthPage key="login" />} />
        <Route path="/register" element={<AuthPage key="register" register />} />
        <Route path="/profile" element={<PrivateArea key="profile" page="profile" />} />
        <Route path="/dashboard" element={<PrivateArea key="dashboard" page="dashboard" />} />
        <Route path="/dashboard/cities" element={<PrivateArea key="cities" page="cities" />} />
        <Route path="/dashboard/offices" element={<PrivateArea key="offices" page="offices" />} />
      </Route>
    </Routes>
    </BrowserRouter>
  )
}

export default App
