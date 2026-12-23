import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bell, Check, RefreshCw, AlertTriangle, Trophy, Package, Trash2 } from 'lucide-react';
import api from '../../services/api';
import AdminPage from '../../components/admin/AdminPage';
import { connectSocket, disconnectSocket } from '../../services/socket';
import ConfirmModal from '../../components/admin/ConfirmModal';

const iconFor = (type) => type === 'stock' ? AlertTriangle : type === 'milestone' ? Trophy : type === 'order' ? Package : Bell;

export default function AdminNotifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const load = async () => {
    try {
      setLoading(true);
      const nRes = await api.get('/admin/notifications');
      setItems(nRes.data?.data?.items || []);
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to load notifications'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  useEffect(() => {
    const socket = connectSocket();
    const onNotif = ({ item }) => { if (item?._id) setItems((prev) => prev.some((x) => x._id === item._id) ? prev : [item, ...prev]); };
    socket.on('admin:notification', onNotif);
    return () => { socket.off('admin:notification', onNotif); disconnectSocket(); };
  }, []);
  const read = async (id) => { try { await api.patch(`/admin/notifications/${id}/read`); setItems((prev) => prev.map((n) => n._id === id ? { ...n, readAt: n.readAt || new Date().toISOString() } : n)); } catch { toast.error('Failed to update'); } };
  const readAll = async () => { try { await Promise.all(items.filter((n) => !n.readAt).map((n) => api.patch(`/admin/notifications/${n._id}/read`))); load(); } catch { toast.error('Failed to update'); } };
  const deleteNotifications = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget === 'all') {
        await api.delete('/admin/notifications');
        setItems([]);
      } else {
        await api.delete(`/admin/notifications/${deleteTarget}`);
        setItems((prev) => prev.filter((n) => n._id !== deleteTarget));
      }
      toast.success(deleteTarget === 'all' ? 'All notifications deleted' : 'Notification deleted');
      setDeleteTarget(null);
    } catch (e) { toast.error(e.response?.data?.message || 'Could not delete notification'); }
    finally { setDeleting(false); }
  };
  const generateAlerts = async () => { try { const r = await api.post('/admin/notifications/generate-alerts'); toast.success(`Alerts checked (${r.data?.data?.created || 0} new)`); load(); } catch (e) { toast.error(e.response?.data?.message || 'Failed'); } };

  return (
    <AdminPage title="Notifications" subtitle="Realtime stock, order, and milestone alerts." action={<div className="flex flex-wrap gap-2"><button onClick={generateAlerts} className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-muted hover:border-accent hover:text-accent"><RefreshCw size={14} className="inline mr-1" />Check Alerts</button>{items.some((n) => !n.readAt) && <button onClick={readAll} className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-muted hover:border-accent hover:text-accent">Mark all read</button>}{items.length > 0 && <button onClick={() => setDeleteTarget('all')} className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"><Trash2 size={14} className="mr-1 inline" />Delete all</button>}</div>}>
      <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="space-y-3">
          {loading && <p className="py-8 text-center text-sm text-muted">Loading notifications...</p>}
          {!loading && items.map((n) => {
            const Icon = iconFor(n.type);
            return (
              <div key={n._id} className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${n.readAt ? 'border-line bg-white' : 'border-accent/20 bg-accent/5'}`}>
                <div className="flex gap-3">
                  <div className={`mt-0.5 rounded-lg p-2 ${n.readAt ? 'bg-surface text-muted' : 'bg-accent/15 text-accent'}`}><Icon size={16} /></div>
                  <div>
                    <div className="flex items-center gap-2"><p className="font-medium text-ink">{n.title || 'Notification'}</p><span className="rounded-full bg-surface px-2 py-0.5 text-[10px] uppercase tracking-wide text-muted">{n.type || 'system'}</span></div>
                    <p className="mt-1 text-sm text-muted">{n.message}</p>
                    <p className="mt-2 text-xs text-muted">{n.createdAt ? new Date(n.createdAt).toLocaleString('en-IN') : ''}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">{!n.readAt && <button onClick={() => read(n._id)} className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-muted hover:border-accent hover:text-accent"><Check size={14} />Mark read</button>}<button onClick={() => setDeleteTarget(n._id)} aria-label="Delete notification" className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600"><Trash2 size={14} /></button></div>
              </div>
            );
          })}
          {!loading && !items.length && <p className="py-8 text-center text-sm text-muted">No notifications yet. Use "Check Alerts" to generate stock/milestone alerts.</p>}
        </div>
      </div>
      <ConfirmModal open={!!deleteTarget} title={deleteTarget === 'all' ? 'Delete all notifications?' : 'Delete notification?'} message={deleteTarget === 'all' ? 'This will permanently delete all notifications. This action cannot be undone.' : 'This notification will be permanently deleted. This action cannot be undone.'} confirmLabel={deleteTarget === 'all' ? 'Delete all' : 'Delete'} onConfirm={deleteNotifications} onClose={() => !deleting && setDeleteTarget(null)} loading={deleting} />
    </AdminPage>
  );
}
