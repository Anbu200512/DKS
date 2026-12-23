import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../services/api';
import { formatINR } from '../../utils/format';
import AdminPage from '../../components/admin/AdminPage';

const tone = (s) => s === 'captured' || s === 'paid' ? 'bg-emerald-50 text-emerald-700' : s === 'failed' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700';

export default function AdminPayments() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  useEffect(() => { api.get('/admin/payments').then((r) => setItems(r.data.data.items || [])).catch(() => {}); }, []);
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return items;
    return items.filter((p) => [p.razorpayPaymentId, p._id, p.order?.orderNumber, p.user?.name, p.user?.email, p.status].filter(Boolean).some((v) => String(v).toLowerCase().includes(term)));
  }, [items, q]);

  return (
    <AdminPage title="Payments" subtitle="Review payment records and transaction status.">
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">{filtered.length} payments</p>
          <div className="relative w-full sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search payment, order, customer..." className="w-full rounded-lg border border-line py-2 pl-9 pr-3 text-sm outline-none focus:border-accent" /></div>
        </div>
        <div className="space-y-3 md:hidden">{filtered.map((p) => <div key={p._id} className="rounded-xl border border-line p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-medium text-ink">{p.order?.orderNumber || 'Payment'}</p><p className="truncate text-xs text-muted">{p.user?.name || '-'}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${tone(p.status)}`}>{p.status}</span></div><div className="mt-2 flex items-center justify-between text-sm"><span className="text-muted capitalize">{p.method || p.provider || '-'}</span><span className="font-medium text-ink">{formatINR(p.amount)}</span></div><p className="mt-1 text-xs text-muted">{new Date(p.createdAt).toLocaleDateString('en-IN')} · {p.razorpayPaymentId || p._id}</p></div>)}{!filtered.length && <p className="py-8 text-center text-sm text-muted">No payments found.</p>}</div>
        <div className="hidden overflow-x-auto -mx-2 px-2 sm:mx-0 sm:px-0 md:block">
          <table className="w-full min-w-[760px] text-sm">
            <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3">Payment</th><th className="py-2 pr-3">Order</th><th className="py-2 pr-3">Customer</th><th className="py-2 pr-3">Method</th><th className="py-2 pr-3">Amount</th><th className="py-2 pr-3">Status</th><th className="py-2">Date</th></tr></thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id} className="border-b border-line/60 last:border-0">
                  <td className="py-3 pr-3 font-mono text-xs text-muted">{p.razorpayPaymentId || p._id}</td>
                  <td className="py-3 pr-3 text-ink">{p.order?.orderNumber || '-'}</td>
                  <td className="py-3 pr-3 text-muted">{p.user?.name || '-'}</td>
                  <td className="py-3 pr-3 capitalize text-muted">{p.method || p.provider || '-'}</td>
                  <td className="py-3 pr-3 font-medium text-ink">{formatINR(p.amount)}</td>
                  <td className="py-3 pr-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${tone(p.status)}`}>{p.status}</span></td>
                  <td className="py-3 text-muted">{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan="7" className="py-8 text-center text-muted">No payments found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </AdminPage>
  );
}
