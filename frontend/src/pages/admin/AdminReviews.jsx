import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Star } from 'lucide-react';
import api from '../../services/api';
import AdminPage from '../../components/admin/AdminPage';
import ConfirmModal from '../../components/admin/ConfirmModal';

export default function AdminReviews() {
  const [items, setItems] = useState([]);
  const [confirm, setConfirm] = useState(null);
  const load = () => api.get('/admin/reviews').then((r) => setItems(r.data.data.items || [])).catch(() => {});
  useEffect(() => { load(); }, []);
  const toggle = async (r) => { try { await api.patch(`/admin/reviews/${r._id}`, { isApproved: !r.isApproved }); toast.success('Review updated'); load(); } catch (e) { toast.error(e.response?.data?.message || 'Update failed'); } };
  const del = async () => { if(!confirm) return; try { await api.delete(`/admin/reviews/${confirm}`); toast.success('Review deleted'); setConfirm(null); load(); } catch (e) { toast.error(e.response?.data?.message || 'Delete failed'); } };

  return (
    <AdminPage title="Reviews" subtitle="Moderate customer product reviews.">
      <div className="space-y-3 md:hidden">{items.map((r) => <div key={r._id} className="rounded-2xl border border-line bg-white p-4 shadow-card"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-medium text-ink">{r.product?.name || '-'}</p><p className="text-xs text-muted">{r.user?.name || '-'}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${r.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{r.isApproved ? 'Approved' : 'Hidden'}</span></div><p className="mt-2 text-sm text-muted">{r.comment}</p><div className="mt-3 flex items-center justify-between text-sm"><span className="inline-flex items-center gap-1"><Star size={14} className="fill-accent text-accent"/>{r.rating}</span><div className="space-x-3"><button onClick={() => toggle(r)} className="font-medium text-muted hover:text-accent">{r.isApproved ? 'Hide' : 'Approve'}</button><button onClick={() => setConfirm(r._id)} className="font-medium text-muted hover:text-red-600">Delete</button></div></div></div>)}{!items.length && <div className="rounded-2xl border border-line bg-white p-8 text-center text-sm text-muted shadow-card">No reviews yet.</div>}</div>
      <div className="hidden rounded-2xl border border-line bg-white p-5 shadow-card md:block md:overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead><tr className="border-b border-line text-left text-muted"><th className="py-2 pr-3">Product</th><th className="py-2 pr-3">Customer</th><th className="py-2 pr-3">Rating</th><th className="py-2 pr-3">Comment</th><th className="py-2 pr-3">Status</th><th className="py-2 text-right">Actions</th></tr></thead>
          <tbody>
            {items.map((r) => (
              <tr key={r._id} className="border-b border-line/60 last:border-0">
                <td className="py-3 pr-3 font-medium text-ink">{r.product?.name || '-'}</td>
                <td className="py-3 pr-3 text-muted">{r.user?.name || '-'}</td>
                <td className="py-3 pr-3"><span className="inline-flex items-center gap-1 text-ink"><Star size={14} className="fill-accent text-accent" />{r.rating}</span></td>
                <td className="max-w-md truncate py-3 pr-3 text-muted">{r.comment}</td>
                <td className="py-3 pr-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${r.isApproved ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{r.isApproved ? 'Approved' : 'Hidden'}</span></td>
                <td className="py-3 text-right space-x-3"><button onClick={() => toggle(r)} className="font-medium text-muted hover:text-accent">{r.isApproved ? 'Hide' : 'Approve'}</button><button onClick={() => setConfirm(r._id)} className="font-medium text-muted hover:text-red-600">Delete</button></td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan="6" className="py-8 text-center text-muted">No reviews yet.</td></tr>}
          </tbody>
        </table>
      </div>
          <ConfirmModal open={!!confirm} title="Delete review" message="Delete this review?" onConfirm={del} onClose={() => setConfirm(null)} />
    </AdminPage>
  );
}
