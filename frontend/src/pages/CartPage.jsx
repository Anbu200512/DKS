import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Minus, Plus, Trash2, Tag, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import { fetchCart, removeCartItem, updateCartItem, applyCartCoupon, removeCartCoupon } from '../store/slices/cartSlice';
import { formatINR } from '../utils/format';
import { handleImgError } from '../utils/image';

export default function CartPage() {
  const dispatch = useDispatch();
  const { cart, totals } = useSelector((s) => s.cart);
  const { user } = useSelector((s) => s.auth);
  const [code, setCode] = useState('');
  useEffect(() => { dispatch(fetchCart()); }, [dispatch, user]);
  useEffect(() => { setCode(totals.couponCode || ''); }, [totals.couponCode]);

  const onApply = async () => { const res = await dispatch(applyCartCoupon(code)); if (res.meta.requestStatus === 'fulfilled') toast.success('Coupon applied'); else toast.error(res.payload || 'Invalid coupon'); };
  const onRemoveCoupon = async () => { await dispatch(removeCartCoupon()); toast.success('Coupon removed'); };

  const items = cart?.items || [];

  return (
    <section className="section-space bg-[#fcfaf7]"><div className="container-premium">
      <p className="eyebrow">Shopping Cart</p>
      <h1 className="mt-3 font-heading text-3xl text-ink sm:text-5xl">Your curated gifts</h1>
      <p className="mt-2 text-sm text-muted">{items.length} item{items.length === 1 ? '' : 's'} in cart</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {items.length ? items.map((item) => {
            const unit = Number(item.product?.price || 0);
            const maxQty = Number(item.product?.stock || 0) || 99;
            return (
              <div key={item._id} className="flex gap-3 rounded-xl border border-line/70 bg-white p-3 shadow-sm sm:gap-4 sm:p-4">
                <Link to={`/product/${item.product?.slug}`} className="shrink-0">
                  <img src={item.product?.images?.[0]?.url || item.product?.image} width="96" height="112" loading="lazy" decoding="async" alt={item.product?.name} className="h-24 w-20 rounded-lg bg-surface object-cover sm:h-28 sm:w-24" onError={handleImgError} />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link to={`/product/${item.product?.slug}`} className="block font-heading text-lg leading-tight text-ink hover:text-accent line-clamp-2 sm:text-xl">{item.product?.name}</Link>
                      <p className="mt-1 text-xs text-muted sm:text-sm">{formatINR(unit)} each</p>
                      {item.color && <p className="mt-1 text-xs text-muted">Color: {item.color}</p>}
                      {item.giftWrap && <p className="mt-1 text-xs text-emerald-700">Gift wrap: +₹30/item</p>}
                      {(item.greetingCard || item.message) && <p className="mt-1 text-xs text-amber-700 line-clamp-2">Message: {item.message || 'Yes'}</p>}
                      {maxQty <= 0 && <p className="mt-1 text-xs text-red-600">Out of stock</p>}
                    </div>
                    <button onClick={() => dispatch(removeCartItem(item._id))} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition hover:bg-red-50 hover:text-red-600" aria-label="Remove item"><Trash2 size={16}/></button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-full border border-line bg-white">
                      <button className="grid h-8 w-8 place-items-center" onClick={() => dispatch(updateCartItem({ itemId: item._id, quantity: item.quantity - 1 }))} aria-label="Decrease quantity"><Minus size={13}/></button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button className="grid h-8 w-8 place-items-center disabled:opacity-40" onClick={() => dispatch(updateCartItem({ itemId: item._id, quantity: Math.min(maxQty, item.quantity + 1) }))} disabled={item.quantity >= maxQty} aria-label="Increase quantity"><Plus size={13}/></button>
                    </div>
                    <p className="text-sm font-semibold text-ink sm:text-base">{formatINR(unit * item.quantity)}</p>
                  </div>
                </div>
              </div>
            );
          }) : (
            <div className="rounded-2xl border border-line bg-white p-10 text-center shadow-sm">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF8DC] text-[#B8860B]"><ShoppingBag size={24} /></div>
              <p className="mt-4 font-heading text-2xl text-ink">Your cart is empty</p>
              <p className="mt-2 text-sm text-muted">Add gifts to create a memorable moment.</p>
              <Link to="/shop" className="mt-5 inline-flex rounded-full bg-[#FFD700] px-5 py-2.5 text-sm font-medium text-[#222] hover:bg-[#e6c200]">Discover gifts</Link>
            </div>
          )}
        </div>

        <div className="h-fit rounded-xl border border-line/70 bg-white p-5 shadow-sm lg:sticky lg:top-24">
          <p className="font-heading text-2xl text-ink">Order Summary</p>
          <div className="mt-4 space-y-2.5 text-sm text-muted">
            <div className="flex justify-between"><span>Items subtotal</span><span>{formatINR(Math.max(0, Number(totals.subtotal || 0) - Number(totals.giftWrapFee || 0)))}</span></div>
            {Number(totals.giftWrapFee || 0) > 0 && <div className="flex justify-between"><span>Gift wrap</span><span>{formatINR(totals.giftWrapFee)}</span></div>}
            <div className="flex justify-between"><span>Discount</span><span className="text-green-700">-{formatINR(totals.discount)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span className="text-right">Calculated for your address at checkout</span></div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink"><span>Total</span><span>{formatINR(totals.total)}</span></div>
          </div>
          <div className="mt-4 border-t border-line pt-4">
            <p className="flex items-center gap-2 text-sm font-medium text-ink"><Tag size={15} className="text-accent"/> Coupon code</p>
            <div className="mt-2 flex gap-2">
              <input value={code} onChange={(e)=>setCode(e.target.value.toUpperCase())} placeholder="Enter code" className="w-full min-w-0 rounded-full border border-line px-4 py-2 text-sm outline-none focus:border-accent" />
              <Button variant="secondary" className="!px-4 !py-2 text-sm" onClick={onApply}>Apply</Button>
            </div>
            {totals.couponCode && <button onClick={onRemoveCoupon} className="mt-2 text-xs text-muted hover:text-red-600">Remove {totals.couponCode}</button>}
          </div>
          <Button as={Link} to={user ? '/checkout' : '/login'} state={user ? undefined : { from: '/checkout' }} className="mt-5 w-full !py-2.5 text-sm" disabled={!items.length}>{user ? 'Proceed to Checkout' : 'Sign in to Checkout'}</Button>
          {!user && items.length > 0 && <p className="mt-3 text-center text-xs text-muted">Your cart will be saved and merged after sign in.</p>}
        </div>
      </div>
    </div></section>
  );
}
