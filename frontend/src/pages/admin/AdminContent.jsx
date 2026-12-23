import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Trash2, ImagePlus } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import AdminPage from '../../components/admin/AdminPage';
import ConfirmModal from '../../components/admin/ConfirmModal';
import { handleImgError } from '../../utils/image';

const empty = { image: '', imagePublicId: '', imageFolder: '', imageFormat: '', ctaLink: '', placement: 'site-popup', order: 1, isActive: true, delaySeconds: 3, frequencyValue: 1, frequencyUnit: 'days', startsAt: '', endsAt: '' };

export default function AdminContent() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const load = () => api.get('/admin/banners').then((r) => setItems(r.data.data.items || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const uploadImage = async (file) => {
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData(); fd.append('image', file); fd.append('type', 'banner'); fd.append('placement', form.placement); fd.append('name', 'popup-banner');
      const r = await api.post('/uploads/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((f) => ({ ...f, image: r.data.data.url, imagePublicId: r.data.data.publicId || '', imageFolder: r.data.data.folder || '', imageFormat: r.data.data.format || '' })); toast.success('Image uploaded');
    } catch (e) { toast.error(e.response?.data?.message || 'Upload failed'); }
    finally { setUploading(false); }
  };

  const save = async () => {
    try {
      if (!form.image) return toast.error('Upload an image');
      const payload = { ...form, order: Number(form.order || 1), delaySeconds: Number(form.delaySeconds || 3), frequencyValue: Number(form.frequencyValue || 0), startsAt: form.startsAt || null, endsAt: form.endsAt || null };
      if (editing) await api.put(`/admin/banners/${editing}`, payload); else await api.post('/admin/banners', payload);
      toast.success('Content saved'); setForm(empty); setEditing(null); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed'); }
  };
  const edit = (b) => { setEditing(b._id); setForm({ image: b.image || '', imagePublicId: b.imagePublicId || '', imageFolder: b.imageFolder || '', imageFormat: b.imageFormat || '', ctaLink: b.ctaLink || '', placement: b.placement || 'site-popup', order: b.order || 1, isActive: b.isActive !== false, delaySeconds: b.delaySeconds || 3, frequencyValue: b.frequencyValue ?? b.frequencyDays ?? 1, frequencyUnit: b.frequencyUnit || (b.frequencyDays ? 'days' : 'hours'), startsAt: b.startsAt ? String(b.startsAt).slice(0, 10) : '', endsAt: b.endsAt ? String(b.endsAt).slice(0, 10) : '' }); };
  const del = async () => { if (!confirm) return; try { await api.delete(`/admin/banners/${confirm}`); toast.success('Content deleted'); setConfirm(null); load(); } catch (e) { toast.error(e.response?.data?.message || 'Delete failed'); } };
  const popupItems = items.filter((b) => b.placement === 'site-popup').sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <AdminPage title="Content" subtitle="Manage timed promotional site popup posters.">
      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <p className="font-heading text-2xl text-ink">Site Popup Posters</p>
            <p className="mt-1 text-sm text-muted">Poster image shown on the site after the selected delay.</p>
            <div className="mt-4 space-y-3">
              {popupItems.map((b) => (
                <div key={b._id} className="flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-center sm:gap-4">
                  {b.image ? <img src={b.image} alt="" className="h-28 w-full rounded-lg bg-surface object-cover sm:h-16 sm:w-20" onError={handleImgError} /> : <div className="flex h-28 w-full items-center justify-center rounded-lg bg-surface text-muted sm:h-16 sm:w-20"><ImagePlus size={20} /></div>}
                  <div className="min-w-0 flex-1"><p className="truncate font-medium text-ink">Popup poster</p><p className="text-xs text-muted">{(b.delaySeconds || 3)}s delay • every {b.frequencyValue ?? b.frequencyDays ?? 1} {b.frequencyUnit || 'days'} • <span className={b.isActive ? 'text-emerald-600' : 'text-gray-500'}>{b.isActive ? 'Active' : 'Hidden'}</span></p></div>
                  <div className="flex gap-2 self-end sm:self-auto"><button onClick={() => edit(b)} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-accent"><Pencil size={15} /></button><button onClick={() => setConfirm(b._id)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button></div>
                </div>
              ))}
              {!popupItems.length && <p className="py-4 text-center text-sm text-muted">No popup posters yet.</p>}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-card space-y-3">
          <p className="font-heading text-2xl text-ink">{editing ? 'Edit' : 'Add'} Popup Poster</p>
          <label className="block text-sm text-muted">Poster image</label>
          <input type="file" accept="image/*" onChange={(e) => uploadImage(e.target.files?.[0])} className="w-full text-sm" />
          {uploading && <p className="text-xs text-muted">Uploading...</p>}
          {form.image && <img src={form.image} alt="Preview" className="h-40 w-full rounded-lg border border-line object-cover" onError={handleImgError} />}
          <label className="block text-sm text-muted">Poster link (optional)<input type="text" value={form.ctaLink} onChange={(e) => setForm((f) => ({ ...f, ctaLink: e.target.value }))} placeholder="/shop or https://..." className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /></label>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-sm text-muted">Delay (sec)<input type="number" min="2" value={form.delaySeconds} onChange={(e) => setForm((f) => ({ ...f, delaySeconds: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /></label>
            <label className="text-sm text-muted">Show every
              <div className="mt-1 flex gap-2">
                <input type="number" min="0" value={form.frequencyValue} onChange={(e) => setForm((f) => ({ ...f, frequencyValue: e.target.value }))} className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
                <select value={form.frequencyUnit} onChange={(e) => setForm((f) => ({ ...f, frequencyUnit: e.target.value }))} className="rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent">
                  <option value="hours">Hours</option>
                  <option value="days">Days</option>
                </select>
              </div>
            </label>
            <label className="text-sm text-muted">Start date<input type="date" value={form.startsAt} onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /></label>
            <label className="text-sm text-muted">End date<input type="date" value={form.endsAt} onChange={(e) => setForm((f) => ({ ...f, endsAt: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" /></label>
          </div>
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />Active</label>
          <Button onClick={save} className="w-full" disabled={uploading}>Save</Button>
          {editing && <Button variant="secondary" className="w-full" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</Button>}
        </div>
      </div>
      <ConfirmModal open={!!confirm} title="Delete content" message="Delete this content item?" onConfirm={del} onClose={() => setConfirm(null)} />
    </AdminPage>
  );
}
