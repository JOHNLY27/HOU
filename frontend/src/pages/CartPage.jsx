import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cartAPI } from '../services/api';
import Navbar from '../components/Navbar';

export default function CartPage() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const { data } = await cartAPI.getCart();
      setCart(data);
    } catch (error) {
      console.error("Failed to fetch cart:", error);
      if (error.response?.status === 401) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleRemoveItem = async (itemId) => {
    try {
      await cartAPI.removeCartItem(itemId);
      fetchCart();
    } catch (error) {
      console.error("Failed to remove item:", error);
    }
  };

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return handleRemoveItem(itemId);
    try {
      await cartAPI.updateCartItem(itemId, { quantity: newQuantity });
      fetchCart();
    } catch (error) {
      console.error("Failed to update quantity:", error);
    }
  };

  if (loading) return <div className="text-center pt-40 p-8 font-serif italic text-2xl">Loading Collection...</div>;

  const subtotal = parseFloat(cart?.total || 0);
  const tax = subtotal * 0.08; 
  const total = subtotal + tax;

  return (
    <div className="bg-background text-on-surface antialiased min-h-screen">
      <Navbar />

      <main className="pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="mb-16">
          <nav className="flex mb-4 text-xs uppercase tracking-widest text-outline">
            <Link className="hover:text-primary transition-colors" to="/">Home</Link>
            <span className="mx-2 text-stone-300">/</span>
            <span className="text-on-surface">Your Collection</span>
          </nav>
          <h1 className="text-5xl md:text-6xl font-headline tracking-tight text-on-surface mb-4 italic text-left">The Pieces You've Chosen</h1>
          <p className="max-w-xl text-on-surface-variant font-body leading-relaxed text-left">Review your selections before they move from our house to yours. Each piece is a thoughtful addition to your living space.</p>
        </div>

        {(!cart || !cart.items || cart.items.length === 0) ? (
          <div className="text-center py-20 bg-surface-container rounded-3xl border border-outline-variant/10">
            <p className="font-serif italic text-2xl mb-8 text-stone-400">Your collection is currently empty.</p>
            <Link to="/products" className="bg-primary text-on-primary px-10 py-4 rounded-full font-label text-xs uppercase tracking-widest hover:opacity-90 transition-all">Explore Gallery</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-8">
              {cart.items.map((item) => (
                <div key={item.id} className="flex gap-8 p-6 bg-surface-container-lowest rounded-2xl border border-outline-variant/5 transition-all hover:bg-surface-container-low group">
                  <div className="w-32 h-40 rounded-lg overflow-hidden flex-shrink-0 bg-surface">
                    <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between py-2">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-headline text-left">{item.product_name}</h3>
                        <p className="text-lg font-headline text-primary">${item.price}</p>
                      </div>
                      <div className="space-y-1 text-left">
                        <p className="text-xs uppercase tracking-widest text-outline-variant font-bold">{item.color_variant_name || 'Natural Curation'}</p>
                        {item.size_variant_name && <p className="text-xs uppercase tracking-widest text-[#77574d] font-bold italic">{item.size_variant_name}</p>}
                      </div>
                    </div>
                    <div className="flex justify-between items-center mt-6">
                      <div className="flex items-center bg-surface rounded-full border border-outline-variant/20 p-1">
                        <button onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center text-outline hover:text-on-surface transition-colors"><span className="material-symbols-outlined text-sm">remove</span></button>
                        <span className="w-10 text-center text-sm font-label font-bold">{item.quantity}</span>
                        <button onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center text-outline hover:text-on-surface transition-colors"><span className="material-symbols-outlined text-sm">add</span></button>
                      </div>
                      <button onClick={() => handleRemoveItem(item.id)} className="text-xs uppercase tracking-[0.2em] font-bold text-stone-400 hover:text-error transition-colors flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">delete</span> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="lg:col-span-4 translate-y-0">
              <div className="sticky top-32 bg-surface-container-low p-10 rounded-3xl border border-outline-variant/10 space-y-8">
                <h2 className="text-2xl font-headline italic border-b border-outline-variant/10 pb-6 text-left">Order Summary</h2>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-outline-variant uppercase tracking-widest font-bold">Subtotal</span>
                    <span className="font-headline">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-outline-variant uppercase tracking-widest font-bold">Inspiration Tax (8%)</span>
                    <span className="font-headline">${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-outline-variant uppercase tracking-widest font-bold">Shipping</span>
                    <span className="text-primary-dim uppercase tracking-widest font-bold">Complimentary</span>
                  </div>
                  <div className="pt-4 border-t border-outline-variant/20 flex justify-between items-end">
                    <span className="text-xl font-headline italic">Total Curation</span>
                    <span className="text-2xl font-headline text-primary">${total.toFixed(2)}</span>
                  </div>
                </div>
                <Link to="/checkout" className="block w-full bg-primary text-on-primary text-center py-5 rounded-xl font-label text-xs uppercase tracking-[0.2em] font-bold hover:opacity-90 transition-all shadow-xl shadow-primary/10">Proceed to Checkout</Link>
                <div className="pt-4 text-center">
                  <p className="text-[10px] uppercase tracking-widest text-outline-variant font-medium">Free express delivery on all curated pieces</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full px-12 grid grid-cols-1 md:grid-cols-2 gap-8 py-12 bg-stone-100 border-t border-stone-200 mt-auto text-left">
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
