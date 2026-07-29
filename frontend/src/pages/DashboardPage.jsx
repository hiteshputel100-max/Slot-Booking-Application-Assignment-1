import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import BookingCard from '../components/BookingCard';

export default function DashboardPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [filter, setFilter] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = async (activeFilter) => {
    setLoading(true);
    setError('');
    try {
      const queryFilter = activeFilter === 'all' ? undefined : activeFilter;
      const { data } = await api.bookings.getMine(queryFilter);
      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadBookings(filter);
    }
  }, [isAuthenticated, filter]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await api.bookings.cancel(bookingId);
      loadBookings(filter);
    } catch (err) {
      setError(err.message);
    }
  };

  if (authLoading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1 className="section-title" style={{ marginBottom: '0.25rem' }}>
            My Bookings
          </h1>
          <p style={{ color: 'var(--color-text-muted)' }}>
            Manage your upcoming and past KineticAge sessions
          </p>
        </div>
        <div className="filter-tabs">
          {['all', 'upcoming', 'past'].map((f) => (
            <button
              key={f}
              type="button"
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading">
          <div className="spinner" />
          <p>Loading your bookings...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <h3>No bookings yet</h3>
          <p>Book your first KineticAge wellness session to get started.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Book a Session
          </Link>
        </div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <BookingCard key={booking._id} booking={booking} onCancel={handleCancel} />
          ))}
        </div>
      )}
    </div>
  );
}
