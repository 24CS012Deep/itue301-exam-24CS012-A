import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Dumbbell,
  CheckCircle,
  XCircle,
  AlertTriangle,
  User,
  Plus,
  RefreshCw,
  Star,
  X
} from 'lucide-react';
import { api } from '../services/api';

export const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [toast, setToast] = useState(null);

  // Rating Modal state
  const [ratingModalBooking, setRatingModalBooking] = useState(null);
  const [starRating, setStarRating] = useState(5);
  const [selectedTag, setSelectedTag] = useState('High Energy');

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getMyBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      const res = await api.updateBookingStatus(id, status);
      setBookings((prev) => prev.map((b) => (b._id === id ? res.booking : b)));
      setToast(`Booking marked as ${status}.`);
      setTimeout(() => setToast(null), 3500);

      // If marked as attended, open rating review modal
      if (status === 'attended') {
        const found = bookings.find((b) => b._id === id);
        if (found) setRatingModalBooking(found);
      }
    } catch (err) {
      alert(`Update failed: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRatingSubmit = (e) => {
    e.preventDefault();
    setRatingModalBooking(null);
    setToast(`Thanks for rating your workout ${starRating} ★!`);
    setTimeout(() => setToast(null), 4000);
  };

  const TABS = ['all', 'booked', 'attended', 'cancelled'];
  const filtered = bookings.filter((b) => (activeTab === 'all' ? true : b.status === activeTab));
  const count = (tab) => bookings.filter((b) => (tab === 'all' ? true : b.status === tab)).length;

  const activeCount = count('booked');
  const attendedCount = count('attended');
  const cancelledCount = count('cancelled');

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 16 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div className="page-eyebrow">
            <Calendar size={13} />
            <span>Member Portal</span>
          </div>
          <h1 className="page-title">My Class Bookings</h1>
          <p className="page-subtitle">Track, reschedule, or review your upcoming trainer-led workout sessions.</p>
        </div>

        <NavLink to="/classes" className="btn btn-primary btn-md" id="book-more-classes-btn">
          <Plus size={15} />
          <span>Book Another Class</span>
        </NavLink>
      </div>

      {/* KPI Stats Strip */}
      <div className="stats-grid" style={{ marginBottom: '1.75rem' }}>
        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--blue)' }}>{activeCount}</div>
          <div className="stat-label">Upcoming Sessions</div>
          <div className="stat-sub">Active & confirmed spots</div>
        </div>

        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--green)' }}>{attendedCount}</div>
          <div className="stat-label">Completed Classes</div>
          <div className="stat-sub">Workout credits logged</div>
        </div>

        <div className="card stat-card">
          <div className="stat-value" style={{ color: 'var(--text-3)' }}>{cancelledCount}</div>
          <div className="stat-label">Cancelled Slots</div>
          <div className="stat-sub">Released back to roster</div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="alert alert-success">
          <CheckCircle size={15} />
          <span>{toast}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="tab-bar">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
            id={`tab-${tab}`}
          >
            <span style={{ textTransform: 'capitalize' }}>
              {tab === 'booked' ? 'Upcoming' : tab}
            </span>
            <span style={{ marginLeft: 4, opacity: 0.6, fontSize: 12 }}>({count(tab)})</span>
          </button>
        ))}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="loading-state">
          <div className="spinner" />
          <span>Loading your gym bookings…</span>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="card" style={{ maxWidth: 420, margin: '2rem auto' }}>
          <div className="empty-state">
            <div className="empty-state-icon">
              <AlertTriangle size={22} color="var(--red)" />
            </div>
            <div className="empty-title">Couldn't Load Bookings</div>
            <div className="empty-sub">{error}</div>
            <button type="button" className="btn btn-primary btn-md" style={{ marginTop: 8 }} onClick={fetchBookings}>
              <RefreshCw size={14} />
              <span>Retry</span>
            </button>
          </div>
        </div>
      )}

      {/* Bookings List */}
      {!loading && !error && (
        filtered.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">
                <Calendar size={22} color="var(--text-3)" />
              </div>
              <div className="empty-title">No Bookings Found</div>
              <div className="empty-sub">
                {activeTab === 'all'
                  ? "You haven't booked any trainer-led classes yet."
                  : `You have no ${activeTab} bookings.`}
              </div>
              <NavLink to="/classes" className="btn btn-primary btn-md" style={{ marginTop: 8 }}>
                Explore & Book Classes
              </NavLink>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} id="bookings-list">
            {filtered.map((b) => (
              <div key={b._id} className="card card-hover booking-card" id={`booking-card-${b._id}`}>
                {/* Main details */}
                <div className="booking-card-main">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className={`badge badge-status-${b.status}`} id={`status-pill-${b._id}`}>
                      {b.status === 'attended' && <CheckCircle size={11} />}
                      {b.status === 'cancelled' && <XCircle size={11} />}
                      {b.status === 'booked' && <Clock size={11} />}
                      <span>{b.status}</span>
                    </span>
                    <span style={{ fontSize: 11.5, color: 'var(--text-4)' }}>#{b._id.slice(-6).toUpperCase()}</span>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 2 }}>{b.className}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--text-3)' }}>
                    <User size={12} />
                    <span>Member: {b.memberId?.name || 'Member'}</span>
                  </div>
                </div>

                <div className="divider-v" />

                {/* Trainer info */}
                <div className="booking-card-trainer">
                  <div style={{ fontSize: 11, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                    Assigned Trainer
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>
                    {b.trainerId?.name || 'Assigned Coach'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--orange)' }}>
                    <Dumbbell size={11} />
                    <span>{b.trainerId?.specialization || 'Fitness Trainer'}</span>
                  </div>
                </div>

                <div className="divider-v" />

                {/* Schedule info */}
                <div className="booking-card-date">
                  <div style={{ fontSize: 11, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                    Schedule
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, marginBottom: 2 }}>
                    <Calendar size={13} color="var(--text-3)" />
                    <span>{b.date}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--text-3)' }}>
                    <Clock size={12} />
                    <span>{b.timeSlot}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="booking-card-actions">
                  {b.status === 'booked' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={updatingId === b._id}
                        onClick={() => updateStatus(b._id, 'attended')}
                        id={`mark-attended-btn-${b._id}`}
                      >
                        <CheckCircle size={13} color="var(--green)" />
                        <span>Check In</span>
                      </button>

                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={updatingId === b._id}
                        onClick={() => updateStatus(b._id, 'cancelled')}
                        id={`cancel-btn-${b._id}`}
                      >
                        <XCircle size={13} />
                        <span>Cancel</span>
                      </button>
                    </>
                  )}

                  {b.status === 'cancelled' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={updatingId === b._id}
                      onClick={() => updateStatus(b._id, 'booked')}
                    >
                      <RefreshCw size={13} />
                      <span>Re-book</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Post-Workout Rating Modal */}
      {ratingModalBooking && (
        <div className="modal-backdrop" onClick={() => setRatingModalBooking(null)}>
          <div
            className="modal-box"
            style={{ maxWidth: 440 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Rate Your Workout</h2>
                <p style={{ fontSize: 12.5, color: 'var(--text-3)' }}>
                  How was your session for <strong>{ratingModalBooking.className}</strong>?
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setRatingModalBooking(null)}
                style={{ padding: 4 }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleRatingSubmit}>
              <div className="modal-body" style={{ textAlign: 'center' }}>
                <div className="rating-stars-picker">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`rating-star-btn ${starRating >= star ? 'active' : ''}`}
                      onClick={() => setStarRating(star)}
                    >
                      <Star size={32} fill={starRating >= star ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>

                <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 14 }}>
                  Select feedback tag:
                </p>

                <div className="chip-group" style={{ justifyContent: 'center', marginBottom: 16 }}>
                  {['High Energy', 'Great Technique', 'Challenging Workout', 'Helpful Modifications', 'Recovery Focus'].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`chip ${selectedTag === tag ? 'selected' : ''}`}
                      onClick={() => setSelectedTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRatingModalBooking(null)}
                >
                  Skip
                </button>
                <button type="submit" className="btn btn-primary">
                  <span>Submit Rating</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;
