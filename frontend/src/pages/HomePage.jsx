import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import ServiceCard from '../components/ServiceCard';
import SlotPicker from '../components/SlotPicker';

export default function HomePage() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.services
      .getAll()
      .then(({ data }) => setServices(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingServices(false));
  }, []);

  useEffect(() => {
    if (!selectedService) {
      setSlots([]);
      setSelectedSlot(null);
      return;
    }

    setLoadingSlots(true);
    setSelectedSlot(null);
    api.slots
      .getAvailable(selectedService._id)
      .then(({ data }) => setSlots(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingSlots(false));
  }, [selectedService]);

  const handleContinue = () => {
    if (!selectedService || !selectedSlot) return;
    navigate('/book/confirm', {
      state: { service: selectedService, slot: selectedSlot },
    });
  };

  if (loadingServices) {
    return (
      <div className="loading">
        <div className="spinner" />
        <p>Loading KineticAge services...</p>
      </div>
    );
  }

  return (
    <div>
      <section className="hero">
        <h1>Book Your Wellness Session</h1>
        <p>
          Choose from our senior wellness and mobility programs. Available slots are shown for
          the next three days.
        </p>
      </section>

      <div className="step-indicator">
        <div className={`step ${!selectedService ? 'active' : ''}`}>
          <span className="step-num">1</span> Select Service
        </div>
        <div className={`step ${selectedService && !selectedSlot ? 'active' : ''}`}>
          <span className="step-num">2</span> Pick a Slot
        </div>
        <div className={`step ${selectedSlot ? 'active' : ''}`}>
          <span className="step-num">3</span> Confirm & Pay
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <section>
        <h2 className="section-title">Our Services</h2>
        <div className="services-grid">
          {services.map((service) => (
            <ServiceCard
              key={service._id}
              service={service}
              selected={selectedService?._id === service._id}
              onSelect={setSelectedService}
            />
          ))}
        </div>
      </section>

      {selectedService && (
        <section>
          <h2 className="section-title">
            Available Slots — {selectedService.name}
          </h2>
          {loadingSlots ? (
            <div className="loading">
              <div className="spinner" />
              <p>Loading available slots...</p>
            </div>
          ) : (
            <SlotPicker
              slots={slots}
              selectedSlot={selectedSlot}
              onSelect={setSelectedSlot}
            />
          )}
        </section>
      )}

      {selectedService && selectedSlot && (
        <div className="actions-row">
          <button type="button" className="btn btn-primary" onClick={handleContinue}>
            Continue to Confirm →
          </button>
        </div>
      )}
    </div>
  );
}
