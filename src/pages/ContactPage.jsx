import React, { useState } from 'react';
import { colors } from '../constants';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    message: '',
    website: '' // honeypot
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Honeypot check (bots only)
    if (formData.website) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    // Simulate submission
    setTimeout(() => {
      setSubmitStatus({
        type: 'success',
        message: "Thank you for contacting us! We'll get back to you soon."
      });

      setFormData({
        name: '',
        email: '',
        company: '',
        message: '',
        website: ''
      });

      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 400px)', padding: '4rem 1.5rem', backgroundColor: '#f9fafb' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>

        <div style={{ textAlign: 'center', marginBottom: '3rem', marginTop: '2rem' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: colors.oxfordBlue }}>
            Contact Us
          </h1>
          <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
            Have questions? We'd love to hear from you.
          </p>
        </div>

        <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <form onSubmit={handleSubmit}>

            <input
              type="text"
              name="website"
              value={formData.website}
              onChange={handleChange}
              style={{ display: 'none' }}
              tabIndex="-1"
              autoComplete="off"
            />

            <Field label="Name *">
              <input type="text" name="name" required value={formData.name} onChange={handleChange} style={inputStyle} />
            </Field>

            <Field label="Email *">
              <input type="email" name="email" required value={formData.email} onChange={handleChange} style={inputStyle} />
            </Field>

            <Field label="Company">
              <input type="text" name="company" value={formData.company} onChange={handleChange} style={inputStyle} />
            </Field>

            <Field label="Message *">
              <textarea name="message" required rows="6" value={formData.message} onChange={handleChange} style={{ ...inputStyle, resize: 'vertical' }} />
            </Field>

            {submitStatus && (
              <div style={{
                padding: '1rem',
                marginBottom: '1.5rem',
                borderRadius: '0.375rem',
                backgroundColor: submitStatus.type === 'success' ? '#d1fae5' : '#fee2e2',
                color: submitStatus.type === 'success' ? '#065f46' : '#991b1b',
                textAlign: 'center'
              }}>
                {submitStatus.message}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                padding: '0.875rem',
                backgroundColor: isSubmitting ? '#9ca3af' : colors.polynesianBlue,
                color: '#fff',
                border: 'none',
                borderRadius: '0.375rem',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: isSubmitting ? 'not-allowed' : 'pointer'
              }}
            >
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '0.75rem',
  border: '1px solid #d1d5db',
  borderRadius: '0.375rem',
  fontSize: '1rem',
  fontFamily: "'Lato', sans-serif"
};

const Field = ({ label, children }) => (
  <div style={{ marginBottom: '1.5rem' }}>
    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
      {label}
    </label>
    {children}
  </div>
);
