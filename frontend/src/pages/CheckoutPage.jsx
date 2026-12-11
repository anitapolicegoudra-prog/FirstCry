import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { MapPin, Phone, User, Mail, CreditCard, ArrowRight, ShieldCheck } from 'lucide-react';

export default function CheckoutPage() {
  const { cart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(user?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '+91 9876543210');
  const [shippingAddress, setShippingAddress] = useState(user?.address || 'Flat 402, Lotus Residency, Bandra West');
  const [city, setCity] = useState(user?.city || 'Mumbai');
  const [stateName, setStateName] = useState(user?.state || 'Maharashtra');
  const [pincode, setPincode] = useState(user?.pincode || '400050');
  const [paymentMethod, setPaymentMethod] = useState('PHONEPE');

  const items = cart?.items || [];
  const subtotal = Number(cart?.subtotal || 0);
  const discount = Number(cart?.discount || 0);
  const deliveryCharge = Number(cart?.deliveryCharge || 0);
  const finalAmount = Number(cart?.finalAmount || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName || !shippingAddress || !customerPhone || !city || !stateName || !pincode) {
      alert("Please provide complete delivery details.");
      return;
    }

    const orderPayload = {
      userId: user?.id || 1,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      city,
      state: stateName,
      pincode,
      paymentMethod,
      items: items.map(i => ({
        productId: i.productId,
        productName: i.productName,
        price: i.productPrice,
        imageUrl: i.imageUrl,
        quantity: i.quantity,
        subtotal: i.subtotal
      }))
    };

    // Navigate to payment page with payload
    navigate('/payment', { state: { orderPayload, finalAmount } });
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '1000px' }}>
      <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '2rem', fontWeight: 800, marginBottom: '24px' }}>
        Delivery & Checkout
      </h1>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', alignItems: 'start' }}>
        {/* Delivery Details Card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          padding: '30px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={20} style={{ color: 'var(--accent)' }} /> Shipping Address
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>Parent / Receiver Name</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  style={{
                    width: '100%',
                    padding: '11px 14px 11px 40px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid var(--border-color)',
                    backgroundColor: 'var(--bg-warm)',
                    fontSize: '0.92rem'
                  }}
                />
                <User size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>Email</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="email@example.com"
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 36px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid var(--border-color)',
                      backgroundColor: 'var(--bg-warm)',
                      fontSize: '0.92rem'
                    }}
                  />
                  <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>Mobile Number</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    style={{
                      width: '100%',
                      padding: '11px 14px 11px 36px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid var(--border-color)',
                      backgroundColor: 'var(--bg-warm)',
                      fontSize: '0.92rem'
                    }}
                  />
                  <Phone size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                </div>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>Complete Delivery Address</label>
              <textarea
                required
                rows={2}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House/Flat No., Apartment, Street, Landmark"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1.5px solid var(--border-color)',
                  backgroundColor: 'var(--bg-warm)',
                  fontSize: '0.92rem'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)', fontSize: '0.9rem' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>State</label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Maharashtra"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)', fontSize: '0.9rem' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>Pincode</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="400050"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-color)', backgroundColor: 'var(--bg-warm)', fontSize: '0.9rem' }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '8px' }}>
                Select Payment Method
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
                {[
                  { id: 'PHONEPE', label: 'PhonePe', sub: 'UPI / Cards / NetBanking' },
                  { id: 'RAZORPAY', label: 'Razorpay', sub: 'Cards / UPI / Wallets' },
                  { id: 'COD', label: 'Cash on Delivery', sub: 'Pay when delivered' },
                ].map((m) => (
                  <label
                    key={m.id}
                    style={{
                      padding: '12px',
                      borderRadius: 'var(--radius-sm)',
                      border: paymentMethod === m.id ? '2px solid var(--accent)' : '1.5px solid var(--border-color)',
                      backgroundColor: paymentMethod === m.id ? 'var(--primary-light)' : 'var(--bg-warm)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '3px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 800, fontSize: '0.9rem' }}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={m.id}
                        checked={paymentMethod === m.id}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        style={{ accentColor: 'var(--accent)' }}
                      />
                      {m.label}
                    </div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', paddingLeft: '20px' }}>{m.sub}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary & Proceed Button */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          padding: '28px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '18px' }}>
            Items in Order ({items.length})
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '220px', overflowY: 'auto', marginBottom: '20px' }}>
            {items.map((item) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.88rem' }}>
                <img src={item.imageUrl} alt={item.productName} style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '4px' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, lineHeight: 1.2 }}>{item.productName}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Qty: {item.quantity} × ₹{Number(item.productPrice).toLocaleString('en-IN')}</div>
                </div>
                <div style={{ fontWeight: 700 }}>₹{Number(item.subtotal).toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #f0e8e0', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.92rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <span style={{ fontWeight: 600 }}>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2b7722', fontWeight: 600 }}>
                <span>Coupon Discount</span>
                <span>- ₹{discount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Delivery</span>
              <span>{deliveryCharge === 0 ? <strong style={{ color: '#2b7722' }}>FREE</strong> : `₹${deliveryCharge}`}</span>
            </div>
            <div style={{ borderTop: '1.5px dashed var(--border-color)', paddingTop: '12px', marginTop: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>Total Payable</span>
              <span style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)' }}>
                ₹{finalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-secondary"
            style={{ width: '100%', padding: '14px', fontSize: '1.05rem', fontWeight: 800, marginTop: '22px' }}
          >
            Continue to Payment <ArrowRight size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}
