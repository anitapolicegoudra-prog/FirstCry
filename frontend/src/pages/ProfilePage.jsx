import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import AlertMessage from '../components/AlertMessage';
import { User, Phone, MapPin, Lock, LogOut, Package, Heart, Save, Eye, EyeOff } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [profileMsg, setProfileMsg] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        pincode: user.pincode || '',
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    setSavingProfile(true);
    try {
      const res = await updateProfile(profileForm);
      if (res.success) {
        setProfileMsg({ type: 'success', message: 'Profile & delivery details updated successfully!' });
      } else {
        setProfileMsg({ type: 'error', message: res.message || 'Could not update profile.' });
      }
    } catch (err) {
      setProfileMsg({ type: 'error', message: err.response?.data?.message || 'Profile update failed.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (pwForm.newPassword.length < 6) {
      setPwMsg({ type: 'error', message: 'New password must be at least 6 characters.' });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }
    setSavingPw(true);
    try {
      const res = await authService.changePassword(
        pwForm.currentPassword,
        pwForm.newPassword,
        pwForm.confirmPassword
      );
      if (res.success) {
        setPwMsg({ type: 'success', message: res.message || 'Password changed successfully!' });
        setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setPwMsg({ type: 'error', message: res.message || 'Failed to change password.' });
      }
    } catch (err) {
      setPwMsg({ type: 'error', message: err.response?.data?.message || 'Current password is incorrect.' });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '1050px' }}>
      {/* Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          padding: '28px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '28px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '62px',
              height: '62px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.7rem',
            }}
          >
            👶
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.7rem', fontWeight: 800 }}>
              {user?.fullName || 'FirstCry Parent'}
            </h1>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {user?.email} •{' '}
              <span className="badge badge-pink">{user?.role === 'ROLE_ADMIN' ? 'Administrator' : 'Customer'}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <Link to="/orders" className="btn btn-secondary" style={{ fontSize: '0.88rem' }}>
            <Package size={16} /> My Orders
          </Link>
          <Link to="/wishlist" className="btn btn-outline" style={{ fontSize: '0.88rem' }}>
            <Heart size={16} /> Wishlist
          </Link>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="btn btn-outline"
            style={{ fontSize: '0.88rem', color: '#b91c1c', borderColor: '#f3d1d1' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '28px', alignItems: 'start' }}>
        {/* Profile Form */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-lg)',
            padding: '28px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={20} style={{ color: 'var(--accent)' }} /> Profile & Delivery Address
          </h2>

          {profileMsg && <AlertMessage type={profileMsg.type} message={profileMsg.message} onClose={() => setProfileMsg(null)} />}

          <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '5px' }}>Full Name</label>
              <input
                type="text"
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '5px' }}>Phone Number</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  style={{ width: '100%', padding: '10px 14px 10px 36px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }}
                />
                <Phone size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '5px' }}>Street Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  placeholder="House No., Street, Landmark"
                  style={{ width: '100%', padding: '10px 14px 10px 36px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }}
                />
                <MapPin size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '5px' }}>City</label>
                <input
                  type="text"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  placeholder="Mumbai"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '5px' }}>State</label>
                <input
                  type="text"
                  value={profileForm.state}
                  onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                  placeholder="Maharashtra"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '5px' }}>Pincode</label>
                <input
                  type="text"
                  value={profileForm.pincode}
                  onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })}
                  placeholder="400001"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }}
                />
              </div>
            </div>

            <button type="submit" disabled={savingProfile} className="btn btn-primary" style={{ marginTop: '6px' }}>
              <Save size={16} /> {savingProfile ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-lg)',
            padding: '28px',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Lock size={20} style={{ color: 'var(--accent)' }} /> Change Password
            </h2>
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              style={{ background: 'none', color: 'var(--accent)', fontSize: '0.82rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />} {showPw ? 'Hide' : 'Show'}
            </button>
          </div>

          {pwMsg && <AlertMessage type={pwMsg.type} message={pwMsg.message} onClose={() => setPwMsg(null)} />}

          <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '5px' }}>Current Password</label>
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                placeholder="••••••••"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '5px' }}>New Password</label>
              <input
                type={showPw ? 'text' : 'password'}
                required
                minLength={6}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                placeholder="••••••••"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: '5px' }}>Confirm New Password</label>
              <input
                type={showPw ? 'text' : 'password'}
                required
                minLength={6}
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                placeholder="••••••••"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }}
              />
            </div>

            <button type="submit" disabled={savingPw} className="btn btn-accent" style={{ marginTop: '6px' }}>
              <Lock size={16} /> {savingPw ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
