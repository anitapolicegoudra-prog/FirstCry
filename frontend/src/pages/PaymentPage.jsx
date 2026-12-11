import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { paymentService } from '../services/paymentService';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';
import { ShieldCheck, CreditCard, Zap, Smartphone, Banknote, ArrowRight } from 'lucide-react';

export default function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const { orderPayload, finalAmount } = location.state || {};
  const [selectedMethod, setSelectedMethod] = useState(orderPayload?.paymentMethod || 'PHONEPE');
  const [loading, setLoading] = useState(false);
  const [razorpayOrder, setRazorpayOrder] = useState(null);
  const [phonepeInfo, setPhonepeInfo] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderPayload) {
      navigate('/cart');
    }
  }, [orderPayload, navigate]);

  // Initiate PhonePe Standard Checkout v2
  const handlePhonePePay = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await paymentService.initiatePhonePe({ ...orderPayload, paymentMethod: 'PHONEPE' });
      if (res.success && res.data) {
        const data = res.data;
        if (data.configured && data.redirectUrl) {
          window.location.href = data.redirectUrl;
          return;
        }
        setPhonepeInfo(data);
      } else {
        setError(res.message || 'Could not initiate PhonePe payment.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error connecting to PhonePe gateway.');
    } finally {
      setLoading(false);
    }
  };

  // Place Cash on Delivery Order
  const handleCodOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await paymentService.placeCodOrder({ ...orderPayload, paymentMethod: 'COD' });
      if (res.success && res.data) {
        await clearCart();
        navigate('/order-success', { state: { order: res.data } });
      } else {
        setError(res.message || 'Could not place Cash on Delivery order.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place Cash on Delivery order.');
    } finally {
      setLoading(false);
    }
  };

  // Initiate Razorpay Order on demand
  const handleInitRazorpay = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await paymentService.createRazorpayOrder({ ...orderPayload, paymentMethod: 'RAZORPAY' });
      if (res.success && res.data) {
        setRazorpayOrder(res.data);
      } else {
        setError(res.message || 'Could not initiate Razorpay order.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error connecting to Payment Service.');
    } finally {
      setLoading(false);
    }
  };

  const handleRazorpayModal = () => {
    if (!razorpayOrder) return;
    if (!window.Razorpay) {
      alert('Razorpay SDK not loaded. You can use Quick Test Payment below to complete.');
      return;
    }

    const options = {
      key: razorpayOrder.keyId || 'rzp_test_FirstCryDemoKey123',
      amount: Number(razorpayOrder.amount) * 100,
      currency: razorpayOrder.currency || 'INR',
      name: 'FirstCry Baby Store',
      description: `Payment for Order ${razorpayOrder.orderNumber}`,
      order_id: razorpayOrder.razorpayOrderId.startsWith('order_rzp_test_') ? undefined : razorpayOrder.razorpayOrderId,
      prefill: {
        name: razorpayOrder.customerName,
        email: razorpayOrder.customerEmail,
        contact: razorpayOrder.customerPhone,
      },
      theme: { color: '#F4A6B8' },
      handler: async function (response) {
        try {
          setLoading(true);
          const verifyRes = await paymentService.verifyPayment({
            razorpayOrderId: razorpayOrder.razorpayOrderId,
            razorpayPaymentId: response.razorpay_payment_id || `pay_${Date.now()}`,
            razorpaySignature: response.razorpay_signature || `sig_${Date.now()}`,
          });
          if (verifyRes.success) {
            await clearCart();
            navigate('/order-success', { state: { order: verifyRes.data } });
          } else {
            navigate('/order-failure', { state: { reason: verifyRes.message } });
          }
        } catch (err) {
          navigate('/order-failure', { state: { reason: err.response?.data?.message || err.message } });
        } finally {
          setLoading(false);
        }
      },
    };

    try {
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      handleSimulateRazorpay();
    }
  };

  const handleSimulateRazorpay = async () => {
    if (!razorpayOrder) return;
    setLoading(true);
    setError('');
    try {
      const verifyRes = await paymentService.verifyPayment({
        razorpayOrderId: razorpayOrder.razorpayOrderId,
        razorpayPaymentId: 'pay_fc_' + Math.random().toString(36).substring(2, 12),
        razorpaySignature: 'sig_test_' + Math.random().toString(36).substring(2, 12),
      });
      if (verifyRes.success && verifyRes.data) {
        await clearCart();
        navigate('/order-success', { state: { order: verifyRes.data } });
      } else {
        navigate('/order-failure', { state: { reason: verifyRes.message } });
      }
    } catch (err) {
      navigate('/order-failure', { state: { reason: err.response?.data?.message || 'Payment verification failed' } });
    } finally {
      setLoading(false);
    }
  };

  if (!orderPayload) return null;
  if (loading) return <LoadingSpinner text="Processing secure payment..." />;

  return (
    <div className="container" style={{ padding: '50px 20px', maxWidth: '680px' }}>
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          padding: '34px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.85rem', fontWeight: 800 }}>
            Complete Your Payment
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Choose PhonePe, Razorpay, or Cash on Delivery
          </p>
        </div>

        {error && <AlertMessage type="error" message={error} onClose={() => setError('')} />}

        {/* Amount Box */}
        <div
          style={{
            backgroundColor: 'var(--bg-warm)',
            borderRadius: 'var(--radius-md)',
            padding: '18px 22px',
            border: '1.5px dashed var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '24px',
          }}
        >
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Total Payable
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)' }}>
              ₹{Number(finalAmount || 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', textAlign: 'right' }}>
            <div>{orderPayload.customerName}</div>
            <div>{orderPayload.city}, {orderPayload.pincode}</div>
          </div>
        </div>

        {/* Method Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '24px' }}>
          {[
            { id: 'PHONEPE', label: 'PhonePe', icon: Smartphone },
            { id: 'RAZORPAY', label: 'Razorpay', icon: CreditCard },
            { id: 'COD', label: 'Cash on Delivery', icon: Banknote },
          ].map((m) => {
            const Icon = m.icon;
            const active = selectedMethod === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setSelectedMethod(m.id);
                  setError('');
                }}
                className={active ? 'btn btn-accent' : 'btn btn-outline'}
                style={{ padding: '12px 10px', fontSize: '0.86rem', borderRadius: 'var(--radius-sm)' }}
              >
                <Icon size={16} /> {m.label}
              </button>
            );
          })}
        </div>

        {/* PHONEPE PANEL */}
        {selectedMethod === 'PHONEPE' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {phonepeInfo && !phonepeInfo.configured ? (
              <div style={{ backgroundColor: 'var(--primary-light)', padding: '18px', borderRadius: 'var(--radius-md)', border: '1px solid var(--primary)' }}>
                <div style={{ fontWeight: 800, color: 'var(--accent)', marginBottom: '6px' }}>
                  PhonePe Sandbox Credentials Required
                </div>
                <p style={{ fontSize: '0.88rem', marginBottom: '10px' }}>{phonepeInfo.message}</p>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  Order Reference: <strong>{phonepeInfo.orderNumber}</strong> (Saved as PENDING)
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <Link to="/orders" className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
                    View My Orders
                  </Link>
                  <button type="button" onClick={() => setSelectedMethod('COD')} className="btn btn-outline" style={{ fontSize: '0.85rem' }}>
                    Pay via Cash on Delivery Instead
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={handlePhonePePay} className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1.02rem' }}>
                <Smartphone size={18} /> Pay Securely with PhonePe <ArrowRight size={18} />
              </button>
            )}
          </div>
        )}

        {/* RAZORPAY PANEL */}
        {selectedMethod === 'RAZORPAY' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {!razorpayOrder ? (
              <button onClick={handleInitRazorpay} className="btn btn-secondary" style={{ width: '100%', padding: '14px', fontSize: '1.02rem' }}>
                <CreditCard size={18} /> Initialize Razorpay Checkout <ArrowRight size={18} />
              </button>
            ) : (
              <>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                  Order #{razorpayOrder.orderNumber} • Razorpay ID: <code>{razorpayOrder.razorpayOrderId}</code>
                </div>
                <button onClick={handleRazorpayModal} className="btn btn-secondary" style={{ width: '100%', padding: '14px', fontSize: '1rem' }}>
                  <CreditCard size={18} /> Open Razorpay Payment Modal
                </button>
                <button onClick={handleSimulateRazorpay} className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1rem' }}>
                  <Zap size={18} /> Instant 1-Click Test Payment (Sandbox)
                </button>
              </>
            )}
          </div>
        )}

        {/* COD PANEL */}
        {selectedMethod === 'COD' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ backgroundColor: 'var(--secondary-light)', padding: '14px 16px', borderRadius: 'var(--radius-sm)', fontSize: '0.88rem' }}>
              Pay via Cash or UPI at your doorstep when your FirstCry baby order arrives.
            </div>
            <button onClick={handleCodOrder} className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1.02rem' }}>
              <Banknote size={18} /> Confirm Cash on Delivery Order <ArrowRight size={18} />
            </button>
          </div>
        )}

        <div style={{ marginTop: '24px', paddingTop: '18px', borderTop: '1px solid #f0e6dd', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <ShieldCheck size={16} color="#166534" /> Server-verified transactions • Safe & Encrypted Checkout
        </div>
      </div>
    </div>
  );
}
