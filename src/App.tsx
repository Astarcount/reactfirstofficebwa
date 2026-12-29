
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Browse from './pages/Browse'
import CityDetails from './pages/CityDetails'
import Details from './pages/Details'
import BookOffice from './pages/BookOffice'
import SuccessBooking from './pages/SuccessBooking'
import CheckBooking from './pages/CheckBooking'
import './pages/OfficePages.css'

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
    </Routes>
    </BrowserRouter>
  )
}

export default App
