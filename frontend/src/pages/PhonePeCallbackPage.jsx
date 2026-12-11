import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { paymentService } from '../services/paymentService';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';

export default function PhonePeCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const merchantOrderId = searchParams.get('merchantOrderId') || '';
  const [statusMessage, setStatusMessage] = useState('Verifying your PhonePe payment with the backend...');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(true);

  useEffect(() => {
    const verify = async () => {
      if (!merchantOrderId) {
        setError('Missing PhonePe merchantOrderId in callback URL.');
        setVerifying(false);
        return;
      }

      try {
        const res = await paymentService.verifyPhonePeStatus(merchantOrderId);
        if (res.success && res.data) {
          const order = res.data;
          const pStatus = (order.paymentStatus || '').toUpperCase();
          if (pStatus === 'COMPLETED' || pStatus === 'SUCCESS') {
            await clearCart();
            navigate('/order-success', { state: { order }, replace: true });
            return;
          }
          if (pStatus === 'FAILED' || pStatus === 'CANCELLED') {
            navigate('/order-failure', {
              state: { reason: `PhonePe payment ${pStatus.toLowerCase()} for order ${order.orderNumber}.` },
              replace: true,
            });
            return;
          }
          setStatusMessage(`Payment is currently ${pStatus} for Order ${order.orderNumber}.`);
        } else {
          setError(res.message || 'Could not verify PhonePe payment.');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'PhonePe payment verification failed.');
      } finally {
        setVerifying(false);
      }
    };

    verify();
  }, [merchantOrderId]);

  if (verifying) {
    return <LoadingSpinner text={statusMessage} />;
  }

  return (
    <div className="container" style={{ padding: '60px 20px', maxWidth: '560px', textAlign: 'center' }}>
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          padding: '36px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <h2 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.7rem', fontWeight: 800, marginBottom: '12px' }}>
          PhonePe Payment Status
        </h2>
        {error ? (
          <AlertMessage type="error" message={error} />
        ) : (
          <AlertMessage type="info" message={statusMessage} />
        )}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '20px' }}>
          <Link to="/orders" className="btn btn-primary">
            View My Orders
          </Link>
          <Link to="/cart" className="btn btn-outline">
            Back to Cart
          </Link>
        </div>
      </div>
    </div>
  );
}
