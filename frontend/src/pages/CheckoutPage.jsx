import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, MapPin, ShieldCheck, UserRound, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import api from '../services/api';
import { formatINR } from '../utils/format';
import { handleImgError } from '../utils/image';

const steps = [
  { key: 'details', label: 'Details', icon: UserRound },
  { key: 'address', label: 'Address', icon: MapPin },
  { key: 'payment', label: 'Payment', icon: CreditCard },
];

const emptyAddress = { fullName: '', phone: '', line1: '', area: '', city: '', state: '', pincode: '', country: 'India' };

function Required({ children }) {
  return <span className="mb-1.5 block text-sm font-medium text-ink">{children} <span className="text-red-500" aria-hidden="true">*</span></span>;
}

function Field({ label, error, ...props }) {
  const id = props.id || `checkout-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id}><Required>{label}</Required></label>
      <input {...props} id={id} aria-invalid={!!error} aria-describedby={error ? errorId : undefined} className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-accent ${error ? 'border-red-400 bg-red-50/30' : 'border-line bg-white'}`} />
      {error && <p id={errorId} role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function CheckoutPage() {
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const buyNowMode = searchParams.get('mode') === 'buynow';
  const [buyNowItem, setBuyNowItem] = useState(null);
  const [buyNowError, setBuyNowError] = useState(false);
  const [step, setStep] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState('');
  const [summaryReloadKey, setSummaryReloadKey] = useState(0);
  const [summary, setSummary] = useState({ totals: { subtotal: 0, discount: 0, shipping: 0, total: 0, couponCode: '' }, cart: { items: [] } });
  const [coupon, setCoupon] = useState('');
  const [errors, setErrors] = useState({});
  const [customer, setCustomer] = useState({ firstName: '', email: '', phone: '' });
  const [address, setAddress] = useState(emptyAddress);
  const [states, setStates] = useState([]);
  const [deliveryError, setDeliveryError] = useState('');
  const [deliveryLoading, setDeliveryLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [personalizedPopup, setPersonalizedPopup] = useState({ open: false, orderNumber: '' });
  const WHATSAPP_NUMBER = '919876543210';
  const cartSignature = (summary.cart?.items || []).map((item) => `${item._id}:${item.quantity}:${item.product?._id || ''}`).join('|');

  useEffect(() => { api.get('/delivery/states').then((r) => setStates(r.data?.data?.states || [])).catch(() => setStates([])); }, []);
  useEffect(() => {
    if (!address.state || !summary.cart?.items?.length) { setDeliveryError(''); return; }
    let active = true;
    setDeliveryLoading(true);
    const params = { state: address.state, ...(buyNowMode && buyNowItem ? { buyNowItem: JSON.stringify(buyNowItem) } : {}) };
    api.get('/checkout/summary', { params }).then((r) => {
      if (active) { setSummary(r.data.data); setDeliveryError(''); }
    }).catch((e) => { if (active) setDeliveryError(e.response?.data?.message || 'Unable to calculate delivery for this destination'); })
      .finally(() => { if (active) setDeliveryLoading(false); });
    return () => { active = false; };
  }, [address.state, buyNowMode, buyNowItem, buyNowItem?.quantity, buyNowItem?.couponCode, cartSignature, summary.cart?.items?.length, summary.totals?.couponCode, summaryReloadKey]);

  const isPersonalizedItem = (item) => {
    const p = item?.product || {};
    const cat = p.category?.name || p.category || '';
    return !!p.personalizationOptions?.allowed || /personal/i.test(cat) || /personal/i.test(p.name || '');
  };

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    setSummaryLoading(true);
    setSummaryError('');
    const name = (user.name || '').trim();
    const [firstName = ''] = name.split(/\s+/);
    setCustomer({ firstName: firstName || name, email: user.email || '', phone: user.phone || '' });
    setAddress((a) => ({ ...a, fullName: name || a.fullName, phone: user.phone || a.phone }));
    let selectedBuyNowItem = null;
    if (buyNowMode) {
      try { selectedBuyNowItem = JSON.parse(sessionStorage.getItem('dks_buy_now') || 'null'); } catch {}
      if (!selectedBuyNowItem?.productId || !Number(selectedBuyNowItem.quantity)) {
        setBuyNowItem(null);
        setBuyNowError(true);
        setSummary({ totals: { subtotal: 0, discount: 0, shipping: 0, total: 0, couponCode: '' }, cart: { items: [] } });
      } else {
        setBuyNowItem(selectedBuyNowItem);
        setBuyNowError(false);
      }
    } else {
      setBuyNowItem(null);
      setBuyNowError(false);
    }
    const summaryRequest = buyNowMode
      ? selectedBuyNowItem?.productId ? api.get('/checkout/summary', { params: { buyNowItem: JSON.stringify(selectedBuyNowItem) } }) : Promise.resolve(null)
      : api.get('/checkout/summary');
    Promise.all([summaryRequest, api.get('/addresses')]).then(([s, a]) => {
      if (!mounted) return;
      if (s) {
        setSummary(s.data.data);
        setCoupon(s.data.data?.totals?.couponCode || '');
      }
      const def = (a.data?.data?.items || []).find((x) => x.isDefault) || (a.data?.data?.items || [])[0];
      if (def) setAddress({ fullName: def.fullName || name, phone: def.phone || user.phone || '', line1: def.line1 || '', line2: def.line2 || '', area: def.area || '', city: def.city || '', state: def.state || '', pincode: def.pincode || '', country: def.country || 'India' });
    }).catch((e) => {
      if (mounted) setSummaryError(e.response?.data?.message || 'We couldn’t load your checkout details. Please retry.');
    }).finally(() => { if (mounted) setSummaryLoading(false); });
    return () => { mounted = false; };
  }, [user, buyNowMode, summaryReloadKey]);

  const GIFT_WRAP_FEE = 30;
  const items = summary.cart?.items || [];
  const giftWrapFee = useMemo(() => {
    const fromTotals = Number(summary.totals?.giftWrapFee);
    if (Number.isFinite(fromTotals)) return fromTotals;
    return (summary.cart?.items || []).reduce((s, i) => s + (i.giftWrap ? GIFT_WRAP_FEE * (i.quantity || 0) : 0), 0);
  }, [summary.cart?.items, summary.totals?.giftWrapFee]);
  const totals = { ...summary.totals, giftWrapFee };

  const validateDetails = () => {
    const e = {};
    if (!customer.firstName.trim()) e.firstName = 'First name is required';
    if (!customer.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(customer.email)) e.email = 'Enter a valid email';
    if (!customer.phone.trim()) e.phone = 'Contact number is required';
    else if (!/^\d{10}$/.test(customer.phone.replace(/\D/g, ''))) e.phone = 'Enter a valid 10-digit number';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateAddress = () => {
    const e = {};
    if (!address.line1.trim()) e.line1 = 'Address is required';
    if (!address.area.trim()) e.area = 'Area is required';
    if (!address.city.trim()) e.city = 'City is required';
    if (!states.includes(address.state)) e.state = 'Select a state or Union Territory';
    if (!address.pincode.trim()) e.pincode = 'Pincode is required';
    else if (!/^\d{6}$/.test(address.pincode.trim())) e.pincode = 'Enter a valid 6-digit pincode';
    if (!address.fullName.trim()) e.fullName = 'Full name is required';
    if (!address.phone.trim()) e.phone = 'Phone is required';
    else if (!/^\d{10}$/.test(address.phone.replace(/\D/g, ''))) e.phone = 'Enter a valid 10-digit number';
    if (deliveryError) e.state = deliveryError;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (step === 0 && !validateDetails()) return;
    if (step === 1 && !validateAddress()) return;
    setErrors({});
    setStep((s) => Math.min(2, s + 1));
  };

  const applyCoupon = async () => {
    try {
      const r = buyNowMode
        ? await api.post('/checkout/apply-coupon', { code: coupon, buyNowItem, customerPhone: customer.phone })
        : await api.post('/cart/coupon', { code: coupon, customerPhone: customer.phone });
      if (buyNowMode) setBuyNowItem((item) => ({ ...item, couponCode: coupon.trim().toUpperCase() }));
      setSummary((s) => ({ ...s, ...r.data.data })); toast.success('Coupon applied');
    } catch (e) { toast.error(e.response?.data?.message || 'Invalid coupon'); }
  };
  const removeCoupon = async () => {
    try {
      if (buyNowMode) {
        const nextItem = { ...buyNowItem, couponCode: '' };
        const r = await api.get('/checkout/summary', { params: { buyNowItem: JSON.stringify(nextItem) } });
        setBuyNowItem(nextItem);
        setSummary(r.data.data);
      } else {
        const r = await api.delete('/cart/coupon');
        setSummary((s) => ({ ...s, ...r.data.data }));
      }
      setCoupon(''); toast.success('Coupon removed');
    } catch {}
  };

  const placeOrder = async () => {
    if (!validateDetails()) { setStep(0); return; }
    if (!validateAddress()) { setStep(1); return; }
    if (!items.length) return toast.error(buyNowMode ? 'Buy now item is missing' : 'Your cart is empty');
    setPlacing(true);
    const payloadAddress = {
      fullName: address.fullName.trim(), phone: address.phone.replace(/\D/g, '').slice(-10), line1: address.line1.trim(), line2: address.line2?.trim() || '',
      area: address.area.trim(), city: address.city.trim(), state: address.state.trim(), pincode: address.pincode.trim(), country: address.country || 'India',
    };
    const payload = { address: payloadAddress, deliveryMethod: 'standard', notes: `Customer: ${customer.firstName.trim()} | Email: ${customer.email.trim()} | Contact: ${customer.phone.trim()}`, customer: { firstName: customer.firstName.trim(), email: customer.email.trim(), phone: customer.phone.replace(/\D/g, '').slice(-10) }, ...(buyNowMode && buyNowItem ? { buyNowItem } : {}) };
    const hasPersonalized = items.some(isPersonalizedItem);
    const afterSuccess = (orderNumber) => {
      if (buyNowMode) sessionStorage.removeItem('dks_buy_now');
      if (hasPersonalized) { setPersonalizedPopup({ open: true, orderNumber: orderNumber || '' }); return; }
      navigate(`/account?tab=orders${orderNumber ? `&success=${encodeURIComponent(orderNumber)}` : ''}`);
    };

    try {
      if (paymentMethod === 'upi') {
        const res = await api.post('/payments/upi/place-order', payload);
        const orderNumber = res.data?.data?.order?.orderNumber;
        toast.success('Order placed successfully');
        afterSuccess(orderNumber);
        return;
      }
      if (!window.Razorpay) throw new Error('Razorpay checkout failed to load');
      const createRes = await api.post('/payments/razorpay/create-order', payload);
      const data = createRes.data?.data;
      const releaseCouponClaim = () => {
        if (data?.localOrderId && totals.couponCode) api.post('/payments/razorpay/release-coupon', { localOrderId: data.localOrderId }).catch(() => {});
      };
      const options = {
        key: data.keyId, amount: data.amount, currency: data.currency || 'INR', name: 'DKS Gifts', description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId, prefill: { name: data.customer?.name, email: data.customer?.email, contact: data.customer?.contact },
        theme: { color: '#D4AF37' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/payments/razorpay/verify', { ...response, localOrderId: data.localOrderId });
            const orderNumber = verifyRes.data?.data?.order?.orderNumber || data.orderNumber;
            toast.success('Payment successful');
            afterSuccess(orderNumber);
          } catch (e) { toast.error(e.response?.data?.message || 'Payment verification failed'); }
          finally { setPlacing(false); }
        },
        modal: { ondismiss: () => { releaseCouponClaim(); setPlacing(false); } },
      };
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => { toast.error(resp?.error?.description || 'Payment failed'); releaseCouponClaim(); setPlacing(false); });
      rzp.open();
      return;
    } catch (e) {
      toast.error(e.response?.data?.message || e.message || 'Could not place order');
      setPlacing(false);
    }
  };

  if (!user) return <section className="section-space"><div className="container-premium rounded-premium border border-line bg-surface p-10 text-center"><p className="font-heading text-3xl">Sign in to checkout</p><p className="mt-2 text-muted">Please sign in to complete your order.</p><Button as={Link} to="/login" className="mt-6">Sign In</Button></div></section>;

  const closePersonalizedPopup = () => {
    const orderNumber = personalizedPopup.orderNumber;
    setPersonalizedPopup({ open: false, orderNumber: '' });
    navigate(`/account?tab=orders${orderNumber ? `&success=${encodeURIComponent(orderNumber)}` : ''}`);
  };
  const whatsappMsg = encodeURIComponent(`Hi, I placed a personalized gift order${personalizedPopup.orderNumber ? ` (${personalizedPopup.orderNumber})` : ''}. I am sharing my payment screenshot, order details, and personalization photos/ideas.`);

  return (
    <section className="section-space bg-[#fcfaf7]">
      {personalizedPopup.open && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4" onClick={closePersonalizedPopup}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Personalized Gift</p>
                <h3 className="mt-2 font-heading text-2xl text-ink">Share payment screenshot and order details</h3>
              </div>
              <button onClick={closePersonalizedPopup} aria-label="Close" className="rounded-md p-1 text-muted hover:bg-surface hover:text-ink"><X size={18} /></button>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted">Please send your <span className="font-medium text-ink">payment screenshot</span> and <span className="font-medium text-ink">order details</span> to our WhatsApp number. You can also share any photos or ideas needed to personalize your gift.</p>
            {personalizedPopup.orderNumber && <p className="mt-3 rounded-lg bg-surface px-3 py-2 text-sm text-ink">Order: <span className="font-semibold">{personalizedPopup.orderNumber}</span></p>}
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMsg}`} target="_blank" rel="noreferrer" className="inline-flex flex-1 items-center justify-center rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-medium text-white hover:brightness-95">Send on WhatsApp</a>
              <Button variant="secondary" className="flex-1" onClick={closePersonalizedPopup}>Continue</Button>
            </div>
            <p className="mt-3 text-xs text-muted">WhatsApp: +91 98765 43210</p>
          </div>
        </div>
      )}
      <div className="container-premium">
        <p className="eyebrow">Checkout</p>
        <h1 className="mt-3 font-heading text-4xl text-ink sm:text-5xl">Complete your gift order</h1>
        <p className="mt-3 text-sm text-muted">Fields marked with <span className="text-red-500">*</span> are required.</p>
        {buyNowError && <div role="alert" className="mt-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"><span>The selected Buy Now item is missing. Return to the product page and try again.</span><Button as={Link} to="/shop" variant="secondary" className="shrink-0">Back to Shop</Button></div>}
        {summaryLoading && <div role="status" aria-live="polite" className="mt-5 grid gap-3 rounded-xl border border-line bg-white p-4"><span className="sr-only">Loading checkout details</span><div className="h-4 w-1/3 animate-pulse rounded bg-surface"/><div className="h-4 w-2/3 animate-pulse rounded bg-surface"/></div>}
        {summaryError && <div role="alert" className="mt-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"><p>{summaryError}</p><button type="button" onClick={() => setSummaryReloadKey((key) => key + 1)} className="w-fit rounded-full border border-red-700/30 px-4 py-2 font-medium hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-red-800">Try again</button></div>}

        <div className="grid lg:grid-cols-1">
        <div className="mt-6 mb-3 grid grid-cols-3 gap-2 sm:gap-3 lg:mb-0 order-2 lg:order-none">
          {steps.map((s, i) => {
            const Icon = s.icon;
            const active = i === step;
            const done = i < step;
            return (
              <div key={s.key} className={`flex flex-col items-center gap-0.5 rounded-xl border px-1.5 py-2 text-center sm:flex-row sm:gap-3 sm:px-4 sm:py-3 sm:text-left ${active ? 'border-accent bg-accent/10' : done ? 'border-green-200 bg-green-50/60' : 'border-line bg-white'}`}>
                <div className={`grid h-7 w-7 shrink-0 place-items-center rounded-full sm:h-9 sm:w-9 ${active ? 'bg-accent text-ink' : done ? 'bg-green-600 text-white' : 'bg-surface text-muted'}`}>{done ? <CheckCircle2 size={16} /> : <Icon size={16} />}</div>
                <div><p className="text-[9px] uppercase tracking-[0.1em] text-muted sm:text-xs sm:tracking-[0.16em]">Step {i + 1}</p><p className="text-[11px] font-medium text-ink sm:text-sm">{s.label}</p></div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px] lg:gap-8 contents lg:grid">
          <div className="order-3 rounded-premium border border-line bg-white p-5 shadow-card sm:p-8 lg:order-none">
            {step === 0 && (
              <div>
                <h2 className="font-heading text-2xl text-ink">Customer details</h2>
                <p className="mt-1 text-sm text-muted">We’ll use these details for order confirmation and updates.</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <Field label="First name" value={customer.firstName} onChange={(e)=>setCustomer(c=>({...c,firstName:e.target.value}))} placeholder="Enter first name" error={errors.firstName} />
                  <Field label="Contact number" value={customer.phone} onChange={(e)=>setCustomer(c=>({...c,phone:e.target.value}))} placeholder="10-digit mobile number" error={errors.phone} inputMode="numeric" />
                  <div className="sm:col-span-2"><Field label="Email ID" type="email" value={customer.email} onChange={(e)=>setCustomer(c=>({...c,email:e.target.value}))} placeholder="you@example.com" error={errors.email} /></div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 className="font-heading text-2xl text-ink">Delivery address</h2>
                <p className="mt-1 text-sm text-muted">Enter where you want your gift delivered.</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" value={address.fullName} onChange={(e)=>setAddress(a=>({...a,fullName:e.target.value}))} placeholder="Recipient full name" error={errors.fullName} />
                  <Field label="Phone" value={address.phone} onChange={(e)=>setAddress(a=>({...a,phone:e.target.value}))} placeholder="10-digit mobile number" error={errors.phone} inputMode="numeric" />
                  <div className="sm:col-span-2"><Field label="Door number / Street address" value={address.line1} onChange={(e)=>setAddress(a=>({...a,line1:e.target.value}))} placeholder="House no, building and street" error={errors.line1} /></div>
                  <Field label="Area" value={address.area} onChange={(e)=>setAddress(a=>({...a,area:e.target.value}))} placeholder="Area / locality" error={errors.area} />
                  <div className="sm:col-span-2"><label className="mb-1.5 block text-sm font-medium text-ink">Landmark / Apartment <span className="text-muted font-normal">(optional)</span></label><input value={address.line2} onChange={(e)=>setAddress(a=>({...a,line2:e.target.value}))} placeholder="Apartment, landmark, etc." className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition focus:border-accent" /></div>
                  <Field label="City" value={address.city} onChange={(e)=>setAddress(a=>({...a,city:e.target.value}))} placeholder="City" error={errors.city} />
                   <div><label htmlFor="checkout-state"><Required>State / Union Territory</Required></label><select id="checkout-state" value={address.state} onChange={(e)=>setAddress(a=>({...a,state:e.target.value}))} className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-accent ${errors.state ? 'border-red-400' : 'border-line bg-white'}`}><option value="">Select state / UT</option>{states.map((state) => <option key={state} value={state}>{state}</option>)}</select>{errors.state && <p className="mt-1 text-xs text-red-600">{errors.state}</p>}{deliveryError && <p role="alert" className="mt-1 text-xs text-red-600">{deliveryError}</p>}</div>
                  <Field label="Pincode" value={address.pincode} onChange={(e)=>setAddress(a=>({...a,pincode:e.target.value}))} placeholder="6-digit pincode" error={errors.pincode} inputMode="numeric" />
                  <div><label className="mb-1.5 block text-sm font-medium text-ink">Country</label><input value={address.country} readOnly className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted" /></div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="font-heading text-2xl text-ink">Payment method</h2>
                <p className="mt-1 text-sm text-muted">Review your details and place the order securely.</p>

                <div className="mt-6 space-y-3">
                  <div className={`rounded-2xl border p-5 ${paymentMethod==='razorpay' ? 'border-accent bg-accent/5' : 'border-line'}`}>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input type="radio" name="payment" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} className="mt-1 accent-[#D4AF37]" />
                      <div>
                        <p className="font-medium text-ink">Razorpay <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8a6914]">Recommended</span></p>
                        <p className="mt-1 text-sm text-muted">Pay securely via UPI, cards, netbanking, wallets using Razorpay.</p>
                      </div>
                    </label>
                  </div>
                  <div className={`rounded-2xl border p-5 ${paymentMethod==='upi' ? 'border-accent bg-accent/5' : 'border-line'}`}>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input type="radio" name="payment" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="mt-1 accent-[#D4AF37]" />
                      <div>
                        <p className="font-medium text-ink">Manual UPI Confirmation</p>
                        <p className="mt-1 text-sm text-muted">Fallback option: place order with manual UPI confirmation.</p>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-line bg-surface/30 p-5">
                  <p className="text-sm font-semibold text-ink">Order summary</p>
                  <div className="mt-3 space-y-2 text-sm text-muted">
                    <div className="flex justify-between gap-4"><span>Name</span><span className="text-right text-ink">{customer.firstName || '-'}</span></div>
                    <div className="flex justify-between gap-4"><span>Email</span><span className="text-right text-ink break-all">{customer.email || '-'}</span></div>
                    <div className="flex justify-between gap-4"><span>Contact</span><span className="text-right text-ink">{customer.phone || '-'}</span></div>
                     <div className="flex justify-between gap-4"><span>Address</span><span className="text-right text-ink">{[address.line1, address.area, address.city, address.state, address.pincode].filter(Boolean).join(', ') || '-'}</span></div>
                  </div>
                </div>

                <div className="mt-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50/60 p-4 text-sm text-green-800">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0" />
                  <p>All required details completed. Click <span className="font-semibold">Pay Now</span> to place your order.</p>
                </div>

                <Button className="mt-6 w-full py-4 text-base" onClick={placeOrder} disabled={placing || !items.length || !!deliveryError || deliveryLoading}>
                  {placing ? 'Processing...' : `${paymentMethod === 'razorpay' ? 'Pay with Razorpay' : 'Place Order'} • ${formatINR(totals.total)}`}
                </Button>
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <Button variant="secondary" className="w-full sm:w-auto" onClick={() => { setErrors({}); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0 || placing}>Back</Button>
              {step < 2 && <Button className="w-full sm:w-auto" onClick={next}>Continue</Button>}
            </div>
          </div>

          <div className="order-1 h-fit rounded-premium border border-line bg-white p-5 shadow-card sm:p-6 lg:sticky lg:top-24 lg:order-none">
            <p className="font-heading text-2xl text-ink">Order Total</p>
            <div className="mt-4 max-h-64 space-y-3 overflow-auto pr-1">
              {items.map((item) => {
                const unit = Number(item.product?.price || 0);
                const variantText = '';
                return (
                <div key={item._id} className="flex gap-3">
                  <img src={item.product?.images?.[0]?.url || item.product?.image} width="56" height="56" loading="lazy" decoding="async" alt={item.product?.name} className="h-14 w-14 rounded-lg border border-line bg-surface object-cover" onError={handleImgError} />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium text-ink">{item.product?.name}</p>
                    {variantText && <p className="line-clamp-1 text-[11px] text-muted">{variantText}</p>}
                    <p className="text-xs text-muted">Qty {item.quantity}{item.giftWrap ? ' · Gift wrap' : ''}</p>
                  </div>
                  <p className="text-sm font-medium text-ink">{formatINR(unit * item.quantity)}</p>
                </div>
              ); })}
              {!items.length && <div className="rounded-lg bg-surface/60 p-3 text-sm text-muted"><p>{buyNowMode ? 'Your Buy Now item is unavailable.' : 'Your cart is empty.'}</p><Link to="/shop" className="mt-2 inline-block font-medium text-ink underline underline-offset-2">Browse gifts</Link></div>}
            </div>

            <div className="mt-5 space-y-3 border-t border-line pt-5 text-sm text-muted">
              <div className="flex justify-between"><span>Items subtotal</span><span>{formatINR(Math.max(0, Number(totals.subtotal || 0) - Number(totals.giftWrapFee || 0)))}</span></div>
              {totals.giftWrapFee > 0 && <div className="flex justify-between"><span>Gift wrap</span><span>{formatINR(totals.giftWrapFee)}</span></div>}
              <div className="flex justify-between"><span>Discount</span><span className="text-green-700">-{formatINR(totals.discount)}</span></div>
              <div className="flex justify-between"><span>Delivery charge {deliveryLoading ? '(updating...)' : ''}</span><span>{deliveryError ? 'Unavailable' : (totals.shipping ? formatINR(totals.shipping) : 'Complimentary')}</span></div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink"><span>Total</span><span>{formatINR(totals.total)}</span></div>
              <p className="text-xs text-muted">Total includes gift items, gift wrap, shipping, and applied discounts.</p>
            </div>

            <div className="mt-5 border-t border-line pt-5">
              <p className="text-sm font-medium text-ink">Coupon</p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input value={coupon} onChange={(e)=>setCoupon(e.target.value.toUpperCase())} placeholder="Code" className="w-full min-w-0 rounded-full border border-line px-4 py-2.5 text-sm outline-none focus:border-accent" />
                <Button variant="secondary" className="w-full px-4 py-2.5 sm:w-auto" onClick={applyCoupon}>Apply</Button>
              </div>
              {totals.couponCode && <button onClick={removeCoupon} className="mt-2 text-xs text-muted hover:text-red-600">Remove {totals.couponCode}</button>}
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
