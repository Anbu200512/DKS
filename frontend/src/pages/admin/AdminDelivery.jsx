import { useEffect, useMemo, useState } from 'react';
import { Search, Truck, Pencil, X, Check, Gift } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import AdminPage from '../../components/admin/AdminPage';
import Button from '../../components/common/Button';
import { formatINR } from '../../utils/format';

const blank = (state) => ({ state, deliveryCharge: '', freeDeliveryAbove: '', isActive: false, configured: false, updatedAt: null });

export default function AdminDelivery() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(null);
  const [savingRow, setSavingRow] = useState('');
  const [offerState, setOfferState] = useState('');
  const [offerAmount, setOfferAmount] = useState('');
  const [savingOffer, setSavingOffer] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get('/admin/delivery-pricing');
      setItems((r.data?.data?.items || []).map((x) => ({ ...blank(x.state), ...x, configured: x.configured !== false })));
    } catch (e) { toast.error(e.response?.data?.message || 'Unable to load delivery pricing'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => items.filter((x) => x.state.toLowerCase().includes(search.toLowerCase())), [items, search]);

  const startEdit = (item) => { setEditing(item.state); setDraft({ deliveryCharge: item.deliveryCharge, isActive: item.isActive }); };
  const cancelEdit = () => { setEditing(null); setDraft(null); };
  const saveRow = async (item) => {
    if (draft.deliveryCharge === '' || !Number.isFinite(Number(draft.deliveryCharge)) || Number(draft.deliveryCharge) < 0) return toast.error(`Enter a valid delivery charge for ${item.state}`);
    if (!draft.isActive && item.isActive && !window.confirm(`Disable delivery to ${item.state}? Customers will no longer be able to check out to this destination.`)) return;
    setSavingRow(item.state);
    try {
      await api.put('/admin/delivery-pricing', { items: [{ state: item.state, deliveryCharge: Number(draft.deliveryCharge), freeDeliveryAbove: item.freeDeliveryAbove === '' || item.freeDeliveryAbove === undefined ? null : item.freeDeliveryAbove, isActive: !!draft.isActive }] });
      toast.success(`${item.state} delivery updated`);
      setEditing(null); setDraft(null); await load();
    } catch (e) { toast.error(e.response?.data?.message || 'Unable to save delivery pricing'); }
    finally { setSavingRow(''); }
  };

  const selectedOffer = items.find((x) => x.state === offerState);
  useEffect(() => { setOfferAmount(selectedOffer?.freeDeliveryAbove ?? ''); }, [offerState, selectedOffer?.freeDeliveryAbove]);
  const saveOffer = async () => {
    if (!offerState) return toast.error('Select a state');
    if (!selectedOffer?.configured) return toast.error('Set delivery charge for this state first');
    if (offerAmount !== '' && (!Number.isFinite(Number(offerAmount)) || Number(offerAmount) < 0)) return toast.error('Enter a valid amount');
    setSavingOffer(true);
    try {
      await api.put('/admin/delivery-pricing', { items: [{ state: offerState, deliveryCharge: Number(selectedOffer.deliveryCharge), freeDeliveryAbove: offerAmount === '' ? null : Number(offerAmount), isActive: !!selectedOffer.isActive }] });
      toast.success(offerAmount === '' ? `Free delivery removed for ${offerState}` : `Free delivery rule saved for ${offerState}`);
      await load();
    } catch (e) { toast.error(e.response?.data?.message || 'Unable to save free delivery rule'); }
    finally { setSavingOffer(false); }
  };

  return (
    <AdminPage title="Delivery Pricing" subtitle="Set state-wise delivery charges and free-delivery offers.">
      <div className="space-y-6">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFF8E7] text-[#B8860B]"><Truck size={18} /></span><div><p className="font-heading text-2xl text-ink">State Delivery Pricing</p><p className="mt-1 text-sm text-muted">Manage each state&apos;s delivery charge in the table. Use the free-delivery card below for one-state order amount offers.</p></div></div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFF8E7] text-[#B8860B]"><Gift size={18} /></span><div><p className="font-heading text-2xl text-ink">Free Delivery Offer</p><p className="mt-1 text-sm text-muted">Simple rule: if order total is above X, delivery is free for the selected state.</p></div></div>
          <div className="mt-5 grid gap-4 md:grid-cols-[1fr_220px_auto] md:items-end">
            <div>
              <label className="block text-sm font-medium text-ink">State</label>
              <select value={offerState} onChange={(e) => setOfferState(e.target.value)} className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-accent">
                <option value="">Select state</option>
                {items.map((item) => <option key={item.state} value={item.state}>{item.state}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Free if order above (Rs)</label>
              <div className="relative mt-2"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777]">Rs</span><input type="number" min="0" step="any" value={offerAmount} onChange={(e)=>setOfferAmount(e.target.value)} placeholder="e.g. 999" className="w-full rounded-xl border border-line py-2.5 pl-10 pr-3 text-sm outline-none focus:border-accent" /></div>
            </div>
            <Button onClick={saveOffer} disabled={savingOffer}>{savingOffer ? 'Saving...' : 'Save Offer'}</Button>
          </div>
          <p className="mt-3 text-xs text-muted">{offerState ? (selectedOffer?.freeDeliveryAbove === null || selectedOffer?.freeDeliveryAbove === '' || selectedOffer?.freeDeliveryAbove === undefined ? `No free-delivery amount set for ${offerState}.` : `Current: free delivery in ${offerState} for orders above ${formatINR(Number(selectedOffer.freeDeliveryAbove))}.`) : 'Select a state to set or clear its free-delivery amount.'}</p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-heading text-xl text-ink">State Delivery Charges</p>
              <p className="mt-1 text-sm text-muted">Click Edit to change a state&apos;s delivery charge or status.</p>
            </div>
            <label className="relative block w-full sm:max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888]" />
              <input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search states and UTs" className="w-full rounded-xl border border-line bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent" />
            </label>
          </div>
          <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-sm">
            <thead className="bg-[#FAF8F4] text-left text-xs uppercase tracking-wide text-[#776C60]"><tr><th className="px-4 py-3">State / UT</th><th className="px-3 py-3">Delivery charge</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Last updated</th><th className="px-4 py-3 text-right">Action</th></tr></thead>
            <tbody>{loading ? <tr><td colSpan="5" className="p-10 text-center text-muted">Loading delivery pricing...</td></tr> : filtered.map((item) => {
              const isEditing = editing === item.state;
              return <tr key={item.state} className="border-t border-line/70">
                <td className="px-4 py-3 font-medium text-ink">{item.state}{!item.configured && <span className="ml-2 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-medium text-amber-800">Configure</span>}</td>
                <td className="px-3 py-3">
                  {isEditing ? (
                    <div className="relative w-36"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777]">Rs</span><input aria-label={`${item.state} delivery charge`} type="number" min="0" step="any" value={draft.deliveryCharge} onChange={(e)=>setDraft((d)=>({...d, deliveryCharge: e.target.value}))} className="w-full rounded-lg border border-accent bg-white py-2 pl-9 pr-2.5 outline-none" /></div>
                  ) : (
                    <span className={item.configured ? 'font-medium text-ink' : 'text-muted'}>{item.configured ? formatINR(Number(item.deliveryCharge || 0)) : 'Not set'}</span>
                  )}
                </td>
                <td className="px-3 py-3">
                  {isEditing ? (
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!draft.isActive} onChange={(e)=>setDraft((d)=>({...d, isActive: e.target.checked}))} /><span className={draft.isActive ? 'text-emerald-700' : 'text-[#777]'}>{draft.isActive ? 'Active' : 'Inactive'}</span></label>
                  ) : (
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${item.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{item.isActive ? 'Active' : 'Inactive'}</span>
                  )}
                </td>
                <td className="px-3 py-3 text-xs text-[#777]">{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : 'Never'}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    {isEditing ? (
                      <>
                        <button onClick={() => saveRow(item)} disabled={savingRow===item.state} className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-2 text-xs font-medium text-white disabled:opacity-50"><Check size={14} />{savingRow===item.state?'Saving...':'Save'}</button>
                        <button onClick={cancelEdit} disabled={savingRow === item.state} className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-medium text-[#555] hover:bg-[#FAF8F4]"><X size={14} />Cancel</button>
                      </>
                    ) : (
                      <button onClick={() => startEdit(item)} className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-medium text-ink hover:border-accent hover:bg-[#FFFDF6]"><Pencil size={14} />Edit</button>
                    )}
                  </div>
                </td>
              </tr>;
            })}{!loading && !filtered.length && <tr><td colSpan="5" className="p-10 text-center text-muted">No states match your search.</td></tr>}</tbody>
          </table></div>
        </div>
      </div>
    </AdminPage>
  );
}
