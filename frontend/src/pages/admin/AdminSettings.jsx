import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Save, Store, Truck, Receipt, Bell, Play, Trash2 } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import AdminPage from '../../components/admin/AdminPage';

const fieldCls = 'w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent';

export default function AdminSettings() {
  const emptyNotif = () => ({ enabled: true, soundUrl: '', soundPublicId: '', soundFolder: '' });
  const normalizeNotifications = (n = {}) => {
    const legacyUrl = n.soundUrl || '';
    return {
      soundEnabled: !!n.soundEnabled,
      newOrder: { ...emptyNotif(), enabled: n.newOrder?.enabled ?? n.newOrderSound ?? true, soundUrl: n.newOrder?.soundUrl || legacyUrl, soundPublicId: n.newOrder?.soundPublicId || n.soundPublicId || '', soundFolder: n.newOrder?.soundFolder || n.soundFolder || '' },
      other: { ...emptyNotif(), ...n.other, enabled: n.other?.enabled ?? n.orderStatusSound ?? false, soundUrl: n.other?.soundUrl || '', soundPublicId: n.other?.soundPublicId || '', soundFolder: n.other?.soundFolder || '' },
    };
  };
  const [s, setS] = useState({
    storeName: 'DKS Gifts', contactEmail: '', contactPhone: '', taxPercent: 0, shipping: { standardFee: 0, freeAbove: 999 },
    notifications: normalizeNotifications({}),
  });
  const [saving, setSaving] = useState(false);
  const [uploadingSound, setUploadingSound] = useState({ newOrder: false, other: false });
  useEffect(() => {
    api.get('/admin/settings').then((r) => {
      const item = r.data?.data?.item || {};
      setS((prev) => ({
        ...prev, ...item,
        shipping: { ...prev.shipping, ...(item.shipping || {}) },
        notifications: normalizeNotifications(item.notifications || {}),
      }));
    }).catch(() => {});
  }, []);
  const save = async () => {
    try { setSaving(true); await api.put('/admin/settings', s); window.dispatchEvent(new Event('admin:settings-updated')); toast.success('Settings saved'); }
    catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };
  const set = (k) => (e) => setS((p) => ({ ...p, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value }));
  const setShip = (k) => (e) => setS((p) => ({ ...p, shipping: { ...(p.shipping || {}), [k]: Number(e.target.value) } }));
  const setNotif = (k, v) => setS((p) => ({ ...p, notifications: { ...(p.notifications || {}), [k]: v } }));
  const setNotifSound = (kind, k, v) => setS((p) => ({ ...p, notifications: { ...(p.notifications || {}), [kind]: { ...(p.notifications?.[kind] || {}), [k]: v } } }));
  const uploadSound = async (kind, file, inputEl) => {
    if (!file) return;
    try {
      setUploadingSound((p) => ({ ...p, [kind]: true }));
      const fd = new FormData(); fd.append('audio', file); fd.append('type', 'notification-sound'); fd.append('name', `${kind}-${file.name || 'notification'}`);
      const r = await api.post('/uploads/audio', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const d = r.data?.data || {};
      setS((p) => ({ ...p, notifications: { ...(p.notifications || {}), soundEnabled: true, [kind]: { ...(p.notifications?.[kind] || {}), enabled: true, soundUrl: d.url || '', soundPublicId: d.publicId || '', soundFolder: d.folder || '' } } }));
      toast.success('Notification sound uploaded');
    } catch (e) { toast.error(e.response?.data?.message || 'Sound upload failed'); }
    finally { setUploadingSound((p) => ({ ...p, [kind]: false })); if (inputEl) inputEl.value = ''; }
  };
  const playSound = async (url) => {
    if (!url) return toast.error('Upload a sound first');
    try { const a = new Audio(url); a.volume = 1; await a.play(); } catch (e) { toast.error(e?.name === 'NotAllowedError' ? 'Click page once, then test again' : 'Unable to play sound'); }
  };

  return (
    <AdminPage title="Settings" subtitle="Configure store details, shipping, and tax defaults.">
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center gap-2 text-ink"><Store size={18} className="text-accent" /><p className="font-heading text-xl">Store Details</p></div>
          <label className="block text-sm"><span className="mb-1 block text-muted">Store name</span><input value={s.storeName || ''} onChange={set('storeName')} className={fieldCls} /></label>
          <label className="block text-sm"><span className="mb-1 block text-muted">Support email</span><input value={s.contactEmail || ''} onChange={set('contactEmail')} className={fieldCls} /></label>
          <label className="block text-sm"><span className="mb-1 block text-muted">Support phone</span><input value={s.contactPhone || ''} onChange={set('contactPhone')} className={fieldCls} /></label>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center gap-2 text-ink"><Truck size={18} className="text-accent" /><p className="font-heading text-xl">Shipping</p></div>
          <label className="block text-sm"><span className="mb-1 block text-muted">Shipping charge (Rs.)</span><input type="number" value={s.shipping?.standardFee || 0} onChange={setShip('standardFee')} className={fieldCls} /></label>
          <label className="block text-sm"><span className="mb-1 block text-muted">Free shipping above (Rs.)</span><input type="number" value={s.shipping?.freeAbove || 0} onChange={setShip('freeAbove')} className={fieldCls} /></label>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center gap-2 text-ink"><Receipt size={18} className="text-accent" /><p className="font-heading text-xl">Tax</p></div>
          <label className="block text-sm"><span className="mb-1 block text-muted">Tax percent</span><input type="number" value={s.taxPercent || 0} onChange={set('taxPercent')} className={fieldCls} /></label>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card space-y-4 xl:col-span-2">
          <div className="flex items-center gap-2 text-ink"><Bell size={18} className="text-accent" /><p className="font-heading text-xl">Admin Notification Sound</p></div>
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={!!s.notifications?.soundEnabled} onChange={(e) => setNotif('soundEnabled', e.target.checked)} />Enable notification sound</label>
          {s.notifications?.soundEnabled && (
            <div className="grid gap-4 md:grid-cols-2">
              {[{ key: 'newOrder', title: 'New Orders', desc: 'Plays when a new order notification arrives.' }, { key: 'other', title: 'Other Notifications', desc: 'Plays for other admin notifications.' }].map(({ key, title, desc }) => {
                const cfg = s.notifications?.[key] || {};
                return (
                  <div key={key} className="rounded-xl border border-line p-4 space-y-3">
                    <div>
                      <p className="font-medium text-ink">{title}</p>
                      <p className="text-xs text-muted">{desc}</p>
                    </div>
                    <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={cfg.enabled !== false} onChange={(e) => setNotifSound(key, 'enabled', e.target.checked)} />Enable this sound</label>
                    <div>
                      <label className="mb-1 block text-sm text-muted">Upload sound (mp3/wav/ogg/m4a/webm)</label>
                      <input type="file" accept="audio/*,.mp3,.wav,.ogg,.aac,.m4a,.webm" onChange={(e) => uploadSound(key, e.target.files?.[0], e.target)} className="w-full text-sm" />
                      {uploadingSound?.[key] && <p className="mt-1 text-xs text-muted">Uploading sound...</p>}
                      {cfg.soundUrl && <p className="mt-2 truncate text-xs text-muted">Current: {cfg.soundUrl}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" onClick={() => playSound(cfg.soundUrl)} disabled={!cfg.soundUrl}><Play size={14} />Test Sound</Button>
                      <Button variant="secondary" onClick={() => setS((p) => ({ ...p, notifications: { ...(p.notifications || {}), [key]: { ...(p.notifications?.[key] || {}), soundUrl: '', soundPublicId: '', soundFolder: '' } } }))} disabled={!cfg.soundUrl}><Trash2 size={14} />Remove</Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-card flex flex-col justify-between">
          <div><p className="font-heading text-xl text-ink">Save Changes</p><p className="mt-1 text-sm text-muted">Updates apply to store configuration used by admin and checkout flows.</p></div>
          <Button onClick={save} disabled={saving} className="mt-6 w-full sm:w-auto"><Save size={16} />{saving ? 'Saving...' : 'Save Settings'}</Button>
        </div>
      </div>
    </AdminPage>
  );
}
