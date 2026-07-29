const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const formatTime = (time) => {
  const [h, m] = time.split(':');
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${m} ${ampm}`;
};

export default function SlotPicker({ slots, selectedSlot, onSelect }) {
  if (!slots.length) {
    return (
      <div className="empty-state">
        <p>No available slots for this service in the next 3 days.</p>
      </div>
    );
  }

  const grouped = slots.reduce((acc, slot) => {
    const dayKey = new Date(slot.date).toISOString().split('T')[0];
    if (!acc[dayKey]) acc[dayKey] = [];
    acc[dayKey].push(slot);
    return acc;
  }, {});

  return (
    <div className="slots-section">
      {Object.entries(grouped).map(([dayKey, daySlots]) => (
        <div key={dayKey} className="slots-by-day">
          <div className="day-header">{formatDate(dayKey)}</div>
          <div className="slots-grid">
            {daySlots.map((slot) => {
              const isSelected = selectedSlot?._id === slot._id;
              const spotsLeft = slot.capacity - slot.bookedCount;
              return (
                <button
                  key={slot._id}
                  type="button"
                  className={`slot-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => onSelect(slot)}
                >
                  <span className="slot-time">
                    {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                  </span>
                  {slot.capacity > 1 && (
                    <span className="slot-duration">{spotsLeft} spots left</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export { formatDate, formatTime };
