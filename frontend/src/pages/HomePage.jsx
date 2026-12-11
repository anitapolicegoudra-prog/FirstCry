import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Sparkles, ArrowRight, Star, Mail, CheckCircle2, Flame, Award, Clock } from 'lucide-react';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [catRes, featRes, trendRes, bestRes, newRes, recRes, revRes] = await Promise.allSettled([
          productService.getCategories(),
          productService.getFeaturedProducts(),
          productService.getTrendingProducts(),
          productService.getBestSellers(),
          productService.getNewArrivals(),
          productService.getRecommendedProducts(),
          productService.getRecentReviews(),
        ]);

        if (catRes.status === 'fulfilled' && catRes.value?.success) setCategories(catRes.value.data || []);
        if (featRes.status === 'fulfilled' && featRes.value?.success) setFeaturedProducts(featRes.value.data || []);
        if (trendRes.status === 'fulfilled' && trendRes.value?.success) setTrendingProducts(trendRes.value.data || []);
        if (bestRes.status === 'fulfilled' && bestRes.value?.success) setBestSellers(bestRes.value.data || []);
        if (newRes.status === 'fulfilled' && newRes.value?.success) setNewArrivals(newRes.value.data || []);
        if (recRes.status === 'fulfilled' && recRes.value?.success) setRecommendedProducts(recRes.value.data || []);
        if (revRes.status === 'fulfilled' && revRes.value?.success) setRecentReviews(revRes.value.data || []);
      } catch (err) {
        console.error('Error loading home data', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterMsg(`Thank you! ${newsletterEmail} is subscribed to FirstCry parenting tips & exclusive offers.`);
    setNewsletterEmail('');
  };

  const renderProductSection = (title, badgeText, badgeClass, productsList, linkPath, Icon) => {
    if (!loading && productsList.length === 0) return null;
    return (
      <section style={{ padding: '36px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <span className={`badge ${badgeClass}`} style={{ marginBottom: '6px' }}>{badgeText}</span>
              <h2 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.9rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
                {Icon && <Icon size={22} style={{ color: 'var(--accent)' }} />} {title}
              </h2>
            </div>
            <Link to={linkPath} className="btn btn-outline" style={{ fontSize: '0.86rem' }}>
              View All <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text={`Loading ${title.toLowerCase()}...`} />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(255px, 1fr))', gap: '22px' }}>
              {productsList.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    );
  };

  return (
    <div>
      {/* Main Promotional Banner */}
      <section
        style={{
          background: 'linear-gradient(135deg, #FFF0D9 0%, #fdecef 55%, #edf7fc 100%)',
          padding: '50px 0 60px',
          borderBottom: '1px solid var(--border-color)',
          overflow: 'hidden',
        }}
      >
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', alignItems: 'center', gap: '40px' }}>
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'var(--secondary)',
                color: '#27485d',
                padding: '6px 14px',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.82rem',
                fontWeight: 700,
                marginBottom: '18px',
              }}
            >
              <Sparkles size={14} /> INDIA'S LOVED BABY & KIDS STORE
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-brand)',
                fontSize: '3rem',
                fontWeight: 800,
                lineHeight: 1.15,
                color: 'var(--text-main)',
                marginBottom: '18px',
                letterSpacing: '-0.5px',
              }}
            >
              Little Moments, <span style={{ color: 'var(--accent)' }}>Big Happiness!</span>
            </h1>

            <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', marginBottom: '28px', maxWidth: '520px', lineHeight: 1.6 }}>
              Discover 100% organic cotton baby clothing, educational Montessori toys, dermatologist-tested baby skincare, diapers, feeding gear, and cozy nursery essentials.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
              <Link to="/products" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: '1rem' }}>
                Shop All Products <ArrowRight size={18} />
              </Link>
              <Link to="/products?category=New Arrivals" className="btn btn-secondary" style={{ padding: '12px 24px', fontSize: '1rem' }}>
                New Arrivals
              </Link>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginTop: '34px', paddingTop: '22px', borderTop: '1px solid var(--border-color)' }}>
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>16+</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Baby Categories</div>
              </div>
              <div style={{ height: '30px', width: '1px', backgroundColor: 'var(--border-color)' }} />
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>100%</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Baby-Safe Certified</div>
              </div>
              <div style={{ height: '30px', width: '1px', backgroundColor: 'var(--border-color)' }} />
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>4.9★</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Parent Rating</div>
              </div>
            </div>
          </div>

          {/* Hero Baby Photograph */}
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: '450px',
                height: '450px',
                borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-lg)',
                border: '8px solid #FFFFFF',
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=900&q=80"
                alt="Adorable Smiling Newborn Baby"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: '20px',
                left: '10px',
                backgroundColor: '#FFFFFF',
                padding: '10px 18px',
                borderRadius: 'var(--radius-pill)',
                boxShadow: 'var(--shadow-md)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                border: '1px solid var(--border-color)',
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>🌿</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>100% Organic Cotton</span>
            </div>

            <div
              style={{
                position: 'absolute',
                top: '20px',
                right: '10px',
                backgroundColor: '#FFFFFF',
                padding: '10px 18px',
                borderRadius: 'var(--radius-pill)',
                boxShadow: 'var(--shadow-md)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                border: '1px solid var(--border-color)',
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>🧸</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent)' }}>Dermatologist Approved</span>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section style={{ padding: '54px 0 36px' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <span className="badge badge-pink" style={{ marginBottom: '8px' }}>16 CURATED CATEGORIES</span>
            <h2 style={{ fontFamily: 'var(--font-brand)', fontSize: '2.1rem', fontWeight: 800 }}>
              Shop by Category
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Everything your little one needs from newborn to big kid
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: '18px' }}>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 'var(--radius-md)',
                  padding: '18px 14px',
                  textAlign: 'center',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'all 0.25s ease',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div style={{ width: '82px', height: '82px', borderRadius: '50%', overflow: 'hidden', marginBottom: '12px', border: '3px solid var(--primary)' }}>
                  <img src={cat.imageUrl} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <h3 style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: '4px' }}>{cat.name}</h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 600 }}>Explore →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      {renderProductSection('Trending Products', 'TRENDING NOW', 'badge-pink', trendingProducts, '/products?sort=popular', Flame)}

      {/* Best Sellers */}
      {renderProductSection('Best Sellers', 'PARENTS FAVORITE', 'badge-mint', bestSellers, '/products?category=Best Sellers', Award)}

      {/* Special Offer Promotional Banner */}
      <section style={{ padding: '24px 0' }}>
        <div className="container">
          <div
            style={{
              background: 'linear-gradient(135deg, var(--primary) 0%, #FFF0D9 50%, var(--secondary) 100%)',
              borderRadius: 'var(--radius-lg)',
              padding: '38px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              alignItems: 'center',
              gap: '28px',
              border: '1px solid var(--border-color)',
            }}
          >
            <div>
              <span className="badge badge-pink" style={{ marginBottom: '10px' }}>SPECIAL OFFERS</span>
              <h3 style={{ fontFamily: 'var(--font-brand)', fontSize: '2rem', fontWeight: 800, marginBottom: '10px' }}>
                Flat 10% Extra OFF on Orders Over ₹1,000!
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem', marginBottom: '20px' }}>
                Plus free express delivery on orders ₹499 and above. Automatically applied in your shopping cart.
              </p>
              <Link to="/products" className="btn btn-accent" style={{ padding: '12px 26px', fontSize: '0.95rem' }}>
                Claim Offer Now <ArrowRight size={16} />
              </Link>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', padding: '22px 30px', display: 'inline-block', boxShadow: 'var(--shadow-md)' }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Automatic Code</div>
                <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '2px', margin: '6px 0' }}>FIRSTCRY10</div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>No coupon entry needed</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {renderProductSection('New Arrivals', 'JUST LANDED', 'badge-pink', newArrivals, '/products?category=New Arrivals', Clock)}

      {/* Featured Products */}
      {renderProductSection('Featured Products', 'HANDPICKED', 'badge-mint', featuredProducts, '/products', Sparkles)}

      {/* Recommended Products */}
      {renderProductSection('Recommended for You', 'SMART PICKS', 'badge-pink', recommendedProducts, '/products', Star)}

      {/* Customer Reviews */}
      {recentReviews.length > 0 && (
        <section style={{ padding: '44px 0', backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <span className="badge badge-mint" style={{ marginBottom: '8px' }}>TRUSTED BY PARENTS</span>
              <h2 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.95rem', fontWeight: 800 }}>
                Customer Reviews
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
              {recentReviews.slice(0, 4).map((rev, idx) => (
                <div
                  key={rev.id || idx}
                  style={{
                    backgroundColor: 'var(--bg-warm)',
                    borderRadius: 'var(--radius-md)',
                    padding: '20px',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#eab308', marginBottom: '8px' }}>
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Star key={i} size={15} fill="#eab308" />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.9rem', marginBottom: '12px', lineHeight: 1.5 }}>"{rev.comment}"</p>
                  <div style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--accent)' }}>
                    — {rev.userName || 'Happy Parent'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter Subscription */}
      <section style={{ padding: '50px 0 10px' }}>
        <div className="container">
          <div
            style={{
              backgroundColor: 'var(--secondary-light)',
              borderRadius: 'var(--radius-lg)',
              padding: '38px 28px',
              textAlign: 'center',
              border: '1px solid var(--secondary)',
            }}
          >
            <Mail size={30} style={{ color: 'var(--accent)', marginBottom: '10px' }} />
            <h2 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>
              Join the FirstCry Parenting Club
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '540px', margin: '0 auto 22px', fontSize: '0.94rem' }}>
              Subscribe for baby care guides, age-milestone checklists, and early access to seasonal babywear sales.
            </p>

            <form
              onSubmit={handleNewsletter}
              style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', maxWidth: '480px', margin: '0 auto' }}
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                style={{
                  flex: '1 1 240px',
                  padding: '12px 18px',
                  borderRadius: 'var(--radius-pill)',
                  border: '1.5px solid var(--border-color)',
                  backgroundColor: '#FFFFFF',
                }}
              />
              <button type="submit" className="btn btn-accent">
                Subscribe
              </button>
            </form>

            {newsletterMsg && (
              <div style={{ marginTop: '14px', color: '#166534', fontWeight: 700, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} /> {newsletterMsg}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
