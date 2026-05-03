import React from 'react';
import { Link } from 'react-router-dom';

export default function OrderSuccess() {
  return (
    <div className="bg-background text-on-surface selection:bg-primary-container">
      <header className="fixed top-0 w-full flex justify-between items-center px-8 py-6 h-20 bg-[#fafaf5]/80 backdrop-blur-md z-50">
        <Link to="/" className="text-2xl font-serif font-medium tracking-tighter text-[#2e342d]">House of Us</Link>
        <div className="flex items-center gap-6">
          <Link to="/profile"><span className="material-symbols-outlined text-on-surface-variant cursor-pointer hover:text-primary transition-colors">account_circle</span></Link>
        </div>
      </header>

      <main className="pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 flex flex-col space-y-8">
            <div className="space-y-4">
              <span className="text-primary font-body uppercase tracking-[0.2em] text-xs font-semibold">Confirmation</span>
              <h1 className="text-5xl md:text-7xl font-serif tracking-tight text-on-background leading-tight">Thank You for Your Order</h1>
              <p className="text-lg text-on-surface-variant font-light max-w-lg leading-relaxed">Your pieces have been selected and are being prepared by our curators. We are honored to be part of your home's journey.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link to="/" className="bg-primary text-on-primary rounded-full px-8 py-4 font-label text-sm font-medium hover:bg-primary-dim transition-all duration-300 shadow-sm active:scale-95 text-center">Continue Shopping</Link>
              <Link to="/orders" className="bg-transparent text-primary rounded-full px-8 py-4 font-label text-sm font-medium hover:bg-surface-container-low transition-all duration-300 active:scale-95 text-center">View Order History</Link>
            </div>
            <div className="relative pt-12 pr-12 hidden md:block">
              <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-surface-container shadow-sm">
                <img className="w-full h-full object-cover" alt="Living room" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDldFiF7JhkC_YQqDSwflWrYiIc6ayDidC6VbKe3nzCUOzH3OL7fxeH_na1talhSdk0TkRZG8JIYdLI69RCKGZOk2jlhjBNb_g4VU-v5Af9REy87rP9zKKDfZ_AuCheMoy4FT7l3nLsJssfnPp-lKCNMiFy23HmvwSf028LzYoxfxRXyz23sf6qqG1xXSKZac9NVzW2AZhlp-3d8PlhiVmJ2p45er6VlSWXudzV9tEuEuRA102Cexp-045-l1hGGSJ9VlR4jaOm_g" />
              </div>
              <div className="absolute -bottom-6 -right-6 w-48 h-48 rounded-xl border-[12px] border-background overflow-hidden shadow-lg transform rotate-3">
                <img className="w-full h-full object-cover" alt="Ceramic vase detail" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDPrqCXuz6huC4vjHjKfUD5UM4ZX3B92CltuhQyfI2NbWc4qf0pU1ORwebiWknDLro6mZNa-SkLm3i--4jB5IGoW7CVB_4dPxIAlNJGZAtcS1K7TEysKsmUtmXRmEcylbhXLQugXg0sr7GyHNlIdcX5kCJD582xak6AZ9AV7tqwBBtIUMnQZqYt42Q8hMh2wY1GogiudPWoZcaesbVxWBEp0h0OplEpYxnbi1szPusZGYNbEKYMaafCv60yjrM5O5X8lXKMwqbmmQ" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 sticky top-32">
            <div className="bg-surface-container-low rounded-xl p-8 space-y-8">
              <div className="flex justify-between items-baseline border-b border-outline-variant/10 pb-6">
                <div className="space-y-1"><h2 className="text-xs uppercase tracking-widest text-on-surface-variant font-semibold">Order Number</h2><p className="text-xl font-serif text-on-surface">#HU-88219</p></div>
                <span className="text-xs text-on-surface-variant font-body">Dec 14, 2024</span>
              </div>
              <div className="space-y-6">
                <h3 className="text-sm font-semibold tracking-wide text-on-surface">Order Summary</h3>
                <div className="flex gap-4">
                  <div className="w-20 h-24 bg-surface-container-highest rounded-lg flex-shrink-0 overflow-hidden"><img className="w-full h-full object-cover" alt="Holloway Armchair" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCqdRT_vZqz0sBQ_-k2vmUyDiKWSvH7-ffTgXftl5qceo3QaV9n0brYjtJ14IeDUhFXU5Ac9DP7-U-BIoW4OZQ4CzI6vdkW-ijUXYSPC7N09bcaah01G7aHHeQdy3weEDmXyvGteeoeSwv_qU1oZyQ1FFJVrUfgWMiKe8L_Ch2NFoiwpUz3DzMVxTEKN0ss2a7JckI0VqpfMKBZerTBDjoHKdbarepYgeUC_aj8nL7jeek8qcpAs-IC29pk5sDQrsmgdtzWwzKbGg" /></div>
                  <div className="flex flex-col justify-center flex-grow"><p className="text-sm font-medium text-on-surface">Holloway Armchair</p><p className="text-xs text-on-surface-variant">Linen / Charcoal</p><p className="text-sm font-semibold mt-1 text-primary">$1,240.00</p></div>
                </div>
                <div className="flex gap-4">
                  <div className="w-20 h-24 bg-surface-container-highest rounded-lg flex-shrink-0 overflow-hidden"><img className="w-full h-full object-cover" alt="Crescent Marble Table" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDO9_utrrtx05JUthHPeet2c9TLJfwui6qSTU5Z3limR3gqL6rJX5e-_D2HM7Apw4GP4wdj_ZcT8yS6leBNbsPc4z7GfFoDMkps2KMiC0Xx5V-8LTY-9RP2TIsAqH2vSU-MXq6sQAuGjRddnP7NkRDHu4njbH-m3WKgyuNXZdlAlUVDHHnYQ2Cyopjt_y284tVD4_GDvOzeqE5NP-m7KnLfJ4hetRcCk1GNKFtH9bWokn8O6LKqa_51vVRREj-ENCSHCVHPEjB6Qg" /></div>
                  <div className="flex flex-col justify-center flex-grow"><p className="text-sm font-medium text-on-surface">Crescent Marble Table</p><p className="text-xs text-on-surface-variant">Standard / Carrara</p><p className="text-sm font-semibold mt-1 text-primary">$580.00</p></div>
                </div>
              </div>
              <div className="space-y-3 pt-6 border-t border-outline-variant/10">
                <div className="flex justify-between text-sm"><span className="text-on-surface-variant">Subtotal</span><span className="text-on-surface font-medium">$1,820.00</span></div>
                <div className="flex justify-between text-sm"><span className="text-on-surface-variant">Shipping</span><span className="text-on-surface font-medium">Complimentary</span></div>
                <div className="flex justify-between text-lg font-serif pt-4"><span className="text-on-surface">Total</span><span className="text-primary">$1,820.00</span></div>
              </div>
              <div className="bg-surface-container-highest/30 p-4 rounded-lg flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-xl">local_shipping</span>
                <div><p className="text-xs font-semibold text-on-surface">Est. Delivery: Dec 20 — Dec 22</p><p className="text-[10px] text-on-surface-variant mt-0.5 leading-tight">A tracking link will be sent to your email once the courier is dispatched.</p></div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full px-12 py-12 grid grid-cols-1 md:grid-cols-2 gap-8 bg-stone-100 mt-24">
        <div><div className="font-serif text-xl italic text-stone-800 mb-4">House of Us</div><p className="font-sans text-xs uppercase tracking-widest text-stone-500">© 2024 House of Us. Curated Living.</p></div>
        <div className="flex flex-wrap gap-x-8 gap-y-4 md:justify-end items-center">
          <a className="font-sans text-xs uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors duration-500" href="#">Sustainability</a>
          <a className="font-sans text-xs uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors duration-500" href="#">Shipping</a>
          <a className="font-sans text-xs uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors duration-500" href="#">Returns</a>
          <a className="font-sans text-xs uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-colors duration-500" href="#">Privacy</a>
        </div>
      </footer>
    </div>
  );
}
