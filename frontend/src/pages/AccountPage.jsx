import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { User, Package, Heart, MapPin, Bell, Lock, LogOut, Eye, Truck, Pencil, Trash2, ShoppingBag, ChevronRight, ShoppingCart, X, CheckCircle2, Clock, CircleDot, Minus, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import api from '../services/api';
import { logoutUser, setUser } from '../store/slices/authSlice';
import { fetchWishlist } from '../store/slices/wishlistSlice';
import { addToCart, fetchCart } from '../store/slices/cartSlice';
import { formatINR } from '../utils/format';
import { handleImgError } from '../utils/image';
import ConfirmModal from '../components/admin/ConfirmModal';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];
const tabs = [
  ['overview', 'Your Account', User], ['orders', 'Your Orders', Package], ['addresses', 'Saved Addresses', MapPin],
  ['profile', 'Profile', User], ['notifications', 'Notifications', Bell], ['security', 'Login & Security', Lock],
];
const emptyAddr = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', country: 'India', label: 'Home', isDefault: false };
const inputCls = 'w-full rounded-xl border border-line px-4 py-2.5 text-sm outline-none focus:border-accent bg-white';

function StatusBadge({ status }) {
  const map = { Pending: 'bg-amber-50 text-amber-700', Confirmed: 'bg-blue-50 text-blue-700', Processing: 'bg-violet-50 text-violet-700', Packed: 'bg-indigo-50 text-indigo-700', Shipped: 'bg-sky-50 text-sky-700', 'Out for Delivery': 'bg-cyan-50 text-cyan-700', Delivered: 'bg-green-50 text-green-700', Cancelled: 'bg-red-50 text-red-700', Refunded: 'bg-red-50 text-red-700' };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${map[status] || 'bg-gray-100 text-gray-700'}`}>{status}</span>;
}
function Empty({ text, action }) { return <div className="rounded-2xl border border-line bg-surface/60 px-6 py-10 text-center"><p className="text-sm text-muted">{text}</p>{action}</div>; }

export default function AccountPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { items: wishlist } = useSelector((s) => s.wishlist);
  const cartItems = useSelector((s) => s.cart.cart?.items || []);
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get('tab') || 'overview');
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notificationDeleteTarget, setNotificationDeleteTarget] = useState(null);
  const [deletingNotifications, setDeletingNotifications] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [form, setForm] = useState(emptyAddr);
  const [editing, setEditing] = useState(null);
  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const load = async () => {
    try {
      const [a, o, n] = await Promise.all([api.get('/addresses'), api.get('/orders/my'), api.get('/engagement/notifications').catch(() => ({ data: { data: { items: [] } } }))]);
      setAddresses(a.data?.data?.items || []); setOrders(o.data?.data?.items || []); setNotifications(n.data?.data?.items || []);
    } catch {}
  };
  useEffect(() => { dispatch(fetchWishlist()); dispatch(fetchCart()); load(); }, [dispatch]);
  useEffect(() => {
    const onNotif = () => { api.get('/engagement/notifications').then((r) => setNotifications(r.data?.data?.items || [])).catch(() => {}); };
    window.addEventListener('user:notification', onNotif);
    return () => window.removeEventListener('user:notification', onNotif);
  }, []);
  useEffect(() => { setProfile({ name: user?.name || '', phone: user?.phone || '' }); }, [user]);
  useEffect(() => { if (params.get('success')) { toast.success(`Order ${params.get('success')} confirmed`); setTab('orders'); load(); } }, [params]);

  const unread = notifications.filter((n) => !n.readAt).length;
  const onTab = (k) => { if (k === 'cart') { navigate('/cart'); return; } setTab(k); };
  const saveAddress = async () => { try { if (editing) await api.put(`/addresses/${editing}`, form); else await api.post('/addresses', form); toast.success(editing ? 'Address updated' : 'Address added'); setForm(emptyAddr); setEditing(null); load(); } catch (e) { toast.error(e.response?.data?.message || 'Could not save address'); } };
  const editAddress = (a) => { setEditing(a._id); setForm({ fullName: a.fullName || '', phone: a.phone || '', line1: a.line1 || '', line2: a.line2 || '', city: a.city || '', state: a.state || '', pincode: a.pincode || '', country: a.country || 'India', label: a.label || 'Home', isDefault: !!a.isDefault }); setTab('addresses'); };
  const removeAddress = async (id) => { if (!confirm('Delete this address?')) return; await api.delete(`/addresses/${id}`); toast.success('Address removed'); load(); };
  const setDefault = async (a) => { await api.put(`/addresses/${a._id}`, { ...a, isDefault: true }); toast.success('Default address updated'); load(); };
  const saveProfile = async () => { try { const r = await api.patch('/auth/profile', profile); dispatch(setUser(r.data.data.user)); toast.success('Profile updated'); } catch (e) { toast.error(e.response?.data?.message || 'Update failed'); } };
  const changePassword = async () => { if (pw.newPassword !== pw.confirmPassword) return toast.error('Passwords do not match'); try { await api.post('/auth/change-password', { currentPassword: pw.currentPassword, newPassword: pw.newPassword }); toast.success('Password changed'); setPw({ currentPassword: '', newPassword: '', confirmPassword: '' }); } catch (e) { toast.error(e.response?.data?.message || 'Could not change password'); } };
  const openOrder = async (id) => { try { const r = await api.get(`/orders/${id}`); setSelectedOrder(r.data.data.order); } catch { toast.error('Could not load order'); } };
  const cancelPendingOrder = async () => {
    if (!selectedOrder || !window.confirm(`Cancel order ${selectedOrder.orderNumber}?`)) return;
    try { const r = await api.patch(`/orders/${selectedOrder._id}/cancel`); setSelectedOrder(r.data.data.order); toast.success('Order cancelled'); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Could not cancel order'); }
  };
  const readNotif = async (id) => { await api.patch(`/engagement/notifications/${id}/read`); load(); };
  const deleteNotifications = async () => {
    if (!notificationDeleteTarget) return;
    setDeletingNotifications(true);
    try {
      if (notificationDeleteTarget === 'all') {
        await api.delete('/engagement/notifications');
        setNotifications([]);
      } else {
        await api.delete(`/engagement/notifications/${notificationDeleteTarget}`);
        setNotifications((prev) => prev.filter((n) => n._id !== notificationDeleteTarget));
      }
      toast.success(notificationDeleteTarget === 'all' ? 'All notifications deleted' : 'Notification deleted');
      setNotificationDeleteTarget(null);
    } catch (e) { toast.error(e.response?.data?.message || 'Could not delete notification'); }
    finally { setDeletingNotifications(false); }
  };
  const onLogout = async () => { await dispatch(logoutUser()); navigate('/'); };

  return (
    <section className="bg-[#fafafa] py-6 sm:py-10">
      <div className="container-premium">
        <div className="mb-6">
          <h1 className="font-heading text-3xl text-ink sm:text-4xl">Your Account</h1>
          <p className="mt-1 text-sm text-muted">Hello, {user?.name || 'Customer'}. Manage your orders, wishlist, addresses, and account settings.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="h-fit rounded-2xl border border-line bg-white p-4 shadow-card lg:sticky lg:top-24">
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-surface p-3">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-accent/20 text-base font-semibold text-ink">{String(user?.name || 'C').charAt(0).toUpperCase()}</div>
              <div className="min-w-0"><p className="truncate font-medium text-ink">{user?.name}</p><p className="truncate text-xs text-muted">{user?.email}</p></div>
            </div>
            <nav className="space-y-1">
              {tabs.map(([k, l, Icon]) => (
                <button key={k} onClick={() => onTab(k)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${tab === k ? 'bg-accent/15 text-ink' : 'text-muted hover:bg-surface hover:text-ink'}`}>
                  <Icon size={17} /><span className="flex-1 text-left">{l}</span>
                  {k === 'wishlist' && wishlist.length > 0 && <span className="text-xs text-muted">{wishlist.length}</span>}
                  {k === 'cart' && cartItems.length > 0 && <span className="text-xs text-muted">{cartItems.length}</span>}
                  {k === 'notifications' && unread > 0 && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-ink">{unread}</span>}
                </button>
              ))}
              <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"><LogOut size={17} />Sign Out</button>
            </nav>
          </aside>

          <main className="min-w-0 space-y-5">
            {tab === 'overview' && <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[['orders','Your Orders','Track, return, or buy again',Package],['wishlist','Your Wishlist','Items you saved',Heart],['addresses','Saved Addresses','Edit addresses for orders',MapPin],['cart','Your Cart','Review items in your cart',ShoppingCart],['profile','Profile','Edit name and contact info',User],['security','Login & Security','Update password',Lock]].map(([k,title,desc,Icon]) => (
                  <button key={k} onClick={() => onTab(k)} className="flex gap-4 rounded-2xl border border-line bg-white p-5 text-left shadow-card transition hover:border-accent/40 hover:shadow-soft">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface text-accent"><Icon size={22} /></div>
                    <div><p className="font-medium text-ink">{title}</p><p className="mt-1 text-sm text-muted">{desc}</p></div>
                  </button>
                ))}
              </div>
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="mb-4 flex items-center justify-between"><p className="font-heading text-2xl text-ink">Recent Orders</p><button onClick={() => setTab('orders')} className="text-sm font-medium text-accent hover:underline">See all orders</button></div>
                <div className="space-y-3">{orders.slice(0,3).map((o) => (
                  <button key={o._id} onClick={() => openOrder(o._id)} className="flex w-full items-center justify-between gap-4 rounded-xl border border-line p-4 text-left hover:bg-surface/50"><div className="min-w-0"><p className="font-medium text-ink">{o.orderNumber}</p><p className="text-sm text-muted">{new Date(o.createdAt).toLocaleDateString('en-IN')} - {formatINR(o.total)}</p></div><div className="flex items-center gap-2 shrink-0"><StatusBadge status={o.status} /><ChevronRight size={16} className="text-muted" /></div></button>
                ))}{!orders.length && <Empty text="You have not placed any orders yet." action={<Link to="/shop" className="mt-4 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-ink">Start shopping</Link>} />}</div>
              </div>
            </>}

            {tab === 'orders' && <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <p className="font-heading text-2xl text-ink">Your Orders</p>
              <div className="mt-4 space-y-4">{orders.map((o) => (
                <div key={o._id} className="rounded-xl border border-line p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-medium text-ink">{o.orderNumber}</p><p className="text-sm text-muted">Placed on {new Date(o.createdAt).toLocaleDateString('en-IN')}</p></div><div className="text-right"><p className="font-semibold text-ink">{formatINR(o.total)}</p><div className="mt-1"><StatusBadge status={o.status} /></div></div></div>
                  <div className="mt-3 flex items-center gap-3">{o.items?.[0]?.image && <img src={o.items[0].image} alt="" className="h-14 w-14 rounded-lg border border-line object-cover bg-surface" onError={handleImgError} />}<p className="line-clamp-1 text-sm text-muted">{o.items?.map(i=>i.name).join(', ')}</p></div>
                  <div className="mt-4 flex flex-wrap gap-2"><Button variant="secondary" className="!px-4 !py-2 text-xs" onClick={() => openOrder(o._id)}><Eye size={14}/>View details</Button><Button variant="secondary" className="!px-4 !py-2 text-xs" onClick={() => openOrder(o._id)}><Truck size={14}/>Track order</Button></div>
                </div>
              ))}{!orders.length && <Empty text="No orders yet." action={<Link to="/shop" className="mt-4 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-ink">Shop now</Link>} />}</div>
            </div>}

            {tab === 'wishlist' && <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-center justify-between"><p className="font-heading text-2xl text-ink">Your Wishlist</p><Link to="/wishlist" className="text-sm font-medium text-accent hover:underline">Open wishlist</Link></div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{wishlist.map((p) => (
                <div key={p._id} className="rounded-xl border border-line p-3"><Link to={`/product/${p.slug}`}><img src={p.images?.[0]?.url} alt={p.name} className="h-40 w-full rounded-lg bg-surface object-cover" onError={handleImgError} /><p className="mt-3 line-clamp-1 font-medium text-ink">{p.name}</p><p className="text-sm text-muted">{formatINR(p.price)}</p></Link>{(() => { const item = cartItems.find(i => (i.product?._id||i.product?.id)===p._id && !i.color && !i.giftWrap && !i.greetingCard && !i.message); const q=Number(item?.quantity||0); return q>0 ? <div className="mt-3 inline-flex w-full items-center justify-between rounded-lg border border-line px-3 py-2"><button onClick={()=>dispatch(q<=1?removeCartItem(item._id):updateCartItem({itemId:item._id,quantity:q-1}))} className="grid h-7 w-7 place-items-center rounded bg-surface"><Minus size={14}/></button><span className="text-sm font-medium">{q}</span><button onClick={()=>dispatch(updateCartItem({itemId:item._id,quantity:q+1}))} className="grid h-7 w-7 place-items-center rounded bg-surface"><Plus size={14}/></button></div> : <Button className="mt-3 w-full !px-3 !py-2 text-xs" onClick={async()=>{try{await dispatch(addToCart({productId:p._id,quantity:1,product:p})).unwrap();}catch(e){toast.error(e||'Could not add');}}}><ShoppingBag size={14}/>Add to Cart</Button>; })()}</div>
              ))}{!wishlist.length && <div className="sm:col-span-2 xl:col-span-3"><Empty text="Your wishlist is empty." action={<Link to="/shop" className="mt-4 inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-ink">Discover gifts</Link>} /></div>}</div>
            </div>}

            {tab === 'addresses' && <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6"><p className="font-heading text-2xl text-ink">Saved Addresses</p><div className="mt-4 space-y-4">{addresses.map((a) => (
                <div key={a._id} className="rounded-xl border border-line p-4"><div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><p className="font-medium text-ink">{a.fullName}</p>{a.isDefault && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-medium text-ink">Default</span>}</div><p className="mt-1 text-sm text-muted">{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.pincode}</p><p className="text-sm text-muted">{a.phone}</p></div><div className="flex gap-1"><button onClick={() => editAddress(a)} className="rounded-md p-1.5 text-muted hover:bg-surface"><Pencil size={15}/></button><button onClick={() => removeAddress(a._id)} className="rounded-md p-1.5 text-muted hover:bg-red-50 hover:text-red-600"><Trash2 size={15}/></button></div></div>{!a.isDefault && <button onClick={() => setDefault(a)} className="mt-2 text-xs font-medium text-accent hover:underline">Set as default</button>}</div>
              ))}{!addresses.length && <Empty text="No saved addresses yet." />}</div></div>
              <div className="h-fit rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6"><p className="font-heading text-2xl text-ink">{editing ? 'Edit Address' : 'Add Address'}</p><div className="mt-4 grid gap-3">{[['fullName','Full name'],['phone','Phone number'],['pincode','PIN code'],['state','State'],['city','City'],['line2','Area / Locality'],['line1','House / Flat / Building']].map(([k,ph]) => <input key={k} placeholder={ph} value={form[k]} onChange={(e)=>setForm(f=>({...f,[k]:e.target.value}))} className={inputCls} />)}<label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={form.isDefault} onChange={(e)=>setForm(f=>({...f,isDefault:e.target.checked}))} />Set as default</label><Button onClick={saveAddress} className="w-full !py-2.5 text-sm">{editing ? 'Update Address' : 'Save Address'}</Button>{editing && <Button variant="secondary" className="w-full !py-2.5 text-sm" onClick={()=>{setEditing(null);setForm(emptyAddr);}}>Cancel</Button>}</div></div>
            </div>}

            {tab === 'profile' && <div className="max-w-2xl rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <p className="font-heading text-2xl text-ink">Profile</p><p className="mt-1 text-sm text-muted">Manage your personal information.</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm"><span className="mb-1 block text-muted">Full name</span><input value={profile.name} onChange={(e)=>setProfile(p=>({...p,name:e.target.value}))} className={inputCls} /></label><label className="text-sm"><span className="mb-1 block text-muted">Phone</span><input value={profile.phone} onChange={(e)=>setProfile(p=>({...p,phone:e.target.value}))} className={inputCls} /></label><label className="text-sm sm:col-span-2"><span className="mb-1 block text-muted">Email</span><input value={user?.email||''} readOnly className={`${inputCls} bg-surface text-muted`} /></label></div>
              <Button onClick={saveProfile} className="mt-5 !py-2.5 text-sm">Save Changes</Button>
            </div>}

            {tab === 'notifications' && <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3"><p className="font-heading text-2xl text-ink">Notifications</p>{notifications.length > 0 && <button onClick={() => setNotificationDeleteTarget('all')} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"><Trash2 size={14} />Delete all</button>}</div>
              <div className="mt-4 space-y-3">{notifications.map((n) => (
                <div key={n._id} className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${n.readAt ? 'border-line' : 'border-accent/30 bg-accent/5'}`}><div className="min-w-0"><p className={`font-medium ${n.readAt ? 'text-muted' : 'text-ink'}`}>{n.title || n.type}</p><p className="mt-1 text-sm text-muted">{n.message}</p><p className="mt-2 text-xs text-muted">{new Date(n.createdAt).toLocaleString('en-IN')}</p></div><div className="flex shrink-0 items-center gap-2">{!n.readAt && <button onClick={() => readNotif(n._id)} className="text-sm font-medium text-accent hover:underline">Mark read</button>}<button onClick={() => setNotificationDeleteTarget(n._id)} aria-label="Delete notification" className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"><Trash2 size={14} /></button></div></div>
              ))}{!notifications.length && <Empty text="No notifications yet." />}</div>
            </div>}

            {tab === 'security' && <div className="max-w-xl rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <p className="font-heading text-2xl text-ink">Login & Security</p><p className="mt-1 text-sm text-muted">Change your password to keep your account secure.</p>
              <div className="mt-5 space-y-3"><input type="password" placeholder="Current password" value={pw.currentPassword} onChange={(e)=>setPw(p=>({...p,currentPassword:e.target.value}))} className={inputCls} /><input type="password" placeholder="New password" value={pw.newPassword} onChange={(e)=>setPw(p=>({...p,newPassword:e.target.value}))} className={inputCls} /><input type="password" placeholder="Confirm new password" value={pw.confirmPassword} onChange={(e)=>setPw(p=>({...p,confirmPassword:e.target.value}))} className={inputCls} /><Button onClick={changePassword} className="!py-2.5 text-sm">Update Password</Button></div>
            </div>}
          </main>
        </div>
      </div>

      <ConfirmModal open={!!notificationDeleteTarget} title={notificationDeleteTarget === 'all' ? 'Delete all notifications?' : 'Delete notification?'} message={notificationDeleteTarget === 'all' ? 'This will permanently delete all your notifications. This action cannot be undone.' : 'This notification will be permanently deleted. This action cannot be undone.'} confirmLabel={notificationDeleteTarget === 'all' ? 'Delete all' : 'Delete'} onConfirm={deleteNotifications} onClose={() => !deletingNotifications && setNotificationDeleteTarget(null)} loading={deletingNotifications} />

      {selectedOrder && (() => {
        const currentIdx = STATUS_STEPS.indexOf(selectedOrder.status);
        const historyMap = Object.fromEntries((selectedOrder.statusHistory || []).map((h) => [h.status, h]));
        return (
          <div className="fixed inset-0 z-50 bg-black/30 p-4 sm:p-8" onClick={() => setSelectedOrder(null)}><div className="mx-auto max-h-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Order Tracking</p><h2 className="mt-1 text-xl font-semibold text-ink">{selectedOrder.orderNumber}</h2><p className="text-sm text-muted">Placed {new Date(selectedOrder.createdAt).toLocaleString('en-IN')}</p></div><div className="flex items-center gap-2"><StatusBadge status={selectedOrder.status} /><button onClick={() => setSelectedOrder(null)} className="rounded-md p-1 hover:bg-surface"><X size={18} /></button></div></div>

            <div className="mt-6 rounded-2xl border border-line bg-surface/40 p-4 sm:p-5">
              <p className="text-sm font-semibold text-ink">Delivery Progress</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-7">
                {STATUS_STEPS.map((step, idx) => {
                  const done = currentIdx >= idx; const current = currentIdx === idx; const h = historyMap[step];
                  return (
                    <div key={step} className="relative flex sm:flex-col sm:items-center gap-3 sm:gap-2">
                      <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border ${done ? 'border-accent bg-accent text-ink' : 'border-line bg-white text-muted'}`}>{done ? (current ? <CircleDot size={15} /> : <CheckCircle2 size={15} />) : <Clock size={14} />}</div>
                      <div className="min-w-0 sm:text-center"><p className={`text-xs font-medium ${done ? 'text-ink' : 'text-muted'}`}>{step}</p>{h?.at && <p className="text-[11px] text-muted">{new Date(h.at).toLocaleDateString('en-IN')}</p>}</div>
                    </div>
                  );
                })}
              </div>
              {(selectedOrder.tracking?.trackingNumber || selectedOrder.tracking?.courier || selectedOrder.tracking?.url) && (
                <div className="mt-4 rounded-xl bg-white border border-line p-3 text-sm text-muted"><span className="font-medium text-ink">Tracking:</span> {selectedOrder.tracking?.courier || 'Courier'} {selectedOrder.tracking?.trackingNumber || ''} {selectedOrder.tracking?.url && <a href={selectedOrder.tracking.url} target="_blank" rel="noreferrer" className="text-accent hover:underline ml-2">Track shipment</a>}</div>
              )}
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
              <div className="space-y-3">{selectedOrder.items?.map((i, idx) => <div key={idx} className="flex gap-3 rounded-xl border border-line p-3"><img src={i.image || i.product?.images?.[0]?.url} alt={i.name} className="h-16 w-16 rounded-md object-cover bg-surface" onError={handleImgError} /><div className="flex-1 min-w-0"><p className="text-sm font-medium text-ink line-clamp-1">{i.name}</p><p className="text-xs text-muted">Qty {i.quantity}{i.sku ? ` - SKU: ${i.sku}` : (i.product?.sku ? ` - SKU: ${i.product.sku}` : '')}</p>{i.color && <p className="text-xs text-muted">Color: {i.color}</p>}{i.giftWrap && <p className="text-xs text-muted">Gift wrap: Yes (+?30/item)</p>}{(i.greetingCard || i.message) && <p className="text-xs text-muted">Personal message: {i.message || 'Yes'}</p>}</div><p className="text-sm font-medium">{formatINR(i.price * i.quantity)}</p></div>)}</div>
              <div className="space-y-4">
                <div className="rounded-xl border border-line p-4 text-sm space-y-2"><p className="font-medium text-ink mb-2">Order Summary</p><div className="flex justify-between text-muted"><span>Items subtotal</span><span>{formatINR(Math.max(0, Number(selectedOrder.subtotal || 0) - Number(selectedOrder.giftWrapFee || 0)))}</span></div>{Number(selectedOrder.giftWrapFee || 0) > 0 && <div className="flex justify-between text-muted"><span>Gift wrap</span><span>{formatINR(selectedOrder.giftWrapFee)}</span></div>}<div className="flex justify-between text-muted"><span>Discount</span><span>-{formatINR(selectedOrder.discount)}</span></div><div className="flex justify-between text-muted"><span>Shipping</span><span>{selectedOrder.shipping ? formatINR(selectedOrder.shipping) : 'Free'}</span></div><div className="flex justify-between border-t border-line pt-2 font-semibold text-ink"><span>Total</span><span>{formatINR(selectedOrder.total)}</span></div></div>
                <div className="rounded-xl border border-line p-4 text-sm"><p className="font-medium text-ink mb-2">Shipping Address</p><p className="text-muted">{selectedOrder.shippingAddress?.fullName}</p><p className="text-muted">{selectedOrder.shippingAddress?.line1}{selectedOrder.shippingAddress?.line2 ? `, ${selectedOrder.shippingAddress.line2}` : ''}</p><p className="text-muted">{selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.pincode}</p><p className="text-muted">{selectedOrder.shippingAddress?.phone}</p></div>
              </div>
            </div>
            {selectedOrder.status === 'Pending' && <div className="mt-5 flex justify-end"><Button variant="secondary" onClick={cancelPendingOrder} className="!border-red-200 !text-red-700 hover:!bg-red-50">Cancel this order</Button></div>}
          </div></div>
        );
      })()}
    </section>
  );
}
