import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Dumbbell,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  Filter,
  Calendar,
  Zap,
  Grid,
  CalendarDays,
  Clock,
  UserCheck,
  CheckCircle,
  X,
  ArrowUpDown
} from 'lucide-react';
import { api } from '../services/api';
import TrainerCard from '../components/TrainerCard';
import BookingModal from '../components/BookingModal';

export const ClassesPage = () => {
  // Task 4: Maintain three states: trainers, loading, and error
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // View switch: 'grid' (Trainers) vs 'timetable' (Weekly Schedule)
  const [viewMode, setViewMode] = useState('grid');
  const [selectedDay, setSelectedDay] = useState('Monday');

  // Client-side search and filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all'); // all | available | booked
  const [sortBy, setSortBy] = useState('rating'); // rating | experience | name

  // Booking Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTrainerForBooking, setSelectedTrainerForBooking] = useState(null);
  const [recentBookingToast, setRecentBookingToast] = useState(null);

  // Task 4: Retrieve trainer info using GET /api/v1/trainers on mount
  const fetchTrainers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getTrainers();
      setTrainers(data.trainers || []);
    } catch (err) {
      setError(err.message || 'Failed to fetch trainers from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  // Category tags
  const categories = [
    { id: 'all', label: 'All Disciplines' },
    { id: 'hiit', label: 'HIIT & Conditioning' },
    { id: 'yoga', label: 'Yoga & Mobility' },
    { id: 'boxing', label: 'Boxing Prep' },
    { id: 'crossfit', label: 'CrossFit & Power' },
    { id: 'pilates', label: 'Reformer Pilates' },
    { id: 'strength', label: 'Hypertrophy & Strength' }
  ];

  // Days for timetable
  const weekDays = [
    { name: 'Monday', date: 'Aug 24' },
    { name: 'Tuesday', date: 'Aug 25' },
    { name: 'Wednesday', date: 'Aug 26' },
    { name: 'Thursday', date: 'Aug 27' },
    { name: 'Friday', date: 'Aug 28' },
    { name: 'Saturday', date: 'Aug 29' },
    { name: 'Sunday', date: 'Aug 30' }
  ];

  // Mock weekly schedule items mapped to real trainers
  const timetableSchedule = useMemo(() => {
    const slots = [
      { time: '06:30 AM – 07:30 AM', className: 'Metabolic Inferno HIIT', trainerIdx: 0, spotsTotal: 12, spotsBooked: 9 },
      { time: '08:00 AM – 09:00 AM', className: 'Sunrise Vinyasa Flow', trainerIdx: 1, spotsTotal: 15, spotsBooked: 15 }, // full
      { time: '10:00 AM – 11:00 AM', className: 'CrossFit Power Engine', trainerIdx: 2, spotsTotal: 10, spotsBooked: 10 }, // full
      { time: '05:00 PM – 06:00 PM', className: 'Fight Club Boxing Drills', trainerIdx: 4, spotsTotal: 12, spotsBooked: 7 },
      { time: '06:30 PM – 07:30 PM', className: 'Reformer Sculpt & Tone', trainerIdx: 3, spotsTotal: 8, spotsBooked: 5 },
      { time: '07:30 PM – 08:30 PM', className: 'Hypertrophy Heavy Duty', trainerIdx: 5, spotsTotal: 10, spotsBooked: 10 }
    ];
    return slots;
  }, []);

  // Task 4: Client-side filter already-fetched trainers without re-fetching
  const filteredTrainers = useMemo(() => {
    let result = trainers.filter((trainer) => {
      // Query filter
      const matchesQuery =
        trainer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trainer.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (trainer.bio && trainer.bio.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category chip filter
      const matchesCategory =
        selectedCategory === 'all'
          ? true
          : trainer.specialization.toLowerCase().includes(selectedCategory.toLowerCase());

      // Availability filter
      const matchesAvail =
        availabilityFilter === 'all'
          ? true
          : availabilityFilter === 'available'
          ? trainer.available === true
          : trainer.available === false;

      return matchesQuery && matchesCategory && matchesAvail;
    });

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'experience') return (b.experienceYears || 0) - (a.experienceYears || 0);
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

    return result;
  }, [trainers, searchQuery, selectedCategory, availabilityFilter, sortBy]);

  const handleOpenBooking = (trainer) => {
    setSelectedTrainerForBooking(trainer);
    setIsModalOpen(true);
  };

  const handleQuickBook = () => {
    const availableTrainer = trainers.find((t) => t.available) || trainers[0];
    setSelectedTrainerForBooking(availableTrainer || null);
    setIsModalOpen(true);
  };

  const handleBookingSuccess = (newBooking) => {
    const trainerName = newBooking.trainerId?.name || 'Trainer';
    setRecentBookingToast(`Successfully confirmed ${newBooking.className} with ${trainerName}!`);
    setTimeout(() => setRecentBookingToast(null), 5000);
  };

  return (
    <div>
      {/* Hero Stats Banner */}
      <div className="hero-stats-banner">
        <div>
          <div className="page-eyebrow">
            <Sparkles size={14} />
            <span>Master Coach Schedule</span>
          </div>
          <h1 className="page-title" style={{ fontSize: '1.75rem', marginBottom: 4 }}>
            Trainer-Led Classes & Coaching
          </h1>
          <p className="page-subtitle" style={{ fontSize: '13.5px' }}>
            Browse certified coaches, check daily timetable availability, and lock in your session.
          </p>
        </div>

        <div className="hero-stat-block">
          <div className="hero-stat-icon">
            <UserCheck size={18} color="var(--orange)" />
          </div>
          <div>
            <div className="hero-stat-val">{trainers.filter(t => t.available).length} of {trainers.length || 6}</div>
            <div className="hero-stat-lbl">Coaches on duty</div>
          </div>
        </div>

        <div className="hero-stat-block">
          <div className="hero-stat-icon">
            <Clock size={18} color="var(--blue)" />
          </div>
          <div>
            <div className="hero-stat-val">Today 5:00 PM</div>
            <div className="hero-stat-lbl">Next open class</div>
          </div>
        </div>

        <div>
          <button
            type="button"
            className="btn btn-primary btn-md"
            onClick={handleQuickBook}
            id="hero-quick-book-btn"
          >
            <Zap size={15} />
            <span>Quick Book</span>
          </button>
        </div>
      </div>

      {/* Booking Toast Alert */}
      {recentBookingToast && (
        <div className="alert alert-success" id="booking-success-toast">
          <CheckCircle size={17} />
          <span>{recentBookingToast}</span>
        </div>
      )}

      {/* Category Filter Chips */}
      <div className="chip-group" style={{ marginBottom: '1.25rem' }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`chip ${selectedCategory === cat.id ? 'selected' : ''}`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Search & Control Bar */}
      <div className="search-bar">
        {/* Search input (Task 4) */}
        <div className="input-icon-wrap" style={{ flex: '1 1 260px', maxWidth: 420 }}>
          <Search size={15} className="input-icon" />
          <input
            type="text"
            id="specialization-search-input"
            className="input"
            placeholder="Search by coach name or specialization…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="input-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Availability Toggle Buttons */}
        <div style={{ display: 'flex', gap: 4 }}>
          {['all', 'available', 'booked'].map((st) => (
            <button
              key={st}
              type="button"
              className={`btn btn-sm ${availabilityFilter === st ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setAvailabilityFilter(st)}
              id={`filter-${st}-btn`}
              style={{ textTransform: 'capitalize' }}
            >
              {st === 'booked' ? 'Fully Booked' : st}
            </button>
          ))}
        </div>

        {/* Sort Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto' }}>
          <ArrowUpDown size={13} color="var(--text-3)" />
          <select
            className="select"
            style={{ width: 'auto', height: 32, fontSize: '12.5px', padding: '0 8px' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="rating">Top Rated</option>
            <option value="experience">Most Experienced</option>
            <option value="name">Alphabetical</option>
          </select>
        </div>

        {/* View Switcher: Grid vs Timetable */}
        <div className="view-toggle-bar">
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
            title="Coaches Grid View"
          >
            <Grid size={14} />
            <span>Coaches</span>
          </button>
          <button
            type="button"
            className={`view-toggle-btn ${viewMode === 'timetable' ? 'active' : ''}`}
            onClick={() => setViewMode('timetable')}
            title="Weekly Timetable Schedule"
          >
            <CalendarDays size={14} />
            <span>Schedule</span>
          </button>
        </div>
      </div>

      {/* State 1: Skeleton Loading (Task 4) */}
      {loading && (
        <div className="trainer-grid" id="trainers-loading-indicator">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="card" style={{ height: 360, overflow: 'hidden' }}>
              <div className="skeleton" style={{ height: 180, borderRadius: 0 }} />
              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="skeleton" style={{ height: 18, width: '60%' }} />
                <div className="skeleton" style={{ height: 14, width: '40%' }} />
                <div className="skeleton" style={{ height: 40, width: '100%', marginTop: 8 }} />
                <div className="skeleton" style={{ height: 32, width: '100%', marginTop: 12 }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* State 2: Error State (Task 4) */}
      {!loading && error && (
        <div className="card" style={{ maxWidth: 440, margin: '2rem auto' }} id="trainers-error-state">
          <div className="empty-state">
            <div className="empty-state-icon">
              <AlertTriangle size={22} color="var(--red)" />
            </div>
            <div className="empty-title">Unable to Load Trainers</div>
            <div className="empty-sub">{error}</div>
            <button
              type="button"
              className="btn btn-primary btn-md"
              onClick={fetchTrainers}
              id="trainers-retry-btn"
              style={{ marginTop: 8 }}
            >
              <RefreshCw size={14} />
              <span>Retry Connection</span>
            </button>
          </div>
        </div>
      )}

      {/* State 3: Data Rendered (Task 1 & Task 4) */}
      {!loading && !error && (
        <>
          {viewMode === 'grid' ? (
            /* View 1: Trainers Grid */
            filteredTrainers.length === 0 ? (
              <div className="card" id="trainers-empty-state">
                <div className="empty-state">
                  <div className="empty-state-icon">
                    <Dumbbell size={22} color="var(--text-3)" />
                  </div>
                  <div className="empty-title">No Trainers Found</div>
                  <div className="empty-sub">
                    No coaches match "{searchQuery}" in this filter category.
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 8 }}
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                      setAvailabilityFilter('all');
                    }}
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            ) : (
              <div className="trainer-grid" id="trainers-container">
                {filteredTrainers.map((trainer) => (
                  <TrainerCard
                    key={trainer._id || trainer.name}
                    name={trainer.name}
                    specialization={trainer.specialization}
                    available={trainer.available}
                    avatar={trainer.avatar}
                    bio={trainer.bio}
                    rating={trainer.rating}
                    experienceYears={trainer.experienceYears}
                    certifications={trainer.certifications}
                    onBook={() => handleOpenBooking(trainer)}
                  />
                ))}
              </div>
            )
          ) : (
            /* View 2: Interactive Timetable Schedule */
            <div className="timetable-container">
              {/* Day selection tabs */}
              <div className="timetable-day-tabs">
                {weekDays.map((d) => (
                  <button
                    key={d.name}
                    type="button"
                    className={`timetable-day-btn ${selectedDay === d.name ? 'active' : ''}`}
                    onClick={() => setSelectedDay(d.name)}
                  >
                    <span className="timetable-day-name">{d.name.slice(0, 3)}</span>
                    <span className="timetable-day-date">{d.date.split(' ')[1]}</span>
                  </button>
                ))}
              </div>

              {/* Slots Grid for the selected day */}
              <div className="timetable-grid">
                {timetableSchedule.map((slot, idx) => {
                  const trainer = trainers[slot.trainerIdx] || trainers[0] || { name: 'Coach', available: true };
                  const isFull = slot.spotsBooked >= slot.spotsTotal;
                  const spotsLeft = slot.spotsTotal - slot.spotsBooked;

                  return (
                    <div key={idx} className="card card-hover timetable-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div className="timetable-time-badge">
                          <Clock size={13} color="var(--orange)" />
                          <span>{slot.time}</span>
                        </div>
                        <span className={`badge ${isFull ? 'badge-booked-full' : 'badge-available'}`}>
                          {isFull ? 'Full' : `${spotsLeft} spots left`}
                        </span>
                      </div>

                      <div>
                        <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: 2 }}>
                          {slot.className}
                        </div>
                        <div style={{ fontSize: '12.5px', color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span>Coach:</span>
                          <strong style={{ color: 'var(--text-1)' }}>{trainer.name}</strong>
                        </div>
                      </div>

                      {/* Capacity bar */}
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-4)' }}>
                          <span>Capacity</span>
                          <span>{slot.spotsBooked}/{slot.spotsTotal} reserved</span>
                        </div>
                        <div className="timetable-spot-bar">
                          <div
                            className={`timetable-spot-fill ${isFull ? 'full' : spotsLeft <= 3 ? 'warning' : ''}`}
                            style={{ width: `${(slot.spotsBooked / slot.spotsTotal) * 100}%` }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                        <button
                          type="button"
                          className={`btn ${isFull ? 'btn-secondary' : 'btn-primary'} btn-sm w-full`}
                          disabled={isFull}
                          onClick={() => handleOpenBooking(trainer)}
                        >
                          {isFull ? 'Waitlist' : 'Reserve Spot'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Enhanced Quick Booking Modal */}
      <BookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        trainers={trainers}
        initialTrainer={selectedTrainerForBooking}
        onBookingCreated={handleBookingSuccess}
      />
    </div>
  );
};

export default ClassesPage;
