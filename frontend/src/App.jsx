import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import HomePage from './pages/HomePage'
import TutorsPage from './pages/TutorsPage'
import SlotsPage from './pages/SlotsPage'
import AppointmentsPage from './pages/AppointmentsPage'
import ReviewsPage from './pages/ReviewsPage'
import UsersPage from './pages/UsersPage'

function App () {
  return (
    <BrowserRouter>
      <Header />
      <main className='container'>
        <Routes>
          <Route path='/' element={<HomePage />} />
          <Route path='/tutors' element={<TutorsPage />} />
          <Route path='/slots' element={<SlotsPage />} />
          <Route path='/appointments' element={<AppointmentsPage />} />
          <Route path='/reviews' element={<ReviewsPage />} />
          <Route path='/users' element={<UsersPage />} />
          <Route path='*' element={<p className='muted'>Page introuvable.</p>} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
