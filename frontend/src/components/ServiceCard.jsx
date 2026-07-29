const CATEGORY_LABELS = {
  mobility: 'Mobility',
  wellness: 'Wellness',
  assessment: 'Assessment',
  rehabilitation: 'Rehabilitation',
};

export default function ServiceCard({ service, selected, onSelect }) {
  return (
    <div
      className={`service-card ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(service)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(service)}
    >
      <h3>{service.name}</h3>
      <p>{service.description}</p>
      <div className="service-meta">
        <span className="category-badge">{CATEGORY_LABELS[service.category] || service.category}</span>
        <span className="price">₹{service.price.toLocaleString('en-IN')}</span>
      </div>
      <div className="service-meta" style={{ marginTop: '0.5rem' }}>
        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          {service.durationMinutes} min session
        </span>
      </div>
    </div>
  );
}
