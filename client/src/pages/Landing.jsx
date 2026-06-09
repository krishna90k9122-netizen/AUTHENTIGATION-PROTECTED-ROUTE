import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="hero-section fade-in">
      <div className="hero-tag">Secure JWT Authentication System</div>
      <h1 className="hero-title">
        Protect Your Routes & <br />
        <span>Secure Your Data</span>
      </h1>
      <p className="hero-subtitle">
        A premium fullstack authentication starter kit featuring React Router, 
        Node.js Express, password hashing with bcrypt, and secure JWTs 
        transmitted via HTTP-Only cookies.
      </p>

      <div className="hero-actions">
        {user ? (
          <Link to="/dashboard" className="btn btn-primary btn-lg">
            Go to Dashboard &rarr;
          </Link>
        ) : (
          <>
            <Link to="/login" className="btn btn-primary">
              Sign In
            </Link>
            <Link to="/signup" className="btn btn-secondary">
              Create Account
            </Link>
          </>
        )}
      </div>

      <div className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">🛡️</div>
          <h3 className="feature-title">HTTP-Only Cookies</h3>
          <p className="feature-desc">
            Mitigates XSS attacks by storing JWTs securely in browser cookies 
            that cannot be read or manipulated by client-side scripts.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🔑</div>
          <h3 className="feature-title">Bcrypt Hashing</h3>
          <p className="feature-desc">
            Passwords are hashed using bcrypt with a high work factor (salt rounds: 12) 
            on the server before storage.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🌐</div>
          <h3 className="feature-title">Route Protection</h3>
          <p className="feature-desc">
            Integrated client-side route guard components reactively block unauthorized 
            access, while backend middleware protects endpoints.
          </p>
        </div>
      </div>
    </div>
  );
}
