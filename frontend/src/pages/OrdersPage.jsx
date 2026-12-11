import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { paymentService } from '../services/paymentService';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';
import { Package, Truck, CheckCircle2, XCircle, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';

const STATUS_STEPS = ['PLACED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const loadOrders = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await paymentService.getUserOrders(user.id);
      if (res.success && res.data) {
        setOrders(res.data);
        if (res.data.length > 0 && !expandedId) {
          setExpandedId(res.data[0].id);
        }
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Unable to load order history.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [user]);

  const handleCancelOrder = async (order) => {
    if (!window.confirm(`Are you sure you want to cancel order ${order.orderNumber}?`)) return;
    setCancellingId(order.id);
    setFeedback(null);
    try {
      const res = await paymentService.cancelOrder(order.id, user.id);
      if (res.success) {
        setFeedback({ type: 'success', message: `Order ${order.orderNumber} has been cancelled.` });
        await loadOrders();
      } else {
        setFeedback({ type: 'error', message: res.message || 'Could not cancel order.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Order cancellation failed.' });
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadgeStyle = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'DELIVERED' || s === 'COMPLETED' || s === 'SUCCESS') {
      return { backgroundColor: '#dcfce7', color: '#166534' };
    }
    if (s === 'CANCELLED' || s === 'FAILED') {
      return { backgroundColor: '#fee2e2', color: '#991b1b' };
    }
    if (s === 'SHIPPED' || s === 'PROCESSING') {
      return { backgroundColor: 'var(--secondary-light)', color: '#27485d' };
    }
    return { backgroundColor: 'var(--primary-light)', color: 'var(--accent)' };
  };

  if (loading) {
    return <LoadingSpinner text="Loading your orders..." />;
  }

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '1050px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <span className="badge badge-pink" style={{ marginBottom: '6px' }}>ORDER TRACKING</span>
          <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '2rem', fontWeight: 800 }}>
            My Orders ({orders.length})
          </h1>
        </div>
        <Link to="/products" className="btn btn-primary">
          Shop More <ArrowRight size={16} />
        </Link>
      </div>

      {feedback && <AlertMessage type={feedback.type} message={feedback.message} onClose={() => setFeedback(null)} />}

      {orders.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-lg)',
            padding: '60px 24px',
            textAlign: 'center',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <Package size={44} style={{ color: 'var(--accent)', marginBottom: '12px' }} />
          <h2 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>
            No Orders Yet
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '22px' }}>
            When you place your first baby order, you can track its delivery status right here.
          </p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {orders.map((order) => {
            const isExpanded = expandedId === order.id;
            const statusUpper = (order.orderStatus || 'PLACED').toUpperCase();
            const isCancelled = statusUpper === 'CANCELLED';
            const canCancel = statusUpper === 'PLACED' || statusUpper === 'PROCESSING';
            const currentStepIdx = STATUS_STEPS.indexOf(statusUpper);

            return (
              <div
                key={order.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-sm)',
                  overflow: 'hidden',
                }}
              >
                {/* Order Summary Row */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  style={{
                    padding: '18px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '14px',
                    cursor: 'pointer',
                    backgroundColor: isExpanded ? 'var(--bg-warm)' : '#FFFFFF',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--accent)' }}>
                      Order #{order.orderNumber}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Placed on {order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : 'Recently'} •{' '}
                      {order.items?.length || 0} item(s)
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        ...getStatusBadgeStyle(order.orderStatus),
                        padding: '4px 12px',
                        borderRadius: 'var(--radius-pill)',
                        fontSize: '0.76rem',
                        fontWeight: 800,
                      }}
                    >
                      {order.orderStatus}
                    </span>
                    <span
                      style={{
                        ...getStatusBadgeStyle(order.paymentStatus),
                        padding: '4px 12px',
                        borderRadius: 'var(--radius-pill)',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                      }}
                    >
                      {order.paymentMethod}: {order.paymentStatus}
                    </span>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                      ₹{Number(order.finalAmount || 0).toLocaleString('en-IN')}
                    </div>
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                </div>

                {/* Expanded Order Details */}
                {isExpanded && (
                  <div style={{ padding: '22px', borderTop: '1px solid var(--border-color)' }}>
                    {/* Tracking Progress Bar */}
                    {!isCancelled ? (
                      <div style={{ marginBottom: '22px' }}>
                        <div style={{ fontSize: '0.84rem', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Truck size={16} style={{ color: 'var(--accent)' }} /> Order Progress
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                          {STATUS_STEPS.map((step, idx) => {
                            const active = currentStepIdx >= idx;
                            return (
                              <div
                                key={step}
                                style={{
                                  textAlign: 'center',
                                  padding: '8px 6px',
                                  borderRadius: 'var(--radius-sm)',
                                  backgroundColor: active ? 'var(--secondary-light)' : '#f8f5f2',
                                  border: active ? '1.5px solid var(--secondary-dark)' : '1px solid #ece4dc',
                                  fontSize: '0.75rem',
                                  fontWeight: 800,
                                  color: active ? '#27485d' : 'var(--text-muted)',
                                }}
                              >
                                {active ? <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> : null}
                                {step}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div style={{ marginBottom: '18px', padding: '10px 14px', backgroundColor: '#fee2e2', color: '#991b1b', borderRadius: 'var(--radius-sm)', fontSize: '0.88rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <XCircle size={18} /> This order has been cancelled.
                      </div>
                    )}

                    {/* Items */}
                    <div style={{ marginBottom: '18px' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '10px' }}>Items Ordered</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {(order.items || []).map((item, i) => (
                          <div
                            key={i}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '10px 12px',
                              borderRadius: 'var(--radius-sm)',
                              backgroundColor: 'var(--bg-warm)',
                              gap: '12px',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              {item.imageUrl && (
                                <img src={item.imageUrl} alt={item.productName} style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }} />
                              )}
                              <div>
                                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.productName}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                  Qty: {item.quantity} × ₹{Number(item.price || 0).toLocaleString('en-IN')}
                                </div>
                              </div>
                            </div>
                            <div style={{ fontWeight: 800 }}>₹{Number(item.subtotal || 0).toLocaleString('en-IN')}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping & Totals */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', paddingTop: '14px', borderTop: '1px solid #f0e6dd' }}>
                      <div style={{ fontSize: '0.86rem' }}>
                        <div style={{ fontWeight: 800, marginBottom: '4px' }}>Delivery Address</div>
                        <div>{order.customerName} ({order.customerPhone})</div>
                        <div style={{ color: 'var(--text-muted)' }}>
                          {order.shippingAddress}
                          {order.city ? `, ${order.city}` : ''}
                          {order.state ? `, ${order.state}` : ''}
                          {order.pincode ? ` - ${order.pincode}` : ''}
                        </div>
                      </div>

                      <div style={{ fontSize: '0.86rem' }}>
                        <div style={{ fontWeight: 800, marginBottom: '4px' }}>Payment Summary</div>
                        <div>Subtotal: ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}</div>
                        <div>Discount: -₹{Number(order.discountAmount || 0).toLocaleString('en-IN')}</div>
                        <div>Delivery: ₹{Number(order.deliveryCharge || 0).toLocaleString('en-IN')}</div>
                        <div style={{ fontWeight: 800, color: 'var(--accent)', marginTop: '4px' }}>
                          Total Paid/Due: ₹{Number(order.finalAmount || 0).toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    {canCancel && (
                      <div style={{ marginTop: '18px', textAlign: 'right' }}>
                        <button
                          onClick={() => handleCancelOrder(order)}
                          disabled={cancellingId === order.id}
                          className="btn btn-outline"
                          style={{ color: '#b91c1c', borderColor: '#f3d1d1', fontSize: '0.86rem' }}
                        >
                          <XCircle size={15} /> {cancellingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
