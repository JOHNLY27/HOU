import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [adminCategories, setAdminCategories] = useState([]);
  const [promos, setPromos] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProductModal, setShowProductModal] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '', slug: '', description: '', short_description: '',
    price: '', stock: '', category: '', subcategory: '', 
    material: '', is_active: true, is_featured: false, image_url: ''
  });
  const [savingProduct, setSavingProduct] = useState(false);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoForm, setPromoForm] = useState({ code: '', discount_percentage: '', is_active: true });
  const [savingPromo, setSavingPromo] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData(activeTab);
  }, [activeTab, navigate]);

  const fetchData = async (tab) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      if (tab === 'dashboard') {
        const { data } = await api.get('/admin/dashboard/');
        setDashboard(data);
      } else if (tab === 'inventory') {
        const [prodRes, catRes] = await Promise.all([
          api.get('/admin/products/'),
          api.get('/categories/')
        ]);
        setInventory(prodRes.data.results || prodRes.data);
        setCategories(catRes.data.results || catRes.data);
      } else if (tab === 'orders') {
        const { data } = await api.get('/admin/orders/');
        setOrders(data.results || data);
      } else if (tab === 'customers') {
        const { data } = await api.get('/admin/customers/');
        setCustomers(data.results || data);
      } else if (tab === 'categories') {
        const { data } = await api.get('/admin/categories/');
        setAdminCategories(data.results || data);
      } else if (tab === 'promos') {
        const { data } = await api.get('/admin/promos/');
        setPromos(data.results || data);
      } else if (tab === 'reviews') {
        const { data } = await api.get('/admin/reviews/');
        setReviews(data.results || data);
      }
    } catch (error) {
      console.error(`Failed to load ${tab}:`, error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        // Prevent infinite loop by not setting loading back if redirecting
        navigate('/login');
        return;
      }
    } finally {
      // Small delay to ensure state doesn't oscillate
      setLoading(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        ...productForm,
        image_urls: productForm.image_url ? [productForm.image_url] : []
      };
      if (productForm.id) {
        await api.patch(`/admin/products/${productForm.id}/`, payload);
      } else {
        await api.post('/admin/products/', payload);
      }
      setShowProductModal(false);
      setProductForm({ name: '', slug: '', description: '', short_description: '', price: '', stock: '', category: '', subcategory: '', material: '', is_active: true, is_featured: false, image_url: '' });
      fetchData('inventory');
    } catch (err) {
      console.error(err);
      alert('Failed to save product. Be sure all fields are valid.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleEditProduct = (prod) => {
    setProductForm({
      id: prod.id,
      name: prod.name || '',
      slug: prod.slug || '',
      description: prod.description || '',
      short_description: prod.short_description || '',
      price: prod.price || '',
      stock: prod.stock || '',
      category: prod.category?.id || prod.category || '',
      subcategory: prod.subcategory || '',
      material: prod.material || '',
      is_active: prod.is_active ?? true,
      is_featured: prod.is_featured ?? false,
      image_url: prod.images?.[0]?.image_url || ''
    });
    setShowProductModal(true);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/admin/products/${id}/`);
      fetchData('inventory');
    } catch (err) {
      console.error(err);
      alert('Failed to delete product.');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.patch(`/admin/orders/${orderId}/`, { status: newStatus });
      fetchData(activeTab); // Refresh current view
    } catch (error) {
      console.error("Failed to update order status", error);
    }
  };

  const handlePromoSubmit = async (e) => {
    e.preventDefault();
    setSavingPromo(true);
    try {
      if (promoForm.id) {
        await api.patch(`/admin/promos/${promoForm.id}/`, promoForm);
      } else {
        await api.post('/admin/promos/', promoForm);
      }
      setShowPromoModal(false);
      setPromoForm({ code: '', discount_percentage: '', is_active: true });
      fetchData('promos');
    } catch (err) {
      console.error(err);
      alert('Failed to save promo code.');
    } finally {
      setSavingPromo(false);
    }
  };

  const handleEditPromo = (promo) => {
    setPromoForm({
      id: promo.id,
      code: promo.code || '',
      discount_percentage: promo.discount_percentage || '',
      is_active: promo.is_active ?? true
    });
    setShowPromoModal(true);
  };

  const handleDeletePromo = async (id) => {
    if (!window.confirm('Are you sure you want to delete this promo code?')) return;
    try {
      await api.delete(`/admin/promos/${id}/`);
      fetchData('promos');
    } catch (err) {
      console.error(err);
      alert('Failed to delete promo code.');
    }
  };

  const renderDashboard = () => {
    const totalSales = dashboard?.total_sales || 0;
    const totalOrders = dashboard?.total_orders || 0;
    const newCustomers = dashboard?.new_customers || 0;
    const pendingOrders = dashboard?.pending_orders || 0;
    const recentOrders = dashboard?.recent_orders || [];

    return (
        <div className="space-y-10">
          <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-surface-container-lowest p-8 rounded-xl ambient-shadow border border-surface-container-high/20">
              <div className="flex justify-between items-start mb-4"><div className="p-3 bg-primary-container/30 rounded-lg text-primary"><span className="material-symbols-outlined">payments</span></div></div>
              <p className="text-outline text-xs uppercase tracking-widest font-bold mb-1">Total Sales</p>
              <h3 className="text-3xl font-serif text-on-surface">${totalSales.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
            </div>
            <div className="bg-surface-container-lowest p-8 rounded-xl ambient-shadow border border-surface-container-high/20">
              <div className="flex justify-between items-start mb-4"><div className="p-3 bg-secondary-container/50 rounded-lg text-secondary"><span className="material-symbols-outlined">shopping_bag</span></div></div>
              <p className="text-outline text-xs uppercase tracking-widest font-bold mb-1">Total Orders</p>
              <h3 className="text-3xl font-serif text-on-surface">{totalOrders}</h3>
            </div>
            <div className="bg-surface-container-lowest p-8 rounded-xl ambient-shadow border border-surface-container-high/20">
              <div className="flex justify-between items-start mb-4"><div className="p-3 bg-tertiary-container/50 rounded-lg text-tertiary"><span className="material-symbols-outlined">person_add</span></div></div>
              <p className="text-outline text-xs uppercase tracking-widest font-bold mb-1">New Customers</p>
              <h3 className="text-3xl font-serif text-on-surface">{newCustomers}</h3>
            </div>
            <div className="bg-surface-container-lowest p-8 rounded-xl ambient-shadow border border-surface-container-high/20">
              <div className="flex justify-between items-start mb-4"><div className="p-3 bg-error-container/30 rounded-lg text-error"><span className="material-symbols-outlined">pending_actions</span></div></div>
              <p className="text-outline text-xs uppercase tracking-widest font-bold mb-1">Pending Orders</p>
              <h3 className="text-3xl font-serif text-on-surface">{pendingOrders}</h3>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-serif text-on-surface">Recent Orders</h3>
              <span className="text-xs font-bold uppercase tracking-widest text-outline">Live from Database</span>
            </div>
            {renderOrderTable(recentOrders)}
          </section>
        </div>
    );
  };

  const renderInventory = () => (
    <div className="bg-surface-container-lowest rounded-xl overflow-hidden ambient-shadow border border-surface-container-high/20">
      <div className="p-6 border-b border-surface-container-high/30 flex justify-between items-center">
        <h3 className="text-xl font-serif text-on-surface">Product Inventory ({inventory.length})</h3>
        <button onClick={() => {
            setProductForm({ name: '', slug: '', description: '', short_description: '', price: '', stock: '', category: '', subcategory: '', material: '', is_active: true, is_featured: false, image_url: '' });
            setShowProductModal(true);
        }} className="bg-primary hover:bg-primary-dim text-white text-xs uppercase tracking-widest font-bold px-4 py-2 rounded-lg transition-colors flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">add</span> Add Product
        </button>
      </div>
      <table className="w-full text-left border-collapse">
        <thead className="bg-surface-container-low/50">
          <tr>
            {['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map((h) => (
              <th key={h} className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container-high/30">
          {inventory.map(prod => (
            <tr key={prod.id} className="hover:bg-surface-container-low/20 transition-colors">
              <td className="px-8 py-6 font-medium text-sm flex items-center gap-4">
                 <img src={prod.images?.[0]?.image_url || 'https://via.placeholder.com/40'} alt={prod.name} className="w-10 h-10 rounded-md object-cover border border-outline-variant/20" />
                 {prod.name}
              </td>
              <td className="px-8 py-6 text-sm text-on-surface-variant uppercase tracking-widest text-[10px]">{prod.category?.name || 'N/A'}</td>
              <td className="px-8 py-6 text-sm font-bold">${parseFloat(prod.price).toFixed(2)}</td>
              <td className="px-8 py-6 text-sm font-bold">{prod.stock}</td>
              <td className="px-8 py-6">
                <span className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold ${prod.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'}`}>
                  {prod.is_active ? 'Active' : 'Draft'}
                </span>
              </td>
              <td className="px-8 py-6">
                <div className="flex gap-3">
                    <button onClick={() => handleEditProduct(prod)} className="text-blue-600 hover:text-blue-800 material-symbols-outlined text-[20px] transition-colors" title="Edit Product">edit</button>
                    <button onClick={() => handleDeleteProduct(prod.id)} className="text-red-600 hover:text-red-800 material-symbols-outlined text-[20px] transition-colors" title="Delete Product">delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderOrderTable = (ordersList) => (
    <div className="bg-surface-container-lowest rounded-xl overflow-hidden ambient-shadow border border-surface-container-high/20">
      {ordersList.length > 0 ? (
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container-low/50">
            <tr>
              {['Order ID', 'Date', 'Items', 'Amount', 'Payment', 'Notes', 'Status'].map((h, i) => (
                <th key={h} className={`px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline ${i === 6 ? 'text-center' : ''}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-high/30">
            {ordersList.map(order => {
              const itemCount = order.items ? order.items.reduce((sum, i) => sum + i.quantity, 0) : 0;
              const firstItemName = order.items?.[0]?.product_name || 'N/A';
              
              const statusColors = {
                pending: 'bg-amber-50 text-amber-700',
                processing: 'bg-blue-50 text-blue-700',
                shipped: 'bg-indigo-50 text-indigo-700',
                delivered: 'bg-emerald-50 text-emerald-700',
                cancelled: 'bg-red-50 text-red-700',
              };

              return (
                <tr key={order.id} className="hover:bg-surface-container-low/20 transition-colors">
                  <td className="px-8 py-6 font-medium text-sm">#{order.order_number}</td>
                  <td className="px-8 py-6 text-sm text-on-surface-variant">{new Date(order.created_at).toLocaleDateString()}</td>
                  <td className="px-8 py-6">
                    <div>
                      <span className="text-sm font-semibold">{firstItemName}</span>
                      {itemCount > 1 && <span className="text-xs text-outline ml-2">+{itemCount - 1} more</span>}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm font-bold">${parseFloat(order.total).toFixed(2)}</td>
                  <td className="px-8 py-6 text-[10px] uppercase tracking-widest font-bold text-on-surface-variant">{(order.payment_method || '').replace('_', ' ')}</td>
                  <td className="px-8 py-6 text-[10px] text-on-surface-variant max-w-[150px] truncate" title={order.notes || 'None'}>{order.notes || '-'}</td>
                  <td className="px-8 py-6 text-center">
                    <select 
                      value={order.status} 
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`${statusColors[order.status] || 'bg-surface-container-low'} border-0 text-[10px] font-bold uppercase tracking-widest rounded-full px-4 py-1.5 focus:ring-1 focus:ring-primary appearance-none cursor-pointer text-center w-full max-w-[120px]`}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className="text-center py-16 text-on-surface-variant font-serif italic text-lg">No orders yet.</div>
      )}
    </div>
  );

  const renderCustomers = () => (
    <div className="bg-surface-container-lowest rounded-xl overflow-hidden ambient-shadow border border-surface-container-high/20">
      <div className="p-6 border-b border-surface-container-high/30 flex justify-between items-center">
        <h3 className="text-xl font-serif text-on-surface">Registered Customers ({customers.length})</h3>
      </div>
      <table className="w-full text-left border-collapse">
        <thead className="bg-surface-container-low/50">
          <tr>
            {['User', 'Email', 'Phone', 'Joined', 'Role'].map((h) => (
              <th key={h} className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container-high/30">
          {customers.map(user => (
            <tr key={user.id} className="hover:bg-surface-container-low/20 transition-colors">
              <td className="px-8 py-6 font-medium text-sm flex items-center gap-4">
                 <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.first_name}+${user.last_name}&background=77574d&color=fff`} className="w-10 h-10 rounded-full object-cover" alt="Avatar"/>
                 {user.first_name} {user.last_name}
              </td>
              <td className="px-8 py-6 text-sm text-on-surface-variant">{user.email}</td>
              <td className="px-8 py-6 text-sm text-on-surface-variant">{user.phone || 'N/A'}</td>
              <td className="px-8 py-6 text-sm text-on-surface-variant">{new Date(user.date_joined).toLocaleDateString()}</td>
              <td className="px-8 py-6">
                <span className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold ${user.is_admin_user ? 'bg-purple-50 text-purple-700' : 'bg-stone-50 text-stone-700'}`}>
                  {user.is_admin_user ? 'Admin' : 'Customer'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderCategories = () => (
    <div className="bg-surface-container-lowest rounded-xl overflow-hidden ambient-shadow border border-surface-container-high/20">
      <div className="p-6 border-b border-surface-container-high/30 flex justify-between items-center">
        <h3 className="text-xl font-serif text-on-surface">Categories ({adminCategories.length})</h3>
      </div>
      <table className="w-full text-left border-collapse">
        <thead className="bg-surface-container-low/50">
          <tr>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Category Name</th>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Slug</th>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Products</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container-high/30">
          {adminCategories.map(cat => (
            <tr key={cat.id} className="hover:bg-surface-container-low/20 transition-colors">
              <td className="px-8 py-6 font-medium text-sm flex items-center gap-4">
                 {cat.image_url && <img src={cat.image_url} className="w-10 h-10 rounded-md object-cover border border-outline-variant/20" alt={cat.name}/>}
                 {cat.name}
              </td>
              <td className="px-8 py-6 text-sm text-on-surface-variant font-mono text-[11px]">{cat.slug}</td>
              <td className="px-8 py-6 text-sm font-bold text-on-surface-variant">{cat.product_count || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderPromos = () => (
    <div className="bg-surface-container-lowest rounded-xl overflow-hidden ambient-shadow border border-surface-container-high/20">
      <div className="p-6 border-b border-surface-container-high/30 flex justify-between items-center">
        <h3 className="text-xl font-serif text-on-surface">Promo Codes ({promos.length})</h3>
        <button onClick={() => {
            setPromoForm({ code: '', discount_percentage: '', is_active: true });
            setShowPromoModal(true);
        }} className="bg-primary hover:bg-primary-dim text-white text-xs uppercase tracking-widest font-bold px-4 py-2 rounded-lg transition-colors flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">add</span> Add Promo
        </button>
      </div>
      <table className="w-full text-left border-collapse">
        <thead className="bg-surface-container-low/50">
          <tr>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Code</th>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Discount %</th>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Status</th>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container-high/30">
          {promos.map(promo => (
            <tr key={promo.id} className="hover:bg-surface-container-low/20 transition-colors">
              <td className="px-8 py-6 font-bold text-sm tracking-widest uppercase text-primary">{promo.code}</td>
              <td className="px-8 py-6 text-sm font-bold text-on-surface-variant">{parseFloat(promo.discount_percentage)}%</td>
              <td className="px-8 py-6">
                <span className={`px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold ${promo.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                  {promo.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-8 py-6">
                <div className="flex gap-3">
                    <button onClick={() => handleEditPromo(promo)} className="text-blue-600 hover:text-blue-800 material-symbols-outlined text-[20px] transition-colors" title="Edit Promo">edit</button>
                    <button onClick={() => handleDeletePromo(promo.id)} className="text-red-600 hover:text-red-800 material-symbols-outlined text-[20px] transition-colors" title="Delete Promo">delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderReviews = () => (
    <div className="bg-surface-container-lowest rounded-xl overflow-hidden ambient-shadow border border-surface-container-high/20">
      <div className="p-6 border-b border-surface-container-high/30 flex justify-between items-center">
        <h3 className="text-xl font-serif text-on-surface">Customer Reviews ({reviews.length})</h3>
      </div>
      <table className="w-full text-left border-collapse">
        <thead className="bg-surface-container-low/50">
          <tr>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Product</th>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Customer</th>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Rating</th>
            <th className="px-8 py-5 text-[10px] uppercase tracking-widest font-bold text-outline">Comment</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container-high/30">
          {reviews.map(review => (
            <tr key={review.id} className="hover:bg-surface-container-low/20 transition-colors">
              <td className="px-8 py-6 text-sm font-semibold max-w-[150px] truncate text-on-surface-variant">Product ID: {review.product}</td>
              <td className="px-8 py-6 font-medium text-sm flex items-center gap-3">
                 <img src={review.user_avatar || `https://ui-avatars.com/api/?name=${review.username}&background=77574d&color=fff`} className="w-8 h-8 rounded-full border border-outline-variant/20" alt="Avatar"/>
                 <span className="truncate max-w-[120px]">{review.username}</span>
              </td>
              <td className="px-8 py-6 text-sm font-bold text-amber-500">{"★".repeat(Math.round(review.rating))}{"☆".repeat(5-Math.round(review.rating))}</td>
              <td className="px-8 py-6 text-xs text-on-surface-variant italic max-w-xs truncate">"{review.comment}"</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderSettings = () => (
    <div className="bg-surface-container-lowest p-8 rounded-xl ambient-shadow border border-surface-container-high/20">
      <h3 className="text-xl font-serif text-on-surface mb-6">Store Settings</h3>
      <div className="space-y-6 max-w-lg">
        <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-outline font-bold">Store Name</label>
            <input className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 text-on-surface" defaultValue="House of Us" />
        </div>
        <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-outline font-bold">Contact Email</label>
            <input className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 text-on-surface" defaultValue="admin@houseofus.com" />
        </div>
        <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-outline font-bold">Currency</label>
            <select className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-300 text-on-surface">
              <option>USD ($)</option>
              <option>EUR (€)</option>
              <option>GBP (£)</option>
            </select>
        </div>
        <button className="bg-primary hover:bg-primary-dim text-white text-sm font-label uppercase tracking-widest py-4 px-8 rounded-xl transition-all duration-300 mt-4 ambient-shadow active:scale-[0.98]">
          Save Settings
        </button>
      </div>
    </div>
  );

  const navItemClass = (tab) => 
    `mx-2 flex items-center px-6 py-3 transition-all duration-300 text-sm tracking-wide rounded-lg cursor-pointer font-medium ${activeTab === tab ? 'bg-[#77574d] text-white shadow-md' : 'text-stone-600 hover:bg-stone-200'}`;

  return (
    <div className="bg-background text-on-surface antialiased flex overflow-hidden h-screen">
      {/* Sidebar */}
      <aside className="h-screen w-64 bg-[#fafaf5] flex flex-col py-8 space-y-4 font-sans z-40 flex-shrink-0 border-r border-outline-variant/10">
        <div className="px-8 mb-8">
          <h1 className="font-serif text-xl text-[#2e342d] font-medium">House of Us</h1>
          <p className="text-[10px] text-stone-500 mt-1 uppercase tracking-widest font-bold">Admin Console</p>
        </div>
        <nav className="flex-1 space-y-2">
          <a onClick={() => setActiveTab('dashboard')} className={navItemClass('dashboard')}><span className="material-symbols-outlined mr-3">dashboard</span><span>Dashboard</span></a>
          <a onClick={() => setActiveTab('inventory')} className={navItemClass('inventory')}><span className="material-symbols-outlined mr-3">chair</span><span>Inventory</span></a>
          <a onClick={() => setActiveTab('orders')} className={navItemClass('orders')}><span className="material-symbols-outlined mr-3">receipt_long</span><span>Orders</span></a>
          <a onClick={() => setActiveTab('customers')} className={navItemClass('customers')}><span className="material-symbols-outlined mr-3">group</span><span>Customers</span></a>
          <a onClick={() => setActiveTab('categories')} className={navItemClass('categories')}><span className="material-symbols-outlined mr-3">category</span><span>Categories</span></a>
          <a onClick={() => setActiveTab('promos')} className={navItemClass('promos')}><span className="material-symbols-outlined mr-3">local_offer</span><span>Promo Codes</span></a>
          <a onClick={() => setActiveTab('reviews')} className={navItemClass('reviews')}><span className="material-symbols-outlined mr-3">star</span><span>Reviews</span></a>
          <a onClick={() => setActiveTab('settings')} className={navItemClass('settings')}><span className="material-symbols-outlined mr-3">settings</span><span>Settings</span></a>
        </nav>
        <div className="px-6 mt-auto">
          <Link to="/" className="w-full bg-surface-container text-on-surface py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-surface-container-high transition-colors duration-300 shadow-sm border border-outline-variant/20">
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span className="text-[11px] font-bold uppercase tracking-widest">Back to Store</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-surface-container-low/30 scroll-smooth flex flex-col">
        <header className="sticky top-0 z-30 px-10 py-8 flex justify-between items-center glass-header bg-background/90 border-b border-outline-variant/5">
          <div>
            <h2 className="text-3xl font-serif tracking-tight text-on-surface capitalize">{activeTab}</h2>
            <p className="text-xs text-outline font-bold uppercase tracking-widest mt-1">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative">
              <span className="material-symbols-outlined text-outline hover:text-primary cursor-pointer transition-colors text-[28px]">notifications</span>
              {activeTab === 'dashboard' && dashboard?.pending_orders > 0 && <span className="absolute top-0 right-0 w-3 h-3 border-2 border-background bg-error rounded-full"></span>}
            </div>
            <Link to="/profile" className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-sm hover:scale-105 transition-transform ambient-shadow cursor-pointer">
              AD
            </Link>
          </div>
        </header>

        <div className="px-10 pb-16 pt-8 flex-1">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="w-10 h-10 border-4 border-surface-variant border-t-primary rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="animate-fade-in-up">
              {activeTab === 'dashboard' && renderDashboard()}
              {activeTab === 'inventory' && renderInventory()}
              {activeTab === 'orders' && renderOrderTable(orders)}
              {activeTab === 'customers' && renderCustomers()}
              {activeTab === 'categories' && renderCategories()}
              {activeTab === 'promos' && renderPromos()}
              {activeTab === 'reviews' && renderReviews()}
              {activeTab === 'settings' && renderSettings()}
            </div>
          )}
        </div>

        <footer className="w-full px-10 py-8 border-t border-outline-variant/10 flex justify-between items-center mt-auto bg-surface-container-lowest/50 text-[10px] uppercase tracking-widest font-bold text-outline">
          <p>© {new Date().getFullYear()} House of Us. Curated Living.</p>
          <div className="flex gap-6">
             <a href="#" className="hover:text-primary transition-colors">Admin Help</a>
             <a href="#" className="hover:text-primary transition-colors">System Status</a>
          </div>
        </footer>
      </main>

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 text-left">
          <div className="bg-surface-container-lowest rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto ambient-shadow">
            <div className="sticky top-0 bg-surface-container-lowest border-b border-outline-variant/20 px-8 py-6 flex justify-between items-center z-10">
              <h3 className="serif-display text-2xl text-on-surface">{productForm.id ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowProductModal(false)} className="material-symbols-outlined text-outline hover:text-error transition-colors">close</button>
            </div>
            <form onSubmit={handleProductSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Product Name</label>
                  <input required value={productForm.name} onChange={e => {
                      const name = e.target.value;
                      setProductForm({...productForm, name, slug: name.toLowerCase().replace(/\s+/g, '-')})
                    }} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Slug Name (URL)</label>
                  <input required value={productForm.slug} onChange={e => setProductForm({...productForm, slug: e.target.value})} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Price ($)</label>
                  <input required type="number" step="0.01" value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Stock</label>
                  <input required type="number" value={productForm.stock} onChange={e => setProductForm({...productForm, stock: e.target.value})} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary text-sm" />
                </div>
                <div className="space-y-2 relative">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Category</label>
                  <select required value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary appearance-none cursor-pointer text-sm">
                    <option value="">Select Category...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Material (Optional)</label>
                  <input value={productForm.material} onChange={e => setProductForm({...productForm, material: e.target.value})} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary text-sm" />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Short Description</label>
                  <input required value={productForm.short_description} onChange={e => setProductForm({...productForm, short_description: e.target.value})} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary text-sm" />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Full Description</label>
                  <textarea rows="3" required value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary text-sm"></textarea>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Primary Image URL</label>
                  <input required value={productForm.image_url} onChange={e => setProductForm({...productForm, image_url: e.target.value})} placeholder="https://..." className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary text-sm" />
                </div>
                <div className="md:col-span-2 flex gap-8 mt-4">
                   <label className="flex items-center gap-3 text-sm font-semibold cursor-pointer">
                     <input type="checkbox" checked={productForm.is_active} onChange={e => setProductForm({...productForm, is_active: e.target.checked})} className="w-5 h-5 accent-primary" />
                     Active / Public
                   </label>
                   <label className="flex items-center gap-3 text-sm font-semibold cursor-pointer">
                     <input type="checkbox" checked={productForm.is_featured} onChange={e => setProductForm({...productForm, is_featured: e.target.checked})} className="w-5 h-5 accent-primary" />
                     Featured
                   </label>
                </div>
              </div>
              <div className="pt-8 border-t border-outline-variant/20 flex justify-end gap-4 mt-8">
                <button type="button" onClick={() => setShowProductModal(false)} className="px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-xs border border-outline-variant/50 hover:bg-surface-container-low transition-colors">Cancel</button>
                <button type="submit" disabled={savingProduct} className="px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-xs bg-primary hover:bg-primary-dim text-white transition-colors disabled:opacity-50">
                  {savingProduct ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Promo Modal */}
      {showPromoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 text-left">
          <div className="bg-surface-container-lowest rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto ambient-shadow">
            <div className="sticky top-0 bg-surface-container-lowest border-b border-outline-variant/20 px-8 py-6 flex justify-between items-center z-10">
              <h3 className="serif-display text-2xl text-on-surface">{promoForm.id ? 'Edit Promo Code' : 'Add New Promo'}</h3>
              <button onClick={() => setShowPromoModal(false)} className="material-symbols-outlined text-outline hover:text-error transition-colors">close</button>
            </div>
            <form onSubmit={handlePromoSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Promo Code</label>
                  <input required value={promoForm.code} onChange={e => setPromoForm({...promoForm, code: e.target.value.toUpperCase()})} placeholder="e.g. SUMMER24" className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary text-sm uppercase" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-outline font-bold">Discount Percentage (%)</label>
                  <input required type="number" step="0.01" min="0" max="100" value={promoForm.discount_percentage} onChange={e => setPromoForm({...promoForm, discount_percentage: e.target.value})} placeholder="e.g. 15" className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:border-primary text-sm" />
                </div>
                <div className="flex gap-8 mt-6">
                   <label className="flex items-center gap-3 text-sm font-semibold cursor-pointer">
                     <input type="checkbox" checked={promoForm.is_active} onChange={e => setPromoForm({...promoForm, is_active: e.target.checked})} className="w-5 h-5 accent-primary" />
                     Active (Visible in Banner)
                   </label>
                </div>
              </div>
              <div className="pt-8 border-t border-outline-variant/20 flex justify-end gap-4 mt-8">
                <button type="button" onClick={() => setShowPromoModal(false)} className="px-6 py-3 rounded-xl font-bold uppercase tracking-widest text-xs border border-outline-variant/50 hover:bg-surface-container-low transition-colors">Cancel</button>
                <button type="submit" disabled={savingPromo} className="px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-xs bg-primary hover:bg-primary-dim text-white transition-colors disabled:opacity-50">
                  {savingPromo ? 'Saving...' : 'Save Promo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
