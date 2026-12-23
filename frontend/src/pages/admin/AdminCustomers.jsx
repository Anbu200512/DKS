import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';
import api from '../../services/api';
import AdminPage from '../../components/admin/AdminPage';

export default function AdminCustomers() {
  const [items, setItems] = useState([]);
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [qInput, setQInput] = useState(params.get('q') || '');
  const [blocked, setBlocked] = useState('all');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  useEffect(() => { const next = params.get('q') || ''; setQ(next); setQInput(next); setMeta(m=>({...m,page:1})); }, [params]);
  useEffect(() => { const t = setTimeout(() => { setQ(qInput); setMeta(m=>({...m,page:1})); }, 300); return () => clearTimeout(t); }, [qInput]);
  const load = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page: String(meta.page), limit: '20', sort });
    if (q.trim()) qs.set('q', q.trim());
    if (blocked !== 'all') qs.set('blocked', blocked);
    api.get(`/admin/customers?${qs}`).then((r) => { setItems(r.data.data.items || []); setMeta(m=>({...m,total:r.data.data.total||0,pages:r.data.data.pages||1,page:r.data.data.page||1})); }).catch(()=>toast.error('Failed to load customers')).finally(()=>setLoading(false));
  }, [meta.page, sort, q, blocked]);
  useEffect(() => { load(); }, [load]);
  const filtered = items;
  const toggle = async (id) => { try { await api.patch(`/admin/customers/${id}/block`); toast.success('Customer updated'); load(); } catch (e) { toast.error(e.response?.data?.message || 'Update failed'); } };

  return (
    <AdminPage title="Customers" subtitle="View customers and manage account access.">
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="mb-4 grid gap-3 md:grid-cols-[1fr_160px_160px]">
          <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Search name or email..." className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm outline-none focus:border-accent" /></div>
          <select value={blocked} onChange={(e)=>{setBlocked(e.target.value);setMeta(m=>({...m,page:1}));}} className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"><option value="all">All customers</option><option value="false">Active</option><option value="true">Blocked</option></select>
          <select value={sort} onChange={(e)=>{setSort(e.target.value);setMeta(m=>({...m,page:1}));}} className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="name">Name</option></select>
        </div>
        <p className="mb-3 text-sm text-muted">{meta.total} customers</p>
        <div className="space-y-3 md:hidden">{loading && <p className="py-6 text-center text-sm text-muted">Loading...</p>}{!loading && filtered.map((u) => <div key={u._id} className="rounded-xl border border-line p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-medium text-ink">{u.name}</p><p className="truncate text-xs text-muted">{u.email}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${u.isBlocked ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{u.isBlocked ? 'Blocked' : 'Active'}</span></div><button onClick={() => toggle(u._id)} className="mt-3 text-sm font-medium text-accent">{u.isBlocked ? 'Unblock' : 'Block'}</button></div>)}{!loading && !filtered.length && <p className="py-8 text-center text-sm text-muted">No customers found.</p>}</div>
        <div className="hidden overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-0 md:block">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3">Name</th><th className="py-2 pr-3">Email</th><th className="py-2 pr-3">Status</th><th className="py-2 text-right">Action</th></tr></thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u._id} className="border-b border-line/60 last:border-0">
                  <td className="py-3 pr-3 font-medium text-ink">{u.name}</td>
                  <td className="py-3 pr-3 text-muted">{u.email}</td>
                  <td className="py-3 pr-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${u.isBlocked ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{u.isBlocked ? 'Blocked' : 'Active'}</span></td>
                  <td className="py-3 text-right"><button onClick={() => toggle(u._id)} className="text-sm font-medium text-muted hover:text-accent">{u.isBlocked ? 'Unblock' : 'Block'}</button></td>
                </tr>
              ))}
              {!loading && !filtered.length && <tr><td colSpan="4" className="py-8 text-center text-muted">No customers found.</td></tr>}
              {loading && <tr><td colSpan="4" className="py-8 text-center text-muted">Loading...</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between"><p>Page {meta.page} of {meta.pages}</p><div className="flex gap-2"><button disabled={meta.page<=1||loading} onClick={()=>setMeta(m=>({...m,page:m.page-1}))} className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-50">Prev</button><button disabled={meta.page>=meta.pages||loading} onClick={()=>setMeta(m=>({...m,page:m.page+1}))} className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-50">Next</button></div></div>
      </div>
    </AdminPage>
  );
}
