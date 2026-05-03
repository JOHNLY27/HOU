import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { productAPI, cartAPI, reviewAPI, wishlistAPI } from '../services/api';
import Navbar from '../components/Navbar';

export default function ProductDetails() {
  const { id: slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedStatus, setAddedStatus] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [togglingWishlist, setTogglingWishlist] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await productAPI.getProductDetails(slug);
        setProduct(data);
        if (data.colors && data.colors.length > 0) {
          setSelectedColor(data.colors[0]);
        }
        if (data.sizes && data.sizes.length > 0) {
          setSelectedSize(data.sizes[0]);
        }
        
        // Fetch reviews
        const reviewsRes = await reviewAPI.getReviews(slug);
        setReviews(reviewsRes.data.results || reviewsRes.data);

        // Check if wishlisted
        if (localStorage.getItem('token')) {
          try {
            const wishlistRes = await wishlistAPI.getWishlist();
            if (wishlistRes.data.some(w => (w.product === data.id || w.product_detail?.id === data.id))) {
              setIsWishlisted(true);
            }
          } catch (e) {
            console.error(e);
          }
        }
      } catch (error) {
        console.error("Failed to fetch product:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
       alert('Please login first!');
       navigate('/login');
       return;
    }
    setSubmittingReview(true);
    try {
      await reviewAPI.createReview(slug, newReview);
      setNewReview({ rating: 5, comment: '' });
      const reviewsRes = await reviewAPI.getReviews(slug);
      setReviews(reviewsRes.data.results || reviewsRes.data);
      alert('Review posted successfully!');
    } catch (e) {
      let msg = 'An error occurred while posting your review.';
      if (e.response?.data) {
        if (typeof e.response.data === 'string') msg = e.response.data;
        else if (e.response.data.error || e.response.data.detail) msg = e.response.data.error || e.response.data.detail;
        else {
          // Flatten field-specific errors: { "product": ["required"], "comment": ["short"] }
          msg = Object.entries(e.response.data)
            .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`)
            .join(' | ');
        }
      }
      alert(`Submission failed: ${msg}`);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleToggleWishlist = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please login first!");
      navigate('/login');
      return;
    }
    setTogglingWishlist(true);
    try {
      if (isWishlisted) {
        await wishlistAPI.toggleWishlist(product.id);
        setIsWishlisted(false);
      } else {
        await wishlistAPI.toggleWishlist(product.id);
        setIsWishlisted(true);
      }
    } catch (err) {
      console.error("Wishlist error:", err);
    } finally {
      setTogglingWishlist(false);
    }
  };

  const handleAddToCart = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please login first!");
      navigate('/login');
      return;
    }
    
    setAddingToCart(true);
    try {
      await cartAPI.addToCart({
        product: product.id,
        quantity: 1,
        color_variant: selectedColor ? selectedColor.id : null,
        size_variant: selectedSize ? selectedSize.id : null
      });
      setAddedStatus(true);
      setTimeout(() => {
        setAddedStatus(false);
        navigate('/cart');
      }, 800);
    } catch (error) {
      console.error("Failed to add to cart:", error);
      alert("Failed to add to cart. Please try again.");
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return <div className="text-center pt-40 p-8 font-serif italic text-2xl">Loading...</div>;
  if (!product) return <div className="text-center pt-40 p-8 font-serif italic text-2xl">Product not found</div>;

  const images = product.images && product.images.length > 0 ? product.images.map(img => img.image_url) : ['https://via.placeholder.com/600x800'];
  const displayImage = selectedImage || images[0];

  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen flex flex-col">
      <Navbar />

      <main className="pt-32 pb-24 px-6 md:px-12 lg:px-24 max-w-[1920px] mx-auto flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
          {/* Gallery */}
          <div className="lg:col-span-7 flex flex-col md:flex-row-reverse gap-6">
            <div className="flex-1">
              <div className="aspect-[4/5] rounded-xl overflow-hidden bg-surface-container-low transition-opacity duration-300">
                <img alt={product.name} className="w-full h-full object-cover" src={displayImage} />
              </div>
            </div>
            <div className="flex md:flex-col gap-4 overflow-x-auto md:overflow-y-auto hide-scrollbar md:w-24">
              {images.map((src, i) => (
                <div 
                  key={i} 
                  onClick={() => setSelectedImage(src)}
                  className={`flex-shrink-0 w-20 h-24 rounded-lg overflow-hidden cursor-pointer border-2 transition-all duration-300 ${displayImage === src ? 'border-primary' : 'border-transparent'}`}
                >
                  <img src={src} alt={`Point ${i}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-5 space-y-10 text-left">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <h1 className="text-4xl md:text-5xl font-serif italic text-stone-900 leading-tight text-left">{product.name}</h1>
                <button 
                  onClick={handleToggleWishlist}
                  disabled={togglingWishlist}
                  className={`p-3 rounded-full transition-all duration-300 ${isWishlisted ? 'bg-primary/10 text-primary' : 'bg-surface-container hover:bg-surface-container-high text-stone-400'}`}
                >
                  <span className="material-symbols-outlined" style={isWishlisted ? { fontVariationSettings: "'FILL' 1" } : {}}>favorite</span>
                </button>
              </div>
              <p className="text-2xl font-serif text-primary">${product.price}</p>
              <div className="flex items-center gap-4 py-2 border-y border-outline-variant/10">
                <div className="flex text-primary">
                  {[1,2,3,4,5].map(i => (
                    <span key={i} className="material-symbols-outlined text-sm" style={i <= (product.rating || 5) ? { fontVariationSettings: "'FILL' 1" } : {}}>star</span>
                  ))}
                </div>
                <span className="text-xs uppercase tracking-widest text-[#77574d] opacity-60 font-bold">{product.review_count || 0} Reviews</span>
              </div>
            </div>

            <p className="text-stone-500 leading-relaxed text-lg text-left">{product.short_description || product.description}</p>

            <div className="space-y-8">
              {/* Size Selector */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="space-y-4">
                  <div className="flex justify-between text-xs uppercase tracking-widest font-bold text-stone-400">
                    <span>Select Size</span>
                    <span>{selectedSize?.size_name}</span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {product.sizes.map(size => (
                      <button 
                        key={size.id}
                        onClick={() => setSelectedSize(size)}
                        className={`px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-300 border ${selectedSize?.id === size.id ? 'bg-primary text-on-primary border-primary' : 'bg-surface hover:border-stone-400 border-outline-variant/30 text-stone-500'}`}
                      >
                        {size.size_name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selector */}
              {product.colors && product.colors.length > 0 && (
                <div className="space-y-4">
                   <div className="flex justify-between text-xs uppercase tracking-widest font-bold text-stone-400">
                    <span>Available Curation</span>
                    <span>{selectedColor?.color_name}</span>
                  </div>
                  <div className="flex gap-4">
                    {product.colors.map(color => (
                        <div 
                          key={color.id}
                          onClick={() => {
                              setSelectedColor(color);
                              if (color.image_url) setSelectedImage(color.image_url);
                          }}
                          className={`w-12 h-12 rounded-full cursor-pointer p-1 transition-all duration-300 border-2 ${selectedColor?.id === color.id ? 'border-primary' : 'border-transparent'}`}
                        >
                          <div className="w-full h-full rounded-full border border-stone-200" style={{ backgroundColor: color.hex_code || '#FFFFFF' }}></div>
                        </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button 
              disabled={product.stock <= 0 || addingToCart || addedStatus}
              onClick={handleAddToCart}
              className={`w-full py-5 rounded-xl font-sans uppercase tracking-[0.2em] text-sm font-bold transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-[0.98] ${addedStatus ? 'bg-green-600 text-white' : 'bg-[#77574d] text-white hover:bg-[#5a423a]'}`}
            >
              {addedStatus ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined">check_circle</span>
                  Added to Collection
                </span>
              ) : (
                addingToCart ? 'Curating...' : (product.stock > 0 ? 'Add to Collection' : 'Sold Out')
              )}
            </button>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mt-32 border-t border-outline-variant/10 pt-24">
          <div className="max-w-4xl mx-auto space-y-16">
            <div className="flex justify-between items-end">
               <div className="space-y-2 text-left">
                  <h2 className="text-4xl font-serif italic text-left">Customer Impressions</h2>
                  <p className="text-stone-400 text-sm font-sans uppercase tracking-widest text-left">Shared by our community</p>
               </div>
               <div className="text-right">
                  <span className="text-5xl font-serif text-primary">{product.rating || '5.0'}</span>
                  <p className="text-[10px] uppercase tracking-widest font-bold text-stone-400 mt-2">Overall Quality</p>
               </div>
            </div>

            {/* Write Review */}
            <div className="bg-surface-container-low p-10 rounded-2xl border border-outline-variant/5">
              <h3 className="text-xl font-serif mb-8 text-left">Leave your thoughts</h3>
              <form onSubmit={handleReviewSubmit} className="space-y-6">
                <div>
                  <div className="flex gap-2 text-primary mb-2">
                    {[1,2,3,4,5].map(star => (
                      <span 
                        key={star} 
                        onClick={() => setNewReview({...newReview, rating: star})}
                        className="material-symbols-outlined cursor-pointer transition-transform hover:scale-110"
                        style={{ fontVariationSettings: star <= newReview.rating ? "'FILL' 1" : "'FILL' 0" }}
                      >star</span>
                    ))}
                  </div>
                </div>
                <textarea 
                  required
                  className="w-full bg-surface border-none p-6 rounded-xl text-stone-600 outline-none min-h-[150px] placeholder:text-stone-300 placeholder:italic"
                  placeholder="Tell us about the texture, form, and feeling..."
                  value={newReview.comment}
                  onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
                />
                <button 
                  disabled={submittingReview}
                  type="submit" 
                  className="bg-primary text-on-primary px-10 py-4 rounded-full text-xs uppercase tracking-widest font-bold hover:bg-primary-dim transition-all"
                >
                  {submittingReview ? 'Posting...' : 'Share Review'}
                </button>
              </form>
            </div>

            {/* Review List */}
            <div className="space-y-8">
              {reviews.map(review => (
                <div key={review.id} className="border-b border-outline-variant/5 pb-8">
                  <div className="flex justify-between mb-4">
                    <div className="flex gap-1 text-primary">
                       {[1,2,3,4,5].map(i => (
                         <span key={i} className="material-symbols-outlined text-xs" style={i <= review.rating ? { fontVariationSettings: "'FILL' 1" } : {}}>star</span>
                       ))}
                    </div>
                    <span className="text-[10px] uppercase tracking-widest text-stone-400">{new Date(review.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-stone-600 font-serif italic text-lg leading-relaxed text-left">"{review.comment}"</p>
                  <p className="mt-4 text-[10px] uppercase tracking-[0.2em] font-bold text-stone-400 text-left">By {review.username || 'Verified Resident'}</p>
                </div>
              ))}
              {reviews.length === 0 && <p className="text-center italic text-stone-400 font-serif py-10 text-xl">Be the first to share your impressions of this piece.</p>}
            </div>
          </div>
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
