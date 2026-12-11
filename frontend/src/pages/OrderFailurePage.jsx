import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { AlertTriangle, RotateCcw, ShoppingBag } from 'lucide-react';

export default function OrderFailurePage() {
  const location = useLocation();
  const reason = location.state?.reason || 'Payment could not be completed at this time.';

  return (
    <div className="container" style={{ padding: '60px 20px', maxWidth: '580px', textAlign: 'center' }}>
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-lg)',
        padding: '40px',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-md)'
      }}>
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          backgroundColor: '#fef2f2',
          color: '#b91c1c',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px',
        }}>
          <AlertTriangle size={40} />
        </div>

        <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '10px' }}>
          Payment Incomplete
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px' }}>
          {reason}
        </p>

        <div style={{ backgroundColor: 'var(--bg-warm)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '28px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          Don't worry! If any amount was debited from your card/UPI, Razorpay will automatically reverse it within 24-48 hours.
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'center' }}>
          <Link to="/cart" className="btn btn-secondary" style={{ padding: '12px 24px', fontSize: '0.95rem' }}>
            <RotateCcw size={18} /> Return to Cart & Retry
          </Link>
          <Link to="/products" className="btn btn-outline" style={{ padding: '12px 24px', fontSize: '0.95rem' }}>
            <ShoppingBag size={18} /> Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}
