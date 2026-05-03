import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { productAPI } from '../services/api';
import Navbar from '../components/Navbar';

function StarRating({ rating, reviews }) {
  return (
    <div className="flex items-center space-x-1 text-xs text-primary pt-2">
      {[1,2,3,4,5].map(i => (
        <span key={i} className="material-symbols-outlined text-xs" style={i <= rating ? { fontVariationSettings: "'FILL' 1" } : {}}>star</span>
      ))}
      <span className="ml-2 text-on-surface-variant">({reviews || 0})</span>
    </div>
  );
}

export default function ProductListing() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const categoryParam = searchParams.get('category') || '';
  const subcategoryParam = searchParams.get('subcategory') || '';
  const materialParam = searchParams.get('material') || '';
  const searchParam = searchParams.get('search') || '';
  
  const [products, setProducts] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [fetchError, setFetchError] = useState(null);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setFetchError(null);
        const params = {};
        if (categoryParam) params.category = categoryParam;
        if (subcategoryParam) params.subcategory = subcategoryParam;
        if (materialParam) params.material = materialParam;
        if (searchParam) params.search = searchParam;
        
        const { data } = await productAPI.getProducts(params);
        const items = data.results || data;
        setProducts(items);
        
        // Extract unique materials from loaded products
        const uniqueMaterials = [...new Set(items.map(p => p.material).filter(Boolean))].sort();
        setMaterials(uniqueMaterials);
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setFetchError(err.message || 'Error occurred');
      }
    };
    fetchProducts();
  }, [categoryParam, subcategoryParam, materialParam, searchParam]);

  // Fetch subcategories when category changes
  useEffect(() => {
    const fetchSubcategories = async () => {
      try {
        if (!categoryParam) {
           setSubcategories([]);
           return;
        }
        const { data } = await productAPI.getSubcategories({ category: categoryParam });
        setSubcategories(data.results || data);
      } catch (err) {
        console.error("Failed to fetch subcategories:", err);
      }
    };
    fetchSubcategories();
  }, [categoryParam]);

  const handleSubcategoryClick = (sub) => {
    const params = new URLSearchParams(searchParams);
    if (sub === subcategoryParam) {
      params.delete('subcategory');
    } else {
      params.set('subcategory', sub);
    }
    navigate(`/products?${params.toString()}`);
  };

  const handleMaterialClick = (mat) => {
    const params = new URLSearchParams(searchParams);
    if (mat === materialParam) {
      params.delete('material');
    } else {
      params.set('material', mat);
    }
    navigate(`/products?${params.toString()}`);
  };

  const handleClearFilters = () => {
    if (categoryParam) {
      navigate(`/products?category=${categoryParam}`);
    } else {
      navigate('/products');
    }
  };

  const hasActiveFilters = subcategoryParam || materialParam;

  return (
    <div className="bg-background text-on-background selection:bg-primary-container">
      <Navbar />

      <main className="pt-32 pb-24 px-8 max-w-[1920px] mx-auto">
        <div className="mb-20">
          <h1 className="text-6xl md:text-8xl font-serif italic tracking-tight text-on-background mb-4 capitalize">
            {searchParam ? `Search: "${searchParam}"` : (categoryParam ? `${categoryParam} Collection` : 'All Collections')}
          </h1>
          <p className="text-on-surface-variant max-w-2xl text-lg font-body leading-relaxed text-left">Pieces curated to hold the space between moments of rest and gathering. Crafted from the earth, designed for the soul.</p>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Sidebar */}
          <aside className="w-full lg:w-72 flex-shrink-0">
            <div className="sticky top-32 space-y-12">
              {/* Subcategories */}
              {subcategories.length > 0 && (
                <div>
                  <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-400 mb-6 font-sans">Categories</h3>
                  <div className="space-y-4">
                    {subcategories.map((sub, idx) => (
                      <button 
                        key={sub || idx} 
                        onClick={() => handleSubcategoryClick(sub)}
                        className={`block text-sm font-sans tracking-wide transition-all duration-300 ${subcategoryParam === sub ? 'text-primary translate-x-2' : 'text-stone-500 hover:text-stone-900 hover:translate-x-1'}`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Materials */}
              {materials.length > 0 && (
                <div>
                  <h3 className="text-[10px] uppercase tracking-[0.2em] font-bold text-stone-400 mb-6 font-sans">Material</h3>
                  <div className="space-y-4">
                    {materials.map(mat => (
                      <button 
                        key={mat} 
                        onClick={() => handleMaterialClick(mat)}
                        className={`block text-sm font-sans tracking-wide transition-all duration-300 ${materialParam === mat ? 'text-primary translate-x-2' : 'text-stone-500 hover:text-stone-900 hover:translate-x-1'}`}
                      >
                        {mat}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {hasActiveFilters && (
                <button 
                  onClick={handleClearFilters}
                  className="text-[10px] uppercase tracking-widest font-bold text-[#77574d] border-b border-[#77574d] pb-1 hover:opacity-70 transition-all"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {fetchError ? (
              <div className="text-center py-20 bg-surface-container rounded-3xl border border-outline-variant/10">
                <p className="font-serif italic text-2xl mb-4 text-primary">{fetchError}</p>
                <button onClick={() => window.location.reload()} className="text-sm font-sans uppercase tracking-widest text-stone-500 hover:text-stone-900 border-b border-stone-500">Try Again</button>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 bg-surface-container rounded-3xl border border-outline-variant/10">
                <p className="font-serif italic text-2xl text-stone-400">No pieces found in this curation.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-16">
                {products.map((product) => (
                  <Link key={product.id} to={`/products/${product.slug}`} className="group">
                    <div className="relative aspect-[4/5] bg-stone-100 overflow-hidden mb-6">
                      <img 
                        src={product.primary_image} 
                        alt={product.name}
                        className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-110 group-hover:opacity-90"
                      />
                      {product.stock <= 0 && (
                        <div className="absolute inset-0 bg-stone-900/40 flex items-center justify-center backdrop-blur-sm">
                          <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-white border-y border-white/50 py-2 px-4">Sold Out</span>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-between items-start">
                      <div className="text-left">
                        <h3 className="text-lg font-serif italic text-stone-900 mb-1 group-hover:text-primary transition-colors text-left">{product.name}</h3>
                        <p className="text-xs font-sans uppercase tracking-widest text-stone-400 text-left">{product.category_name} {product.subcategory_name && `• ${product.subcategory_name}`}</p>
                        <p className="text-sm font-serif text-stone-900 mt-3 text-left">${product.price}</p>
                      </div>
                      <StarRating rating={product.average_rating || 5} reviews={product.reviews_count || 0} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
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
