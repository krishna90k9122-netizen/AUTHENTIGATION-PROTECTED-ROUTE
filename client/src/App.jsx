import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, NavLink } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';

import './styles/App.css';

function Navigation() {
  const { user } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <div className="logo-icon">🛡️</div>
        <span>SentinelAuth</span>
      </Link>

      <ul className="nav-links">
        <li>
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
        </li>
        {user && (
          <li>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Dashboard
            </NavLink>
          </li>
        )}
      </ul>

      <div className="nav-user">
        {user ? (
          <div className="user-badge">
            <span className="user-dot"></span>
            <span>{user.username}</span>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.4rem 1rem' }}>
              Login
            </Link>
            <Link to="/signup" className="btn btn-primary" style={{ padding: '0.4rem 1rem' }}>
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navigation />
          
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              {/* Fallback to home */}
              <Route path="*" element={<Link to="/" className="btn btn-primary" style={{ margin: '2rem auto' }}>Page Not Found. Go Home</Link>} />
            </Routes>
          </main>

          <footer className="footer">
            <p>
              SentinelAuth System &copy; {new Date().getFullYear()} • Built with React, Node.js, Express & JSON Storage
            </p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
              Demo uses HttpOnly Secure Cookies for JWT state storage.
            </p>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}
