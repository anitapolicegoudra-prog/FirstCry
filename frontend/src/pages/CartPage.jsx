import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, ShoppingBag, ArrowRight, ArrowLeft, ShieldCheck, Tag } from 'lucide-react';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, clearCart, loading } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const items = cart?.items || [];
  const subtotal = Number(cart?.subtotal || 0);
  const discount = Number(cart?.discount || 0);
  const deliveryCharge = Number(cart?.deliveryCharge || 0);
  const finalAmount = Number(cart?.finalAmount || 0);

  const handleProceedToCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
    } else {
      navigate('/checkout');
    }
  };

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center', maxWidth: '560px' }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          backgroundColor: 'var(--primary-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px',
          fontSize: '2.5rem'
        }}>
          🛒
        </div>
        <h2 style={{ fontFamily: 'var(--font-brand)', fontSize: '2rem', fontWeight: 800, marginBottom: '10px' }}>
          Your Shopping Bag is Empty
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '28px', fontSize: '0.95rem' }}>
          Explore cute baby clothing, soft plush toys, skin-friendly diapers and nursery favorites!
        </p>
        <Link to="/products" className="btn btn-primary" style={{ padding: '12px 30px', fontSize: '1rem' }}>
          Start Shopping <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '2rem', fontWeight: 800 }}>
            My Shopping Bag ({items.length} {items.length === 1 ? 'item' : 'items'})
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Products are verified and reserved for your checkout
          </p>
        </div>
        <button
          onClick={clearCart}
          style={{ background: 'none', color: '#b91c1c', fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Trash2 size={16} /> Empty Bag
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', alignItems: 'start' }}>
        {/* Cart Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-md)',
                padding: '20px',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-sm)',
                display: 'grid',
                gridTemplateColumns: '90px 1fr auto',
                gap: '20px',
                alignItems: 'center'
              }}
            >
              {/* Product Thumbnail */}
              <div style={{ width: '90px', height: '90px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', backgroundColor: '#fcf8f3' }}>
                <img src={item.imageUrl} alt={item.productName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>

              {/* Product Info */}
              <div>
                <Link to={`/products/${item.productId}`} style={{ textDecoration: 'none' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px', lineHeight: 1.3 }}>
                    {item.productName}
                  </h3>
                </Link>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                  Unit Price: <strong>₹{Number(item.productPrice).toLocaleString('en-IN')}</strong>
                </div>

                {/* Quantity Controls */}
                <div style={{ display: 'inline-flex', alignItems: 'center', border: '1.5px solid var(--border-color)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
                  <button
                    onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                    style={{ padding: '4px 12px', background: 'none', fontWeight: 700, fontSize: '1rem' }}
                  >
                    -
                  </button>
                  <span style={{ padding: '0 8px', fontWeight: 700, fontSize: '0.9rem', minWidth: '24px', textAlign: 'center' }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    style={{ padding: '4px 12px', background: 'none', fontWeight: 700, fontSize: '1rem' }}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Line Total & Remove */}
              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  ₹{Number(item.subtotal).toLocaleString('en-IN')}
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  style={{ background: 'none', color: '#9ca3af', cursor: 'pointer', padding: '4px' }}
                  title="Remove from cart"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}

          <Link to="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent)', marginTop: '8px' }}>
            <ArrowLeft size={16} /> Continue Baby Shopping
          </Link>
        </div>

        {/* Order Summary Box */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-lg)',
          padding: '28px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-md)',
          position: 'sticky',
          top: '120px'
        }}>
          <h2 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px' }}>
            Order Summary
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px', fontSize: '0.94rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Bag Subtotal</span>
              <span style={{ fontWeight: 700 }}>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>

            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2b7722', fontWeight: 700 }}>
                <span>FirstCry 10% Discount</span>
                <span>- ₹{discount.toLocaleString('en-IN')}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Estimated Delivery</span>
              <span>{deliveryCharge === 0 ? <strong style={{ color: '#2b7722' }}>FREE</strong> : `₹${deliveryCharge}`}</span>
            </div>

            {subtotal < 499 && (
              <div style={{ fontSize: '0.8rem', color: '#b45309', backgroundColor: '#fffbeb', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>
                💡 Add items worth ₹{(499 - subtotal).toLocaleString('en-IN')} more to unlock <strong>FREE Delivery</strong>!
              </div>
            )}

            <div style={{ borderTop: '1.5px dashed var(--border-color)', paddingTop: '16px', marginTop: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>Total Payable</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                ₹{finalAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <button
            onClick={handleProceedToCheckout}
            className="btn btn-secondary"
            style={{ width: '100%', padding: '14px', fontSize: '1.05rem', fontWeight: 800, marginBottom: '16px' }}
          >
            Proceed to Checkout <ArrowRight size={18} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <ShieldCheck size={16} color="#2b7722" /> 256-Bit SSL Secured Razorpay Checkout
          </div>
        </div>
      </div>
    </div>
  );
}
