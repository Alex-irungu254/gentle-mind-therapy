import React, { useState } from 'react';
import './index.css';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './components/HomePage';
import BookingForm from './components/BookingForm';
import Services from './components/Services';
import Resources from './components/Resources';
import LiveSession from './components/LiveSession';
import About from './components/About';
import Contact from './components/Contact';
import EBooks from './components/EBooks';
import AdminEBooks from './components/AdminEBooks';
import AdminSessions from './components/AdminSessions';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [returnTo, setReturnTo] = useState(null);

  const navigate = (page, options = {}) => {
    setCurrentPage(page);
    if (options.returnTo) {
      setReturnTo(options.returnTo);
    } else {
      setReturnTo(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pages = {
    home: <HomePage setCurrentPage={navigate} />,
    booking: <BookingForm navigate={navigate} />,
    services: <Services setCurrentPage={navigate} />,
    resources: <Resources />,
    live: <LiveSession />,
    about: <About />,
    contact: <Contact />,
    ebooks: <EBooks />,
    'admin-ebooks': <AdminEBooks />,
     'admin-sessions': <AdminSessions />,
    login: <Login navigate={navigate} returnTo={returnTo} />,
    register: <Register navigate={navigate} />,
    dashboard: <Dashboard navigate={navigate} />,
  };

  return (
    <AuthProvider>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar currentPage={currentPage} setCurrentPage={navigate} />
        <main style={{ flex: 1 }}>
          {pages[currentPage] || pages.home}
        </main>
        <Footer setCurrentPage={navigate} />
      </div>
    </AuthProvider>
  );
}

export default App;
