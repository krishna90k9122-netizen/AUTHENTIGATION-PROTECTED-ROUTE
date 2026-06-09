import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProtectedData = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/protected/data', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          // CRITICAL: Send cookies for HTTP-Only auth
          credentials: 'include',
        });

        const resData = await response.json();

        if (response.ok && resData.success) {
          setData(resData);
        } else {
          // If 401 Unauthorized, the cookie might have expired or been deleted
          if (response.status === 401) {
            setError('Session expired. Logging out...');
            setTimeout(() => {
              logout();
            }, 2000);
          } else {
            setError(resData.message || 'Failed to fetch protected data.');
          }
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Network error: Could not reach the authentication server.');
      } finally {
        setLoading(false);
      }
    };

    fetchProtectedData();
  }, [logout]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="loading-text">Fetching protected dashboard analytics...</p>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ width: '100%' }}>
      <div className="dashboard-header">
        <div>
          <h1 className="welcome-title">
            Welcome, <span>{user?.username || 'User'}</span>!
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Role: Authorized Client • Logged in via HTTP-Only JWT Cookie
          </p>
        </div>
        <button onClick={logout} className="btn btn-danger">
          Sign Out
        </button>
      </div>

      {error && <div className="alert alert-danger" style={{ marginBottom: '2rem' }}>{error}</div>}

      <div className="dashboard-grid">
        {/* Analytics Section */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="dashboard-card">
            <h3 className="card-title">
              Secure Session Metrics
              <span className="tag">Active</span>
            </h3>
            
            {data?.analytics && (
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-label">Active Session Count</div>
                  <div className="stat-value stat-highlight">{data.analytics.activeSessions}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">API Requests (Today)</div>
                  <div className="stat-value">{data.analytics.apiRequestsToday}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Detected Client IP</div>
                  <div className="stat-value">{data.analytics.lastLoginIP}</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">Auth Server Uptime</div>
                  <div className="stat-value" style={{ color: 'var(--success)' }}>{data.analytics.serverUptime}</div>
                </div>
              </div>
            )}

            <div className="secret-container">
              <div className="secret-title">
                <span>🔒</span> Decrypted Protected Payload
              </div>
              <p className="secret-text">
                {data?.secretMessage || 'No payloads returned from server.'}
              </p>
            </div>
          </div>

          {/* User Account Info Card */}
          <div className="dashboard-card">
            <h3 className="card-title">User Profile Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Account ID:</span>
                <span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{user?.id}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Email:</span>
                <span>{user?.email}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Member Since:</span>
                <span>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Security Logs / Notifications Panel */}
        <div>
          <div className="dashboard-card">
            <h3 className="card-title">Security Notifications</h3>
            <div className="notification-list">
              {data?.notifications ? (
                data.notifications.map((notif) => (
                  <div key={notif.id} className={`notification-item ${notif.type}`}>
                    <div className="notification-details">
                      <div className="notification-message">{notif.message}</div>
                      <div className="notification-time">{notif.time}</div>
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ color: 'var(--text-secondary)' }}>No recent notifications.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
