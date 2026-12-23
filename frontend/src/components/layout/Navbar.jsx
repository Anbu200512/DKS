import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import { navLinks, occasions as fallbackOccasions, categories as fallbackCategories } from '../../data/siteData';
import { cn } from '../../utils/cn';
import api from '../../services/api';
import logo from '../../assets/logo.png';
import { handleImgError } from '../../utils/image';

const navClass = ({ isActive }) => cn('text-sm font-medium transition hover:text-accent', isActive ? 'text-accent' : 'text-ink');

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [q, setQ] = useState('');
  const [navCategories, setNavCategories] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((s) => s.auth);
  const cartItems = useSelector((s) => s.cart.cart?.items || []);
  const wishlistItems = useSelector((s) => s.wishlist.items || []);
  const cartCount = cartItems.reduce((sum, i) => sum + (i.quantity || 0), 0);
  const wishlistCount = wishlistItems.length;

  // Cart/wishlist are loaded and guest-merged by GuestDataSync.
  useEffect(() => { api.get('/categories?type=product').then(r => { const items = (r.data?.data?.items || []).filter(c => !c.parent); setNavCategories(items.length ? items : fallbackCategories); }).catch(() => setNavCategories(fallbackCategories)); }, []);
  useEffect(() => { setMobileOpen(false); setSearchOpen(false); setOpenDropdown(null); }, [location.pathname, location.search]);

  useEffect(() => {
    if (!searchOpen && !mobileOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') { setSearchOpen(false); setMobileOpen(false); } };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [searchOpen, mobileOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const term = q.trim();
    const controller = new AbortController();
    setSuggestions([]);
    setSuggestionsLoading(true);
    const t = setTimeout(() => {
      api.get(`/products?${new URLSearchParams(term ? { q: term, limit: '6' } : { limit: '5' })}`, { signal: controller.signal })
        .then(r => setSuggestions(r.data?.data?.items || []))
        .catch(error => { if (error.name !== 'CanceledError' && error.name !== 'AbortError') setSuggestions([]); })
        .finally(() => { if (!controller.signal.aborted) setSuggestionsLoading(false); });
    }, 100);
    return () => { clearTimeout(t); controller.abort(); };
  }, [q, searchOpen]);

  const submitSearch = (e) => {
    e?.preventDefault();
    const term = q.trim();
    setSearchOpen(false);
    navigate(term ? `/shop?q=${encodeURIComponent(term)}` : '/shop');
  };

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/95 backdrop-blur">
      <div className="container-premium flex h-16 items-center justify-between gap-3 sm:h-20 sm:gap-4">
        <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2">
            <img src={logo} alt="D-KartS" className="h-11 w-auto max-w-[140px] object-contain sm:h-14 sm:max-w-none lg:h-16"  onError={handleImgError} />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.filter((l) => l.path !== '/bulk-orders').map((l) => <NavLink key={l.path + l.label} to={l.path} className={navClass}>{l.label}</NavLink>)}
          <div className="group relative" onMouseEnter={() => setOpenDropdown('categories')} onMouseLeave={() => setOpenDropdown(null)}>
            <button onClick={() => setOpenDropdown((v) => (v === 'categories' ? null : 'categories'))} className="flex items-center gap-1.5 py-2 text-sm font-medium text-ink transition duration-300 hover:text-accent">
              Categories <ChevronDown size={15} className={`text-muted transition duration-300 group-hover:text-accent ${openDropdown === 'categories' ? 'rotate-180 text-accent' : ''}`} />
            </button>
            <div className={`absolute left-1/2 top-full w-[min(620px,calc(100vw-2rem))] -translate-x-1/2 pt-3 transition-all duration-300 ease-out ${openDropdown === 'categories' ? 'visible translate-y-0 opacity-100 pointer-events-auto' : 'invisible translate-y-2 opacity-0 pointer-events-none'}`}>
              <div className="overflow-hidden rounded-[1.5rem] border border-line/80 bg-white/95 p-5 shadow-[0_20px_50px_rgba(34,34,34,0.1)] backdrop-blur-sm">
                <div className="mb-4 flex items-center justify-between border-b border-line/70 pb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">Browse</p>
                    <p className="mt-1 font-heading text-xl text-ink">Gift Categories</p>
                  </div>
                  <Link to="/shop" onClick={() => setOpenDropdown(null)} className="text-xs font-medium text-muted transition hover:text-accent">View all</Link>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(navCategories.length ? navCategories : fallbackCategories).slice(0, 12).map((c) => (
                    <Link key={c.slug || c._id || c.name} to={`/shop?category=${encodeURIComponent(c.name)}`} onClick={() => setOpenDropdown(null)} className="group/item flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-muted transition duration-200 hover:bg-surface hover:text-ink">
                      <span className="font-medium">{c.name}</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-accent/0 transition duration-200 group-hover/item:bg-accent" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="group relative" onMouseEnter={() => setOpenDropdown('occasions')} onMouseLeave={() => setOpenDropdown(null)}>
            <button onClick={() => setOpenDropdown((v) => (v === 'occasions' ? null : 'occasions'))} className="flex items-center gap-1.5 py-2 text-sm font-medium text-ink transition duration-300 hover:text-accent">
              Occasions <ChevronDown size={15} className={`text-muted transition duration-300 group-hover:text-accent ${openDropdown === 'occasions' ? 'rotate-180 text-accent' : ''}`} />
            </button>
            <div className={`absolute left-1/2 top-full z-50 w-72 -translate-x-1/2 pt-3 transition-all duration-300 ease-out ${openDropdown === 'occasions' ? 'visible translate-y-0 opacity-100 pointer-events-auto' : 'invisible translate-y-2 opacity-0 pointer-events-none'}`}>
              <div className="overflow-hidden rounded-[1.5rem] border border-line/80 bg-white/95 p-4 shadow-[0_20px_50px_rgba(34,34,34,0.1)] backdrop-blur-sm">
                <p className="px-2 pb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">Shop by Occasion</p>
                <div className="space-y-1">
                  {fallbackOccasions.map((o) => (
                    <Link key={o} to={`/shop?occasion=${encodeURIComponent(o)}`} onClick={() => setOpenDropdown(null)} className="group/item flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-muted transition duration-200 hover:bg-surface hover:text-ink">
                      <span>{o}</span>
                      <span className="text-accent/0 transition duration-200 group-hover/item:text-accent">→</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <NavLink to="/bulk-orders" className={navClass}>Bulk Orders</NavLink>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <button onClick={() => setSearchOpen(true)} aria-label="Search" className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface hover:text-accent"><Search size={20} /></button>
          <Link to={user ? '/account' : '/login'} aria-label="Account" className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface hover:text-accent lg:hidden"><User size={20} /></Link>
          <Link to="/wishlist" aria-label="Wishlist" className="relative hidden h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface hover:text-accent lg:grid"><Heart size={20} />{wishlistCount > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-ink">{wishlistCount}</span>}</Link>
          <Link to="/cart" aria-label="Cart" className="relative hidden h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface hover:text-accent lg:grid"><ShoppingBag size={20} />{cartCount > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">{cartCount}</span>}</Link>
          <Link to={user ? '/account' : '/login'} aria-label="Account" className="hidden h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface hover:text-accent lg:grid"><User size={20} /></Link>
          <button className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface lg:hidden" aria-label="Open menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}><Menu size={22} /></button>
        </div>
      </div>

      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/30 p-3 sm:p-8" onClick={() => setSearchOpen(false)}>
          <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <Search size={18} className="shrink-0 text-muted" />
              <form onSubmit={submitSearch} className="min-w-0 flex-1"><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search gifts, categories, occasions..." aria-label="Search gifts and products" className="w-full text-sm outline-none" /></form>
              <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-surface"><X size={18} /></button>
            </div>
            <div className="mt-4">
              <p className="mb-2 text-xs uppercase tracking-[0.16em] text-muted">{q.trim()?'Search results':'Popular products'}</p>
              <div className="max-h-[60vh] space-y-1 overflow-y-auto">
                {suggestionsLoading && <p className="px-3 py-4 text-sm text-muted">Searching productsâ€¦</p>}
                {suggestions.map((p) => (
                  <button key={p._id || p.id} onClick={() => { setSearchOpen(false); navigate(`/product/${p.slug}`); }} className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-surface">
                    <span className="line-clamp-1 min-w-0 text-ink">{p.name}</span><span className="shrink-0 text-xs text-muted">{p.category?.name || p.category}</span>
                  </button>
                ))}
                {!suggestionsLoading && q.trim() && !suggestions.length && <p className="px-3 py-4 text-sm text-muted">No matching gifts found. Try another word.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

    </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex h-[100dvh] w-[min(88vw,22rem)] max-w-full flex-col bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <img src={logo} alt="D-KartS" className="h-11 w-auto object-contain"  onError={handleImgError} />
              <button aria-label="Close menu" onClick={() => setMobileOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface"><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 pb-8">
              <div className="space-y-1">
                {navLinks.filter((l) => l.path !== '/bulk-orders').map((l) => <NavLink key={l.path + l.label} to={l.path} onClick={() => setMobileOpen(false)} className={({ isActive }) => cn('block rounded-xl px-3 py-3 text-base font-medium transition', isActive ? 'bg-surface text-accent' : 'text-ink hover:bg-surface')}>{l.label}</NavLink>)}
              </div>
              <div className="mt-6 border-t border-line pt-5">
                <p className="eyebrow mb-3">Categories</p>
                <div className="grid gap-1">
                  {(navCategories.length ? navCategories : fallbackCategories).slice(0, 8).map((c) => <Link key={c.slug || c._id || c.name} to={`/shop?category=${encodeURIComponent(c.name)}`} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-surface hover:text-ink">{c.name}</Link>)}
                </div>
              </div>
              <div className="mt-5 border-t border-line pt-5">
                <p className="eyebrow mb-3">Occasions</p>
                <div className="grid gap-1">
                  {fallbackOccasions.map((o) => <Link key={o} to={`/shop?occasion=${encodeURIComponent(o)}`} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-surface hover:text-ink">{o}</Link>)}
                </div>
              </div>
              <NavLink to="/bulk-orders" onClick={() => setMobileOpen(false)} className={({ isActive }) => cn('mt-5 block rounded-xl border-t border-line px-3 py-4 text-base font-medium transition', isActive ? 'text-accent' : 'text-ink hover:text-accent')}>Bulk Orders</NavLink>
            </div>
            <div className="border-t border-line bg-white px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <Link to={user ? '/account' : '/login'} onClick={() => setMobileOpen(false)} className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line px-4 py-3 text-sm font-medium text-ink transition hover:border-accent hover:text-accent"><User size={18} /> {user ? 'My Account' : 'Sign In'}</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}



