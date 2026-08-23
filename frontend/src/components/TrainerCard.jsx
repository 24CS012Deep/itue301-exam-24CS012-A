import React from 'react';
import {
  Zap,
  Sparkles,
  Dumbbell,
  Compass,
  Shield,
  TrendingUp,
  Star,
  Clock,
  Award,
  CalendarPlus,
  XCircle,
  Activity
} from 'lucide-react';

/**
 * Helper to determine discipline styling & iconography (No person photos)
 */
const getDisciplineConfig = (specialization = '') => {
  const spec = specialization.toLowerCase();

  if (spec.includes('hiit') || spec.includes('metabolic') || spec.includes('conditioning')) {
    return {
      icon: Zap,
      accentColor: 'var(--orange)',
      bgAccent: 'rgba(249, 115, 22, 0.18)',
      category: 'HIIT & Conditioning'
    };
  }
  if (spec.includes('yoga') || spec.includes('vinyasa') || spec.includes('mobility')) {
    return {
      icon: Activity,
      accentColor: 'var(--blue)',
      bgAccent: 'rgba(2, 132, 199, 0.18)',
      category: 'Yoga & Mobility'
    };
  }
  if (spec.includes('crossfit') || spec.includes('weightlifting') || spec.includes('olympic')) {
    return {
      icon: Dumbbell,
      accentColor: 'var(--purple)',
      bgAccent: 'rgba(168, 85, 247, 0.18)',
      category: 'CrossFit & Power'
    };
  }
  if (spec.includes('pilates') || spec.includes('core') || spec.includes('rehab')) {
    return {
      icon: Compass,
      accentColor: 'var(--rose)',
      bgAccent: 'rgba(244, 63, 94, 0.18)',
      category: 'Pilates & Core'
    };
  }
  if (spec.includes('boxing') || spec.includes('kickboxing') || spec.includes('fight')) {
    return {
      icon: Shield,
      accentColor: 'var(--red)',
      bgAccent: 'rgba(239, 68, 68, 0.18)',
      category: 'Combat & Speed'
    };
  }
  if (spec.includes('strength') || spec.includes('hypertrophy') || spec.includes('muscle')) {
    return {
      icon: TrendingUp,
      accentColor: 'var(--green)',
      bgAccent: 'rgba(16, 185, 129, 0.18)',
      category: 'Hypertrophy & Strength'
    };
  }

  return {
    icon: Dumbbell,
    accentColor: 'var(--orange)',
    bgAccent: 'rgba(249, 115, 22, 0.18)',
    category: 'Fitness Coaching'
  };
};

/**
 * Reusable TrainerCard Component (Task 1 & Task 4)
 * Uses clean SVG glyphs and typography badges with zero stock photo portraits.
 */
export const TrainerCard = ({
  name,
  specialization,
  available,
  bio,
  rating = 4.9,
  experienceYears = 5,
  certifications = ['NASM-CPT'],
  onBook
}) => {
  // Task 1 requirement: object map for clean availability mapping
  const availabilityTextMap = {
    true: 'Available',
    false: 'Fully Booked'
  };

  const availabilityClassMap = {
    true: 'badge-available',
    false: 'badge-booked-full'
  };

  const statusText = availabilityTextMap[Boolean(available)];
  const statusClass = availabilityClassMap[Boolean(available)];

  const config = getDisciplineConfig(specialization);
  const DisciplineIcon = config.icon;

  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'CO';

  return (
    <div
      className="card card-hover trainer-card"
      id={`trainer-${name.replace(/\s+/g, '-').toLowerCase()}`}
    >
      {/* Visual Discipline Header (Zero person photos) */}
      <div
        className="trainer-discipline-banner"
        style={{
          '--banner-color': config.accentColor,
          '--banner-accent': config.bgAccent
        }}
      >
        <div className="discipline-glyph-box">
          <DisciplineIcon size={22} color={config.accentColor} strokeWidth={2.2} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className={`badge ${statusClass}`} id={`status-${name.replace(/\s+/g, '-').toLowerCase()}`}>
            <span className="badge-dot" />
            {statusText}
          </span>
          <div className="trainer-initials-badge">{initials}</div>
        </div>
      </div>

      {/* Card Body Details */}
      <div className="trainer-card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h3 className="trainer-name">{name}</h3>
            <div className="trainer-spec" style={{ color: config.accentColor }}>
              {specialization}
            </div>
          </div>
          <div className="trainer-rating">
            <Star size={13} fill="currentColor" stroke="none" />
            <span>{rating.toFixed(1)}</span>
            <span style={{ fontSize: 11, color: 'var(--text-3)', fontWeight: 400 }}>
              ({Math.floor(rating * 26)})
            </span>
          </div>
        </div>

        {/* Experience & Metadata */}
        <div className="trainer-meta">
          <div className="trainer-meta-item">
            <Award size={13} style={{ color: config.accentColor }} />
            <span>{experienceYears}+ yrs exp</span>
          </div>
          <div className="trainer-meta-item">
            <Clock size={13} />
            <span>60 min sessions</span>
          </div>
        </div>

        {bio && <p className="trainer-bio">{bio}</p>}

        {/* Footer with status reflection & Action */}
        <div className="trainer-card-footer">
          <span
            style={{
              fontSize: 12,
              color: available ? 'var(--text-3)' : 'var(--red)',
              fontWeight: 500
            }}
          >
            {available ? '● Next: Today 05:00 PM' : '● Schedule currently full'}
          </span>

          <button
            type="button"
            className={`btn ${available ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            disabled={!available}
            onClick={() => onBook && onBook({ name, specialization, available })}
            id={`book-btn-${name.replace(/\s+/g, '-').toLowerCase()}`}
          >
            {available ? (
              <>
                <CalendarPlus size={13} />
                <span>Book Session</span>
              </>
            ) : (
              <>
                <XCircle size={13} />
                <span>Waitlist</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TrainerCard;
