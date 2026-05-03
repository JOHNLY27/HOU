import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

export default function LoginRegister() {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    password2: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [animateState, setAnimateState] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Trigger animation when component mounts or form type changes
    setAnimateState(false);
    const timer = setTimeout(() => setAnimateState(true), 50);
    return () => clearTimeout(timer);
  }, [isLogin]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      if (isLogin) {
        const { data } = await authAPI.login({ username: formData.username, password: formData.password });
        localStorage.setItem('token', data.access);
        navigate('/'); // Navigate to home after successful login
      } else {
        const { data } = await authAPI.register(formData);
        localStorage.setItem('token', data.tokens?.access || data.access);
        navigate('/'); // Navigate to home
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const errorMsg = Object.values(err.response.data).flat().join(' ');
        setError(errorMsg || 'An error occurred.');
      } else {
        setError('Failed to connect to the server.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col md:flex-row overflow-hidden text-on-background antialiased selection:bg-primary-container bg-surface-container-lowest">
      {/* Imagery Section */}
      <section className="hidden md:flex md:w-1/2 lg:w-[55%] relative items-center justify-center p-4 lg:p-6 lg:pr-0">
        <div className="relative w-full h-full overflow-hidden rounded-2xl shadow-2xl">
          <div className="absolute inset-0 bg-stone-900/20 z-10 transition-colors duration-1000 group-hover:bg-stone-900/30"></div>
          <img alt="House of Us Interior" className="w-full h-full object-cover transform scale-105 hover:scale-100 transition-transform duration-[10s]" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD4yNF1THonGBg1vYSuNb_KGXqu9N5BFVhO4Y52z7tVXLA3h8Zwq72RMnXcAc03QlEPILkVBqJwimdNOX52btwzkrh3o2g7whpe-FYC4H4cGtJZoDBYyj2XtwSFWU0ctg1xPZ5Ld6T4ujOjqqbGHc1MnAG8H7RYxMkIPHFuas_p2NAY3tocHTA8o7HTF5jZxNObSN8EvflS_paDWtVqDzH9pozoP9Ah_M2KFp8PRQaD8qVWtZCzmOOF38G1ckCx-mH0d-4vRCyNeA" />
          
          <div className="absolute top-8 left-8 z-20">
             <Link to="/" className="text-2xl font-headline font-medium tracking-tighter text-white drop-shadow-md hover:text-primary-fixed transition-colors">House of Us</Link>
          </div>

          <div className="absolute bottom-16 left-16 right-16 z-20">
            <p className="font-headline text-3xl lg:text-4xl text-white italic leading-relaxed tracking-tight max-w-lg drop-shadow-lg">
              "The space we inhabit defines the quiet moments of our lives."
            </p>
            <div className="w-12 h-px bg-white/50 mt-8 mb-4"></div>
            <p className="font-label text-white/80 uppercase tracking-widest text-[10px] drop-shadow-md">
              Founded in Craft &amp; Quietude
            </p>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="flex-1 flex flex-col items-center justify-center p-8 md:p-12 lg:p-20 bg-surface-container-lowest scroll-y-auto relative">
        {/* Subtle decorative blob */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-primary-fixed/30 blur-3xl opacity-50 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-tertiary-fixed/30 blur-3xl opacity-50 pointer-events-none"></div>

        <div className={`w-full max-w-md space-y-8 z-10 transition-all duration-700 ease-out transform ${animateState ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
          <div className="mb-4 md:hidden text-center w-full">
            <Link to="/" className="text-3xl font-headline font-medium tracking-tighter text-on-background">House of Us</Link>
          </div>
          
          <header className="space-y-3">
            <h1 className="text-4xl lg:text-5xl font-headline tracking-tight text-on-surface">{isLogin ? 'Welcome Back' : 'Join the House'}</h1>
            <p className="text-on-surface-variant font-body text-sm leading-relaxed">
              {isLogin ? 'Sign in to access your curated collection of purposeful design.' : 'Create an account to begin your journey with purposeful design.'}
              <br className="hidden md:block"/>
              <span className="mt-2 inline-block">
                {isLogin ? "Don't have an account? " : 'Already a member? '}
                <button 
                  type="button" 
                  onClick={() => setIsLogin(!isLogin)} 
                  className="text-primary font-medium hover:text-primary-dim underline underline-offset-4 decoration-primary/30 hover:decoration-primary transition-all">
                  {isLogin ? 'Create Account' : 'Sign In'}
                </button>
              </span>
            </p>
          </header>

          {error && (
            <div className={`p-4 rounded-xl bg-error-container/50 text-on-error-container font-body text-sm border border-error/20 flex items-start gap-3 transition-opacity duration-300 ${animateState ? 'opacity-100' : 'opacity-0'}`}>
              <span className="material-symbols-outlined shrink-0 text-error">error</span>
              <p className="pt-0.5">{error}</p>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-4">
              
              <div className="group space-y-1.5">
                <label className="block text-[11px] font-label uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors">Username</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-outline-variant/70 text-[20px] group-focus-within:text-primary transition-colors">person</span>
                  </div>
                  <input required value={formData.username} onChange={handleChange} className="w-full pl-11 pr-4 py-3.5 bg-surface border border-outline-variant/30 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface hover:bg-surface-container-lowest transition-all duration-300" name="username" placeholder="Enter username" type="text" />
                </div>
              </div>

              {!isLogin && (
                <div className={`space-y-4 transition-all duration-500 overflow-hidden ${isLogin ? 'max-h-0 opacity-0' : 'max-h-96 opacity-100'}`}>
                  <div className="group space-y-1.5">
                    <label className="block text-[11px] font-label uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors">Email Address</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <span className="material-symbols-outlined text-outline-variant/70 text-[20px] group-focus-within:text-primary transition-colors">mail</span>
                      </div>
                      <input required={!isLogin} value={formData.email} onChange={handleChange} className="w-full pl-11 pr-4 py-3.5 bg-surface border border-outline-variant/30 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface hover:bg-surface-container-lowest transition-all duration-300" name="email" placeholder="name@example.com" type="email" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="group space-y-1.5">
                      <label className="block text-[11px] font-label uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors">First Name</label>
                      <input required={!isLogin} value={formData.first_name} onChange={handleChange} className="w-full px-4 py-3.5 bg-surface border border-outline-variant/30 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface hover:bg-surface-container-lowest transition-all duration-300" name="first_name" placeholder="First" type="text" />
                    </div>
                    <div className="group space-y-1.5">
                      <label className="block text-[11px] font-label uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors">Last Name</label>
                      <input required={!isLogin} value={formData.last_name} onChange={handleChange} className="w-full px-4 py-3.5 bg-surface border border-outline-variant/30 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface hover:bg-surface-container-lowest transition-all duration-300" name="last_name" placeholder="Last" type="text" />
                    </div>
                  </div>
                </div>
              )}

              <div className="group space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="block text-[11px] font-label uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors">Password</label>
                  {isLogin && <a href="#" className="text-[11px] text-primary hover:text-primary-dim hover:underline transition-all">Forgot password?</a>}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-outline-variant/70 text-[20px] group-focus-within:text-primary transition-colors">lock</span>
                  </div>
                  <input required value={formData.password} onChange={handleChange} className="w-full pl-11 pr-4 py-3.5 bg-surface border border-outline-variant/30 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface hover:bg-surface-container-lowest transition-all duration-300" name="password" placeholder="••••••••" type="password" />
                </div>
              </div>

              {!isLogin && (
                <div className={`group space-y-1.5 transition-all duration-500 overflow-hidden ${isLogin ? 'max-h-0 opacity-0' : 'max-h-24 opacity-100'}`}>
                  <label className="block text-[11px] font-label uppercase tracking-widest text-on-surface-variant group-focus-within:text-primary transition-colors">Confirm Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <span className="material-symbols-outlined text-outline-variant/70 text-[20px] group-focus-within:text-primary transition-colors">lock</span>
                    </div>
                    <input required={!isLogin} value={formData.password2} onChange={handleChange} className="w-full pl-11 pr-4 py-3.5 bg-surface border border-outline-variant/30 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary text-on-surface hover:bg-surface-container-lowest transition-all duration-300" name="password2" placeholder="••••••••" type="password" />
                  </div>
                </div>
              )}

            </div>
            
            <div className="pt-2">
              <button 
                disabled={isSubmitting}
                className="w-full relative flex items-center justify-center bg-primary hover:bg-primary-dim text-on-primary font-label text-xs sm:text-sm uppercase tracking-[0.2em] py-4 px-8 rounded-xl transition-all duration-300 ambient-shadow active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed group overflow-hidden" 
                type="submit">
                <span className={`transition-transform duration-300 ${isSubmitting ? 'scale-0' : 'scale-100'}`}>
                  {isLogin ? 'Enter The House' : 'Register Account'}
                </span>
                {isSubmitting && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-5 h-5 border-2 border-on-primary/30 border-t-on-primary rounded-full animate-spin"></span>
                  </span>
                )}
              </button>
            </div>
          </form>

          <footer className="pt-8 text-center text-on-surface-variant border-t border-outline-variant/20">
            <p className="text-[10px] font-label uppercase tracking-[0.15em] leading-relaxed opacity-70 hover:opacity-100 transition-opacity">
              © {new Date().getFullYear()} House of Us. <br /> By {isLogin ? 'entering' : 'registering'}, you agree to our <br className="md:hidden" /><a className="underline decoration-outline-variant/30 hover:text-primary hover:decoration-primary transition-colors relative z-10" href="#">Terms of Service</a> & <a className="underline decoration-outline-variant/30 hover:text-primary hover:decoration-primary transition-colors relative z-10" href="#">Privacy Policy</a>
            </p>
          </footer>
        </div>
      </section>
    </main>
  );
}
