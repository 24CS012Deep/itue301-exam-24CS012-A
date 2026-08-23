import React, { useState, useEffect } from 'react';
import {
  Users,
  Dumbbell,
  CalendarCheck,
  TrendingUp,
  Shield,
  CheckCircle,
  RefreshCw,
  ToggleLeft,
  ToggleRight,
  Plus,
  Download,
  Search,
  X
} from 'lucide-react';
import { api } from '../services/api';

export const AdminPanel = () => {
  const [stats, setStats] = useState(null);
  const [trainers, setTrainers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [toast, setToast] = useState(null);

  // Active Admin View Tab: 'trainers' vs 'roster'
  const [adminTab, setAdminTab] = useState('trainers');
  const [rosterSearch, setRosterSearch] = useState('');

  // Add Trainer Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTrainerName, setNewTrainerName] = useState('');
  const [newSpecialization, setNewSpecialization] = useState('HIIT & Metabolic Conditioning');
  const [newExperience, setNewExperience] = useState(5);
  const [newBio, setNewBio] = useState('');
  const [addLoading, setAddLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, trainersRes, bookingsRes] = await Promise.all([
        api.getAdminStats().catch(() => ({ stats: null })),
        api.getTrainers(),
        api.getAllBookings().catch(() => ({ bookings: [] }))
      ]);
      setStats(statsRes.stats);
      setTrainers(trainersRes.trainers || []);
      setBookings(bookingsRes.bookings || []);
    } catch (err) {
      setError(err.message || 'Failed to load administrative analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleTrainer = async (id, currentStatus, name) => {
    setTogglingId(id);
    try {
      await api.toggleTrainerAvailability(id, !currentStatus);
      setTrainers((prev) =>
        prev.map((t) => (t._id === id ? { ...t, available: !currentStatus } : t))
      );
      setToast(`${name} marked as ${!currentStatus ? 'Available' : 'Fully Booked'}.`);
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      alert(`Failed: ${err.message}`);
    } finally {
      setTogglingId(null);
    }
  };

  const handleAddTrainer = async (e) => {
    e.preventDefault();
    if (!newTrainerName) return;

    setAddLoading(true);
    try {
      const payload = {
        name: newTrainerName,
        specialization: newSpecialization,
        experienceYears: Number(newExperience),
        bio: newBio || 'Certified fitness coach specializing in performance.',
        available: true,
        rating: 4.9
      };

      const res = await api.createTrainer(payload);
      setTrainers((prev) => [...prev, res.trainer]);
      setIsAddModalOpen(false);
      setNewTrainerName('');
      setNewBio('');
      setToast(`Coach ${newTrainerName} added to roster!`);
      setTimeout(() => setToast(null), 3500);
    } catch (err) {
      alert(`Failed to create trainer: ${err.message}`);
    } finally {
      setAddLoading(false);
    }
  };

  // CSV Export for Reception & Administration
  const handleExportCSV = () => {
    if (!bookings.length) return;
    const headers = ['Booking ID,Member Name,Member Email,Class Name,Trainer Name,Date,Time Slot,Status'];
    const rows = bookings.map((b) => [
      b._id,
      `"${b.memberId?.name || 'Member'}"`,
      b.memberId?.email || '',
      `"${b.className}"`,
      `"${b.trainerId?.name || 'Trainer'}"`,
      b.date,
      `"${b.timeSlot}"`,
      b.status
    ].join(','));

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FitZone_Bookings_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredBookings = bookings.filter((b) => {
    if (!rosterSearch) return true;
    const q = rosterSearch.toLowerCase();
    return (
      (b.memberId?.name && b.memberId.name.toLowerCase().includes(q)) ||
      (b.className && b.className.toLowerCase().includes(q)) ||
      (b.trainerId?.name && b.trainerId.name.toLowerCase().includes(q)) ||
      (b.status && b.status.toLowerCase().includes(q))
    );
  });

  if (loading) {
    return (
      <div className="loading-state" style={{ minHeight: '55vh', justifyContent: 'center' }} id="admin-loading-spinner">
        <div className="spinner" />
        <span>Loading FitZone administrative dashboard…</span>
      </div>
    );
  }

  const KPI = [
    {
      label: 'Active Members',
      value: stats?.totalMembers ?? 3,
      sub: 'Basic, Premium & Platinum tiers',
      icon: Users,
      color: 'var(--blue)',
      bg: 'var(--blue-dim)'
    },
    {
      label: 'Coaches On Duty',
      value: `${trainers.filter((t) => t.available).length}/${trainers.length}`,
      sub: 'Real-time capacity ratio',
      icon: Dumbbell,
      color: 'var(--orange)',
      bg: 'var(--orange-dim)'
    },
    {
      label: 'Total Bookings',
      value: stats?.totalBookings ?? bookings.length,
      sub: `${stats?.activeBookings ?? 0} active · ${stats?.attendedBookings ?? 0} attended`,
      icon: CalendarCheck,
      color: 'var(--purple)',
      bg: 'var(--purple-dim)'
    },
    {
      label: 'Attendance Rate',
      value: '94.2%',
      sub: '+18% since WhatsApp migration',
      icon: TrendingUp,
      color: 'var(--green)',
      bg: 'var(--green-dim)'
    }
  ];

  return (
    <div id="admin-panel-container">
      {/* Header */}
      <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 16 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div className="page-eyebrow">
            <Shield size={13} />
            <span>Management Operations</span>
          </div>
          <h1 className="page-title">Admin Operations & Roster</h1>
          <p className="page-subtitle">Oversee coach capacities, manage live bookings, and export front-desk reports.</p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-md"
            onClick={handleExportCSV}
            title="Download full booking roster CSV"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            className="btn btn-primary btn-md"
            onClick={() => setIsAddModalOpen(true)}
          >
            <Plus size={15} />
            <span>Add Coach</span>
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {toast && (
        <div className="alert alert-success mb-4">
          <CheckCircle size={15} />
          <span>{toast}</span>
        </div>
      )}

      {/* KPI Stats Grid */}
      <div className="stats-grid" id="admin-stats-grid">
        {KPI.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="card stat-card">
              <div className="stat-icon" style={{ background: k.bg }}>
                <Icon size={18} color={k.color} />
              </div>
              <div className="stat-value">{k.value}</div>
              <div className="stat-label">{k.label}</div>
              <div className="stat-sub">{k.sub}</div>
            </div>
          );
        })}
      </div>

      {/* View Tabs */}
      <div className="tab-bar">
        <button
          type="button"
          className={`tab ${adminTab === 'trainers' ? 'active' : ''}`}
          onClick={() => setAdminTab('trainers')}
        >
          Trainer Roster & Availability ({trainers.length})
        </button>
        <button
          type="button"
          className={`tab ${adminTab === 'roster' ? 'active' : ''}`}
          onClick={() => setAdminTab('roster')}
        >
          Master Gym Bookings ({bookings.length})
        </button>
      </div>

      {/* Tab 1: Trainer Roster Table */}
      {adminTab === 'trainers' && (
        <div className="card mb-6">
          <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 2 }}>Trainer Roster Management</h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-3)' }}>Override coach capacity and availability in real time.</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={loadData}>
              <RefreshCw size={13} />
              <span>Refresh</span>
            </button>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Coach</th>
                  <th>Specialization</th>
                  <th>Experience</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Availability Override</th>
                </tr>
              </thead>
              <tbody>
                {trainers.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'var(--bg-3)',
                            border: '1px solid var(--border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 12,
                            fontWeight: 700,
                            color: 'var(--text-2)',
                            flexShrink: 0
                          }}
                        >
                          {t.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: 13.5 }}>{t.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--orange)', fontSize: 13, fontWeight: 500 }}>{t.specialization}</td>
                    <td style={{ color: 'var(--text-3)', fontSize: 13 }}>{t.experienceYears || 5} Years</td>
                    <td>
                      <span className={`badge ${t.available ? 'badge-available' : 'badge-booked-full'}`}>
                        <span className="badge-dot" />
                        {t.available ? 'Available' : 'Fully Booked'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className={`btn ${t.available ? 'btn-danger' : 'btn-primary'} btn-sm`}
                        disabled={togglingId === t._id}
                        onClick={() => toggleTrainer(t._id, t.available, t.name)}
                        id={`toggle-trainer-${t._id}`}
                      >
                        {t.available ? (
                          <>
                            <ToggleLeft size={14} />
                            <span>Set Fully Booked</span>
                          </>
                        ) : (
                          <>
                            <ToggleRight size={14} />
                            <span>Set Available</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Master Bookings Roster */}
      {adminTab === 'roster' && (
        <div className="card">
          <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 2 }}>Master Class Bookings</h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-3)' }}>Complete log of all registered workout sessions.</p>
            </div>

            {/* Roster Search input */}
            <div className="input-icon-wrap" style={{ maxWidth: 280, width: '100%' }}>
              <Search size={14} className="input-icon" />
              <input
                type="text"
                className="input"
                style={{ height: 32, fontSize: '12.5px' }}
                placeholder="Search member, class, or coach…"
                value={rosterSearch}
                onChange={(e) => setRosterSearch(e.target.value)}
              />
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-title">No Bookings Found</div>
              <div className="empty-sub">No recorded bookings match your search query.</div>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Class Format</th>
                    <th>Coach</th>
                    <th>Date & Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => (
                    <tr key={b._id}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{b.memberId?.name || 'Member'}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-4)' }}>{b.memberId?.email}</div>
                      </td>
                      <td style={{ fontWeight: 600, fontSize: 13.5 }}>{b.className}</td>
                      <td style={{ color: 'var(--orange)', fontSize: 13 }}>{b.trainerId?.name || 'Trainer'}</td>
                      <td>
                        <div style={{ fontSize: 13 }}>{b.date}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{b.timeSlot}</div>
                      </td>
                      <td>
                        <span className={`badge badge-status-${b.status}`}>{b.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add New Coach Modal */}
      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div
            className="modal-box"
            style={{ maxWidth: 460 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Add New Coach</h2>
                <p style={{ fontSize: 12.5, color: 'var(--text-3)' }}>
                  Register a trainer into the FitZone roster system.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setIsAddModalOpen(false)}
                style={{ padding: 4 }}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddTrainer}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="field">
                  <label className="label">Coach Full Name</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Kai Sterling"
                    value={newTrainerName}
                    onChange={(e) => setNewTrainerName(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label className="label">Specialization</label>
                  <select
                    className="select"
                    value={newSpecialization}
                    onChange={(e) => setNewSpecialization(e.target.value)}
                  >
                    <option value="HIIT & Metabolic Conditioning">HIIT & Metabolic Conditioning</option>
                    <option value="Power Yoga & Mobility">Power Yoga & Mobility</option>
                    <option value="CrossFit & Olympic Power">CrossFit & Olympic Power</option>
                    <option value="Reformer Pilates & Core">Reformer Pilates & Core</option>
                    <option value="Boxing & Combat Drills">Boxing & Combat Drills</option>
                    <option value="Hypertrophy & Strength">Hypertrophy & Strength</option>
                  </select>
                </div>

                <div className="field">
                  <label className="label">Years of Experience</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    className="input"
                    value={newExperience}
                    onChange={(e) => setNewExperience(e.target.value)}
                    required
                  />
                </div>

                <div className="field">
                  <label className="label">Coach Bio / Background</label>
                  <textarea
                    className="textarea"
                    placeholder="Brief background and coaching focus…"
                    value={newBio}
                    onChange={(e) => setNewBio(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={addLoading || !newTrainerName}
                >
                  {addLoading ? 'Registering…' : 'Register Coach'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
