import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ transparent = false }) {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('token');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinks = [
    { name: 'Lounge', to: '/products?category=lounge' },
    { name: 'Dining', to: '/products?category=dining' },
    { name: 'Bedroom', to: '/products?category=bedroom' },
    { name: 'Lighting', to: '/products?category=lighting' },
    { name: 'Textiles', to: '/products?category=textiles' },
  ];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${transparent ? 'bg-transparent' : 'bg-[#fafaf5]/90 backdrop-blur-xl border-b border-outline-variant/10'}`}>
      <div className="flex justify-between items-center w-full px-8 py-6 max-w-[1920px] mx-auto">
        {/* Left Side: Desktop Links */}
        <div className="flex-1 hidden md:flex gap-8">
          {navLinks.slice(0, 3).map((link) => (
            <Link 
              key={link.name}
              className="text-stone-500 hover:text-stone-900 transition-all duration-300 ease-in-out hover:opacity-70 font-sans uppercase tracking-widest text-xs" 
              to={link.to}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Center: Logo */}
        <div className="flex-1 flex justify-center">
          <Link to="/" className="text-2xl font-serif italic text-stone-900 tracking-tighter">House of Us</Link>
        </div>

        {/* Right Side: Desktop Links + Icons */}
        <div className="flex-1 flex justify-end items-center gap-6">
          <div className="hidden lg:flex gap-8 mr-8">
            {navLinks.slice(3).map((link) => (
              <Link 
                key={link.name}
                className="text-stone-500 hover:text-stone-900 transition-all duration-300 ease-in-out hover:opacity-70 font-sans uppercase tracking-widest text-xs" 
                to={link.to}
              >
                {link.name}
              </Link>
            ))}
          </div>
          
          <div className="flex items-center gap-4 text-[#77574d]">
            <form onSubmit={handleSearch} className="flex items-center">
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-transparent border-b border-transparent focus:border-[#77574d] outline-none px-2 py-1 w-20 focus:w-48 transition-all duration-300 text-sm font-sans placeholder:text-stone-400"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="material-symbols-outlined cursor-pointer transition-all duration-300 ease-in-out hover:opacity-70 bg-transparent border-none">search</button>
            </form>

            <Link to="/cart" className="hover:opacity-70 transition-all duration-300">
               <span className="material-symbols-outlined">shopping_bag</span>
            </Link>

            <Link to={isLoggedIn ? "/profile" : "/login"} className="hover:opacity-70 transition-all duration-300">
               <span className="material-symbols-outlined">{isLoggedIn ? 'account_circle' : 'person'}</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
