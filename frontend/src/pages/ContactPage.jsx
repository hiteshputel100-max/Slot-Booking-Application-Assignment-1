import { useState } from 'react';
import { api } from '../api/client';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', phone: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await api.contact.submit(form);
      setSuccess('Thank you! Your message has been sent to KineticAge.');
      setForm({ name: '', email: '', subject: '', message: '', phone: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page">
      <section className="hero">
        <h1>Contact KineticAge</h1>
        <p>Have a question about sessions, bookings, or mobility support? Send us a message and we'll respond shortly.</p>
      </section>

      <div className="contact-grid">
        <div className="contact-card">
          <h2>Send a Message</h2>
          <p>We’re here to help you choose the best senior wellness session.</p>

          {success && <div className="alert alert-success">{success}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} required placeholder="Your name" />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required placeholder="you@example.com" />
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone (optional)</label>
              <input id="phone" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 XXXXX XXXXX" />
            </div>
            <div className="form-group">
              <label htmlFor="subject">Subject</label>
              <input id="subject" name="subject" value={form.subject} onChange={handleChange} required placeholder="What is your question about?" />
            </div>
            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea id="message" name="message" value={form.message} onChange={handleChange} required rows={6} placeholder="Tell us how we can help." />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

        <div className="contact-info-card">
          <h2>Support</h2>
          <p>Need help with booking or account access? Reach out anytime and our KineticAge team will support you.</p>
          <div className="contact-info-row">
            <strong>Email</strong>
            <span>support@kineticage.com</span>
          </div>
          <div className="contact-info-row">
            <strong>Phone</strong>
            <span>+91 98765 43210</span>
          </div>
          <div className="contact-info-row">
            <strong>Hours</strong>
            <span>Mon – Sat, 9:00 AM – 6:00 PM</span>
          </div>
        </div>
      </div>
    </div>
  );
}
