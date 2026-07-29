import { formatDate, formatTime } from './SlotPicker';

export default function BookingCard({ booking, onCancel }) {
  const canCancel = ['pending', 'confirmed'].includes(booking.status) && booking.isUpcoming;

  return (
    <div className="booking-card">
      <div className="booking-card-header">
        <h3>{booking.service?.name}</h3>
        <span className={`status-badge status-${booking.status}`}>{booking.status}</span>
      </div>
      <div className="booking-details">
        <div className="booking-detail">
          <label>Date</label>
          {booking.slot?.date ? formatDate(booking.slot.date) : '—'}
        </div>
        <div className="booking-detail">
          <label>Time</label>
          {booking.slot
            ? `${formatTime(booking.slot.startTime)} – ${formatTime(booking.slot.endTime)}`
            : '—'}
        </div>
        <div className="booking-detail">
          <label>Payment</label>
          {booking.paymentMethod === 'prepaid' ? 'Prepaid' : 'Cash on Delivery'}
          {' · '}
          {booking.paymentStatus}
        </div>
        <div className="booking-detail">
          <label>Amount</label>
          ₹{booking.amount?.toLocaleString('en-IN')}
        </div>
      </div>
      {canCancel && (
        <div className="booking-actions">
          <button type="button" className="btn btn-danger" onClick={() => onCancel(booking._id)}>
            Cancel Booking
          </button>
        </div>
      )}
    </div>
  );
}
