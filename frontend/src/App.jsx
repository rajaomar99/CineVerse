import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/AuthContext';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import Search from './pages/Search/Search';
import Movie from './pages/Movie/Movie';
import Contact from './pages/Contact/Contact';
import About from './pages/About/About';
import TopRated from './pages/TopRated/TopRated';
import Booking from './pages/Booking/Booking';
import SignUp from './pages/SignUp/SignUp';
import LogIn from './pages/LogIn/LogIn';
import Confirmation from './pages/Confirmation/Confirmation';
import MyBookings from './pages/MyBookings/MyBookings';
import Admin from './pages/Admin/Admin';
import './index.css';
import ScrollToTop from './utils/ScrollToTop'

const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (user?.role === 'admin') {
    return (
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route path="/Admin" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/Search/:searchedmovie" element={<Search />} />
      <Route path="/SignUp" element={<SignUp />} />
      <Route path="/LogIn" element={<LogIn />} />
      <Route path="/Movies/:id" element={<Movie />} />
      <Route path="/Contact" element={<Contact />} />
      <Route path="/About" element={<About />} />
      <Route path="/TopRated" element={<TopRated />} />
      <Route path="/Booking/:id" element={<Booking />} />
      <Route path="/Confirmation" element={<Confirmation />} />
      <Route path="/MyBookings" element={<MyBookings />} />
      <Route path="/admin" element={<Navigate to="/" replace />} />
      <Route path="/Admin" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="App">
          <Navbar />
          <main>
            <AppRoutes />
          </main>
          <Footer />
        </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
