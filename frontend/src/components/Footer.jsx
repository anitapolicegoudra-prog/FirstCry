import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RotateCcw, HeartHandshake } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border-color)', marginTop: '60px' }}>
      {/* Trust Highlights Section */}
      <div style={{ backgroundColor: 'var(--secondary-light)', padding: '34px 0', borderBottom: '1px solid var(--border-color)' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4b2b34' }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>100% Baby-Safe Quality</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Certified non-toxic & organic</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#27485d' }}>
              <Truck size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>Free Express Delivery</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>On all orders ₹499 and above</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--bg-warm)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', border: '1px solid var(--border-color)' }}>
              <RotateCcw size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>Easy 14-Day Returns</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Hassle-free doorstep pickup</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
              <HeartHandshake size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>Secure Payments</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>PhonePe, Razorpay & COD</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="container" style={{ padding: '48px 20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '32px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span style={{ fontSize: '1.5rem' }}>👶</span>
            <span style={{ fontFamily: 'var(--font-brand)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent)' }}>
              First<span style={{ color: 'var(--primary-dark)' }}>Cry</span>
            </span>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '14px' }}>
            Little Moments, Big Happiness! Your trusted baby & kids store for clothing, footwear, educational toys, skincare, diapers, feeding, and nursery essentials.
          </p>
          <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700 }}>
            💬 Need help? Click the AI Assistant at bottom-right!
          </div>
        </div>

        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '14px', color: 'var(--accent)' }}>Top Categories</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            <li><Link to="/products?category=Baby Clothing">Baby Clothing</Link></li>
            <li><Link to="/products?category=Boys Clothing">Boys Clothing</Link></li>
            <li><Link to="/products?category=Girls Clothing">Girls Clothing</Link></li>
            <li><Link to="/products?category=Educational Toys">Educational Toys</Link></li>
            <li><Link to="/products?category=Diapers">Diapers & Baby Care</Link></li>
            <li><Link to="/products?category=Nursery Products">Nursery Products</Link></li>
          </ul>
        </div>

        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '14px', color: 'var(--accent)' }}>Customer Account</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            <li><Link to="/profile">My Profile & Address</Link></li>
            <li><Link to="/orders">Track & Manage Orders</Link></li>
            <li><Link to="/wishlist">My Wishlist</Link></li>
            <li><Link to="/cart">Shopping Bag</Link></li>
            <li><Link to="/forgot-password">Reset Password</Link></li>
          </ul>
        </div>

        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '14px', color: 'var(--accent)' }}>Store Policies & Tech</h4>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '7px' }}>
            <div>🔹 Free Shipping ≥ ₹499</div>
            <div>🔹 10% OFF ≥ ₹1,000 (FIRSTCRY10)</div>
            <div>🔹 14-Day Easy Returns</div>
            <div>🔹 Gateway: 8080 • Auth: 8081</div>
            <div>🔹 Product/AI: 8082 • Cart: 8083</div>
            <div>🔹 Payment (PhonePe/RZP/COD): 8084</div>
          </div>
        </div>
      </div>

      <div style={{ borderTop: '1px solid var(--border-color)', padding: '18px 20px', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)', backgroundColor: 'var(--bg-warm)' }}>
        © {new Date().getFullYear()} FirstCry • Baby & Kids E-Commerce Microservices Platform
      </div>
    </footer>
  );
}
