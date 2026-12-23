import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ChevronDown, ChevronUp, Filter, Search, SlidersHorizontal, Tag, X } from 'lucide-react';
import ProductCard from '../components/product/ProductCard';
import Button from '../components/common/Button';
import api from '../services/api';
import { OCCASION_OPTIONS, CATEGORY_OPTIONS as CATEGORY_OPTIONS_FALLBACK } from '../utils/catalog';
import shopHeroBg from '../images/hero_banner/shop.png';

const RECIPIENTS = ['Men', 'Women', 'Kids', 'Couple', 'Friend', 'Parents'];
const OCCASIONS = [...OCCASION_OPTIONS];

const initial = { q:'', category:'', recipient:'', occasion:'', minPrice:'', maxPrice:'', minRating:'', availability:'', sort:'featured', filter:'', collection:'', offer:'' };

function Chip({ label, onRemove }) {
  return <button type="button" onClick={onRemove} className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-white px-3 py-1.5 text-xs font-medium text-ink shadow-sm transition hover:border-accent hover:bg-accent/5"><span>{label}</span><X size={13} className="text-muted" /></button>;
}

export default function ShopPage() {
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState(initial);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catalogUnavailable, setCatalogUnavailable] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const next = { ...initial };
    Object.keys(next).forEach((k) => { const v = params.get(k); if (v) next[k] = v; });
    setDraft(next);
  }, [params]);

  useEffect(() => { api.get('/categories?type=product').then(r => setCategories((r.data?.data?.items || []).filter(c => !c.parent))).catch(() => {}); }, []);

  const active = useMemo(() => {
    const obj = {};
    Object.keys(initial).forEach((k) => { const v = params.get(k); if (v) obj[k] = v; });
    return obj;
  }, [params]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    api.get('/products', { params: { ...active, limit: 24 }, signal: controller.signal })
      .then(r => { if (controller.signal.aborted) return; const d = r.data?.data || {}; setProducts(Array.isArray(d.items) ? d.items : []); setTotal(Number(d.total || 0)); setCatalogUnavailable(false); })
      .catch((e) => { if (controller.signal.aborted || e?.code === 'ERR_CANCELED') return; setProducts([]); setTotal(0); setCatalogUnavailable(true); setError('Catalog is temporarily unavailable.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [active, reloadKey]);

  const update = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const apply = (e) => { e?.preventDefault?.(); const next = {}; Object.entries(draft).forEach(([k, v]) => { if (v) next[k] = v; }); setParams(next); setMobileOpen(false); };
  const reset = () => { setDraft(initial); setParams({}); setMobileOpen(false); };
  const remove = (key) => { const next = { ...active }; delete next[key]; setParams(next); };

  const chips = [
    active.q && { key:'q', label:`Search: ${active.q}` },
    active.category && { key:'category', label:active.category },
    active.recipient && { key:'recipient', label:active.recipient },
    active.occasion && { key:'occasion', label:active.occasion },
    (active.minPrice || active.maxPrice) && { key:'price', label:`₹${active.minPrice || 0} - ₹${active.maxPrice || 'Any'}` },
    active.minRating && { key:'minRating', label:`${active.minRating}★ & up` },
    active.availability && { key:'availability', label: active.availability === 'in-stock' ? 'In stock' : 'Out of stock' },
    active.sort && active.sort !== 'featured' && { key:'sort', label: active.sort.replace('-', ' ') },
  ].filter(Boolean);
  const filterCount = chips.length;

  const field = 'w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/10';

  return (
    <section className="bg-[#FCFAF7] pb-16">
      <div className="container-premium pt-0">
        <div className="relative left-1/2 mb-8 w-screen -translate-x-1/2 overflow-hidden bg-[#790D36] px-5 py-9 text-left text-white sm:mb-10 sm:px-10 sm:py-12">
          <img src={shopHeroBg} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(39,5,19,0.72)_0%,rgba(89,8,38,0.52)_48%,rgba(50,14,29,0.68)_100%)] lg:hidden" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_20%,rgba(214,173,88,0.18),transparent_38%)] lg:hidden" />
          <div className="absolute inset-x-5 inset-y-3 rounded-[1.5rem] border border-[#D6AD58]/20 sm:inset-x-8 sm:inset-y-4 sm:rounded-[2rem]" />
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#D6AD58]/20 sm:-right-12 sm:-top-36 sm:h-96 sm:w-96" />
          <div className="absolute -bottom-32 -left-20 h-64 w-64 rounded-full border border-white/10 sm:-bottom-40 sm:-left-12 sm:h-96 sm:w-96" />
          <div className="relative mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E6C57B]">DKS Gift Collection</p>
              <h1 className="mt-3 max-w-xl font-heading text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">{active.occasion ? `${active.occasion} Gifts` : active.category ? active.category : <>Shop gifts, <span className="text-[#E6C57B]">made memorable.</span></>}</h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-white/80 sm:text-base sm:leading-8">Curated gifts, personalized keepsakes, and premium hampers crafted for every celebration.</p>
              <div className="mt-6 flex flex-wrap items-center justify-start gap-2">
                {['Thoughtful picks', 'Personalized options', 'Delivered with care'].map((item) => <span key={item} className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm"><Check size={14} className="text-[#E6C57B]" />{item}</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-premium py-0 sm:py-0">
        <form onSubmit={apply} className="rounded-2xl border border-line/80 bg-white/95 p-4 shadow-[0_10px_30px_rgba(36,20,20,0.05)] backdrop-blur sm:p-5">
          <div className="flex items-center justify-between gap-4 border-b border-line/70 pb-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#fbf3df] text-accent"><SlidersHorizontal size={18} /></span>
              <div className="hidden sm:block">
                <p className="font-heading text-xl text-ink">Find the perfect gift</p>
                <p className="text-xs text-muted">Filter by category, occasion, recipient, price, and more.</p>
              </div>
            </div>
            <button type="button" onClick={()=>setMobileOpen((v)=>!v)} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-medium text-ink xl:hidden">
              <Filter size={16} /> Filters {filterCount ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] text-white">{filterCount}</span> : null} {mobileOpen ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}
            </button>
          </div>

          <div className={`${mobileOpen ? 'mt-4 grid' : 'mt-4 hidden xl:grid'} grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-12 xl:items-end`}>
            <div className="sm:col-span-2 xl:col-span-4">
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Search</label>
              <div className="relative">
                <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input value={draft.q} onChange={(e)=>update({q:e.target.value})} placeholder="Search gifts, hampers, keepsakes..." className={`${field} pl-10`} />
              </div>
            </div>
            <div className="xl:col-span-3">
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Category</label>
              <select value={draft.category} onChange={(e)=>update({category:e.target.value})} className={field}>
                <option value="">All Categories</option>
                {(categories.length ? categories.map(c => c.name) : CATEGORY_OPTIONS_FALLBACK).map((c)=><option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="xl:col-span-3">
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Occasion</label>
              <select value={draft.occasion} onChange={(e)=>update({occasion:e.target.value})} className={field}>
                <option value="">All Occasions</option>
                {OCCASIONS.map((o)=><option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div className="xl:col-span-2">
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Sort by</label>
              <select value={draft.sort} onChange={(e)=>update({sort:e.target.value})} className={field}>
                <option value="featured">Featured</option><option value="newest">Newest</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="rating">Top Rated</option><option value="popularity">Popular</option>
              </select>
            </div>

            <div className="xl:col-span-3">
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Recipient</label>
              <select value={draft.recipient} onChange={(e)=>update({recipient:e.target.value})} className={field}>
                <option value="">Anyone</option>
                {RECIPIENTS.map((r)=><option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="xl:col-span-2">
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Min price</label>
              <input value={draft.minPrice} onChange={(e)=>update({minPrice:e.target.value.replace(/[^0-9]/g,'')})} inputMode="numeric" placeholder="₹ Min" className={field} />
            </div>
            <div className="xl:col-span-2">
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Max price</label>
              <input value={draft.maxPrice} onChange={(e)=>update({maxPrice:e.target.value.replace(/[^0-9]/g,'')})} inputMode="numeric" placeholder="₹ Max" className={field} />
            </div>
            <div className="xl:col-span-2">
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Availability</label>
              <select value={draft.availability} onChange={(e)=>update({availability:e.target.value})} className={field}>
                <option value="">All products</option><option value="in-stock">In stock</option><option value="out-of-stock">Out of stock</option>
              </select>
            </div>
            <div className="xl:col-span-1">
              <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Rating</label>
              <select value={draft.minRating} onChange={(e)=>update({minRating:e.target.value})} className={field}>
                <option value="">Any</option><option value="4">4★+</option><option value="3">3★+</option>
              </select>
            </div>
            <div className="flex gap-2 sm:col-span-2 xl:col-span-2">
              <Button type="submit" className="flex-1 !rounded-xl !px-4 !py-3">Apply</Button>
              <button type="button" onClick={reset} className="rounded-xl border border-line px-4 py-3 text-sm font-medium text-muted transition hover:border-accent hover:text-ink">Reset</button>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Active filters</span>
              {chips.length ? chips.map((c) => <Chip key={c.key} label={c.label} onRemove={() => remove(c.key)} />) : <span className="text-sm text-muted">No filters applied.</span>}
            </div>
            <p className="text-sm text-muted"><span className="font-semibold text-ink">{total}</span> gifts found</p>
          </div>
        </form>

        <div className="mt-8">
          {loading && <div className="grid gap-5 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{Array.from({length:8}).map((_,i)=><div key={i} className="overflow-hidden rounded-[20px] border border-line/70 bg-white"><div className="aspect-[4/4.8] animate-pulse bg-[#ece7df]" /><div className="space-y-3 p-4"><div className="h-3 w-1/3 animate-pulse rounded bg-[#ece7df]" /><div className="h-4 w-4/5 animate-pulse rounded bg-[#ece7df]" /><div className="h-4 w-2/5 animate-pulse rounded bg-[#ece7df]" /></div></div>)}</div>}
          {!loading && catalogUnavailable && <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center shadow-sm"><p className="font-heading text-2xl text-ink">{error || 'Catalog is temporarily unavailable.'}</p><p className="mt-2 text-sm text-muted">Please refresh and try again.</p><Button className="mt-5" onClick={() => setReloadKey((value) => value + 1)}>Retry</Button></div>}
          {!loading && !catalogUnavailable && <div className="grid gap-5 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((p) => <ProductCard key={p._id || p.slug} product={p} />)}</div>}
          {!loading && !catalogUnavailable && !products.length && <div className="rounded-2xl border border-line bg-white p-10 text-center shadow-sm"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#fbf3df] text-accent"><Tag size={24} /></div><p className="mt-4 font-heading text-2xl text-ink">No gifts match these filters</p><p className="mt-2 text-sm text-muted">Try broadening your search or clearing a few filters.</p><Button className="mt-5" variant="secondary" onClick={reset}>Clear filters</Button></div>}
        </div>
      </div>
    </section>
  );
}

