import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productAPI } from '../services/api';
import Navbar from '../components/Navbar';
import axios from 'axios'; // For dynamic promo fetch if not in productAPI

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, promoRes] = await Promise.all([
          productAPI.getFeaturedProducts(),
          axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/promo-codes/`)
        ]);
        setFeaturedProducts(prodRes.data.results || prodRes.data);
        setPromos(promoRes.data.results || promoRes.data);
      } catch (error) {
        console.error("Failed to load homepage data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="bg-background text-on-background font-body selection:bg-primary-container selection:text-on-primary-container min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden bg-surface-container-low mt-20">
        <div className="absolute inset-0 opacity-30">
           <img src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1920&q=80&auto=format&fit=crop" className="w-full h-full object-cover" alt="Modern luxury interior" />
        </div>
        <div className="relative z-10 text-center px-8 flex flex-col items-center">
          <span className="font-label uppercase tracking-[0.4em] text-[10px] text-primary mb-8 animate-fade-in block">Established 1994 • Kyoto | Paris</span>
          <h1 className="text-6xl md:text-9xl font-serif italic tracking-tighter text-on-background mb-10 leading-[0.9] max-w-4xl">
            Space for the <span className="block italic text-primary">Intentional Soul</span>
          </h1>
          <p className="text-lg md:text-xl font-body text-on-background/80 mb-12 max-w-md leading-relaxed text-center">
            Curating spaces that breathe. Explore our collection of hand-crafted furniture designed for the modern sanctuary.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Link className="inline-flex items-center group" to="/products">
              <span className="bg-primary text-on-primary px-12 py-5 rounded-full font-label uppercase tracking-widest text-xs transition-all duration-300 ease-in-out group-hover:bg-primary-dim shadow-xl shadow-primary/10">
                Explore Collection
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Dynamic Promo Banner */}
      {promos.length > 0 && (
        <section className="bg-primary py-4 overflow-hidden relative group cursor-pointer" onClick={() => navigate('/products')}>
          <div className="flex whitespace-nowrap animate-marquee group-hover:[animation-play-state:paused]">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="flex items-center mx-8">
                {promos.map((promo, idx) => (
                  <React.Fragment key={promo.id}>
                    <span className="text-on-primary font-label text-[10px] uppercase tracking-[0.4em] font-bold">
                      Limited Time: Use Code <span className="bg-white text-primary px-3 py-1 rounded ml-2 font-black">{promo.code}</span> for {Math.round(promo.discount_percentage)}% Off
                    </span>
                    <span className="material-symbols-outlined text-on-primary mx-8 text-sm">sparkles</span>
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="py-32 px-8 max-w-[1920px] mx-auto bg-surface">
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
          <div className="max-w-xl">
            <span className="font-label uppercase tracking-widest text-xs text-primary mb-4 block">Essentials</span>
            <h2 className="text-4xl md:text-5xl font-serif italic text-on-background text-left">Featured Objects</h2>
          </div>
          <Link className="font-label uppercase tracking-widest text-xs border-b border-stone-300 pb-1 hover:border-primary transition-colors" to="/products">View All Works</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
          {featuredProducts.map((p, i) => (
            <Link to={`/products/${p.slug}`} key={p.id} className={`group cursor-pointer ${i % 2 !== 0 ? 'mt-12 md:mt-24 lg:mt-12' : ''}`}>
              <div className="aspect-[3/4] mb-8 overflow-hidden rounded-xl bg-surface-container-low">
                <img 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                  alt={p.name} 
                  src={p.primary_image || 'https://via.placeholder.com/400x500'} 
                />
              </div>
              <h3 className="font-serif italic text-xl mb-1 text-left">{p.name}</h3>
              <p className="text-stone-500 text-sm mb-4 text-left">{p.material || 'Selected Piece'}</p>
              <p className="font-body text-primary text-left">${p.price}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Shop by Category */}
      <section className="py-24 bg-surface-container-low">
        <div className="px-8 max-w-[1920px] mx-auto">
          <h2 className="text-3xl font-serif italic text-center mb-16">Shop by Environment</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-1">
            <Link to="/products?category=lounge" className="relative h-[600px] group overflow-hidden cursor-pointer">
              <img className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt="Lounge" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDX5tdSq19ZTd2qycHx7vByWIHSY5HK8VrvljDUE5e1rTGiNLRmpnvYsFSQLGsJijrCKS8eJX6bF6F-C53zZMOnusHsXdNWPuNch-o4sI7pp7NgixijVT1woyjTZJq5rJUnfsqua5lSbERC8sygDg3vw-HXmMDVNhhr7H10uloS0mLvVtqCxELmtU8BRAQ0gOhUCbR0m14syQwgjVa87pm05HB5s9LgkGVzebyKbaFOCNggdyB91RIMwhitvZUQjM93JEe96fcBZQ" />
              <div className="absolute inset-0 bg-stone-900/20 group-hover:bg-stone-900/40 transition-colors"></div>
              <div className="absolute bottom-12 left-12">
                <h3 className="text-3xl font-serif italic text-white mb-4">Lounge</h3>
                <span className="text-white font-label uppercase tracking-widest text-xs border-b border-white pb-1 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">Enter Room</span>
              </div>
            </Link>
            <Link to="/products?category=dining" className="relative h-[600px] group overflow-hidden cursor-pointer">
              <img className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt="Dining" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDzn5uOTH8kDhislBNs5VUl8qHkvV-HmnyQTKcw16MN2FlnSkpcR0sLUzSdhIK_5OXNtzh1Yzul_XnAJJx4tjIhMEC9YpOcSC1AI1YDIBuNLB9tLyf95z_ErgaECbKqKZ_ftEt7sWWNezbuLQJhs20v5nl0x3CU7gFuYr3Q32qAfCOLtCIi6U-MX7YrBXU_iqDi_Nay5AMfdGqS5_drHrIvDmkQUYpMn9gKyfCftxKZDEBkUtv33In24PAangqvPGii9kkFMJGyng" />
              <div className="absolute inset-0 bg-stone-900/20 group-hover:bg-stone-900/40 transition-colors"></div>
              <div className="absolute bottom-12 left-12">
                <h3 className="text-3xl font-serif italic text-white mb-4">Dining</h3>
                <span className="text-white font-label uppercase tracking-widest text-xs border-b border-white pb-1 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">Enter Room</span>
              </div>
            </Link>
            <Link to="/products?category=bedroom" className="relative h-[600px] group overflow-hidden cursor-pointer">
              <img className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt="Bedroom" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAkqH6KEu0qj6yuwoW9C3Hz9k7bd7UYH-Jh-Dh_kBU5ylEfd3FBCN2jkBbhgQOYS6vvoyxLQcuyW0lULwCpkBpoTq8BaQWxWGilSZtWBqMR9gzN_cpsMhWpPcRjjrfgu5gVl-c_l2qP5yxfMg9eoxpP4fdHjxtbrBsptHGFxzGbgANNLlbGZyacVILtTzkv-UmxYlAQCabLH1puiM-3G7d__Fiq3Lb2brj2JtqZmrQcW87rHxe6JFZkMVXJ3eJYzP9ez9f4kKtwCg" />
              <div className="absolute inset-0 bg-stone-900/20 group-hover:bg-stone-900/40 transition-colors"></div>
              <div className="absolute bottom-12 left-12">
                <h3 className="text-3xl font-serif italic text-white mb-4">Bedroom</h3>
                <span className="text-white font-label uppercase tracking-widest text-xs border-b border-white pb-1 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">Enter Room</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Editorial Section */}
      <section className="py-32 bg-surface">
        <div className="px-8 max-w-[1920px] mx-auto">
          <div className="bg-surface-container flex flex-col md:flex-row items-center rounded-[2rem] overflow-hidden">
            <div className="w-full md:w-1/2 p-12 md:p-24">
              <span className="font-label uppercase tracking-widest text-xs text-primary mb-6 block">Editorial</span>
              <h2 className="text-4xl md:text-6xl font-serif italic text-on-background mb-8 leading-tight text-left">The Sculptural Series</h2>
              <p className="text-lg font-body text-stone-600 mb-12 leading-relaxed text-left">
                A curation of objects that bridge the gap between utility and art. Each piece in the Sculptural Series is hand-finished by master craftsmen in our Kyoto atelier.
              </p>
              <button className="bg-stone-900 text-stone-50 px-12 py-5 rounded-full font-label uppercase tracking-widest text-xs transition-all duration-300 hover:bg-stone-700">
                Read the Story
              </button>
            </div>
            <div className="w-full md:w-1/2 aspect-square md:aspect-auto md:h-[800px]">
              <img className="w-full h-full object-cover" alt="Sculptural Series" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBvzPVTnERlNGUVMrLggQFqnC4VhwaYbcM-_AkUJC_voxR6xt2CJ27bVQeUTu8ozNt2WrgTWgssWIcD-LU8cCWioPsV3FJdM0M8FU4otzVVGUT2Tq6CDZvD6oVDE31Qg6wv5xM9V7KOf_wF2VmJczjTg4zFlXZDwuyWoDNoTvCdiJ1z2uon8-FvJN4tV1PfilQMWXkGZnDEfUmLEQxaIto3NFASNFsu8gJsU9e6K7ef2xQ3wIupc569uvGJDQlbEBrBpSIgvbX1Gw" />
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-32 px-8 bg-surface-container-low border-y border-stone-200/50">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-serif italic text-on-background mb-6">Join the House</h2>
          <p className="text-stone-500 mb-12">Receive curated updates on new arrivals, artisanal stories, and quiet inspirations.</p>
          <form className="flex flex-col md:flex-row gap-4" onSubmit={(e) => e.preventDefault()}>
            <input className="flex-grow px-8 py-4 bg-white border-none rounded-full font-body focus:ring-1 focus:ring-primary focus:outline-none transition-all placeholder:text-stone-400" placeholder="Email Address" type="email" />
            <button className="bg-primary text-on-primary px-10 py-4 rounded-full font-label uppercase tracking-widest text-xs transition-all duration-300 hover:opacity-90" type="submit">
              Subscribe
            </button>
          </form>
          <p className="text-[10px] uppercase tracking-[0.2em] text-stone-400 mt-8">By subscribing you agree to our privacy policy</p>
        </div>
      </section>

      {/* Footer */}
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
