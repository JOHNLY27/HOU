import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { authAPI, wishlistAPI } from '../services/api';
import Navbar from '../components/Navbar';

export default function UserProfile() {
  const [profile, setProfile] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    avatar: ''
  });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    if (!token) {
      navigate('/login');
      return;
    }
    try {
      const { data } = await authAPI.getProfile();
      setProfile(data);
      setFormData({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        email: data.email || '',
        phone: data.phone || '',
        avatar: data.avatar || ''
      });
      
      const wlRes = await wishlistAPI.getWishlist();
      setWishlist(wlRes.data);
    } catch (error) {
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/profile/', formData);
      setProfile(data);
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center pt-40 p-8 font-serif italic text-2xl">Loading Profile...</div>;
  if (!profile) return null;

  return (
    <div className="bg-background text-on-surface min-h-screen flex flex-col">
      <Navbar />

      <main className="pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto flex-1 w-full">
        <div className="flex flex-col md:flex-row gap-16">
          <aside className="w-full md:w-64 space-y-8">
            <div className="space-y-4 text-left">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-surface-container mb-4">
                <img src={profile.avatar || `https://ui-avatars.com/api/?name=${profile.first_name}+${profile.last_name}&background=77574d&color=fff`} className="w-full h-full object-cover" alt="Profile" />
              </div>
              <div className="space-y-1">
                <h1 className="serif-display text-3xl font-medium tracking-tight text-left">Account</h1>
                <p className="text-sm text-outline font-medium tracking-wide text-left">Welcome, {profile?.first_name || 'Curator'}</p>
              </div>
            </div>
            <nav className="flex flex-col space-y-2">
              <button onClick={() => setActiveTab('profile')} className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 w-full text-left ${activeTab === 'profile' ? 'bg-[#77574d] text-white' : 'text-stone-600 hover:bg-stone-100'}`}><span className="material-symbols-outlined">person</span><span className="font-medium">Profile</span></button>
              <Link className="flex items-center space-x-3 px-4 py-3 text-stone-600 hover:bg-stone-100 rounded-lg transition-all duration-300" to="/orders"><span className="material-symbols-outlined">receipt_long</span><span className="font-medium">Order History</span></Link>
              <button onClick={() => setActiveTab('wishlist')} className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 w-full text-left ${activeTab === 'wishlist' ? 'bg-[#77574d] text-white' : 'text-stone-600 hover:bg-stone-100'}`}><span className="material-symbols-outlined">favorite</span><span className="font-medium">Wishlist ({wishlist.length})</span></button>
              {profile?.is_admin_user && (
                <Link className="flex items-center space-x-3 px-4 py-3 text-stone-600 hover:bg-stone-100 rounded-lg transition-all duration-300" to="/admin"><span className="material-symbols-outlined">admin_panel_settings</span><span className="font-medium">Admin Console</span></Link>
              )}
              <div className="pt-4 mt-4 border-t border-surface-container">
                <button onClick={handleLogout} className="w-full flex items-center space-x-3 px-4 py-3 text-error hover:bg-error-container/10 rounded-lg transition-all focus:outline-none"><span className="material-symbols-outlined">logout</span><span className="font-medium">Sign Out</span></button>
              </div>
            </nav>
          </aside>

          <section className="flex-1 space-y-12">
            {activeTab === 'profile' && (
              <>
                <div className="bg-surface-container-lowest rounded-xl p-8 ambient-shadow space-y-8 border border-outline-variant/10">
                  <div className="flex justify-between items-end border-b border-surface-container-low pb-6 text-left">
                    <div className="space-y-1 text-left"><h2 className="serif-display text-2xl text-left">Personal Information</h2><p className="text-sm text-outline text-left">Manage your account details and contact preferences.</p></div>
                    {!isEditing && (
                      <button onClick={() => setIsEditing(true)} className="bg-primary hover:bg-primary-dim text-on-primary px-8 py-3 rounded-full text-sm font-semibold transition-all duration-300">Edit Profile</button>
                    )}
                  </div>
                  
                  {isEditing ? (
                    <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                       <div className="space-y-2 text-left">
                          <label className="text-xs uppercase tracking-widest text-outline font-bold">First Name</label>
                          <input 
                            required
                            className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:ring-1 focus:ring-primary"
                            value={formData.first_name}
                            onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                          />
                       </div>
                       <div className="space-y-2 text-left">
                          <label className="text-xs uppercase tracking-widest text-outline font-bold">Last Name</label>
                          <input 
                            required
                            className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:ring-1 focus:ring-primary"
                            value={formData.last_name}
                            onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                          />
                       </div>
                       <div className="space-y-2 text-left">
                          <label className="text-xs uppercase tracking-widest text-outline font-bold">Email</label>
                          <input 
                            required
                            type="email"
                            className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:ring-1 focus:ring-primary"
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                          />
                       </div>
                       <div className="space-y-2 text-left">
                          <label className="text-xs uppercase tracking-widest text-outline font-bold">Phone</label>
                          <input 
                            className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:ring-1 focus:ring-primary"
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          />
                       </div>
                       <div className="md:col-span-2 space-y-2 text-left">
                          <label className="text-xs uppercase tracking-widest text-outline font-bold">Avatar URL</label>
                          <input 
                            className="w-full bg-surface-container-low border border-outline-variant/30 rounded-lg px-4 py-3 font-medium outline-none focus:ring-1 focus:ring-primary"
                            value={formData.avatar}
                            onChange={(e) => setFormData({...formData, avatar: e.target.value})}
                          />
                       </div>
                       <div className="md:col-span-2 flex justify-end gap-4 pt-4">
                          <button type="button" onClick={() => setIsEditing(false)} className="px-8 py-3 rounded-full text-sm font-semibold border border-outline-variant/50 hover:bg-stone-50 transition-all">Cancel</button>
                          <button type="submit" disabled={saving} className="bg-primary hover:bg-primary-dim text-on-primary px-10 py-3 rounded-full text-sm font-semibold transition-all">
                             {saving ? 'Saving...' : 'Save Changes'}
                          </button>
                       </div>
                    </form>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 text-left">
                      <div className="space-y-1 text-left"><span className="text-xs uppercase tracking-widest text-outline font-bold">Full Name</span><p className="text-lg text-on-surface font-medium">{profile?.first_name} {profile?.last_name}</p></div>
                      <div className="space-y-1 text-left"><span className="text-xs uppercase tracking-widest text-outline font-bold">Email Address</span><p className="text-lg text-on-surface font-medium">{profile?.email || profile?.username}</p></div>
                      <div className="space-y-1 text-left"><span className="text-xs uppercase tracking-widest text-outline font-bold">Phone Number</span><p className="text-lg text-on-surface font-medium">{profile?.phone || 'Not provided'}</p></div>
                      <div className="space-y-1 text-left"><span className="text-xs uppercase tracking-widest text-outline font-bold">Member Since</span><p className="text-lg text-on-surface font-medium">{new Date(profile.date_joined).toLocaleDateString()}</p></div>
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-center px-2">
                    <h2 className="serif-display text-2xl">Saved Addresses</h2>
                    <button className="text-primary hover:underline text-sm font-semibold flex items-center gap-2 transition-all hover:scale-105"><span className="material-symbols-outlined text-sm">add</span>Add New Address</button>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-surface-container-low p-6 rounded-xl border border-outline-variant/10 hover:bg-surface-container-high transition-colors duration-300">
                      <div className="flex justify-between items-start mb-4">
                        <span className="bg-secondary-container text-on-secondary-container text-[10px] uppercase tracking-widest px-2 py-1 rounded font-bold">Primary</span>
                        <div className="flex gap-2">
                          <button className="p-2 text-outline hover:text-primary transition-colors"><span className="material-symbols-outlined">edit</span></button>
                          <button className="p-2 text-outline hover:text-error transition-colors"><span className="material-symbols-outlined">delete</span></button>
                        </div>
                      </div>
                      <div className="space-y-1 text-left"><h3 className="font-bold text-on-surface text-left">West Village Loft</h3><p className="text-sm text-on-surface-variant leading-relaxed text-left">412 W 12th St, Apt 4B<br/>New York, NY 10014<br/>United States</p></div>
                    </div>
                    <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/10 ambient-shadow hover:bg-surface-container-low transition-colors duration-300">
                      <div className="flex justify-between items-start mb-4">
                        <span className="bg-surface-variant text-on-surface-variant text-[10px] uppercase tracking-widest px-2 py-1 rounded font-bold">Studio</span>
                        <div className="flex gap-2">
                          <button className="p-2 text-outline hover:text-primary transition-colors"><span className="material-symbols-outlined">edit</span></button>
                          <button className="p-2 text-outline hover:text-error transition-colors"><span className="material-symbols-outlined">delete</span></button>
                        </div>
                      </div>
                      <div className="space-y-1 text-left"><h3 className="font-bold text-on-surface text-left">Design Studio</h3><p className="text-sm text-on-surface-variant leading-relaxed text-left">88 Hudson Yards, Floor 22<br/>New York, NY 10001<br/>United States</p></div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'wishlist' && (
              <div className="bg-surface-container-lowest rounded-xl p-8 ambient-shadow space-y-8 border border-outline-variant/10">
                <div className="space-y-1 border-b border-surface-container-low pb-6 text-left">
                  <h2 className="serif-display text-2xl text-left">Your Wishlist</h2>
                  <p className="text-sm text-outline text-left">Pieces you've saved for later.</p>
                </div>
                
                {wishlist.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {wishlist.map(item => {
                      const prod = item.product_detail || item.product || {};
                      return (
                      <Link to={`/products/${prod.slug}`} key={item.id} className="group block">
                        <div className="aspect-[4/5] rounded-xl overflow-hidden bg-surface-container-low mb-4">
                          <img 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                            alt={prod.name} 
                            src={prod.primary_image || 'https://via.placeholder.com/400'} 
                          />
                        </div>
                        <h3 className="font-serif italic text-lg mb-1 text-left">{prod.name}</h3>
                        <p className="font-sans text-sm text-primary mb-2 text-left">${prod.price}</p>
                        <p className="text-[10px] uppercase tracking-widest text-outline text-left">Saved on {new Date(item.created_at).toLocaleDateString()}</p>
                      </Link>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-on-surface-variant font-serif italic text-xl">
                    Your wishlist is currently empty.
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="w-full px-12 grid grid-cols-1 md:grid-cols-2 gap-8 py-12 bg-stone-100 border-t border-stone-200 mt-auto">
        <div className="space-y-4 text-left">
          <div className="font-serif text-xl italic text-stone-800 text-left">House of Us</div>
          <p className="font-sans text-xs uppercase tracking-widest text-stone-500 text-left">© 2024 House of Us. Curated Living.</p>
        </div>
        <div className="flex flex-wrap gap-8 md:justify-end items-center">
          <a className="font-sans text-xs uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors duration-300" href="#">Sustainability</a>
          <a className="font-sans text-xs uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors duration-300" href="#">Shipping</a>
          <a className="font-sans text-xs uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors duration-300" href="#">Returns</a>
          <a className="font-sans text-xs uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors duration-300" href="#">Privacy</a>
        </div>
      </footer>
    </div>
  );
}
