import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import {
  ShoppingBag,
  Heart,
  User,
  Search,
  LogOut,
  Shield,
  Package,
  Menu,
  X
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItems } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [userDropdown, setUserDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm('');
    } else {
      navigate('/products');
    }
  };

  const quickCategories = [
    { name: 'All Products', path: '/products' },
    { name: 'Baby Clothing', path: '/products?category=Baby Clothing' },
    { name: 'Boys Clothing', path: '/products?category=Boys Clothing' },
    { name: 'Girls Clothing', path: '/products?category=Girls Clothing' },
    { name: 'Baby Toys', path: '/products?category=Baby Toys' },
    { name: 'Educational Toys', path: '/products?category=Educational Toys' },
    { name: 'Diapers', path: '/products?category=Diapers' },
    { name: 'Baby Skincare', path: '/products?category=Baby Skincare' },
    { name: 'Feeding Products', path: '/products?category=Feeding Products' },
    { name: 'New Arrivals', path: '/products?category=New Arrivals' },
    { name: 'Best Sellers', path: '/products?category=Best Sellers' },
  ];

  return (
    <header style={{ backgroundColor: '#FFFFFF', borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 1000, boxShadow: 'var(--shadow-sm)' }}>
      {/* Top Announcement Bar */}
      <div style={{ backgroundColor: 'var(--primary)', padding: '7px 12px', textAlign: 'center', fontSize: '0.82rem', fontWeight: 700, color: '#4b2b34' }}>
        🍼 Free Express Delivery above ₹499 | Flat 10% Extra OFF over ₹1,000 with Code <span style={{ textDecoration: 'underline', color: 'var(--accent)' }}>FIRSTCRY10</span>
      </div>

      {/* Main Navbar */}
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 20px', gap: '16px', flexWrap: 'wrap' }}>
        {/* FirstCry Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.45rem',
            boxShadow: '0 3px 10px rgba(244, 166, 184, 0.45)',
            border: '2px solid #FFFFFF'
          }}>
            👶
          </div>
          <div>
            <span style={{ fontFamily: 'var(--font-brand)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '-0.5px' }}>First</span>
            <span style={{ fontFamily: 'var(--font-brand)', fontSize: '1.75rem', fontWeight: 800, color: 'var(--primary-dark)', letterSpacing: '-0.5px' }}>Cry</span>
            <span style={{ fontSize: '0.64rem', display: 'block', color: 'var(--text-muted)', marginTop: '-5px', fontWeight: 700, letterSpacing: '1px' }}>BABY & KIDS STORE</span>
          </div>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} style={{ flex: '1 1 280px', maxWidth: '520px', position: 'relative' }}>
          <input
            type="text"
            placeholder="Search rompers, diapers, educational toys, cribs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '11px 48px 11px 18px',
              borderRadius: 'var(--radius-pill)',
              border: '1.5px solid var(--border-color)',
              backgroundColor: 'var(--bg-warm)',
              fontSize: '0.92rem',
              color: 'var(--text-main)',
            }}
          />
          <button
            type="submit"
            aria-label="Search products"
            style={{
              position: 'absolute',
              right: '6px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '35px',
              height: '35px',
              borderRadius: '50%',
              backgroundColor: 'var(--accent)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Search size={16} />
          </button>
        </form>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {/* Wishlist Icon with Badge */}
          <Link to="/wishlist" title="My Wishlist" style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent)'
            }}>
              <Heart size={19} />
            </div>
            {wishlist.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                backgroundColor: 'var(--accent)',
                color: '#fff',
                fontSize: '0.7rem',
                fontWeight: 800,
                width: '19px',
                height: '19px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Cart Icon with Badge */}
          <Link to="/cart" title="Shopping Cart" style={{ display: 'flex', alignItems: 'center', position: 'relative', textDecoration: 'none' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'var(--secondary-light)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#27485d'
            }}>
              <ShoppingBag size={19} />
            </div>
            {totalItems > 0 && (
              <span style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                backgroundColor: 'var(--primary-dark)',
                color: '#fff',
                fontSize: '0.7rem',
                fontWeight: 800,
                width: '19px',
                height: '19px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {totalItems}
              </span>
            )}
          </Link>

          {/* Account Menu */}
          <div style={{ position: 'relative' }}>
            {isAuthenticated ? (
              <div>
                <button
                  onClick={() => setUserDropdown(!userDropdown)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: 'var(--bg-warm)',
                    border: '1.5px solid var(--border-color)',
                    color: 'var(--text-main)',
                    fontWeight: 700,
                    fontSize: '0.88rem'
                  }}
                >
                  <User size={16} style={{ color: 'var(--accent)' }} />
                  <span>{user?.fullName?.split(' ')[0] || 'My Account'}</span>
                </button>

                {userDropdown && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '48px',
                      width: '225px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: 'var(--shadow-lg)',
                      border: '1px solid var(--border-color)',
                      padding: '8px 0',
                      zIndex: 1100
                    }}
                    onClick={() => setUserDropdown(false)}
                  >
                    <div style={{ padding: '10px 16px', borderBottom: '1px solid #f5ebe2' }}>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{user?.fullName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user?.email}</div>
                    </div>

                    <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', fontWeight: 600 }}>
                      <User size={16} /> My Account & Profile
                    </Link>

                    <Link to="/orders" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', fontWeight: 600 }}>
                      <Package size={16} /> Order History
                    </Link>

                    <Link to="/wishlist" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', fontWeight: 600 }}>
                      <Heart size={16} /> Wishlist ({wishlist.length})
                    </Link>

                    {isAdmin && (
                      <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', fontSize: '0.88rem', color: 'var(--accent)', backgroundColor: 'var(--primary-light)', fontWeight: 700 }}>
                        <Shield size={16} /> Admin Dashboard
                      </Link>
                    )}

                    <div style={{ borderTop: '1px solid #f5ebe2', marginTop: '6px' }}>
                      <button
                        onClick={() => { logout(); navigate('/'); }}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '10px 16px', fontSize: '0.88rem', color: '#b91c1c', background: 'none', textAlign: 'left', fontWeight: 700 }}
                      >
                        <LogOut size={16} /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <Link to="/login" className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.86rem' }}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.86rem' }}>
                  Register
                </Link>
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle categories"
            style={{ background: 'var(--bg-warm)', padding: '8px', borderRadius: '8px', display: 'none' }}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Category Pills Navigation */}
      <div style={{ backgroundColor: 'var(--bg-warm)', borderTop: '1px solid var(--border-color)', padding: '8px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '10px', overflowX: 'auto', whiteSpace: 'nowrap' }}>
          {quickCategories.map((c, i) => (
            <Link
              key={i}
              to={c.path}
              style={{
                fontSize: '0.83rem',
                fontWeight: 700,
                color: 'var(--text-main)',
                padding: '6px 13px',
                borderRadius: 'var(--radius-pill)',
                transition: 'all 0.2s',
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--border-color)'
              }}
            >
              {c.name}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              style={{
                fontSize: '0.83rem',
                fontWeight: 800,
                color: '#FFFFFF',
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--accent)',
                marginLeft: 'auto'
              }}
            >
              ⚡ Admin Panel
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
