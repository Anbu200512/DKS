import { useEffect, useRef, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Menu, Search, Bell, ChevronDown, LogOut, User, Package, ShoppingCart, Users, X, RefreshCw } from 'lucide-react';
import AdminSidebar from '../components/admin/AdminSidebar';
import api from '../services/api';
import { logoutUser } from '../store/slices/authSlice';
import { formatINR } from '../utils/format';
import { connectSocket, disconnectSocket } from '../services/socket';

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [results, setResults] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const seenNotifRef = useRef(new Set());
  const notifInitRef = useRef(false);
  const settingsRef = useRef({ notifications: {} });
  const audioUnlockedRef = useRef(false);
  const audioCacheRef = useRef({});

  const unlockAudio = () => {
    if (audioUnlockedRef.current) return;
    audioUnlockedRef.current = true;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) { const ctx = new Ctx(); const osc = ctx.createOscillator(); const gain = ctx.createGain(); gain.gain.value = 0.0001; osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.01); }
    } catch {}
  };

  const playNotifSound = async (item) => {
    const n = settingsRef.current?.notifications || {};
    if (!n.soundEnabled) return;
    const isOrder = item?.type === 'order';
    const cfg = isOrder ? (n.newOrder || {}) : (n.other || {});
    const enabled = isOrder ? (cfg.enabled ?? n.newOrderSound ?? true) : (cfg.enabled ?? n.orderStatusSound ?? false);
    const url = cfg.soundUrl || (isOrder ? n.soundUrl : '');
    if (!enabled || !url) return;
    try {
      const audio = audioCacheRef.current[url] || new Audio(url);
      audioCacheRef.current[url] = audio;
      audio.pause(); audio.currentTime = 0; audio.volume = 1;
      await audio.play();
    } catch {}
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    const loadSettings = () => api.get('/admin/settings').then((r) => { settingsRef.current = r.data?.data?.item || {}; }).catch(() => {});
    loadSettings();
    const onSettings = () => loadSettings();
    window.addEventListener('admin:settings-updated', onSettings);
    const poll = setInterval(loadSettings, 60000);
    return () => { window.removeEventListener('admin:settings-updated', onSettings); clearInterval(poll); };
  }, [user]);

  useEffect(() => {
    if (user?.role !== 'admin') return undefined;
    const evs = ['pointerdown', 'keydown', 'touchstart'];
    evs.forEach((e) => window.addEventListener(e, unlockAudio, { passive: true }));
    return () => evs.forEach((e) => window.removeEventListener(e, unlockAudio));
  }, [user]);

  useEffect(() => {
    if (user?.role !== 'admin') { disconnectSocket(); return undefined; }
    let mounted = true;
    const load = async () => {
      try {
        const r = await api.get('/admin/notifications');
        if (!mounted) return;
        const items = r.data?.data?.items || [];
        setNotifCount(items.filter((n) => !n.readAt).length);
        if (!notifInitRef.current) { items.forEach((n) => seenNotifRef.current.add(String(n._id))); notifInitRef.current = true; }
      } catch {}
    };
    load();
    const socket = connectSocket();
    const onNotif = async ({ item }) => {
      if (!item?._id) return;
      const id = String(item._id);
      if (seenNotifRef.current.has(id)) return;
      seenNotifRef.current.add(id);
      if (!item.readAt) setNotifCount((c) => c + 1);
      window.dispatchEvent(new CustomEvent('admin:data-refresh', { detail: item }));
      await playNotifSound(item);
    };
    const onCount = ({ count }) => { if (typeof count === 'number') setNotifCount(count); };
    socket.on('admin:notification', onNotif);
    socket.on('admin:notification-count', onCount);
    socket.on('connect_error', () => {});
    const poll = setInterval(load, 60000); // fallback
    return () => { mounted = false; clearInterval(poll); socket.off('admin:notification', onNotif); socket.off('admin:notification-count', onCount); disconnectSocket(); };
  }, [user]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inputRef.current?.focus(); setSearchOpen(true); }
      if (e.key === 'Escape') { setSearchOpen(false); setProfileOpen(false); }
    };
    const onClick = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false); };
    document.addEventListener('keydown', onKey); document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, []);

  useEffect(() => {
    const q = search.trim();
    if (!q) { setResults(null); setSearchLoading(false); return; }
    setSearchLoading(true);
    const t = setTimeout(async () => {
      try { const r = await api.get(`/admin/search?q=${encodeURIComponent(q)}`); setResults(r.data.data); }
      catch { setResults({ products: [], orders: [], customers: [] }); }
      finally { setSearchLoading(false); }
    }, 250);
    return () => clearTimeout(t);
  }, [search]);

  if (!user || user.role !== 'admin') return null;

  const go = (path) => { setSearchOpen(false); setSearch(''); setResults(null); navigate(path); };
  const onSearch = (e) => { e.preventDefault(); const q = search.trim(); if (q) go(`/admin/orders?q=${encodeURIComponent(q)}`); };
  const onLogout = async () => { await dispatch(logoutUser()); navigate('/login'); };
  const hasResults = results && (results.products?.length || results.orders?.length || results.customers?.length);

  return (
    <div className="admin-shell min-h-screen bg-[#F8F9FA] lg:flex">
      <AdminSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} collapsed={collapsed} setCollapsed={setCollapsed} badges={{ notifications: notifCount }} />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-[#EEEEEE] bg-white/95 px-3 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center justify-between gap-3 sm:gap-4">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <button onClick={() => setMobileOpen(true)} aria-label="Open menu" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-[#EEEEEE] text-[#555] hover:bg-[#F8F9FA] lg:hidden"><Menu size={18} /></button>
              <div ref={searchRef} className="relative hidden md:block">
                <form onSubmit={onSearch} className="relative w-[280px] xl:w-[420px]">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]" />
                  <input ref={inputRef} value={search} onChange={(e) => { setSearch(e.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} placeholder="Search products, orders, customers..." className="w-full rounded-lg border border-[#EEEEEE] bg-[#F8F9FA] py-2 pl-9 pr-14 text-sm text-[#222] outline-none focus:border-[#FFD700] focus:bg-white" />
                  {search ? <button type="button" onClick={() => { setSearch(''); setResults(null); }} className="absolute right-10 top-1/2 -translate-y-1/2 text-[#999] hover:text-[#555]"><X size={14} /></button> : <span className="absolute right-2 top-1/2 -translate-y-1/2 rounded border border-[#E5E5E5] bg-white px-1.5 py-0.5 text-[10px] text-[#999]">Ctrl K</span>}
                </form>
                {searchOpen && search.trim() && (
                  <div className="absolute left-0 top-full z-50 mt-2 max-h-[70vh] w-[420px] overflow-auto rounded-xl border border-[#EEEEEE] bg-white p-2 shadow-xl">
                    {searchLoading && <p className="px-3 py-6 text-center text-sm text-[#777]">Searching...</p>}
                    {!searchLoading && !hasResults && <p className="px-3 py-6 text-center text-sm text-[#777]">No results found.</p>}
                    {!searchLoading && hasResults && <>
                      {!!results.orders?.length && <div className="p-1"><p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#999]">Orders</p>{results.orders.map((o) => <button key={o._id} onClick={() => go(`/admin/orders?q=${encodeURIComponent(o.orderNumber)}`)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-[#F8F9FA]"><ShoppingCart size={15} className="text-[#B8860B]" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-[#222]">{o.orderNumber}</p><p className="truncate text-xs text-[#777]">{o.shippingAddress?.fullName || o.user?.name || 'Customer'}</p></div><span className="text-xs text-[#777]">{formatINR(o.total)}</span></button>)}</div>}
                      {!!results.products?.length && <div className="p-1"><p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#999]">Products</p>{results.products.map((p) => <button key={p._id} onClick={() => go(`/admin/products?q=${encodeURIComponent(p.name)}`)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-[#F8F9FA]"><Package size={15} className="text-[#B8860B]" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-[#222]">{p.name}</p><p className="truncate text-xs text-[#777]">{p.stock} in stock</p></div><span className="text-xs text-[#777]">{formatINR(p.price)}</span></button>)}</div>}
                      {!!results.customers?.length && <div className="p-1"><p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#999]">Customers</p>{results.customers.map((c) => <button key={c._id} onClick={() => go(`/admin/customers?q=${encodeURIComponent(c.email || c.name)}`)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-[#F8F9FA]"><Users size={15} className="text-[#B8860B]" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-[#222]">{c.name}</p><p className="truncate text-xs text-[#777]">{c.email}</p></div></button>)}</div>}
                    </>}
                  </div>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button onClick={() => window.location.reload()} className="grid h-10 w-10 place-items-center rounded-lg border border-[#EEEEEE] text-[#555] hover:bg-[#F8F9FA]" aria-label="Refresh admin data" title="Refresh data"><RefreshCw size={16} /></button>
              <button onClick={() => navigate('/admin/notifications')} className="relative grid h-10 w-10 place-items-center rounded-lg border border-[#EEEEEE] text-[#555] hover:bg-[#F8F9FA]" aria-label="Notifications">
                <Bell size={18} />
                {notifCount > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-semibold text-white">{notifCount}</span>}
              </button>
              <div className="relative">
                <button onClick={() => setProfileOpen((v) => !v)} className="flex h-10 items-center gap-2 rounded-lg border border-[#EEEEEE] px-2 hover:bg-[#F8F9FA] sm:px-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF8DC] text-xs font-semibold text-[#B8860B] sm:h-8 sm:w-8 sm:text-sm">{String(user.name || 'A').charAt(0).toUpperCase()}</div>
                  <div className="hidden max-w-[120px] text-left sm:block"><p className="truncate text-sm font-medium text-[#222]">{user.name || 'Admin'}</p><p className="text-[11px] leading-none text-[#777]">Administrator</p></div>
                  <ChevronDown size={14} className="hidden text-[#777] sm:block" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-44 rounded-lg border border-[#EEEEEE] bg-white p-1 shadow-lg">
                    <button onClick={() => { setProfileOpen(false); navigate('/admin/settings'); }} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-[#444] hover:bg-[#F8F9FA]"><User size={15} />Profile</button>
                    <button onClick={onLogout} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-[#DC2626] hover:bg-red-50"><LogOut size={15} />Logout</button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="mt-3 md:hidden">
            <form onSubmit={onSearch} className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]" />
              <input value={search} onChange={(e) => { setSearch(e.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} placeholder="Search orders, products, customers..." className="w-full rounded-lg border border-[#EEEEEE] bg-[#F8F9FA] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#FFD700]" />
            </form>
            {searchOpen && search.trim() && <div className="mt-2 max-h-[50vh] overflow-auto rounded-xl border border-[#EEEEEE] bg-white p-2 shadow-lg">{searchLoading ? <p className="px-3 py-4 text-center text-sm text-[#777]">Searching...</p> : !hasResults ? <p className="px-3 py-4 text-center text-sm text-[#777]">No results.</p> : <div className="space-y-1">{[...(results.orders||[]).map(o=>({k:o._id,t:o.orderNumber,s:o.status,p:`/admin/orders?q=${encodeURIComponent(o.orderNumber)}`})),...(results.products||[]).map(p=>({k:p._id,t:p.name,s:`${p.stock} stock`,p:`/admin/products?q=${encodeURIComponent(p.name)}`})),...(results.customers||[]).map(c=>({k:c._id,t:c.name,s:c.email,p:`/admin/customers?q=${encodeURIComponent(c.email||c.name)}`}))].slice(0,10).map(r=><button key={r.k+r.p} onClick={()=>go(r.p)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-[#F8F9FA]"><span className="truncate text-sm text-[#222]">{r.t}</span><span className="ml-2 shrink-0 text-xs text-[#777]">{r.s}</span></button>)}</div>}</div>}
          </div>
        </header>
        <main className="min-h-[calc(100vh-73px)] p-3 sm:p-5 lg:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
