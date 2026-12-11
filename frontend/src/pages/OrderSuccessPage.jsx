import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, Package, ArrowRight, Home, Receipt } from 'lucide-react';

export default function OrderSuccessPage() {
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="container" style={{ padding: '60px 20px', maxWidth: '680px' }}>
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-lg)',
        padding: '40px',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-md)',
        textAlign: 'center'
      }}>
        <div style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          backgroundColor: 'var(--primary-light)',
          color: '#2b7722',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px',
        }}>
          <CheckCircle size={44} />
        </div>

        <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '2.1rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
          Yay! Your Baby Order is Confirmed!
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '28px' }}>
          We've received your order and are lovingly packing it with care.
        </p>

        {/* Invoice Summary Box */}
        {order && (
          <div style={{
            backgroundColor: 'var(--bg-warm)',
            borderRadius: 'var(--radius-md)',
            padding: '24px',
            border: '1px solid var(--border-color)',
            textAlign: 'left',
            marginBottom: '30px'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '18px', paddingBottom: '14px', borderBottom: '1px solid #ebdcd0' }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Order Number</div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--accent)' }}>{order.orderNumber}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Razorpay Payment ID</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>{order.razorpayPaymentId || 'Verified'}</div>
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Shipping To</div>
              <div style={{ fontSize: '0.92rem', fontWeight: 600 }}>{order.customerName} ({order.customerPhone})</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{order.shippingAddress}</div>
            </div>

            {order.items && (
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>Items ({order.items.length})</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {order.items.map((item, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                      <span>{item.quantity} × {item.productName}</span>
                      <strong>₹{Number(item.subtotal).toLocaleString('en-IN')}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ borderTop: '1px solid #ebdcd0', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: '1rem', fontWeight: 800 }}>Total Paid via Razorpay</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)' }}>
                ₹{Number(order.finalAmount).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        )}

        {/* Action Links */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'center' }}>
          <Link to="/orders" className="btn btn-primary" style={{ padding: '12px 24px', fontSize: '0.95rem' }}>
            <Package size={18} /> View Order History
          </Link>
          <Link to="/" className="btn btn-outline" style={{ padding: '12px 24px', fontSize: '0.95rem' }}>
            <Home size={18} /> Return to Store
          </Link>
        </div>
      </div>
    </div>
  );
}
