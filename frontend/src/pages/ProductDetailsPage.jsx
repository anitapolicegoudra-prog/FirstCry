import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productService } from '../services/productService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';
import { Star, ShoppingBag, Check, ShieldCheck, Truck, RotateCcw, Heart, User } from 'lucide-react';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  // Review Form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewName, setReviewName] = useState(user?.fullName || '');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      try {
        const [prodRes, revRes] = await Promise.all([
          productService.getProductById(id),
          productService.getReviews(id)
        ]);
        if (prodRes.success) setProduct(prodRes.data);
        if (revRes.success) setReviews(revRes.data || []);
      } catch (err) {
        console.error("Error loading product details", err);
      } finally {
        setLoading(false);
      }
    };

    loadDetails();
  }, [id]);

  useEffect(() => {
    if (user && !reviewName) {
      setReviewName(user.fullName || '');
    }
  }, [user]);

  const handleAddToCart = async () => {
    if (!product) return;
    await addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await productService.addReview(id, {
        productId: Number(id),
        userId: user?.id || null,
        userName: reviewName.trim() || 'Parent Reviewer',
        rating: reviewRating,
        comment: reviewComment.trim()
      });
      if (res.success) {
        setReviewSuccess('Thank you! Your baby product review was published.');
        setReviewComment('');
        // Reload reviews
        const updated = await productService.getReviews(id);
        if (updated.success) setReviews(updated.data || []);
      }
    } catch (err) {
      console.error("Error submitting review", err);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading product specifications..." />;
  if (!product) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>Product Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>This item may have been moved or removed from our catalog.</p>
        <Link to="/products" className="btn btn-primary">Browse All Products</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
        <Link to="/">Home</Link> / <Link to="/products">Products</Link> / <Link to={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link> / <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{product.name}</span>
      </div>

      {/* Main Product Showcase Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '40px',
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-lg)',
        padding: '36px',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-sm)',
        marginBottom: '40px'
      }}>
        {/* Product Image */}
        <div style={{
          backgroundColor: '#faf4ee',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '420px',
          border: '1px solid var(--border-color)',
          position: 'relative'
        }}>
          <img
            src={product.imageUrl}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
          {product.discountPercent > 0 && (
            <div style={{
              position: 'absolute',
              top: '16px',
              left: '16px',
              backgroundColor: 'var(--secondary)',
              color: '#612c44',
              fontSize: '0.85rem',
              fontWeight: 800,
              padding: '6px 12px',
              borderRadius: 'var(--radius-pill)',
            }}>
              {product.discountPercent}% DISCOUNT
            </div>
          )}
        </div>

        {/* Product Details & Actions */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span className="badge badge-mint">{product.category}</span>
            {product.ageGroup && <span className="badge badge-pink">Age: {product.ageGroup}</span>}
          </div>

          <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '10px', lineHeight: 1.3 }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#FFF9E6', padding: '4px 10px', borderRadius: 'var(--radius-pill)' }}>
              <Star size={16} fill="#EAB308" color="#EAB308" />
              <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#854D0E' }}>{product.rating ? product.rating.toFixed(1) : '4.5'}</span>
            </div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              ({reviews.length} parent reviews)
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>• Brand: <strong>{product.brand || 'FirstCry'}</strong></span>
          </div>

          {/* Pricing Box */}
          <div style={{
            backgroundColor: 'var(--bg-warm)',
            padding: '16px 20px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
              <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)' }}>
                ₹{Number(product.price).toLocaleString('en-IN')}
              </span>
              {product.originalPrice && (
                <span style={{ fontSize: '1.1rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                  ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                </span>
              )}
              {product.discountPercent > 0 && (
                <span style={{ color: '#2b7722', fontWeight: 700, fontSize: '0.92rem' }}>
                  Save ₹{(Number(product.originalPrice) - Number(product.price)).toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Inclusive of all taxes. Free express shipping on this order.
            </div>
          </div>

          {/* Description */}
          <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '24px' }}>
            {product.description}
          </p>

          {/* Quantity Selector & Add to Cart */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border-color)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                style={{ padding: '10px 16px', backgroundColor: 'transparent', fontWeight: 700, fontSize: '1.1rem' }}
              >
                -
              </button>
              <span style={{ padding: '0 12px', fontWeight: 700, fontSize: '1rem', minWidth: '32px', textAlign: 'center' }}>
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                style={{ padding: '10px 16px', backgroundColor: 'transparent', fontWeight: 700, fontSize: '1.1rem' }}
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              className={`btn ${added ? 'btn-secondary' : 'btn-primary'}`}
              style={{ padding: '12px 32px', fontSize: '1rem', flex: 1 }}
            >
              {added ? (
                <>
                  <Check size={20} /> Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingBag size={20} /> Add to Shopping Cart
                </>
              )}
            </button>
          </div>

          {/* Value Badges */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', paddingTop: '20px', borderTop: '1px solid #f0e8e0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={18} color="#2b7722" /> 100% Genuine
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Truck size={18} color="var(--accent)" /> Fast Dispatch
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RotateCcw size={18} color="var(--secondary-dark)" /> 14-Day Returns
            </div>
          </div>
        </div>
      </div>

      {/* Reviews & Ratings Section */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-lg)',
        padding: '36px',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <h2 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.6rem', fontWeight: 800, marginBottom: '24px' }}>
          Parent Ratings & Reviews ({reviews.length})
        </h2>

        {reviewSuccess && <AlertMessage type="success" message={reviewSuccess} onClose={() => setReviewSuccess('')} />}

        {/* Submit Review Form */}
        <div style={{
          backgroundColor: 'var(--bg-warm)',
          borderRadius: 'var(--radius-md)',
          padding: '24px',
          border: '1px solid var(--border-color)',
          marginBottom: '32px'
        }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px' }}>Leave a Verified Review</h3>
          <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '4px' }}>Your Name</label>
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="Parent Name"
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: '#FFFFFF',
                    fontSize: '0.88rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '4px' }}>Star Rating</label>
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: '#FFFFFF',
                    fontSize: '0.88rem',
                    fontWeight: 600
                  }}
                >
                  <option value={5}>⭐⭐⭐⭐⭐ (5 Stars - Excellent)</option>
                  <option value={4}>⭐⭐⭐⭐ (4 Stars - Good)</option>
                  <option value={3}>⭐⭐⭐ (3 Stars - Average)</option>
                  <option value={2}>⭐⭐ (2 Stars - Below Average)</option>
                  <option value={1}>⭐ (1 Star - Poor)</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '4px' }}>Review Comment</label>
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience regarding material quality, sizing, or baby comfort..."
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: '#FFFFFF',
                  fontSize: '0.88rem'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="btn btn-secondary"
              style={{ alignSelf: 'flex-start', padding: '9px 20px', fontSize: '0.88rem' }}
            >
              {submittingReview ? 'Submitting...' : 'Post Baby Review'}
            </button>
          </form>
        </div>

        {/* Existing Reviews List */}
        {reviews.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)' }}>
            No reviews yet. Be the first parent to review this baby item!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {reviews.map((rev) => (
              <div
                key={rev.id}
                style={{
                  padding: '18px 20px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: '#FFFFFF'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>
                      <User size={16} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{rev.userName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Verified FirstCry Parent</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '2px' }}>
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < rev.rating ? "#EAB308" : "none"}
                        color={i < rev.rating ? "#EAB308" : "#d1d5db"}
                      />
                    ))}
                  </div>
                </div>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
