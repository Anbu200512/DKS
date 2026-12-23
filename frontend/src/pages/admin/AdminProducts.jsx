import { useCallback, useEffect, useRef, useState } from 'react';
import { Pencil, Plus, Tag, Trash2, Upload, Users, X, Gift, ChevronDown, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import AdminPage from '../../components/admin/AdminPage';
import Button from '../../components/common/Button';
import ConfirmModal from '../../components/admin/ConfirmModal';
import { cloudinaryUrl, handleImgError } from '../../utils/image';

const OCCASIONS = ['Birthday', 'Anniversary', 'Wedding', "Valentine's Day", "Mother's Day", "Father's Day", 'Raksha Bandhan', 'Diwali', 'Christmas', 'Thank You'];
const RECIPIENTS = ['Men', 'Women', 'Kids', 'Couple', 'Friend', 'Parents', 'Brother', 'Sister'];
const empty = { name: '', category: '', subcategory: '', description: '', shortDescription: '', material: '', size: '', price: '', compareAtPrice: '', sellingPrice: '', mrp: '', stock: 0, sku: '', ratingAvg: '', ratingCount: '', weight: '', dimensions: { length: '', width: '', height: '' }, videoUrl: '', shippingClass: '', fragile: false, occasions: [], recipients: [], hasColors: false, colors: [], tags: '', features: [], images: [], isActive: true, isFeatured: false, isNew: false, isBestseller: false, isTrending: false };
const COLORS = ['Red','Blue','Green','Black','White','Pink','Yellow','Purple','Gold','Silver','Brown','Orange','Grey','Maroon','Navy'];

async function compressImage(file, maxKB = 200, maxWidth = 1600) {
  const dataUrl = await new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(file); });
  const img = await new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = dataUrl; });
  const scale = Math.min(1, maxWidth / img.width || 1);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  let quality = 0.82; let blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
  while (blob && blob.size > maxKB * 1024 && quality > 0.35) { quality -= 0.08; blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality)); }
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
}

const multiSelectInput = 'w-full rounded-md border border-[#E5E5E5] px-2.5 py-2 text-sm outline-none focus:border-[#FFD700]';
const multiSelectLabel = 'mb-1 block text-xs font-medium text-[#333]';

