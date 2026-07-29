import { useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import AuthModal from '../components/AuthModal';
import { formatDate, formatTime } from '../components/SlotPicker';

export default function BookingConfirmPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { service, slot } = location.state || {};

  const [paymentMethod, setPaymentMethod] = useState('prepaid');
  const [notes, setNotes] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  if (!service || !slot) {
    return <Navigate to="/" replace />;
  }

  const handleConfirm = async () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }
    await submitBooking();
  };

  const submitBooking = async () => {
    setSubmitting(true);
    setError('');

    try {
      const { data } = await api.bookings.create({
        slotId: slot._id,
        paymentMethod,
        notes: notes.trim() || undefined,
      });
      setSuccess(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    submitBooking();
  };

  if (authLoading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="confirm-page">
        <div className="alert alert-success">
          <strong>Booking confirmed!</strong> Your KineticAge session has been reserved.
        </div>
        <div className="summary-card">
          <h3>Booking Details</h3>
          <div className="summary-row">
            <span className="summary-label">Service</span>
            <span>{success.service?.name}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Date</span>
            <span>{formatDate(success.slot?.date)}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Time</span>
            <span>
              {formatTime(success.slot?.startTime)} – {formatTime(success.slot?.endTime)}
            </span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Payment</span>
            <span>
              {success.paymentMethod === 'prepaid' ? 'Prepaid (Paid)' : 'Cash on Delivery'}
            </span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Total</span>
            <span>₹{success.amount?.toLocaleString('en-IN')}</span>
          </div>
        </div>
        <div className="actions-row">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
            Book Another
          </button>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            View My Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="confirm-page">
      <section className="hero" style={{ marginBottom: '1.5rem' }}>
        <h1>Confirm Your Booking</h1>
        <p>Review your session details and choose a payment method.</p>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="summary-card">
        <h3>Session Summary</h3>
        <div className="summary-row">
          <span className="summary-label">Service</span>
          <span>{service.name}</span>
        </div>
        <div className="summary-row">
          <span className="summary-label">Date</span>
          <span>{formatDate(slot.date)}</span>
        </div>
        <div className="summary-row">
          <span className="summary-label">Time</span>
          <span>
            {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
          </span>
        </div>
        <div className="summary-row">
          <span className="summary-label">Duration</span>
          <span>{service.durationMinutes} minutes</span>
        </div>
        <div className="summary-row">
          <span className="summary-label">Total</span>
          <span>₹{service.price.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <h2 className="section-title">Payment Method</h2>
      <div className="payment-options">
        <button
          type="button"
          className={`payment-option ${paymentMethod === 'prepaid' ? 'selected' : ''}`}
          onClick={() => setPaymentMethod('prepaid')}
        >
          <strong>Prepaid</strong>
          <span>Pay now & confirm instantly</span>
        </button>
        <button
          type="button"
          className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}
          onClick={() => setPaymentMethod('cod')}
        >
          <strong>Cash on Delivery</strong>
          <span>Pay at the session</span>
        </button>
      </div>

      <div className="form-group">
        <label htmlFor="notes">Special Notes (optional)</label>
        <textarea
          id="notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any mobility concerns or preferences..."
          maxLength={500}
        />
      </div>

      {!isAuthenticated && (
        <div className="alert alert-error" style={{ background: '#fff8e6', borderColor: '#ffd666', color: '#856404' }}>
          You need to log in to confirm your reservation.
        </div>
      )}

      <div className="actions-row">
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
          ← Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={handleConfirm}
          disabled={submitting}
        >
          {submitting
            ? 'Confirming...'
            : isAuthenticated
              ? 'Confirm Booking'
              : 'Login & Confirm Booking'}
        </button>
      </div>

      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} onSuccess={handleAuthSuccess} />
      )}
    </div>
  );
}
