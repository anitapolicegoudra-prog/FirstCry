import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';

export default function WishlistPage() {
  const { wishlist, loading, removeFromWishlist, moveToCart } = useWishlist();
  const [feedback, setFeedback] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const handleMoveToCart = async (item) => {
    setBusyId(item.productId);
    try {
      await moveToCart(item.productId);
      setFeedback({ type: 'success', message: `${item.productName} moved to your shopping cart!` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Could not move item to cart.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (item) => {
    setBusyId(item.productId);
    try {
      await removeFromWishlist(item.productId);
      setFeedback({ type: 'success', message: `${item.productName} removed from wishlist.` });
    } catch {
      setFeedback({ type: 'error', message: 'Failed to remove item from wishlist.' });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading your saved favourites..." />;
  }

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '1100px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
        <div>
          <span className="badge badge-pink" style={{ marginBottom: '6px' }}>SAVED FOR BABY</span>
          <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '2rem', fontWeight: 800 }}>
            My Wishlist ({wishlist.length})
          </h1>
        </div>
        <Link to="/products" className="btn btn-outline">
          Continue Shopping <ArrowRight size={16} />
        </Link>
      </div>

      {feedback && (
        <AlertMessage
          type={feedback.type}
          message={feedback.message}
          onClose={() => setFeedback(null)}
        />
      )}

      {wishlist.length === 0 ? (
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
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-light)',
              margin: '0 auto 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent)',
            }}
          >
            <Heart size={32} />
          </div>
          <h2 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px' }}>
            Your Wishlist is Empty
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            Tap the heart icon on any baby product to save it here for later.
          </p>
          <Link to="/products" className="btn btn-primary">
            Explore Baby Products <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '22px' }}>
          {wishlist.map((item) => (
            <div
              key={item.id || item.productId}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Link to={`/products/${item.productId}`} style={{ display: 'block', height: '200px', overflow: 'hidden', backgroundColor: '#faf6f2' }}>
                <img
                  src={item.imageUrl || 'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=600&q=80'}
                  alt={item.productName}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Link>

              <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)' }}>
                    {item.category || 'Baby Store'}
                  </span>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-pill)',
                      backgroundColor: '#e6f7ed',
                      color: '#166534',
                    }}
                  >
                    In Stock
                  </span>
                </div>

                <Link to={`/products/${item.productId}`} style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-main)' }}>
                  {item.productName}
                </Link>

                {item.brand && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Brand: {item.brand}</div>
                )}

                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--accent)', marginTop: 'auto', paddingTop: '6px' }}>
                  ₹{Number(item.productPrice || 0).toLocaleString('en-IN')}
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button
                    onClick={() => handleMoveToCart(item)}
                    disabled={busyId === item.productId}
                    className="btn btn-primary"
                    style={{ flex: 1, padding: '9px 12px', fontSize: '0.84rem' }}
                  >
                    <ShoppingCart size={15} /> Move to Cart
                  </button>
                  <button
                    onClick={() => handleRemove(item)}
                    disabled={busyId === item.productId}
                    className="btn btn-outline"
                    title="Remove from wishlist"
                    style={{ padding: '9px 12px', color: '#b91c1c', borderColor: '#f3d1d1' }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
