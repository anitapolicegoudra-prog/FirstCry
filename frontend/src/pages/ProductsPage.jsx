import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../services/productService';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Filter, SlidersHorizontal, RefreshCw } from 'lucide-react';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const initialCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [ageGroup, setAgeGroup] = useState('');
  const [maxPrice, setMaxPrice] = useState(15000);
  const [sort, setSort] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category && category !== 'All') params.category = category;
      if (ageGroup && ageGroup !== 'All') params.ageGroup = ageGroup;
      if (maxPrice) params.maxPrice = maxPrice;
      if (sort) params.sort = sort;

      const res = await productService.getProducts(params);
      if (res.success) {
        setProducts(res.data || []);
      }
    } catch (err) {
      console.error("Error fetching products", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const cat = searchParams.get('category') || '';
    const q = searchParams.get('search') || '';
    setCategory(cat);
    setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [category, search, ageGroup, maxPrice, sort]);

  const categories = ['All', 'Baby Clothing', 'Toys', 'Baby Care', 'Footwear', 'Nursery'];
  const ageGroups = ['All', '0-6M', '6-12M', '1-2Y', '2-4Y', 'All Ages'];

  const resetFilters = () => {
    setCategory('');
    setSearch('');
    setAgeGroup('');
    setMaxPrice(15000);
    setSort('');
    setSearchParams({});
  };

  return (
    <div className="container" style={{ padding: '36px 20px' }}>
      {/* Header Banner */}
      <div style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-md)',
        padding: '24px 30px',
        marginBottom: '28px',
        border: '1px solid var(--border-color)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px'
      }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '4px' }}>
            {category ? `${category}` : search ? `Search: "${search}"` : 'All Baby & Kids Products'}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Showing {products.length} verified products tested for baby safety
          </p>
        </div>

        {/* Sort Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <SlidersHorizontal size={18} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Sort By:</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              border: '1.5px solid var(--border-color)',
              backgroundColor: 'var(--bg-warm)',
              fontSize: '0.88rem',
              fontWeight: 600,
              color: 'var(--text-main)',
            }}
          >
            <option value="">Featured / Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '28px', alignItems: 'start' }}>
        {/* Filters Sidebar */}
        <aside style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-md)',
          padding: '24px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-sm)',
          position: 'sticky',
          top: '120px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid #f0e8e0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '1rem' }}>
              <Filter size={18} style={{ color: 'var(--accent)' }} /> Filters
            </div>
            <button
              onClick={resetFilters}
              style={{ background: 'none', color: 'var(--accent)', fontSize: '0.82rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <RefreshCw size={12} /> Reset
            </button>
          </div>

          {/* Category Filter */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '10px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Category
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat === 'All' ? '' : cat)}
                  style={{
                    textAlign: 'left',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    backgroundColor: (category === cat || (!category && cat === 'All')) ? 'var(--primary-light)' : 'transparent',
                    color: (category === cat || (!category && cat === 'All')) ? '#2F4229' : 'var(--text-main)',
                    border: 'none',
                    transition: 'background-color 0.2s',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Age Group Filter */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, marginBottom: '10px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Age Group
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {ageGroups.map((age) => (
                <button
                  key={age}
                  onClick={() => setAgeGroup(age === 'All' ? '' : age)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    border: '1px solid var(--border-color)',
                    backgroundColor: (ageGroup === age || (!ageGroup && age === 'All')) ? 'var(--secondary)' : '#FFFFFF',
                    color: (ageGroup === age || (!ageGroup && age === 'All')) ? '#612c44' : 'var(--text-main)',
                  }}
                >
                  {age}
                </button>
              ))}
            </div>
          </div>

          {/* Max Price Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>Max Price</label>
              <span style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)' }}>₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="300"
              max="15000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
          </div>
        </aside>

        {/* Product Grid */}
        <main>
          {loading ? (
            <LoadingSpinner text="Searching and sorting catalog..." />
          ) : products.length === 0 ? (
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-md)',
              padding: '60px 20px',
              textAlign: 'center',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🔍</div>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' }}>No Baby Products Found</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Try relaxing your search terms or clearing price and category filters.</p>
              <button onClick={resetFilters} className="btn btn-primary">Reset All Filters</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '22px' }}>
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
