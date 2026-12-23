import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { IndianRupee, ShoppingCart, Users, Package, Calendar, Eye, AlertTriangle, Clock, Truck, CheckCircle2, PackageCheck, ClipboardList } from 'lucide-react';
import api from '../../services/api';
import { formatINR } from '../../utils/format';
import AdminPage from '../../components/admin/AdminPage';
import AdminStat from '../../components/admin/AdminStat';
import { handleImgError } from '../../utils/image';

const statusStyle = { Pending:'bg-amber-50 text-amber-700', Confirmed:'bg-blue-50 text-blue-700', Processing:'bg-violet-50 text-violet-700', Shipped:'bg-sky-50 text-sky-700', Delivered:'bg-green-50 text-green-700',  };
const bulkStatusStyle = { New:'bg-amber-50 text-amber-700', Contacted:'bg-sky-50 text-sky-700', Quoted:'bg-violet-50 text-violet-700', Closed:'bg-green-50 text-green-700' };
const pieColors = ['#FFD700','#B8860B','#F59E0B','#16A34A','#60A5FA','#A78BFA','#F97316'];

function Spark({ data, dataKey, color }) {
  if (!data?.length) return <div className="h-10 rounded bg-[#F8F9FA]" />;
  return <div className="h-10"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data}><Area type="monotone" dataKey={dataKey} stroke={color} fill={color} fillOpacity={0.12} strokeWidth={2} dot={false} /></AreaChart></ResponsiveContainer></div>;
}

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('30d');
  const [custom, setCustom] = useState({ from: '', to: '' });
  const [chartMode, setChartMode] = useState('revenue');
  const [bulk, setBulk] = useState({ items: [], total: 0, newCount: 0 });
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams({ range });
      if (range === 'custom' && custom.from && custom.to) { q.set('from', custom.from); q.set('to', custom.to); }
      const r = await api.get(`/admin/overview?${q.toString()}`);
      setData(r.data.data);
    } catch { setData(null); } finally { setLoading(false); }
  }, [range, custom.from, custom.to]);

  useEffect(() => {
    const refresh = () => { if (range !== 'custom' || (custom.from && custom.to)) load(); };
    refresh();
    window.addEventListener('admin:data-refresh', refresh);
    return () => window.removeEventListener('admin:data-refresh', refresh);
  }, [range, custom.from, custom.to, load]);

  useEffect(() => {
    let mounted = true;
    const refreshBulk = () => Promise.all([
      api.get('/admin/bulk-orders?limit=5&sort=newest'),
      api.get('/admin/bulk-orders?status=New&limit=1'),
    ]).then(([recent, fresh]) => {
      if (!mounted) return;
      setBulk({ items: recent.data.data.items || [], total: recent.data.data.total || 0, newCount: fresh.data.data.total || 0 });
    }).catch(() => {});
    refreshBulk();
    window.addEventListener('admin:data-refresh', refreshBulk);
    return () => { mounted = false; window.removeEventListener('admin:data-refresh', refreshBulk); };
  }, []);

  const s = data?.stats || {};
  const series = data?.salesSeries || [];
  const catData = (data?.categorySales || []).map((c) => ({ name: c._id, value: c.value }));
  const catTotal = catData.reduce((a, c) => a + c.value, 0) || 1;

  return (
    <AdminPage
      title={`Welcome back, ${data?.adminName || 'Admin'}!`}
      subtitle="Here's what's happening with your DKS Gifts store today."
      action={<div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center"><div className="flex items-center gap-2 rounded-lg border border-[#EEEEEE] bg-white px-3 py-2 text-sm text-[#555]"><Calendar size={15} className="shrink-0 text-[#B8860B]" /><select value={range} onChange={(e)=>setRange(e.target.value)} className="w-full bg-transparent outline-none sm:w-auto"><option value="today">Today</option><option value="yesterday">Yesterday</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option><option value="month">This month</option><option value="custom">Custom range</option></select></div>{range==='custom'&&<div className="grid grid-cols-2 gap-2 sm:flex"><input type="date" value={custom.from} onChange={(e)=>setCustom(c=>({...c,from:e.target.value}))} className="w-full rounded-lg border border-[#EEEEEE] px-2 py-2 text-sm sm:w-auto"/><input type="date" value={custom.to} onChange={(e)=>setCustom(c=>({...c,to:e.target.value}))} className="w-full rounded-lg border border-[#EEEEEE] px-2 py-2 text-sm sm:w-auto"/></div>}</div>}
    >
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <AdminStat icon={IndianRupee} label="Total Revenue" value={formatINR(s.totalRevenue)} tone="gold" change={s.revenueChange} compare="vs previous period" onClick={() => navigate('/admin/reports')}><Spark data={series} dataKey="revenue" color="#B8860B" /></AdminStat>
        <AdminStat icon={ShoppingCart} label="Total Orders" value={s.totalOrders} tone="blue" change={s.ordersChange} compare="vs previous period" onClick={() => navigate('/admin/orders')}><Spark data={series} dataKey="orders" color="#3B82F6" /></AdminStat>
        <AdminStat icon={Users} label="Total Customers" value={s.totalCustomers} tone="green" change={s.customersChange} compare={`${s.newCustomers || 0} new`} onClick={() => navigate('/admin/customers')}><Spark data={series} dataKey="orders" color="#16A34A" /></AdminStat>
        <AdminStat icon={Package} label="Total Products" value={s.totalProducts} tone="gold" compare={`${s.lowStockProducts || 0} low stock`} onClick={() => navigate('/admin/products')}><Spark data={series} dataKey="revenue" color="#FFD700" /></AdminStat>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="rounded-xl border border-[#EEEEEE] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-lg font-semibold text-[#222]">Sales Overview</p><p className="text-sm text-[#777]">Revenue and orders over selected period</p></div>
            <div className="flex rounded-lg border border-[#EEEEEE] bg-[#F8F9FA] p-1 text-sm">{['revenue','orders'].map(m=><button key={m} onClick={()=>setChartMode(m)} className={`rounded-md px-3 py-1.5 capitalize ${chartMode===m?'bg-[#FFD700] text-[#222] font-medium':'text-[#777]'}`}>{m}</button>)}</div>
          </div>
          <div className="h-[320px]">
            {series.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={series}><defs><linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#FFD700" stopOpacity={0.35}/><stop offset="95%" stopColor="#FFD700" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" /><XAxis dataKey="label" tick={{fontSize:12, fill:'#777'}} /><YAxis tick={{fontSize:12, fill:'#777'}} /><Tooltip /><Area type="monotone" dataKey={chartMode} stroke="#B8860B" fill="url(#goldFill)" strokeWidth={2.5} /></AreaChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center text-sm text-[#777]">No sales data for this period.</div>}
          </div>
        </div>

        <div className="rounded-xl border border-[#EEEEEE] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <p className="text-lg font-semibold text-[#222]">Sales by Category</p>
          <p className="text-sm text-[#777]">Category share and revenue</p>
          <div className="h-[240px]">{catData.length ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={catData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={95} paddingAngle={2}>{catData.map((_,i)=><Cell key={i} fill={pieColors[i%pieColors.length]} />)}</Pie><Tooltip formatter={(v)=>formatINR(v)} /></PieChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center text-sm text-[#777]">No category data.</div>}</div>
          <div className="space-y-2">{catData.map((c,i)=><div key={c.name} className="flex items-center justify-between text-sm"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{background:pieColors[i%pieColors.length]}} /><span className="text-[#555]">{c.name}</span></div><div className="text-right"><span className="font-medium text-[#222]">{formatINR(c.value)}</span><span className="ml-2 text-xs text-[#777]">{((c.value/catTotal)*100).toFixed(0)}%</span></div></div>)}</div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="rounded-xl border border-[#EEEEEE] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-lg font-semibold text-[#222]">Recent Orders</p><p className="text-sm text-[#777]">Latest orders in selected period</p></div><Link to="/admin/orders" className="text-sm font-medium text-[#B8860B] hover:underline">View all orders</Link></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm"><thead><tr className="border-b border-[#EEEEEE] text-left text-[#777]"><th className="py-3 pr-3 font-medium">Order ID</th><th className="py-3 pr-3 font-medium">Customer</th><th className="py-3 pr-3 font-medium">Date</th><th className="py-3 pr-3 font-medium">Amount</th><th className="py-3 pr-3 font-medium">Status</th><th className="py-3 text-right font-medium">Action</th></tr></thead><tbody>
            {(data?.recentOrders||[]).map(o=><tr key={o._id} className="border-b border-[#F3F3F3] last:border-0 hover:bg-[#FCFCFC]"><td className="py-3 pr-3 font-medium text-[#222]">{o.orderNumber}</td><td className="py-3 pr-3 text-[#555]">{o.shippingAddress?.fullName||o.user?.name||'-'}</td><td className="py-3 pr-3 text-[#777]">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td><td className="py-3 pr-3 font-medium text-[#222]">{formatINR(o.total)}</td><td className="py-3 pr-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle[o.status]||'bg-gray-100 text-gray-700'}`}>{o.status}</span></td><td className="py-3 text-right"><button onClick={()=>navigate('/admin/orders')} className="rounded-md p-1.5 text-[#777] hover:bg-[#FFF8DC] hover:text-[#B8860B]"><Eye size={16}/></button></td></tr>)}
            {!loading && !data?.recentOrders?.length && <tr><td colSpan="6" className="py-10 text-center text-[#777]">No orders found for this period.</td></tr>}
          </tbody></table></div>
        </div>

        <div className="rounded-xl border border-[#EEEEEE] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="mb-4 flex items-center justify-between"><p className="text-lg font-semibold text-[#222]">Top Selling Products</p><Link to="/admin/products" className="text-sm font-medium text-[#B8860B] hover:underline">View all</Link></div>
          <div className="space-y-3">{(data?.topProducts||[]).map((p,i)=><div key={p._id||i} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3"><img src={p.image || p.product?.images?.[0]?.url || 'https://placehold.co/64x64?text=DK'} alt="" className="h-12 w-12 rounded-lg border border-[#EEEEEE] bg-[#F8F9FA] object-cover" onError={handleImgError} /><div className="min-w-0"><p className="truncate text-sm font-medium leading-5 text-[#222]" title={p.name}>{p.name}</p><p className="mt-1 truncate text-xs leading-4 text-[#777]">{p.category||'Gift'} · {p.units} sold</p></div><div className="pl-2 text-right"><p className="whitespace-nowrap text-sm font-semibold leading-5 text-[#222]">{formatINR(p.revenue)}</p><p className={`mt-1 whitespace-nowrap text-xs leading-4 ${p.stock<=5?'text-[#F59E0B]':'text-[#777]'}`}>{p.stock ?? '-'} left</p></div></div>)}
          {!loading && !data?.topProducts?.length && <p className="py-8 text-center text-sm text-[#777]">No product sales yet.</p>}</div>
        </div>
      </div>

      <div className="rounded-xl border border-[#EEEEEE] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#FFF8DC] text-[#B8860B]"><ClipboardList size={18} /></span>
            <div>
              <div className="flex items-center gap-2"><p className="text-lg font-semibold text-[#222]">Bulk Order Inquiries</p>{bulk.newCount > 0 && <span className="rounded-full bg-[#DC2626] px-2 py-0.5 text-[10px] font-semibold text-white">{bulk.newCount} new</span>}</div>
              <p className="text-sm text-[#777]">{bulk.total} total inquiries · latest requests from the website</p>
            </div>
          </div>
          <Link to="/admin/bulk-orders" className="text-sm font-medium text-[#B8860B] hover:underline">View all inquiries</Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {bulk.items.map((item) => (
            <button key={item._id} onClick={() => navigate('/admin/bulk-orders')} className="rounded-xl border border-[#EEEEEE] p-4 text-left transition hover:border-[#FFD700] hover:bg-[#FFFDF5]">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0"><p className="truncate text-sm font-medium text-[#222]">{item.name}</p><p className="truncate text-xs text-[#777]">{item.company || item.whatsapp || item.phone || item.email}</p></div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${bulkStatusStyle[item.status] || 'bg-gray-100 text-gray-700'}`}>{item.status}</span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-[#777]"><span>{item.quantity} units</span><span>{new Date(item.createdAt).toLocaleDateString('en-IN')}</span></div>
              <p className="mt-1 truncate text-xs text-[#999]">{item.giftType || 'Bulk gifting'}</p>
            </button>
          ))}
          {!bulk.items.length && <p className="col-span-full py-6 text-center text-sm text-[#777]">No bulk order inquiries yet.</p>}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#EEEEEE] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="mb-4 flex items-center gap-2"><AlertTriangle size={18} className="text-[#F59E0B]" /><p className="font-semibold text-[#222]">Low Stock Alerts</p></div>
          <div className="space-y-3">{(data?.lowStockItems||[]).map(p=><div key={p._id} className="flex items-center gap-3"><img src={p.images?.[0]?.url||'https://placehold.co/48x48?text=DK'} alt="" className="h-10 w-10 rounded-md border border-[#EEEEEE] object-cover"  onError={handleImgError} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-[#222]">{p.name}</p><p className="text-xs text-[#F59E0B]">{p.stock} in stock</p></div><button onClick={()=>navigate('/admin/products')} className="rounded-md border border-[#FFD700] px-2.5 py-1 text-xs font-medium text-[#B8860B] hover:bg-[#FFF8DC]">Restock</button></div>)}
          {!loading && !data?.lowStockItems?.length && <p className="text-sm text-[#777]">No low stock items.</p>}</div>
        </div>
        <div className="rounded-xl border border-[#EEEEEE] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="mb-4 flex items-center gap-2"><Users size={18} className="text-[#16A34A]" /><p className="font-semibold text-[#222]">Recent Customers</p></div>
          <div className="space-y-3">{(data?.recentCustomers||[]).map(u=><div key={u._id} className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF8DC] text-xs font-semibold text-[#B8860B]">{(u.name||'C').charAt(0)}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-[#222]">{u.name}</p><p className="truncate text-xs text-[#777]">{u.email}</p></div></div>)}
          {!loading && !data?.recentCustomers?.length && <p className="text-sm text-[#777]">No customers yet.</p>}</div>
        </div>
        <div className="rounded-xl border border-[#EEEEEE] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="mb-4 flex items-center gap-2"><PackageCheck size={18} className="text-[#B8860B]" /><p className="font-semibold text-[#222]">Order Status</p></div>
          {[['Pending',data?.orderStatus?.pending,Clock,'text-amber-600 bg-amber-50'],['Processing',data?.orderStatus?.processing,Package,'text-violet-600 bg-violet-50'],['Shipped',data?.orderStatus?.shipped,Truck,'text-sky-600 bg-sky-50'],['Delivered',data?.orderStatus?.delivered,CheckCircle2,'text-green-600 bg-green-50']].map(([l,v,I,c])=><div key={l} className="flex items-center justify-between py-2"><div className="flex items-center gap-2 text-sm text-[#555]"><span className={`rounded-md p-1.5 ${c}`}><I size={14}/></span>{l}</div><span className="font-semibold text-[#222]">{v||0}</span></div>)}
        </div>
        <div className="rounded-xl border border-[#EEEEEE] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="mb-4 flex items-center gap-2"><Clock size={18} className="text-[#3B82F6]" /><p className="font-semibold text-[#222]">Recent Activity</p></div>
          <div className="space-y-3">{(data?.activity||[]).map((a,i)=><div key={i} className="flex gap-3 text-sm"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#FFD700]" /><div><p className="text-[#444]">{a.text}</p><p className="text-xs text-[#999]">{new Date(a.at).toLocaleString('en-IN')}</p></div></div>)}
          {!loading && !data?.activity?.length && <p className="text-sm text-[#777]">No recent activity.</p>}</div>
        </div>
      </div>
    </AdminPage>
  );
}
