import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Building2, CalendarDays, Eye, MessageSquare, Package, Search, Trash2, X } from 'lucide-react';
import WhatsAppIcon from '../../components/common/WhatsAppIcon';
import api from '../../services/api';
import AdminPage from '../../components/admin/AdminPage';

const STATUSES = ['New', 'Contacted', 'Quoted', 'Closed'];

const statusTone = (status) => {
  if (status === 'New') return 'bg-amber-50 text-amber-700';
  if (status === 'Contacted') return 'bg-sky-50 text-sky-700';
  if (status === 'Quoted') return 'bg-violet-50 text-violet-700';
  return 'bg-emerald-50 text-emerald-700';
};

const formatDate = (value) => (value ? new Date(value).toLocaleDateString('en-IN') : '-');

export default function AdminBulkOrders() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [qInput, setQInput] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [selected, setSelected] = useState(null);
  const [detailForm, setDetailForm] = useState({ status: 'New', adminNote: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => { setQ(qInput.trim()); setMeta((m) => ({ ...m, page: 1 })); }, 300);
    return () => clearTimeout(t);
  }, [qInput]);

  const load = useCallback(() => {
    setLoading(true);
    const qs = new URLSearchParams({ page: String(meta.page), limit: '20', sort });
    if (q) qs.set('q', q);
    if (status !== 'all') qs.set('status', status);
    api.get(`/admin/bulk-orders?${qs}`)
      .then((r) => {
        setItems(r.data.data.items || []);
        setMeta((m) => ({ ...m, total: r.data.data.total || 0, pages: r.data.data.pages || 1, page: r.data.data.page || 1 }));
      })
      .catch(() => toast.error('Failed to load bulk orders'))
      .finally(() => setLoading(false));
  }, [meta.page, sort, q, status]);

  useEffect(() => {
    load();
    const refresh = () => load();
    window.addEventListener('admin:data-refresh', refresh);
    return () => window.removeEventListener('admin:data-refresh', refresh);
  }, [load]);

  const openDetail = (item) => {
    setSelected(item);
    setDetailForm({ status: item.status || 'New', adminNote: item.adminNote || '' });
  };

  const saveDetail = async () => {
    if (!selected?._id) return;
    setSaving(true);
    try {
      const r = await api.patch(`/admin/bulk-orders/${selected._id}`, detailForm);
      const updated = r.data.data.item;
      setSelected(updated);
      toast.success('Inquiry updated');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const removeItem = async () => {
    if (!selected?._id || !window.confirm('Delete this bulk order inquiry?')) return;
    try {
      await api.delete(`/admin/bulk-orders/${selected._id}`);
      setSelected(null);
      toast.success('Inquiry deleted');
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <AdminPage title="Bulk Orders" subtitle="View and manage bulk order inquiries submitted from the website.">
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="mb-4 grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Search name, company, WhatsApp..." className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm outline-none focus:border-accent" /></div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setMeta((m) => ({ ...m, page: 1 })); }} className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"><option value="all">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
          <select value={sort} onChange={(e) => { setSort(e.target.value); setMeta((m) => ({ ...m, page: 1 })); }} className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="quantity_desc">Quantity high-low</option><option value="quantity_asc">Quantity low-high</option></select>
        </div>
        <p className="mb-3 text-sm text-muted">{meta.total} inquiries</p>

        <div className="space-y-3 md:hidden">
          {loading && <p className="py-6 text-center text-sm text-muted">Loading...</p>}
          {!loading && items.map((item) => (
            <div key={item._id} className="rounded-xl border border-line p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{item.name}</p>
                  <p className="truncate text-xs text-muted">{item.company || 'No company provided'}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted"><WhatsAppIcon className="h-3.5 w-3.5" />{item.whatsapp || item.phone || '-'}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusTone(item.status)}`}>{item.status}</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <p className="text-muted">Qty: <span className="font-medium text-ink">{item.quantity}</span></p>
                <p className="text-muted">Type: <span className="font-medium text-ink">{item.giftType || '-'}</span></p>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-muted">{formatDate(item.createdAt)}</span>
                <button onClick={() => openDetail(item)} className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-muted hover:border-accent hover:text-accent"><Eye size={14} /> View</button>
              </div>
            </div>
          ))}
          {!loading && !items.length && <p className="py-8 text-center text-sm text-muted">No bulk order inquiries yet.</p>}
        </div>

        <div className="hidden overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-0 md:block">
          <table className="w-full min-w-[760px] text-sm">
            <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3">Date</th><th className="py-2 pr-3">Customer</th><th className="py-2 pr-3">Company</th><th className="py-2 pr-3">Quantity</th><th className="py-2 pr-3">Gifting need</th><th className="py-2 pr-3">Status</th><th className="py-2 text-right">Actions</th></tr></thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} className="border-b border-line/60 last:border-0">
                  <td className="py-3 pr-3 text-muted">{formatDate(item.createdAt)}</td>
                  <td className="py-3 pr-3"><div className="font-medium text-ink">{item.name}</div><div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted"><WhatsAppIcon className="h-3.5 w-3.5" />{item.whatsapp || item.phone || '-'}</div>{item.email && <div className="text-xs text-muted">{item.email}</div>}</td>
                  <td className="py-3 pr-3 text-muted">{item.company || '-'}</td>
                  <td className="py-3 pr-3 font-medium text-ink">{item.quantity}</td>
                  <td className="py-3 pr-3 text-muted">{item.giftType || '-'}</td>
                  <td className="py-3 pr-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusTone(item.status)}`}>{item.status}</span></td>
                  <td className="py-3 text-right"><button onClick={() => openDetail(item)} className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-muted hover:border-accent hover:text-accent"><Eye size={14} /> View</button></td>
                </tr>
              ))}
              {!loading && !items.length && <tr><td colSpan="7" className="py-8 text-center text-muted">No bulk order inquiries yet.</td></tr>}
              {loading && <tr><td colSpan="7" className="py-8 text-center text-muted">Loading...</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Page {meta.page} of {meta.pages}</p>
          <div className="flex gap-2">
            <button disabled={meta.page <= 1 || loading} onClick={() => setMeta((m) => ({ ...m, page: m.page - 1 }))} className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-50">Prev</button>
            <button disabled={meta.page >= meta.pages || loading} onClick={() => setMeta((m) => ({ ...m, page: m.page + 1 }))} className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
          <div className="h-full w-full max-w-2xl overflow-y-auto bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-4">
              <div>
                <p className="text-lg font-semibold text-ink">{selected.name}</p>
                <p className="text-xs text-muted">Submitted {new Date(selected.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg p-2 text-muted hover:bg-surface" aria-label="Close"><X size={18} /></button>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium text-ink"><Building2 size={16} className="text-accent" /> Contact details</div>
                  <p className="text-sm text-ink">{selected.name}</p>
                  {selected.company && <p className="text-xs text-muted">{selected.company}</p>}
                  {(selected.whatsapp || selected.phone) && <a href={`https://wa.me/${(selected.whatsapp || selected.phone).replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 text-xs text-muted hover:text-accent"><WhatsAppIcon className="h-4 w-4" /> WhatsApp: {selected.whatsapp || selected.phone}</a>}
                  {selected.email && <p className="mt-1 text-xs text-muted">{selected.email}</p>}
                </div>
                <div className="rounded-xl border border-line p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium text-ink"><Package size={16} className="text-accent" /> Requirements</div>
                  <p className="text-sm text-muted">Quantity: <span className="font-semibold text-ink">{selected.quantity}</span></p>
                  <p className="mt-1 text-sm text-muted">Gifting need: <span className="font-medium text-ink">{selected.giftType || '-'}</span></p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted"><CalendarDays size={13} /> Required by: <span className="font-medium text-ink">{formatDate(selected.deliveryDate)}</span></p>
                </div>
              </div>

              <div className="rounded-xl border border-line p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-ink"><MessageSquare size={16} className="text-accent" /> Customer message</div>
                <p className="whitespace-pre-wrap text-sm leading-6 text-muted">{selected.message || 'No additional details provided.'}</p>
              </div>

              <div className="rounded-xl border border-line p-4">
                <p className="mb-3 text-sm font-medium text-ink">Update inquiry</p>
                <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
                  <label className="text-sm text-muted">Status
                    <select value={detailForm.status} onChange={(e) => setDetailForm((f) => ({ ...f, status: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-accent">
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                  <label className="text-sm text-muted">Admin note
                    <textarea rows={3} value={detailForm.adminNote} onChange={(e) => setDetailForm((f) => ({ ...f, adminNote: e.target.value }))} placeholder="Internal notes, quote details, follow-up..." className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm text-ink outline-none focus:border-accent" />
                  </label>
                </div>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <button onClick={removeItem} className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"><Trash2 size={15} /> Delete</button>
                  <button onClick={saveDetail} disabled={saving} className="inline-flex items-center justify-center rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-accent hover:text-ink disabled:opacity-60">{saving ? 'Saving...' : 'Save changes'}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminPage>
  );
}
