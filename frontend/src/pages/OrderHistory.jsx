import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { orderAPI, reviewAPI } from '../services/api';
import Navbar from '../components/Navbar';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All Orders');
  const [reviewForm, setReviewForm] = useState(null); // { orderId, productSlug, rating: 5, comment: '' }
  const [submittingReview, setSubmittingReview] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await orderAPI.getOrders();
        setOrders(data.results || data);
      } catch (error) {
        if (error.response?.status === 401) {
           navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [navigate]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await reviewAPI.createReview(reviewForm.productSlug, {
        rating: reviewForm.rating,
        comment: reviewForm.comment
      });
      alert('Review shared! Thank you for your feedback.');
      setReviewForm(null);
    } catch (err) {
      console.error('Failed to post review', err);
      let msg = 'Already reviewed or invalid data.';
      if (err.response?.data) {
        if (typeof err.response.data === 'string') msg = err.response.data;
        else if (err.response.data.error || err.response.data.detail) msg = err.response.data.error || err.response.data.detail;
        else {
          msg = Object.entries(err.response.data)
            .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`)
            .join(' | ');
        }
      }
      alert(`Submission failed: ${msg}`);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <div className="text-center pt-40 p-8 font-serif italic text-2xl">Loading Collection...</div>;

  const filteredOrders = filter === 'All Orders' 
    ? orders 
    : orders.filter(o => o.status.toLowerCase() === filter.toLowerCase());

  return (
    <div className="bg-background text-on-surface antialiased">
      <Navbar />

      <main className="pt-32 pb-20 px-4 md:px-12 max-w-7xl mx-auto">
        <div className="mb-12">
          <nav className="flex mb-4 text-xs uppercase tracking-widest text-outline">
            <Link className="hover:text-primary transition-colors" to="/">Home</Link>
            <span className="mx-2 text-stone-300">/</span>
            <span className="text-on-surface">Order History</span>
          </nav>
          <h1 className="text-5xl md:text-6xl font-headline tracking-tight text-on-surface mb-4 italic text-left">Your Collection</h1>
          <p className="max-w-xl text-on-surface-variant font-body leading-relaxed text-left">Review the pieces that have found a home with you. Every order represents a step toward a more curated, intentional living space.</p>
        </div>

        <div className="grid grid-cols-1 gap-12">
          <div className="flex flex-wrap gap-3 mb-4">
            {['All Orders', 'Pending', 'Processing', 'Shipped', 'Delivered'].map(status => (
              <span 
                key={status}
                onClick={() => setFilter(status)}
                className={`px-5 py-1.5 rounded-full text-sm font-label transition-colors cursor-pointer ${filter === status ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'}`}
              >
                {status}
              </span>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-on-surface-variant italic font-serif">
               You have no orders in this category yet.
            </div>
          ) : (
             filteredOrders.map(order => {
               const coverImg = order.items && order.items.length > 0 && order.items[0].product_image ? order.items[0].product_image : 'https://via.placeholder.com/300x300';
               const itemCount = order.items ? order.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
               
               const statusStyle = {
                 pending: 'bg-on-surface/5 text-on-surface-variant',
                 processing: 'bg-primary/10 text-primary',
                 shipped: 'bg-primary/10 text-primary',
                 delivered: 'bg-surface-container-high text-on-surface-variant'
               }[order.status.toLowerCase()] || 'bg-surface-container-high text-on-surface-variant';

               return (
                 <div key={order.order_number} className="bg-surface-container-lowest rounded-xl p-8 flex flex-col md:flex-row gap-8 items-start transition-all duration-300 hover:shadow-[0_40px_40px_-15px_rgba(46,52,45,0.06)] border border-transparent hover:border-outline-variant/10">
                   <div className="w-full md:w-48 h-48 rounded-lg overflow-hidden bg-surface-container">
                     <img className="w-full h-full object-cover" alt="Order Cover" src={coverImg} />
                   </div>
                   <div className="flex-1 flex flex-col justify-between self-stretch">
                     <div>
                       <div className="flex flex-wrap justify-between items-start mb-6">
                         <div className="text-left">
                           <h3 className="text-2xl font-headline text-on-surface mb-1 text-left">Order #{order.order_number}</h3>
                           <p className="text-sm text-outline-variant font-label uppercase tracking-wider text-left">Placed on {new Date(order.created_at).toLocaleDateString()}</p>
                         </div>
                         <span className={`px-4 py-1 rounded-sm text-[10px] uppercase tracking-[0.2em] font-bold mt-2 md:mt-0 ${statusStyle}`}>
                           {order.status}
                         </span>
                       </div>
                       <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-left">
                         <div><p className="text-[10px] uppercase tracking-widest text-outline mb-1">Total</p><p className="text-lg font-headline text-primary">${order.total}</p></div>
                         <div><p className="text-[10px] uppercase tracking-widest text-outline mb-1">Items</p><p className="text-lg font-headline">{itemCount} Pieces</p></div>
                         <div><p className="text-[10px] uppercase tracking-widest text-outline mb-1">Payment</p><p className="text-sm font-headline uppercase">{order.payment_method.replace('_', ' ')}</p></div>
                       </div>
                     </div>
                     
                     <div className="mt-8 flex flex-col gap-4">
                        {order.status.toLowerCase() === 'delivered' && (
                          <div className="border-t border-outline-variant/10 pt-6">
                            <p className="text-xs font-bold uppercase tracking-widest text-[#77574d] mb-4 italic text-left">Rate your curation</p>
                            <div className="flex flex-wrap gap-4">
                              {order.items?.map(item => (
                                <div key={item.id} className="flex flex-col gap-2 p-4 bg-surface rounded-lg border border-outline-variant/10">
                                   <div className="flex items-center gap-3">
                                      <img className="w-8 h-8 rounded-full object-cover" src={item.product_image} alt=""/>
                                      <span className="text-xs font-medium">{item.product_name}</span>
                                   </div>
                                   <button 
                                     onClick={() => setReviewForm({ orderId: order.id, productSlug: item.product_slug, rating: 5, comment: '' })}
                                     className="text-[10px] uppercase font-bold tracking-widest text-primary hover:text-primary-dim text-left"
                                   >
                                      Share Impressions
                                   </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {reviewForm && reviewForm.orderId === order.id && (
                          <div className="fixed inset-0 z-[60] bg-on-background/20 backdrop-blur-sm flex items-center justify-center p-4">
                            <div className="bg-surface-container-lowest p-8 rounded-2xl max-w-md w-full shadow-2xl">
                               <h3 className="font-headline text-2xl italic mb-6 text-on-surface text-left">Leave Your Impressions</h3>
                               <p className="text-xs text-on-surface-variant mb-6 text-left">Reviewing {order.items?.find(i => i.product_slug === reviewForm.productSlug)?.product_name}</p>
                               <form onSubmit={handleReviewSubmit} className="space-y-6 text-left">
                                 <div>
                                   <label className="block text-[10px] uppercase tracking-widest font-bold mb-4 text-on-surface-variant text-left">Rating</label>
                                   <div className="flex gap-2 text-primary">
                                     {[1, 2, 3, 4, 5].map(star => (
                                       <span 
                                         key={star} 
                                         onClick={() => setReviewForm({...reviewForm, rating: star})}
                                         className="material-symbols-outlined cursor-pointer text-3xl"
                                         style={{ fontVariationSettings: star <= reviewForm.rating ? "'FILL' 1" : "'FILL' 0" }}
                                       >star</span>
                                     ))}
                                   </div>
                                 </div>
                                 <textarea 
                                   required
                                   value={reviewForm.comment}
                                   onChange={e => setReviewForm({...reviewForm, comment: e.target.value})}
                                   placeholder="Share your experience..." 
                                   className="w-full bg-surface border border-outline-variant/20 p-4 rounded-xl text-sm min-h-[120px] outline-none text-on-surface"
                                 />
                                 <div className="flex gap-4">
                                   <button type="submit" disabled={submittingReview} className="flex-1 bg-primary text-on-primary py-3 rounded-full font-label text-xs uppercase tracking-widest hover:opacity-90 disabled:opacity-50">
                                      {submittingReview ? 'Sending...' : 'Post Review'}
                                   </button>
                                   <button type="button" onClick={() => setReviewForm(null)} className="flex-1 border border-outline-variant py-3 rounded-full font-label text-xs uppercase tracking-widest text-on-surface hover:bg-surface-container transition-colors">
                                      Cancel
                                   </button>
                                 </div>
                               </form>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-end">
                          <button className="group flex items-center text-primary font-label text-sm tracking-wide transition-all">
                            View Details<span className="material-symbols-outlined ml-2 transition-transform group-hover:translate-x-1">chevron_right</span>
                          </button>
                        </div>
                      </div>
                   </div>
                 </div>
               );
             })
          )}
        </div>

        <section className="mt-32 p-12 bg-surface-container-high rounded-xl text-center">
          <h2 className="text-3xl font-headline mb-4 italic">Need assistance with your curation?</h2>
          <p className="text-on-surface-variant mb-8 max-w-md mx-auto font-body">Our concierge team is available to discuss your pieces or assist with future selections.</p>
          <button className="bg-primary text-on-primary px-8 py-3 rounded-full font-label text-sm uppercase tracking-widest hover:bg-primary-dim transition-all duration-300">Contact Concierge</button>
        </section>
      </main>

      <footer className="w-full px-12 grid grid-cols-1 md:grid-cols-2 gap-8 py-12 bg-stone-100 border-t border-stone-200">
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