function MultiSelect({ label: lbl, options, values, onToggle, onToggleAll }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => { const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h); }, []);
  return (
    <div ref={ref} className="relative">
      <div className="mb-1 flex items-center justify-between"><label className={multiSelectLabel}>{lbl}</label>{onToggleAll && options.length > 0 && <button type="button" onClick={onToggleAll} className="text-[11px] font-medium text-[#947A24] hover:underline">{options.every(option=>values.includes(option))?'Clear all':'Select all'}</button>}</div>
      <button type="button" onClick={() => setOpen(o => !o)} className={`${multiSelectInput} flex min-h-[42px] items-center justify-between gap-2 text-left`}>
        <div className="flex flex-wrap gap-1">{values.length ? values.map(v => <span key={v} className="rounded-full border border-[#B8860B]/30 bg-[#FFF8DC] px-2 py-0.5 text-[11px] text-[#222]">{v}</span>) : <span className="text-[#777]">Select...</span>}</div>
        <ChevronDown size={14} className={`${open ? 'rotate-180' : ''} shrink-0 text-[#777] transition`} />
      </button>
      {open && <div className="absolute z-40 mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white p-2 shadow-lg"><div className="max-h-44 space-y-0.5 overflow-y-auto pr-1">{options.map((o) => <label key={o} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-[#333] hover:bg-[#FFF8DC]"><input type="checkbox" checked={values.includes(o)} onChange={() => onToggle(o)} className="accent-[#D4AF37]"/><span>{o}</span></label>)}{!options.length && <p className="px-2 py-1.5 text-xs text-[#777]">No options available.</p>}</div></div>}
    </div>
  );
}

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [cats, setCats] = useState([]);
  const [filters, setFilters] = useState({ category: '', status: '', stock: '' });
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [quick, setQuick] = useState(null); // 'category'|'recipient'|'occasion'
  const [productOpen, setProductOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [newColor, setNewColor] = useState('#d4af37');
  const originalImageUrls = useRef(new Set());
  const [formErrors, setFormErrors] = useState({});
  const [quickForm, setQuickForm] = useState({ name: '', parent: '' });
  const [quickSaving, setQuickSaving] = useState(false);
  const [catEdit, setCatEdit] = useState({});

  const load = useCallback(async (searchTerm = search, pageNumber = page, nextFilters = filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(pageNumber), limit: '25', sort: 'newest' });
      if (searchTerm.trim()) params.set('q', searchTerm.trim());
      if (nextFilters.category) params.set('category', nextFilters.category);
      if (nextFilters.status === 'published') params.set('isActive', 'true');
      if (nextFilters.status === 'draft') params.set('isActive', 'false');
      if (nextFilters.stock) params.set('stock', nextFilters.stock);
      const [p, c] = await Promise.all([api.get(`/admin/products?${params}`), api.get('/admin/categories')]);
      setItems(p.data.data.items || []); setTotalItems(p.data.data.total || 0); setPages(p.data.data.pages || 1); setCats(c.data.data.items || []);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  }, [search, page, filters]);
  useEffect(() => { if (quick) load(); }, [quick, load]);
  useEffect(() => { const timer = setTimeout(() => load(search, page, filters), 250); return () => clearTimeout(timer); }, [load, search, page, filters]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const addColor = (color) => {
    if (!color || form.colors.includes(color)) return;
    set('colors', [...form.colors, color]);
  };
  const input = 'w-full rounded-md border border-[#E5E5E5] px-2.5 py-2 text-sm outline-none focus:border-[#FFD700]';
  const label = 'mb-1 block text-xs font-medium text-[#333]';


  const toggleMulti = (k, val) => setForm((f) => ({ ...f, [k]: f[k].includes(val) ? f[k].filter((v) => v !== val) : [...f[k], val] }));

  const uploadImages = async (files) => {
    const remaining = Math.max(0, 8 - form.images.length);
    const selected = Array.from(files || []).filter((f) => f.type.startsWith('image/')).slice(0, remaining);
    if (!selected.length) return toast.error(form.images.length >= 8 ? 'Maximum 8 images allowed' : 'No valid images selected');
    if (Array.from(files || []).filter((f) => f.type.startsWith('image/')).length > remaining) toast.error('Only 8 images allowed per product');
    setUploading(true);
    try {
      const next = [];
      for (const file of selected) {
        const compressed = await compressImage(file);
        const fd = new FormData();
        fd.append('image', compressed);
        fd.append('type', 'product');
        fd.append('category', cats.find((c) => c._id === form.category)?.slug || cats.find((c) => c._id === form.category)?.name || 'general');
        fd.append('name', form.name || file.name);
        const r = await api.post('/uploads/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        const data = r.data.data;
        next.push({ url: data.url, publicId: data.publicId || '', folder: data.folder || '', format: data.format || '' });
      }
      if (next.length) set('images', [...form.images, ...next].slice(0, 8));
      if (next.length) toast.success(`${next.length} image(s) uploaded`);
    } catch (e) { toast.error(e.response?.data?.message || 'Upload failed'); }
    finally { setUploading(false); }
  };

  const edit = (p) => {
    setEditing(p._id);
    originalImageUrls.current = new Set((p.images || []).map(i => i.url || i).filter(Boolean));
    setForm({
      ...empty, name: p.name || '', category: p.category?._id || p.category || '', subcategory: p.subcategory || '', description: p.description || '', shortDescription: p.shortDescription || '', material: p.material || '', size: p.size || '',
      price: p.price ?? '', compareAtPrice: p.compareAtPrice ?? '', stock: p.stock ?? 0, sku: p.sku || '',
      weight: p.weight ?? '', dimensions: { length: p.dimensions?.length ?? '', width: p.dimensions?.width ?? '', height: p.dimensions?.height ?? '' }, videoUrl: p.videoUrl || '', shippingClass: p.shippingClass || '', fragile: !!p.fragile, features: p.specifications?.features ? String(p.specifications.features).split('\n').filter(Boolean) : [],
      ratingAvg: p.ratingAvg ?? '', ratingCount: p.ratingCount ?? '', occasions: p.occasions || [], recipients: p.recipients || [], hasColors: !!(p.colors || []).length, colors: p.colors || [], tags: (p.tags || []).filter(t=>t!=='trending').join(', '), isTrending: (p.tags || []).includes('trending'),
      images: (p.images || []).map((i) => ({ url: i.url || i, publicId: i.publicId || '', folder: i.folder || '', format: i.format || '' })).filter((i) => i.url),
      isActive: p.isActive !== false, isFeatured: !!p.isFeatured, isNew: !!p.isNew, isBestseller: !!p.isBestseller,
    });
  };

  const save = async () => {
    const errors = {};
    if (!form.name.trim()) errors.name = 'Product name is required.';
    if (!form.category) errors.category = 'Category is required.';
    if (!form.subcategory) errors.subcategory = 'Subcategory is required.';
    if (!form.images.length) errors.images = 'A main product image is required.';
    if (!form.description.trim()) errors.description = 'Full description is required.';
    if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) <= 0) errors.price = 'Enter a price greater than zero.';
    if (form.ratingAvg !== '' && (Number(form.ratingAvg) < 0 || Number(form.ratingAvg) > 5)) errors.ratingAvg = 'Rating must be between 0 and 5.';
    if (Number(form.stock) < 0) errors.stock = 'Stock cannot be negative.';
    if (form.videoUrl && !/^https?:\/\/.+\..+/.test(form.videoUrl)) errors.videoUrl = 'Enter a valid video URL.';
    setFormErrors(errors);
    if (Object.keys(errors).length) { toast.error('Please correct the highlighted fields'); return; }
    const payload = {
      name: form.name.trim(), category: form.category, subcategory: form.subcategory, description: form.description, shortDescription: form.shortDescription, material: form.material, size: form.size,
      price: Number(form.price), compareAtPrice: Number(form.compareAtPrice || 0), sellingPrice: 0, mrp: 0, stock: Number(form.stock || 0), sku: form.sku, weight: Number(form.weight || 0), dimensions: Object.fromEntries(Object.entries(form.dimensions).map(([k,v])=>[k,Number(v||0)])), videoUrl: form.videoUrl, shippingClass: form.shippingClass, fragile: form.fragile,
      ratingAvg: form.ratingAvg === '' ? 0 : Math.min(5, Math.max(0, Number(form.ratingAvg || 0))), ratingCount: form.ratingCount === '' ? 0 : Math.max(0, Math.floor(Number(form.ratingCount || 0))),
      occasions: form.occasions, recipients: form.recipients, colors: form.colors, tags: [...new Set([...form.tags.split(',').map((t) => t.trim()).filter(Boolean), ...(form.isTrending ? ['trending'] : [])])], specifications: { features: form.features.filter(Boolean).join('\n') },
      images: form.images, isActive: form.isActive, isFeatured: form.isFeatured, isNew: form.isNew, isBestseller: form.isBestseller,
    };
    setSaving(true);
    try {
      if (editing) await api.put(`/admin/products/${editing}`, payload); else await api.post('/admin/products', payload);
      toast.success(editing ? 'Product updated' : 'Product added');
      setForm(empty); setFormErrors({}); setEditing(null); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const del = async () => { if (!confirm) return; try { await api.delete(`/admin/products/${confirm}`); toast.success('Product deleted'); setConfirm(null); load(); } catch (e) { toast.error(e.response?.data?.message || 'Delete failed'); } };

  const openQuick = (type) => { setQuick(type); setQuickForm({ name: '', parent: '' }); };
  const removeImage = (index) => {
    const image = form.images[index];
    set('images', form.images.filter((_, i) => i !== index));
    if (image?.url && !originalImageUrls.current.has(image.url)) api.delete('/uploads/image', { data: { publicId: image.publicId, url: image.url } }).catch(() => toast.error('Could not remove the uploaded image'));
  };
  const closeProduct = () => {
    if (saving || uploading) return;
    for (const image of form.images) if (image?.url && !originalImageUrls.current.has(image.url)) api.delete('/uploads/image', { data: { publicId: image.publicId, url: image.url } }).catch(() => {});
    setProductOpen(false); setPreviewOpen(false); setEditing(null); setForm(empty); originalImageUrls.current = new Set();
  };
  const openProduct = (p = null) => { if (p) edit(p); else { originalImageUrls.current = new Set(); setEditing(null); setForm(empty); } setProductOpen(true); };
  const dbType = (t) => t === 'category' || t === 'subcategory' ? 'product' : t;
  const saveQuick = async () => {
    if (!quick || quick === 'product') return;
    const name = quickForm.name.trim();
    if (!name) return toast.error('Name is required');
    if (quick === 'subcategory' && !quickForm.parent) return toast.error('Choose a parent category');
    setQuickSaving(true);
    try {
      await api.post('/admin/categories', { name, type: dbType(quick), parent: quick === 'subcategory' ? quickForm.parent : null, isActive: true, order: 0 });
      toast.success(`${quick === 'recipient' ? 'Recipient' : quick === 'occasion' ? 'Occasion' : quick === 'subcategory' ? 'Subcategory' : 'Category'} added`);
      setQuick(null); setQuickForm({ name: '', parent: '' }); await load();
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to add'); }
    finally { setQuickSaving(false); }
  };

  const saveCatEdit = async (c) => {
    const name = String(catEdit[c._id] ?? c.name ?? '').trim();
    if (!name) return toast.error('Name is required');
    try { await api.put(`/admin/categories/${c._id}`, { name, type: c.type, parent: c.parent?._id || c.parent || null, isActive: c.isActive !== false, order: c.order ?? 0 }); toast.success('Updated'); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Update failed'); }
  };
  const deleteCat = async (c) => {
    if (!window.confirm(`Delete "${c.name}"? This cannot be undone.`)) return;
    try { await api.delete(`/admin/categories/${c._id}`); toast.success('Deleted'); load(); }
    catch (e) { toast.error(e.response?.data?.message || 'Delete failed'); }
  };



  const topAction = (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" className="!px-3 !py-2 text-xs" onClick={() => openQuick('category')}><Tag size={14} />Add Category</Button>
      <Button variant="secondary" className="!px-3 !py-2 text-xs" onClick={() => openQuick('subcategory')}><Tag size={14} />Add Subcategory</Button>
      <Button variant="secondary" className="!px-3 !py-2 text-xs" onClick={() => openQuick('recipient')}><Users size={14} />Add Recipient</Button>
      <Button variant="secondary" className="!px-3 !py-2 text-xs" onClick={() => openQuick('occasion')}><Gift size={14} />Add Occasion</Button>
      <Button className="!px-3 !py-2 text-xs !bg-[#FFD700] !text-[#222] hover:!bg-[#e6c200]" onClick={() => openProduct()}><Plus size={14} />Add Product</Button>
    </div>
  );

  const field = (title, key, type = 'text', extra = {}) => <div><label className={label}>{title}</label><input type={type} value={form[key]} onChange={(e) => set(key, e.target.value)} className={input} {...extra} />{formErrors[key] && <p className="mt-1 text-xs text-red-600">{formErrors[key]}</p>}</div>;
  const section = (title, children) => <section className="rounded-xl border border-[#ECE8DE] bg-white p-4 shadow-sm sm:p-5"><h3 className="mb-4 text-sm font-semibold tracking-wide text-[#29261F]">{title}</h3><div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div></section>;
  const productForm = (
    <div className="space-y-4">
      {section('1. Basic Information', <>
        {field('Product Name *', 'name', 'text', { placeholder: 'e.g. Personalized Photo Frame' })}
        {field('SKU / Product Code', 'sku', 'text', { placeholder: 'e.g. DKS-1001' })}
      <div><label className={label}>Category *</label><select value={form.category} onChange={(e) => { set('category',e.target.value); set('subcategory',''); }} className={input}><option value="">Select category</option>{cats.filter(c=>c.type==='product'&&!c.parent).map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select>{formErrors.category && <p className="mt-1 text-xs text-red-600">{formErrors.category}</p>}</div>
        <div><label className={label}>Subcategory *</label><select value={form.subcategory} onChange={e=>set('subcategory',e.target.value)} className={input} disabled={!form.category}><option value="">{form.category?'Select subcategory':'Select a category first'}</option>{cats.filter(c=>c.type==='product'&&String(c.parent?._id||c.parent||'')===String(form.category)).map(c=><option key={c._id} value={c.name}>{c.name}</option>)}</select>{formErrors.subcategory && <p className="mt-1 text-xs text-red-600">{formErrors.subcategory}</p>}</div>
      </>)}
      {section('2. Product Images', <div className="sm:col-span-2"><label className={label}>Main image + additional images *</label><label onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();uploadImages(e.dataTransfer.files);}} className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D8C890] bg-[#FFFCF2] p-4 text-center text-sm text-[#76672E]"><Upload size={21}/><span className="mt-2">Drop images here or browse</span><input type="file" accept="image/*" multiple className="hidden" disabled={form.images.length>=8||uploading} onChange={e=>{uploadImages(e.target.files);e.target.value='';}}/></label>{formErrors.images&&<p className="mt-1 text-xs text-red-600">{formErrors.images}</p>}<div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{form.images.map((img,i)=><div key={img.url+i} className="relative aspect-square overflow-hidden rounded-lg border"><img src={img.url} alt={i===0?'Main product':'Additional product'} className="h-full w-full object-cover"/><span className="absolute bottom-0 left-0 bg-black/65 px-2 py-1 text-[10px] text-white">{i===0?'Main image':`Image ${i+1}`}</span><button type="button" aria-label="Remove image" onClick={()=>removeImage(i)} className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"><X size={13}/></button></div>)}</div><p className="mt-2 text-xs text-[#777]">First image is the main image. Up to 8 images total, compressed and uploaded to product storage.</p></div>)}
      {section('3. Product Description', <>
        <div><label className={label}>Short Description</label><textarea value={form.shortDescription} onChange={e=>set('shortDescription',e.target.value)} rows="3" className={input}/></div>
        <div><label className={label}>Full Description *</label><textarea value={form.description} onChange={e=>set('description',e.target.value)} rows="5" className={input} placeholder="Add the complete product story and details…"/>{formErrors.description&&<p className="mt-1 text-xs text-red-600">{formErrors.description}</p>}</div>
        <div className="sm:col-span-2"><label className={label}>Key Features</label>{(form.features.length?form.features:['']).map((v,i)=><div className="mb-2 flex gap-2" key={i}><input value={v} onChange={e=>set('features',form.features.map((f,j)=>j===i?e.target.value:f))} className={input} placeholder={`Feature ${i+1}`}/><button type="button" onClick={()=>set('features',form.features.filter((_,j)=>j!==i))} className="text-red-500"><X size={16}/></button></div>)}<button type="button" onClick={()=>set('features',[...form.features,''])} className="text-xs font-medium text-[#947A24]">+ Add feature</button></div>
      </>)}
      {section('4. Product Specifications', <>
        {field('Material / Ingredients','material')}
        <div className="sm:col-span-2"><label className={label}>Colour (available options)</label><div className="flex gap-2"><input type="color" value={newColor} onChange={e=>setNewColor(e.target.value)} className="h-10 w-14 shrink-0 rounded border" aria-label="Choose a custom colour"/><button type="button" onClick={()=>addColor(newColor)} className="shrink-0 rounded-md border border-[#E5E5E5] px-3 text-xs font-medium hover:bg-[#FFFCF2]">Add colour</button><select value="" onChange={e=>addColor(e.target.value)} className={input}><option value="">Or choose a colour</option>{COLORS.map(c=><option key={c}>{c}</option>)}</select></div><div className="mt-2 flex flex-wrap gap-2">{form.colors.map((colour,i)=><span key={`${colour}-${i}`} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E1D6] bg-white px-2.5 py-1 text-xs text-[#333]"><span className="h-3 w-3 rounded-full border" style={{backgroundColor:colour}}/>{colour}<button type="button" aria-label={`Remove ${colour}`} onClick={()=>set('colors',form.colors.filter((_,index)=>index!==i))} className="ml-1 text-[#888] hover:text-red-600"><X size={12}/></button></span>)}</div></div>
        {field('Size / Dimensions','size')}{field('Net Weight (g)','weight','number',{min:0})}{field('Length (cm)','length','number',{min:0,value:form.dimensions.length,onChange:e=>set('dimensions',{...form.dimensions,length:e.target.value})})}{field('Width (cm)','width','number',{min:0,value:form.dimensions.width,onChange:e=>set('dimensions',{...form.dimensions,width:e.target.value})})}{field('Height (cm)','height','number',{min:0,value:form.dimensions.height,onChange:e=>set('dimensions',{...form.dimensions,height:e.target.value})})}
      </>)}
      {section('5. Pricing & Inventory', <>{field('Price (Rs) *','price','number',{min:0.01,step:'0.01',placeholder:'Enter the price customers pay'})}{field('Compare Price (Rs)','compareAtPrice','number',{min:0,step:'0.01',placeholder:'Optional original/reference price'})}{field('Stock Entry (Quantity)','stock','number',{min:0,placeholder:'Enter available stock'})}</>)}
      {section('6. Ratings & Reviews', <>{field('Rating (0–5)','ratingAvg','number',{min:0,max:5,step:'0.1'})}{field('Ratings Count (People)','ratingCount','number',{min:0})}</>)}
      {section('7. Shipping Information', <>{field('Video URL (Optional)','videoUrl','url',{placeholder:'https://...'})}<div><label className={label}>Shipping Class (Optional)</label><select value={form.shippingClass} onChange={e=>set('shippingClass',e.target.value)} className={input}><option value="">Select class</option><option>Standard</option><option>Express</option><option>Oversized</option></select></div><div className="sm:col-span-2"><span className={label}>Fragile?</span><div className="flex gap-5 text-sm"><label><input type="radio" checked={form.fragile} onChange={()=>set('fragile',true)}/> Yes</label><label><input type="radio" checked={!form.fragile} onChange={()=>set('fragile',false)}/> No</label></div></div></>)}
      {section('8. Recipients & Occasions', <><div className="sm:col-span-2"><MultiSelect label="Recipients (Multiple)" options={[...new Set([...cats.filter(c=>c.type==='recipient').map(c=>c.name),...RECIPIENTS,...form.recipients])]} values={form.recipients} onToggle={v=>toggleMulti('recipients',v)} onToggleAll={()=>{const options=[...new Set([...cats.filter(c=>c.type==='recipient').map(c=>c.name),...RECIPIENTS,...form.recipients])];set('recipients',options.every(o=>form.recipients.includes(o))?[]:options);}}/></div><div className="sm:col-span-2"><MultiSelect label="Occasions (Multiple)" options={[...new Set([...cats.filter(c=>c.type==='occasion').map(c=>c.name),...OCCASIONS,...form.occasions])]} values={form.occasions} onToggle={v=>toggleMulti('occasions',v)} onToggleAll={()=>{const options=[...new Set([...cats.filter(c=>c.type==='occasion').map(c=>c.name),...OCCASIONS,...form.occasions])];set('occasions',options.every(o=>form.occasions.includes(o))?[]:options);}}/></div><div className="sm:col-span-2">{field('Search Tags / Keywords','tags','text',{placeholder:'gift, personalized, handmade — separate with commas'})}</div></>)}
      <section className="rounded-xl border border-[#ECE8DE] bg-white p-4 shadow-sm sm:p-5"><h3 className="mb-4 text-sm font-semibold tracking-wide text-[#29261F]">Product Visibility & Collections</h3><label className="mb-4 flex cursor-pointer items-start gap-3 rounded-lg border border-[#ECE8DE] p-3"><input type="checkbox" checked={!!form.isActive} onChange={e=>set('isActive',e.target.checked)} className="mt-0.5 accent-[#D4AF37]"/><span><span className="block text-sm font-semibold text-[#333]">Published — visible in the shop</span><span className="mt-0.5 block text-xs text-[#777]">Turn off to save as a draft. Draft products stay hidden from customers.</span></span></label><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[['isNew','New'],['isFeatured','Featured'],['isBestseller','Best Selling'],['isTrending','Trending']].map(([key,title])=><label key={key} className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#ECE8DE] p-3 text-sm font-medium text-[#333] hover:border-[#D4AF37]"><input type="checkbox" checked={!!form[key]} onChange={e=>set(key,e.target.checked)} className="accent-[#D4AF37]"/>{title}</label>)}</div></section>
      <div className="flex flex-col gap-2 sm:flex-row"><Button variant="secondary" onClick={()=>setPreviewOpen(true)} className="flex-1 !py-3 !text-sm" disabled={uploading}>Preview</Button><Button onClick={save} className="flex-1 !py-3 !text-sm !bg-[#FFD700] !text-[#222] hover:!bg-[#e6c200]" disabled={saving||uploading}><Upload size={15}/>{saving?'Saving...':editing?'Update Product':form.isActive?'Publish Product':'Save Draft'}</Button></div>
    </div>
  );

  return (
    <AdminPage title="Products" subtitle="Add and manage products." action={topAction}>
      {quick && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onClick={() => !quickSaving && setQuick(null)}>
          <div className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-base font-semibold text-[#222]">Add {quick === 'recipient' ? 'Recipient' : quick === 'occasion' ? 'Occasion' : quick === 'subcategory' ? 'Subcategory' : 'Category'}</p>
              <button onClick={() => !quickSaving && setQuick(null)} className="text-[#777] hover:text-[#222]"><X size={18} /></button>
            </div>
            <div className="mt-4 space-y-3">
              <div><label className={label}>Name</label><input value={quickForm.name} onChange={(e)=>setQuickForm(f=>({...f,name:e.target.value}))} className={input} placeholder={`Enter ${quick} name`} autoFocus onKeyDown={(e)=>{if(e.key==='Enter'){e.preventDefault(); saveQuick();}}} /></div>
              {quick === 'subcategory' && <div><label className={label}>Parent Category</label><select value={quickForm.parent} onChange={e=>setQuickForm(f=>({...f,parent:e.target.value}))} className={input}><option value="">Select parent category</option>{cats.filter(c=>c.type==='product'&&!c.parent).map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select></div>}
              <div className="flex justify-end gap-2 pt-1">
                <Button variant="secondary" className="!px-4 !py-2 text-sm" onClick={() => setQuick(null)} disabled={quickSaving}>Cancel</Button>
                <Button onClick={saveQuick} disabled={quickSaving} className="!px-4 !py-2 text-sm !bg-[#FFD700] !text-[#222] hover:!bg-[#e6c200]">{quickSaving ? 'Saving...' : 'Save'}</Button>
              </div>
              <div className="border-t border-[#EEE] pt-3">
                <p className="mb-2 text-xs font-medium text-[#555]">Saved {quick === 'category' ? 'Categories' : quick === 'subcategory' ? 'Subcategories' : quick === 'recipient' ? 'Recipients' : 'Occasions'}</p>
                <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                  {cats.filter(c => quick === 'category' ? (c.type === 'product' && !c.parent) : quick === 'subcategory' ? (c.type === 'product' && !!c.parent) : c.type === quick).map((c) => (
                    <div key={c._id} className="flex items-center gap-1.5">
                      <div className="min-w-0 flex-1">
                        <input value={catEdit[c._id] ?? c.name} onChange={(e)=>setCatEdit(s=>({...s,[c._id]:e.target.value}))} className="w-full rounded-md border border-[#E5E5E5] px-2 py-1.5 text-xs outline-none focus:border-[#FFD700]" />
                        {c.parent?.name && <p className="mt-0.5 truncate px-1 text-[10px] text-[#888]">under {c.parent.name}</p>}
                      </div>
                      <button onClick={() => saveCatEdit(c)} className="rounded-md p-1.5 text-[#777] hover:bg-[#F8F8F8] hover:text-[#B8860B]" title="Save"><Pencil size={13} /></button>
                      <button onClick={() => deleteCat(c)} className="rounded-md p-1.5 text-[#777] hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 size={13} /></button>
                    </div>
                  ))}
                  {!cats.filter(c => quick === 'category' ? (c.type === 'product' && !c.parent) : quick === 'subcategory' ? (c.type === 'product' && !!c.parent) : c.type === quick).length && <p className="py-2 text-xs text-[#777]">No saved {quick === 'subcategory' ? 'subcategories' : quick === 'category' ? 'categories' : quick + 's'} yet.</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {productOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onClick={closeProduct}>
          <div className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-[#FAF9F6] p-4 shadow-xl sm:p-7" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-3"><p className="text-base font-semibold text-[#222]">{editing ? 'Edit' : 'Add'} Product</p><button onClick={closeProduct} className="text-[#777] hover:text-[#222]"><X size={18} /></button></div>
            {productForm}
          </div>
        </div>
      )}

      {previewOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4" onClick={()=>setPreviewOpen(false)}>
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[#FCFAF7] p-5 shadow-2xl" onClick={e=>e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-widest text-[#947A24]">Storefront preview</p><h2 className="mt-1 text-xl font-semibold text-[#222]">{form.name||'Product name'}</h2></div><button onClick={()=>setPreviewOpen(false)} className="rounded-full p-2 text-[#777] hover:bg-white" aria-label="Close preview"><X size={18}/></button></div>
            <div className="grid gap-5 sm:grid-cols-2"><div>{form.images[0]?.url?<img src={form.images[0].url} alt={form.name} className="aspect-square w-full rounded-xl bg-white object-cover"/>:<div className="grid aspect-square place-items-center rounded-xl border border-dashed text-sm text-[#999]">Product image preview</div>}<div className="mt-2 flex gap-2">{form.images.slice(1).map(img=><img key={img.url} src={img.url} alt="Additional product" className="h-14 w-14 rounded-lg object-cover"/>)}</div></div><div><p className="text-xs font-semibold uppercase tracking-wider text-[#947A24]">{cats.find(c=>c._id===form.category)?.name||'Category'}</p><h3 className="mt-2 text-2xl font-semibold text-[#222]">{form.name||'Product name'}</h3><div className="mt-3 flex items-baseline gap-2"><span className="text-2xl font-semibold">₹{form.price||'0'}</span>{form.compareAtPrice&&<span className="text-sm text-[#888] line-through">₹{form.compareAtPrice}</span>}</div><p className="mt-4 whitespace-pre-line text-sm leading-6 text-[#555]">{form.shortDescription||form.description||'Product description preview'}</p>{form.colors.length>0&&<div className="mt-4"><p className="text-xs font-medium text-[#555]">Available colours</p><div className="mt-2 flex flex-wrap gap-2">{form.colors.map(c=><span key={c} className="rounded-full border bg-white px-3 py-1 text-xs">{c}</span>)}</div></div>}<div className="mt-5 flex flex-wrap gap-2">{form.isNew&&<span className="rounded-full bg-green-100 px-3 py-1 text-xs">New</span>}{form.isFeatured&&<span className="rounded-full bg-amber-100 px-3 py-1 text-xs">Featured</span>}{form.isBestseller&&<span className="rounded-full bg-rose-100 px-3 py-1 text-xs">Best Selling</span>}{form.isTrending&&<span className="rounded-full bg-blue-100 px-3 py-1 text-xs">Trending</span>}</div><p className="mt-5 text-xs font-medium text-[#777]">{form.isActive?'Published when saved':'Draft — hidden from customers'}</p></div></div>
            <Button onClick={()=>setPreviewOpen(false)} className="mt-5 w-full">Back to editing</Button>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[#EEEEEE] bg-white p-4 shadow-sm overflow-x-auto">
        <div className="mb-4 flex flex-col gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-semibold text-[#222]">All Products</p><p className="mt-0.5 text-xs text-[#777]">{(search.trim()||filters.category||filters.status||filters.stock)?`${totalItems} result${totalItems===1?'':'s'} found`:`${totalItems} products`}</p></div><div className="relative w-full sm:max-w-sm"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#888]"/><input value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Search name, SKU, category or tag." aria-label="Search products" className="w-full rounded-lg border border-[#E5E5E5] bg-white py-2.5 pl-9 pr-10 text-sm outline-none transition focus:border-[#B8860B] focus:ring-2 focus:ring-[#D4AF37]/15"/>{search&&<button type="button" onClick={()=>{setSearch('');setPage(1);}} aria-label="Clear product search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#888] hover:bg-[#F5F3EE]"><X size={15}/></button>}</div></div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <select value={filters.category} onChange={e=>{setFilters(f=>({...f,category:e.target.value})); setPage(1);}} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B8860B]"><option value="">All categories</option>{cats.filter(c=>c.type==='product'&&!c.parent).map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select>
            <select value={filters.status} onChange={e=>{setFilters(f=>({...f,status:e.target.value})); setPage(1);}} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B8860B]"><option value="">All status</option><option value="published">Published</option><option value="draft">Draft</option></select>
            <select value={filters.stock} onChange={e=>{setFilters(f=>({...f,stock:e.target.value})); setPage(1);}} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B8860B]"><option value="">All stock</option><option value="low">Low stock</option><option value="out">Out of stock</option></select>
            <button type="button" onClick={()=>{setSearch(''); setFilters({category:'',status:'',stock:''}); setPage(1);}} className="rounded-lg border border-[#E5E5E5] px-3 py-2.5 text-sm text-[#555] hover:bg-[#FAF9F6]">Clear filters</button>
          </div>
        </div>
        <table className="w-full min-w-[560px] text-sm">
          <thead><tr className="border-b border-[#EEE] text-left text-[#777]"><th className="py-2 pr-2">Product</th><th className="py-2 pr-2">Price</th><th className="py-2 pr-2">Stock</th><th className="py-2 text-right">Actions</th></tr></thead>
          <tbody>
            {items.map((p) => (
              <tr key={p._id} className="border-b border-[#F2F2F2] last:border-0">
                 <td className="py-2.5 pr-2"><div className="flex items-center gap-2"><img src={cloudinaryUrl(p.images?.[0]?.url || p.images?.[0], { width: 96, height: 96, crop: 'fill' })} alt="" loading="lazy" decoding="async" onError={handleImgError} className="h-10 w-10 rounded-md object-cover bg-[#F5F5F5]" /> <div><p className="font-medium text-[#222] line-clamp-1">{p.name}</p><p className="text-[11px] text-[#777]">{p.category?.name || '-'} · {p.isActive ? 'Published' : 'Draft'}</p></div></div></td>
                <td className="py-2.5 pr-2 text-[#333]">₹{p.price}</td>
                <td className="py-2.5 pr-2 text-[#777]">{p.stock}</td>
                <td className="py-2.5 text-right"><div className="inline-flex gap-1"><button onClick={() => openProduct(p)} className="rounded-md p-1.5 text-[#777] hover:bg-[#F8F8F8] hover:text-[#B8860B]"><Pencil size={14} /></button><button onClick={() => setConfirm(p._id)} className="rounded-md p-1.5 text-[#777] hover:bg-red-50 hover:text-red-600"><Trash2 size={14} /></button></div></td>
              </tr>
            ))}
            {!loading && !items.length && <tr><td colSpan="4" className="py-8 text-center text-[#777]">{search.trim()?'No matching products. Try a different name, SKU, category, or tag.':'No products yet.'}</td></tr>}
            {loading && <tr><td colSpan="4" className="py-8 text-center text-[#777]">Loading...</td></tr>}
          </tbody>
        </table>
        {pages>1&&<div className="mt-4 flex items-center justify-between border-t border-[#EEE] pt-3"><p className="text-xs text-[#777]">Page {page} of {pages}</p><div className="flex gap-2"><button type="button" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page<=1||loading} className="rounded-md border border-[#E5E5E5] px-3 py-1.5 text-xs disabled:opacity-40">Previous</button><button type="button" onClick={()=>setPage(p=>Math.min(pages,p+1))} disabled={page>=pages||loading} className="rounded-md border border-[#E5E5E5] px-3 py-1.5 text-xs disabled:opacity-40">Next</button></div></div>}
      </div>
      <ConfirmModal open={!!confirm} title="Delete product" message="Delete this product? It will not affect existing demo/seed data unless you selected it." onConfirm={del} onClose={() => setConfirm(null)} />
    </AdminPage>
  );
}


