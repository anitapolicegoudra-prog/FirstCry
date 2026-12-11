import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { Star, ShoppingBag, Check, Heart } from 'lucide-react';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [added, setAdded] = useState(false);

  const wishlisted = isInWishlist(product.id);
  const outOfStock = (product.stockQuantity ?? 1) <= 0;
  const lowStock = !outOfStock && product.stockQuantity <= 10;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    await addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product);
  };

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        transition: 'transform 0.25s, box-shadow 0.25s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
      }}
    >
      {/* Wishlist Button */}
      <button
        onClick={handleWishlist}
        style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          zIndex: 5,
          width: '34px',
          height: '34px',
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 2px 8px rgba(91,69,75,0.14)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: wishlisted ? '#e11d48' : 'var(--accent)',
        }}
        title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
      >
        <Heart size={16} fill={wishlisted ? '#e11d48' : 'none'} />
      </button>

      {/* Discount Badge */}
      {product.discountPercent > 0 && (
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          zIndex: 5,
          backgroundColor: 'var(--primary)',
          color: '#4b2b34',
          fontSize: '0.72rem',
          fontWeight: 800,
          padding: '4px 10px',
          borderRadius: 'var(--radius-pill)',
        }}>
          {product.discountPercent}% OFF
        </div>
      )}

      {/* Product Image */}
      <Link to={`/products/${product.id}`} style={{ display: 'block', backgroundColor: '#fff8ef', height: '220px', overflow: 'hidden' }}>
        <img
          src={product.imageUrl}
          alt={product.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
        />
      </Link>

      {/* Details */}
      <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', gap: '6px' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase' }}>
            {product.category}
          </span>
          {product.ageGroup && (
            <span className="badge badge-blue" style={{ fontSize: '0.68rem' }}>
              {product.ageGroup}
            </span>
          )}
        </div>

        <Link to={`/products/${product.id}`} style={{ textDecoration: 'none' }}>
          <h3 style={{
            fontSize: '0.96rem',
            fontWeight: 700,
            color: 'var(--text-main)',
            marginBottom: '8px',
            lineHeight: 1.4,
            height: '2.8em',
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}>
            {product.name}
          </h3>
        </Link>

        {/* Brand, Stock & Rating */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {product.brand || 'FirstCry'} •{' '}
            <strong style={{ color: outOfStock ? '#b91c1c' : lowStock ? '#b45309' : '#15803d' }}>
              {outOfStock ? 'Out of Stock' : lowStock ? `Only ${product.stockQuantity} left` : 'In Stock'}
            </strong>
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#FFF9E6', padding: '2px 7px', borderRadius: '6px' }}>
            <Star size={12} fill="#EAB308" color="#EAB308" />
            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#854D0E' }}>
              {product.rating ? Number(product.rating).toFixed(1) : '4.5'}
            </span>
          </div>
        </div>

        {/* Pricing & Add to Cart */}
        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid #f7ece1' }}>
          <div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
              ₹{Number(product.price).toLocaleString('en-IN')}
            </div>
            {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                ₹{Number(product.originalPrice).toLocaleString('en-IN')}
              </div>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={outOfStock}
            className={`btn ${added ? 'btn-secondary' : 'btn-primary'}`}
            style={{ padding: '8px 14px', fontSize: '0.84rem' }}
          >
            {outOfStock ? (
              'Unavailable'
            ) : added ? (
              <>
                <Check size={15} /> Added
              </>
            ) : (
              <>
                <ShoppingBag size={15} /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
