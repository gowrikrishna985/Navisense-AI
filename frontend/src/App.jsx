import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { NotificationProvider } from './context/NotificationContext'
import { ToastContainer } from './components/Notifications'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import RouteOptimizer from './pages/RouteOptimizer'
import Analytics from './pages/Analytics'
import About from './pages/About'
import AdminLogin from './pages/AdminLogin';
import Admin from './pages/Admin'
import { useState } from 'react';

function App() {
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  return (
    <Router>
      <NotificationProvider>
        <div className="min-h-screen bg-navy-950">
          <Navbar />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/optimize" element={<RouteOptimizer />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route
              path="/admin"
              element={
                adminAuthenticated ? (
                  <Admin />
                ) : (
                  <AdminLogin onLogin={() => setAdminAuthenticated(true)} />
                )
              }
            />
            <Route path="/about" element={<About />} />
          </Routes>
          <ToastContainer />
        </div>
      </NotificationProvider>
    </Router>
  );
}

export default App
