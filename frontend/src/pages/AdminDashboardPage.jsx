import React, { useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import { productService } from '../services/productService';
import { paymentService } from '../services/paymentService';
import { authService } from '../services/authService';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertMessage from '../components/AlertMessage';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  CreditCard,
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
} from 'lucide-react';

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  price: '',
  originalPrice: '',
  discountPercent: 0,
  category: 'Baby Clothing',
  brand: '',
  ageGroup: '0-6M',
  imageUrl: '',
  stockQuantity: 25,
  featured: false,
  trending: false,
  bestSeller: false,
  newArrival: true,
};

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);

  const [newCategory, setNewCategory] = useState({ name: '', slug: '', description: '', imageUrl: '' });

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const [ovRes, prodRes, catRes, ordRes, usrRes, txRes] = await Promise.allSettled([
        adminService.getOverview(),
        productService.getProducts(),
        productService.getCategories(),
        paymentService.getAllOrders(),
        authService.getAllUsers(),
        paymentService.getAllTransactions(),
      ]);

      if (ovRes.status === 'fulfilled' && ovRes.value?.success) setOverview(ovRes.value);
      if (prodRes.status === 'fulfilled' && prodRes.value?.success) setProducts(prodRes.value.data || []);
      if (catRes.status === 'fulfilled' && catRes.value?.success) setCategories(catRes.value.data || []);
      if (ordRes.status === 'fulfilled' && ordRes.value?.success) setOrders(ordRes.value.data || []);
      if (usrRes.status === 'fulfilled' && usrRes.value?.success) setUsers(usrRes.value.data || []);
      if (txRes.status === 'fulfilled' && txRes.value?.success) setTransactions(txRes.value.data || []);
    } catch (err) {
      setFeedback({ type: 'error', message: 'Failed to load admin dashboard data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAdminData();
  }, []);

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setFeedback(null);
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : Number(productForm.price),
      discountPercent: Number(productForm.discountPercent || 0),
      stockQuantity: Number(productForm.stockQuantity || 0),
    };

    try {
      if (editingProductId) {
        const res = await productService.updateProduct(editingProductId, payload);
        if (res.success) {
          setFeedback({ type: 'success', message: 'Product updated successfully!' });
        }
      } else {
        const res = await productService.addProduct(payload);
        if (res.success) {
          setFeedback({ type: 'success', message: 'New product added successfully!' });
        }
      }
      setShowProductForm(false);
      setEditingProductId(null);
      setProductForm(EMPTY_PRODUCT);
      await loadAllAdminData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Failed to save product.' });
    }
  };

  const handleEditProduct = (p) => {
    setEditingProductId(p.id);
    setProductForm({
      name: p.name || '',
      description: p.description || '',
      price: p.price || '',
      originalPrice: p.originalPrice || '',
      discountPercent: p.discountPercent || 0,
      category: p.category || 'Baby Clothing',
      brand: p.brand || '',
      ageGroup: p.ageGroup || '0-6M',
      imageUrl: p.imageUrl || '',
      stockQuantity: p.stockQuantity ?? 0,
      featured: Boolean(p.featured),
      trending: Boolean(p.trending),
      bestSeller: Boolean(p.bestSeller),
      newArrival: Boolean(p.newArrival),
    });
    setShowProductForm(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productService.deleteProduct(id);
      setFeedback({ type: 'success', message: 'Product deleted.' });
      await loadAllAdminData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Delete failed.' });
    }
  };

  const handleStockChange = async (id, stockQuantity) => {
    try {
      await productService.updateStock(id, Number(stockQuantity));
      setFeedback({ type: 'success', message: 'Stock updated.' });
      await loadAllAdminData();
    } catch {
      setFeedback({ type: 'error', message: 'Stock update failed.' });
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      const slug = newCategory.slug || newCategory.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await productService.createCategory({ ...newCategory, slug });
      setNewCategory({ name: '', slug: '', description: '', imageUrl: '' });
      setFeedback({ type: 'success', message: 'Category created!' });
      await loadAllAdminData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Could not create category.' });
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await productService.deleteCategory(id);
      setFeedback({ type: 'success', message: 'Category deleted.' });
      await loadAllAdminData();
    } catch {
      setFeedback({ type: 'error', message: 'Could not delete category.' });
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await paymentService.updateOrderStatus(orderId, status);
      setFeedback({ type: 'success', message: `Order status updated to ${status}.` });
      await loadAllAdminData();
    } catch {
      setFeedback({ type: 'error', message: 'Failed to update order status.' });
    }
  };

  const handleUserRole = async (userId, role) => {
    try {
      await authService.updateUserRole(userId, role);
      setFeedback({ type: 'success', message: 'User role updated.' });
      await loadAllAdminData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Role update failed.' });
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Remove this user account?')) return;
    try {
      await authService.deleteUser(userId);
      setFeedback({ type: 'success', message: 'User removed.' });
      await loadAllAdminData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.response?.data?.message || 'Could not delete user.' });
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading FirstCry Admin Dashboard..." />;
  }

  const userStats = overview?.userStats || { totalUsers: users.length };
  const productStats = overview?.productStats || { totalProducts: products.length, totalCategories: categories.length };
  const orderStats = overview?.orderStats || { totalOrders: orders.length, totalRevenue: 0 };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: `Products (${products.length})`, icon: Package },
    { id: 'categories', label: `Categories (${categories.length})`, icon: FolderTree },
    { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: 'users', label: `Users (${users.length})`, icon: Users },
    { id: 'payments', label: `Payments (${transactions.length})`, icon: CreditCard },
  ];

  return (
    <div className="container" style={{ padding: '36px 20px' }}>
      <div style={{ marginBottom: '24px' }}>
        <span className="badge badge-pink" style={{ marginBottom: '6px' }}>ADMIN CONTROL PANEL</span>
        <h1 style={{ fontFamily: 'var(--font-brand)', fontSize: '2rem', fontWeight: 800 }}>
          FirstCry Admin Dashboard
        </h1>
      </div>

      {feedback && <AlertMessage type={feedback.type} message={feedback.message} onClose={() => setFeedback(null)} />}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '24px' }}>
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={active ? 'btn btn-accent' : 'btn btn-outline'}
              style={{ padding: '9px 16px', fontSize: '0.86rem' }}
            >
              <Icon size={16} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '28px' }}>
            <div style={{ backgroundColor: '#FFFFFF', padding: '22px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL USERS</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent)', marginTop: '6px' }}>{userStats.totalUsers ?? users.length}</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', padding: '22px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL PRODUCTS</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary-dark)', marginTop: '6px' }}>{productStats.totalProducts ?? products.length}</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', padding: '22px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL ORDERS</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#27485d', marginTop: '6px' }}>{orderStats.totalOrders ?? orders.length}</div>
            </div>
            <div style={{ backgroundColor: '#FFFFFF', padding: '22px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>TOTAL REVENUE</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#166534', marginTop: '6px' }}>
                ₹{Number(orderStats.totalRevenue || 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Manage Products & Inventory</h2>
            <button
              onClick={() => {
                setEditingProductId(null);
                setProductForm(EMPTY_PRODUCT);
                setShowProductForm(!showProductForm);
              }}
              className="btn btn-primary"
            >
              {showProductForm ? <X size={16} /> : <Plus size={16} />} {showProductForm ? 'Close Form' : 'Add Product'}
            </button>
          </div>

          {showProductForm && (
            <form
              onSubmit={handleSaveProduct}
              style={{
                backgroundColor: '#FFFFFF',
                padding: '24px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                marginBottom: '24px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '14px',
              }}
            >
              <input required placeholder="Product Name" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} />
              <input required type="number" placeholder="Price (₹)" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} />
              <input type="number" placeholder="Original Price (₹)" value={productForm.originalPrice} onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} />
              <select value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }}>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              <input placeholder="Brand (e.g. Babyhug)" value={productForm.brand} onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} />
              <input placeholder="Age Group (e.g. 0-6M)" value={productForm.ageGroup} onChange={(e) => setProductForm({ ...productForm, ageGroup: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} />
              <input type="number" placeholder="Stock Quantity" value={productForm.stockQuantity} onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} />
              <input placeholder="Image URL" value={productForm.imageUrl} onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })} style={{ padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} />
              <textarea required placeholder="Product Description" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} style={{ gridColumn: '1 / -1', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} rows={2} />
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '18px', flexWrap: 'wrap', alignItems: 'center' }}>
                <label><input type="checkbox" checked={productForm.featured} onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })} /> Featured</label>
                <label><input type="checkbox" checked={productForm.trending} onChange={(e) => setProductForm({ ...productForm, trending: e.target.checked })} /> Trending</label>
                <label><input type="checkbox" checked={productForm.bestSeller} onChange={(e) => setProductForm({ ...productForm, bestSeller: e.target.checked })} /> Best Seller</label>
                <label><input type="checkbox" checked={productForm.newArrival} onChange={(e) => setProductForm({ ...productForm, newArrival: e.target.checked })} /> New Arrival</label>
                <button type="submit" className="btn btn-accent" style={{ marginLeft: 'auto' }}>
                  <Save size={16} /> {editingProductId ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          )}

          <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-warm)', textAlign: 'left' }}>
                  <th style={{ padding: '12px' }}>Product</th>
                  <th style={{ padding: '12px' }}>Category</th>
                  <th style={{ padding: '12px' }}>Price</th>
                  <th style={{ padding: '12px' }}>Stock</th>
                  <th style={{ padding: '12px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ borderTop: '1px solid #f0e6dd' }}>
                    <td style={{ padding: '12px', fontWeight: 700 }}>{p.name}</td>
                    <td style={{ padding: '12px' }}>{p.category}</td>
                    <td style={{ padding: '12px', fontWeight: 700 }}>₹{Number(p.price).toLocaleString('en-IN')}</td>
                    <td style={{ padding: '12px' }}>
                      <input
                        type="number"
                        defaultValue={p.stockQuantity}
                        onBlur={(e) => {
                          if (Number(e.target.value) !== p.stockQuantity) handleStockChange(p.id, e.target.value);
                        }}
                        style={{ width: '70px', padding: '5px 8px', borderRadius: '6px', border: '1px solid var(--border-color)' }}
                      />
                    </td>
                    <td style={{ padding: '12px', display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleEditProduct(p)} className="btn btn-outline" style={{ padding: '6px 10px', fontSize: '0.78rem' }}>
                        <Edit2 size={14} /> Edit
                      </button>
                      <button onClick={() => handleDeleteProduct(p.id)} className="btn btn-outline" style={{ padding: '6px 10px', fontSize: '0.78rem', color: '#b91c1c' }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {activeTab === 'categories' && (
        <div>
          <form onSubmit={handleCreateCategory} style={{ backgroundColor: '#FFFFFF', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input required placeholder="Category Name" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} style={{ flex: '1 1 200px', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} />
            <input placeholder="Description" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} style={{ flex: '2 1 260px', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} />
            <input placeholder="Image URL" value={newCategory.imageUrl} onChange={(e) => setNewCategory({ ...newCategory, imageUrl: e.target.value })} style={{ flex: '1 1 200px', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)' }} />
            <button type="submit" className="btn btn-primary"><Plus size={16} /> Add Category</button>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
            {categories.map((c) => (
              <div key={c.id} style={{ backgroundColor: '#FFFFFF', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                <div>
                  <div style={{ fontWeight: 800 }}>{c.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.slug}</div>
                </div>
                <button onClick={() => handleDeleteCategory(c.id)} className="btn btn-outline" style={{ padding: '6px 10px', color: '#b91c1c' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-warm)', textAlign: 'left' }}>
                <th style={{ padding: '12px' }}>Order #</th>
                <th style={{ padding: '12px' }}>Customer</th>
                <th style={{ padding: '12px' }}>Amount</th>
                <th style={{ padding: '12px' }}>Payment</th>
                <th style={{ padding: '12px' }}>Order Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} style={{ borderTop: '1px solid #f0e6dd' }}>
                  <td style={{ padding: '12px', fontWeight: 800 }}>{o.orderNumber}</td>
                  <td style={{ padding: '12px' }}>{o.customerName} ({o.customerEmail})</td>
                  <td style={{ padding: '12px', fontWeight: 700 }}>₹{Number(o.finalAmount || 0).toLocaleString('en-IN')}</td>
                  <td style={{ padding: '12px' }}>{o.paymentMethod} • {o.paymentStatus}</td>
                  <td style={{ padding: '12px' }}>
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                      style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)', fontWeight: 700 }}
                    >
                      <option value="PLACED">PLACED</option>
                      <option value="PROCESSING">PROCESSING</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-warm)', textAlign: 'left' }}>
                <th style={{ padding: '12px' }}>Name</th>
                <th style={{ padding: '12px' }}>Email</th>
                <th style={{ padding: '12px' }}>Phone</th>
                <th style={{ padding: '12px' }}>Role</th>
                <th style={{ padding: '12px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderTop: '1px solid #f0e6dd' }}>
                  <td style={{ padding: '12px', fontWeight: 700 }}>{u.fullName}</td>
                  <td style={{ padding: '12px' }}>{u.email}</td>
                  <td style={{ padding: '12px' }}>{u.phone || '—'}</td>
                  <td style={{ padding: '12px' }}>
                    <select
                      value={u.role}
                      onChange={(e) => handleUserRole(u.id, e.target.value)}
                      style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-warm)', fontWeight: 700 }}
                    >
                      <option value="ROLE_CUSTOMER">ROLE_CUSTOMER</option>
                      <option value="ROLE_ADMIN">ROLE_ADMIN</option>
                    </select>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button onClick={() => handleDeleteUser(u.id)} className="btn btn-outline" style={{ padding: '6px 10px', color: '#b91c1c' }}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* PAYMENTS TAB */}
      {activeTab === 'payments' && (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-warm)', textAlign: 'left' }}>
                <th style={{ padding: '12px' }}>Order #</th>
                <th style={{ padding: '12px' }}>Transaction ID</th>
                <th style={{ padding: '12px' }}>Method</th>
                <th style={{ padding: '12px' }}>Amount</th>
                <th style={{ padding: '12px' }}>Status</th>
                <th style={{ padding: '12px' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} style={{ borderTop: '1px solid #f0e6dd' }}>
                  <td style={{ padding: '12px', fontWeight: 700 }}>{t.orderNumber || t.orderId}</td>
                  <td style={{ padding: '12px' }}>{t.transactionId || t.razorpayPaymentId || '—'}</td>
                  <td style={{ padding: '12px' }}>{t.paymentMethod}</td>
                  <td style={{ padding: '12px', fontWeight: 700 }}>₹{Number(t.amount || 0).toLocaleString('en-IN')}</td>
                  <td style={{ padding: '12px' }}>
                    <span className="badge badge-pink">{t.status}</span>
                  </td>
                  <td style={{ padding: '12px' }}>{t.createdAt ? new Date(t.createdAt).toLocaleString('en-IN') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
