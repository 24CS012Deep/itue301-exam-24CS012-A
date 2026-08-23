import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  User,
  Dumbbell,
  X,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Download,
  CalendarPlus
} from 'lucide-react';
import { api } from '../services/api';

const CLASS_OPTIONS = [
  'Metabolic Inferno HIIT',
  'Sunrise Vinyasa Flow',
  'Fight Club Boxing Drills',
  'CrossFit Power Engine',
  'Reformer Sculpt & Tone',
  'Hypertrophy Heavy Duty'
];

const TIME_SLOTS = [
  '06:30 AM – 07:30 AM',
  '07:00 AM – 08:00 AM',
  '08:30 AM – 09:30 AM',
  '10:00 AM – 11:00 AM',
  '05:00 PM – 06:00 PM',
  '06:00 PM – 07:00 PM',
  '07:30 PM – 08:30 PM'
];

export const BookingModal = ({ isOpen, onClose, trainers = [], initialTrainer, onBookingCreated }) => {
  const navigate = useNavigate();

  const [trainerId, setTrainerId] = useState('');
  const [className, setClassName] = useState(CLASS_OPTIONS[0]);
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [createdBooking, setCreatedBooking] = useState(null);

  // Sync initial trainer when opened
  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setCreatedBooking(null);

    if (initialTrainer) {
      const match = trainers.find((t) => t._id === initialTrainer._id || t.name === initialTrainer.name);
      if (match) {
        setTrainerId(match._id);
        return;
      }
    }
    if (trainers.length > 0) {
      const firstAvail = trainers.find((t) => t.available) || trainers[0];
      setTrainerId(firstAvail._id);
    }
  }, [isOpen, initialTrainer, trainers]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentTrainer = trainers.find((t) => t._id === trainerId);

  const setQuickDate = (daysFromNow) => {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    setDate(d.toISOString().split('T')[0]);
  };

  // Google Calendar Link generator
  const getGoogleCalendarUrl = (booking) => {
    if (!booking) return '#';
    const title = encodeURIComponent(`FitZone: ${booking.className}`);
    const details = encodeURIComponent(`Trainer-led session with ${currentTrainer?.name || 'Coach'}. Location: FitZone Main Studio.`);
    const location = encodeURIComponent('FitZone Gym & Performance Center');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
  };

  // Download .ics file
  const handleDownloadICS = (booking) => {
    if (!booking) return;
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//FitZone Gym//Class Booking//EN
BEGIN:VEVENT
SUMMARY:FitZone: ${booking.className}
DESCRIPTION:Trainer-led session with ${currentTrainer?.name || 'Coach'}
LOCATION:FitZone Gym & Performance Center
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FitZone-${booking.className.replace(/\s+/g, '-')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!trainerId) return setError('Please select an assigned coach.');
    if (!date) return setError('Please choose a session date.');
    if (!timeSlot) return setError('Please select a time slot.');

    if (currentTrainer && !currentTrainer.available) {
      return setError(`Coach ${currentTrainer.name} is currently fully booked.`);
    }

    setError(null);
    setLoading(true);

    try {
      const res = await api.createBooking({
        trainerId,
        className,
        date,
        timeSlot,
        notes
      });
      setCreatedBooking(res.booking);
      if (onBookingCreated) onBookingCreated(res.booking);
    } catch (err) {
      setError(err.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box"
        onClick={(e) => e.stopPropagation()}
        id="booking-modal"
        style={{ maxHeight: '92vh', overflowY: 'auto' }}
      >
        {createdBooking ? (
          <div style={{ padding: '2rem 1.75rem', textAlign: 'center' }} id="booking-success-view">
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'var(--green-dim)',
                border: '1px solid var(--green-border)',
                color: 'var(--green)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem'
              }}
            >
              <CheckCircle size={28} />
            </div>

            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: 4 }}>Booking Confirmed</h3>
            <p style={{ fontSize: 13.5, color: 'var(--text-2)', marginBottom: 20 }}>
              Your spot for <strong>{createdBooking.className}</strong> has been secured in the roster.
            </p>

            {/* Ticket Pass */}
            <div className="ticket-pass" style={{ marginBottom: 20 }}>
              <div>
                <span style={{ fontSize: 11, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Assigned Coach
                </span>
                <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--orange)' }}>
                  {createdBooking.trainerId?.name || currentTrainer?.name}
                </div>
              </div>

              <div>
                <span style={{ fontSize: 11, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Class Format
                </span>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{createdBooking.className}</div>
              </div>

              <div>
                <span style={{ fontSize: 11, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Scheduled Date
                </span>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{createdBooking.date}</div>
              </div>

              <div>
                <span style={{ fontSize: 11, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Time Slot
                </span>
                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--blue)' }}>{createdBooking.timeSlot}</div>
              </div>
            </div>

            {/* Calendar Export Actions */}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 20 }}>
              <a
                href={getGoogleCalendarUrl(createdBooking)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <CalendarPlus size={13} color="var(--orange)" />
                <span>Google Calendar</span>
              </a>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleDownloadICS(createdBooking)}
              >
                <Download size={13} />
                <span>Download .ICS</span>
              </button>
            </div>

            {/* Navigation Actions */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setCreatedBooking(null);
                }}
              >
                Book Another
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onClose();
                  navigate('/my-bookings');
                }}
              >
                <span>View My Bookings</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Quick Class Booking</h2>
                <p style={{ fontSize: 12.5, color: 'var(--text-2)', marginTop: 2 }}>
                  Book your workout with instant capacity sync.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onClose}
                style={{ padding: 6 }}
                aria-label="Close"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {error && (
                  <div className="alert alert-error">
                    <AlertCircle size={15} style={{ flexShrink: 0 }} />
                    <span>{error}</span>
                  </div>
                )}

                {/* 1. Trainer Select */}
                <div className="field">
                  <label className="label" htmlFor="booking-trainer-select">
                    <User size={13} style={{ display: 'inline', marginRight: 4 }} />
                    Assigned Trainer
                  </label>
                  <select
                    id="booking-trainer-select"
                    className="select"
                    value={trainerId}
                    onChange={(e) => setTrainerId(e.target.value)}
                    required
                  >
                    {trainers.map((t) => (
                      <option key={t._id} value={t._id} disabled={!t.available}>
                        {t.name} — {t.specialization} {!t.available ? '(Fully Booked)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Class Format Chips */}
                <div className="field">
                  <label className="label">
                    <Dumbbell size={13} style={{ display: 'inline', marginRight: 4 }} />
                    Workout Class Format
                  </label>
                  <div className="chip-group">
                    {CLASS_OPTIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`chip ${className === c ? 'selected' : ''}`}
                        onClick={() => setClassName(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Date Selection + Quick Shortcuts */}
                <div className="field">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <label className="label" htmlFor="booking-date-input" style={{ marginBottom: 0 }}>
                      <Calendar size={13} style={{ display: 'inline', marginRight: 4 }} />
                      Session Date
                    </label>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {[['Today', 0], ['Tomorrow', 1], ['+2 Days', 2]].map(([label, n]) => (
                        <button
                          key={label}
                          type="button"
                          className="btn btn-secondary"
                          style={{ height: 24, padding: '0 8px', fontSize: '11px' }}
                          onClick={() => setQuickDate(n)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="booking-date-input"
                    type="date"
                    className="input"
                    value={date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                {/* 4. Time Slot Chips */}
                <div className="field">
                  <label className="label">
                    <Clock size={13} style={{ display: 'inline', marginRight: 4 }} />
                    Time Slot (60 Minutes)
                  </label>
                  <div className="chip-group">
                    {TIME_SLOTS.map((ts) => (
                      <button
                        key={ts}
                        type="button"
                        className={`chip ${timeSlot === ts ? 'selected' : ''}`}
                        onClick={() => setTimeSlot(ts)}
                      >
                        {ts}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading || (currentTrainer && !currentTrainer.available)}
                  id="submit-booking-button"
                >
                  {loading ? 'Confirming…' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default BookingModal;
