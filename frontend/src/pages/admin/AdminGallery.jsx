import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Trash2, ImagePlus, ExternalLink, Star } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import AdminPage from '../../components/admin/AdminPage';
import ConfirmModal from '../../components/admin/ConfirmModal';
import { handleImgError } from '../../utils/image';

const empty = { imageUrl: '', publicId: '', folder: '', format: '', caption: '', instagramUrl: '', likes: 0, displayOrder: 0, isActive: true, featured: false };

export default function AdminGallery() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/admin/gallery').then((r) => setItems(r.data.data.items || [])).catch(() => toast.error('Failed to load gallery'));
  useEffect(() => { load(); }, []);

  const uploadImage = async (file) => {
    if (!file) return;
    try {
      setUploading(true);
      const fd = new FormData();
      fd.append('image', file);
      fd.append('type', 'social-gallery');
      fd.append('name', form.caption || 'gallery');
      const r = await api.post('/uploads/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((f) => ({ ...f, imageUrl: r.data.data.url, publicId: r.data.data.publicId || '', folder: r.data.data.folder || '', format: r.data.data.format || '' }));
      toast.success('Image uploaded');
    } catch (e) { toast.error(e.response?.data?.message || 'Upload failed'); }
    finally { setUploading(false); }
  };

  const save = async () => {
    if (!form.imageUrl) return toast.error('Upload an image');
    try {
      setSaving(true);
      const payload = { ...form, likes: Number(form.likes || 0), displayOrder: Number(form.displayOrder || 0) };
      if (editing) await api.put(`/admin/gallery/${editing}`, payload);
      else await api.post('/admin/gallery', payload);
      toast.success(editing ? 'Gallery item updated' : 'Gallery item added');
      setForm(empty); setEditing(null); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const edit = (item) => {
    setEditing(item._id);
    setForm({ imageUrl: item.imageUrl || '', publicId: item.publicId || '', folder: item.folder || '', format: item.format || '', caption: item.caption || '', instagramUrl: item.instagramUrl || '', likes: item.likes || 0, displayOrder: item.displayOrder || 0, isActive: item.isActive !== false, featured: !!item.featured });
  };

  const del = async () => { if(!confirm) return; try { await api.delete(`/admin/gallery/${confirm}`); toast.success('Gallery image deleted'); setConfirm(null); load(); } catch (e) { toast.error(e.response?.data?.message || 'Delete failed'); } };

  const reset = () => { setEditing(null); setForm(empty); };

  return (
    <AdminPage title="Instagram Gallery" subtitle="Manage homepage social gallery images, captions, and Instagram links.">
      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-heading text-2xl text-ink">Gallery Images</p>
              <p className="mt-1 text-sm text-muted">Active images appear on the homepage in display order.</p>
            </div>
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted">{items.length} items</span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {items.map((item) => (
              <div key={item._id} className="overflow-hidden rounded-xl border border-line bg-white">
                <div className="relative aspect-square bg-surface">
                  {item.imageUrl ? <img src={item.imageUrl} alt={item.caption || 'Gallery image'} className="h-full w-full object-cover"  onError={handleImgError} /> : <div className="grid h-full place-items-center text-muted"><ImagePlus size={22} /></div>}
                  <div className="absolute left-2 top-2 flex gap-1">
                    {item.featured && <span className="inline-flex items-center gap-1 rounded-full bg-[#720D36] px-2 py-0.5 text-[10px] font-semibold text-white"><Star size={10} />Featured</span>}
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{item.isActive ? 'Active' : 'Hidden'}</span>
                  </div>
                </div>
                <div className="p-3">
                  <p className="line-clamp-2 min-h-[2.5rem] text-sm text-ink">{item.caption || 'No caption'}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted">
                    <span>Order: {item.displayOrder || 0}</span>
                    <span>{item.likes || 0} likes</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    {item.instagramUrl ? <a href={item.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-[#720D36] hover:underline"><ExternalLink size={12} />Post</a> : <span className="text-xs text-muted">No link</span>}
                    <div className="flex gap-1">
                      <button onClick={() => edit(item)} className="rounded-lg p-2 text-muted hover:bg-surface hover:text-accent"><Pencil size={15} /></button>
                      <button onClick={() => setConfirm(item._id)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {!items.length && <div className="col-span-full rounded-xl border border-dashed border-line py-14 text-center text-sm text-muted">No gallery images yet. Add your first Instagram moment.</div>}
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-line bg-white p-5 shadow-card">
          <p className="font-heading text-2xl text-ink">{editing ? 'Edit' : 'Add'} Gallery Image</p>
          <label className="block text-sm text-muted">Image</label>
          <input type="file" accept="image/*" onChange={(e) => uploadImage(e.target.files?.[0])} className="w-full text-sm" />
          {uploading && <p className="text-xs text-muted">Uploading...</p>}
          {form.imageUrl && <img src={form.imageUrl} alt="Preview" className="h-52 w-full rounded-lg border border-line object-cover"  onError={handleImgError} />}
          <label className="block text-sm text-muted">Caption</label>
          <textarea value={form.caption} onChange={(e) => setForm((f) => ({ ...f, caption: e.target.value }))} rows={3} placeholder="Short caption for this moment" className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
          <label className="block text-sm text-muted">Instagram Post URL</label>
          <input value={form.instagramUrl} onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))} placeholder="https://www.instagram.com/p/..." className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-muted">Display Order</label>
              <input type="number" value={form.displayOrder} onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
            </div>
            <div>
              <label className="block text-sm text-muted">Likes</label>
              <input type="number" min="0" value={form.likes} onChange={(e) => setForm((f) => ({ ...f, likes: e.target.value }))} className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />Active</label>
          <label className="flex items-center gap-2 text-sm text-muted"><input type="checkbox" checked={form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} />Featured</label>
          <Button onClick={save} className="w-full" disabled={uploading || saving}>{saving ? 'Saving...' : 'Save'}</Button>
          {editing && <Button variant="secondary" className="w-full" onClick={reset}>Cancel</Button>}
        </div>
      </div>
          <ConfirmModal open={!!confirm} title="Delete image" message="Delete this gallery image?" onConfirm={del} onClose={() => setConfirm(null)} />
    </AdminPage>
  );
}
