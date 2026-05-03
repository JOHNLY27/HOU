import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cartAPI, orderAPI, productAPI } from '../services/api';
import Navbar from '../components/Navbar';

export default function CheckoutPage() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [processingStatus, setProcessingStatus] = useState('');
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    address_line: '',
    city: '',
    state: 'State',
    postal_code: '',
    country: 'United States',
  });

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const { data } = await cartAPI.getCart();
        if (!data || data.items.length === 0) {
          navigate('/cart');
          return;
        }
        setCart(data);
      } catch (error) {
        console.error("Failed to fetch cart:", error);
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCompletePurchase = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      if (paymentMethod === 'credit_card') {
        setProcessingStatus('Connecting to Stripe...');
        await new Promise(resolve => setTimeout(resolve, 800));
        setProcessingStatus('Validating Payment...');
        await new Promise(resolve => setTimeout(resolve, 800));
        setProcessingStatus('Payment Approved!');
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      setProcessingStatus('Placing Order...');
      const orderData = {
        items: cart.items.map(item => ({
            product: item.product,
            quantity: item.quantity,
            color_variant: item.color_variant,
            size_variant: item.size_variant
        })),
        shipping_address: formData,
        payment_method: paymentMethod,
        promo_code: appliedPromo ? appliedPromo.code : null,
        notes: orderNotes,
      };
      
      const { data } = await orderAPI.createOrder(orderData);
      navigate(`/order-success/${data.order_number}`);
    } catch (error) {
      console.error("Failed to place order:", error);
      const errMsg = error.response?.data?.error || error.response?.data?.detail || "Checkout failed. Please check your details and try again.";
      alert(errMsg);
    } finally {
      setSubmitting(false);
      setProcessingStatus('');
    }
  };

  const handleApplyPromo = async () => {
    if (!promoCodeInput.trim()) return;
    setPromoError('');
    try {
        const { data } = await productAPI.validatePromoCode(promoCodeInput.trim());
        setAppliedPromo(data);
        setPromoCodeInput('');
    } catch (err) {
        setPromoError(err.response?.data?.error || 'Invalid promo code');
        setAppliedPromo(null);
    }
  };

  if (loading) return <div className="text-center pt-40 p-8 font-serif italic text-2xl">Preparing Checkout...</div>;

  const subtotal = parseFloat(cart?.total || 0);
  const discountAmount = appliedPromo ? (subtotal * (parseFloat(appliedPromo.discount_percentage) / 100)) : 0;
  const subtotalAfterDiscount = subtotal - discountAmount;
  const shipping = 45.00;
  const tax = subtotalAfterDiscount * 0.08;
  const total = subtotalAfterDiscount + shipping + tax;

  return (
    <div className="bg-background text-on-surface min-h-screen">
      <Navbar />

      <main className="pt-32 pb-24 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-serif tracking-tight text-on-surface mb-2 text-left">Checkout</h1>
          <p className="text-on-surface-variant font-body text-left">Review your items and select your shipping preferences.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          <div className="lg:col-span-7 space-y-12">
            {/* Shipping Information */}
            <section>
              <form id="checkout-form" onSubmit={handleCompletePurchase}>
                <div className="flex items-center gap-3 mb-8">
                  <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-sm font-bold">1</span>
                  <h2 className="text-2xl font-serif">Shipping Address</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input required name="first_name" placeholder="First Name" className="p-4 bg-surface-container rounded-xl outline-none border-none text-sm" value={formData.first_name} onChange={handleInputChange} />
                  <input required name="last_name" placeholder="Last Name" className="p-4 bg-surface-container rounded-xl outline-none border-none text-sm" value={formData.last_name} onChange={handleInputChange} />
                  <input required name="address_line" placeholder="Street Address" className="md:col-span-2 p-4 bg-surface-container rounded-xl outline-none border-none text-sm" value={formData.address_line} onChange={handleInputChange} />
                  <input required name="city" placeholder="City" className="p-4 bg-surface-container rounded-xl outline-none border-none text-sm" value={formData.city} onChange={handleInputChange} />
                  <input required name="postal_code" placeholder="Postal Code" className="p-4 bg-surface-container rounded-xl outline-none border-none text-sm" value={formData.postal_code} onChange={handleInputChange} />
                </div>
              </form>
            </section>

            {/* Payment Method */}
            <section>
              <div className="flex items-center gap-3 mb-8">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-sm font-bold">2</span>
                <h2 className="text-2xl font-serif">Payment Method</h2>
              </div>
              <div className="space-y-4">
                <div 
                  onClick={() => setPaymentMethod('credit_card')}
                  className={`p-6 rounded-2xl border-2 flex items-center gap-4 cursor-pointer transition-all ${paymentMethod === 'credit_card' ? 'border-primary bg-primary/5' : 'border-outline-variant/10 hover:border-outline-variant/30'}`}
                >
                  <span className="material-symbols-outlined">{paymentMethod === 'credit_card' ? 'radio_button_checked' : 'radio_button_unchecked'}</span>
                  <div>
                    <p className="font-bold text-sm uppercase tracking-widest">Credit or Debit Card</p>
                    <p className="text-xs text-on-surface-variant">Secure payment via Stripe</p>
                  </div>
                </div>
                <div 
                  onClick={() => setPaymentMethod('cash_on_delivery')}
                  className={`p-6 rounded-2xl border-2 flex items-center gap-4 cursor-pointer transition-all ${paymentMethod === 'cash_on_delivery' ? 'border-primary bg-primary/5' : 'border-outline-variant/10 hover:border-outline-variant/30'}`}
                >
                  <span className="material-symbols-outlined">{paymentMethod === 'cash_on_delivery' ? 'radio_button_checked' : 'radio_button_unchecked'}</span>
                  <div>
                    <p className="font-bold text-sm uppercase tracking-widest">Cash on Delivery</p>
                    <p className="text-xs text-on-surface-variant">Pay when your curated piece arrives</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Order Notes */}
            <section>
              <div className="flex items-center gap-3 mb-8 mt-12">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-sm font-bold">3</span>
                <h2 className="text-2xl font-serif">Order Notes</h2>
              </div>
              <div>
                <textarea 
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Any special requests or delivery instructions? (Optional)" 
                  rows="4"
                  className="w-full p-4 bg-surface-container rounded-xl outline-none border-none text-sm resize-none"
                />
              </div>
            </section>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <div className="bg-surface-container-low p-8 rounded-3xl space-y-8 border border-outline-variant/10 sticky top-32">
                <h2 className="text-2xl font-headline italic border-b border-outline-variant/10 pb-6 text-left">Your Order</h2>
                <div className="max-h-60 overflow-y-auto space-y-6">
                    {cart.items.map(item => (
                        <div key={item.id} className="flex gap-4">
                            <div className="w-16 h-20 bg-surface rounded-lg overflow-hidden flex-shrink-0">
                                <img className="w-full h-full object-cover" src={item.product_image} alt={item.product_name} />
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-bold text-sm text-left">{item.product_name}</p>
                                <p className="text-[10px] uppercase tracking-widest text-outline-variant text-left">{item.color_variant_name} x {item.quantity}</p>
                                <p className="text-sm font-bold text-primary mt-1 text-left">${item.product_price}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="pt-6 border-t border-outline-variant/10 space-y-6">
                    <div className="space-y-4">
                        <div className="flex justify-between text-sm">
                            <span className="text-outline-variant uppercase tracking-widest font-bold">Subtotal</span>
                            <span className="font-headline">${subtotal.toFixed(2)}</span>
                        </div>
                        {appliedPromo && (
                           <div className="flex justify-between text-sm text-primary">
                               <span className="uppercase tracking-widest font-bold">Promo ({appliedPromo.code})</span>
                               <span className="font-headline">-${discountAmount.toFixed(2)}</span>
                           </div>
                        )}
                        <div className="flex justify-between text-sm">
                            <span className="text-outline-variant uppercase tracking-widest font-bold">Tax (8%)</span>
                            <span className="font-headline">${tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-outline-variant uppercase tracking-widest font-bold">Shipping</span>
                            <span className="font-headline">${shipping.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-end pt-4 border-t border-outline-variant/20">
                            <span className="text-xl font-headline italic">Total</span>
                            <span className="text-3xl font-headline text-primary">${total.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="space-y-3 text-left">
                        <p className="text-left text-[10px] font-bold uppercase tracking-widest text-stone-400">Promo Code</p>
                        <div className="flex gap-2">
                            <input 
                              placeholder="Enter Code" 
                              className="flex-1 p-3 bg-surface border-none rounded-xl text-xs outline-none"
                              value={promoCodeInput}
                              onChange={e => setPromoCodeInput(e.target.value)}
                            />
                            <button type="button" onClick={handleApplyPromo} className="px-6 bg-stone-900 text-white text-[10px] uppercase font-bold tracking-widest rounded-xl hover:bg-stone-700 transition-all">Apply</button>
                        </div>
                        {promoError && <p className="text-[10px] text-error font-bold uppercase tracking-widest text-left">{promoError}</p>}
                    </div>

                    <button 
                       form="checkout-form"
                       disabled={submitting}
                       className="w-full bg-primary text-on-primary py-5 rounded-xl font-label text-xs uppercase tracking-[0.2em] font-bold shadow-xl shadow-primary/10 hover:opacity-90 disabled:opacity-50 transition-all flex flex-col items-center justify-center min-h-[70px]"
                    >
                      {submitting ? (
                        <>
                          <span className="animate-pulse">{processingStatus}</span>
                        </>
                      ) : 'Complete Purchase'}
                    </button>
                </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
