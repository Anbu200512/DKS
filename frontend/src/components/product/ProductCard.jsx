import { useEffect, useRef, useState } from 'react';
import { Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { formatINR, discountPercent } from '../../utils/format';
import { addToCart, removeCartItem, updateCartItem } from '../../store/slices/cartSlice';
import { addWishlist, removeWishlist } from '../../store/slices/wishlistSlice';
import { handleImgError, cloudinaryUrl, cloudinarySrcSet } from '../../utils/image';
import { requireLogin } from '../../utils/authGuard';

export default function ProductCard({ product, variant = 'default' }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const wishlistItems = useSelector((s) => s.wishlist.items);
  const cartItems = useSelector((s) => s.cart.cart?.items || []);
  const productId = product._id || product.id;
  const cartItem = cartItems.find((i) => (i.product?._id || i.product?.id) === productId && !i.color && !i.giftWrap && !i.greetingCard && !i.message && !Object.keys(i.personalization || {}).length);
  const qty = Number(cartItem?.quantity || 0);
  const wished = wishlistItems.some((p) => (p._id || p.id) === productId);
  const displayPrice = Number(product.price || 0);
  const displayCompare = Number(product.compareAtPrice || 0);
  const off = discountPercent(displayPrice, displayCompare);
  const image = product.image || product.images?.[0]?.url || product.images?.[0];
  const rawCategory = product.category?.name || product.category;
  const category = typeof rawCategory === 'string' && /^[a-f0-9]{24}$/i.test(rawCategory) ? '' : rawCategory;
  const reviews = Number(product.ratingCount ?? product.reviewsCount ?? (Array.isArray(product.reviews) ? product.reviews.length : 0)) || 0;
  const overlay = variant === 'overlay';
  const trending = variant === 'trending';
  const bestseller = variant === 'bestseller';
  const personalized = variant === 'personalized';
  const value = variant === 'value';
  const premium = variant === 'premium';
  const compact = variant === 'compact';
  const [anim, setAnim] = useState('');
  const animTimer = useRef(null);
  useEffect(() => () => clearTimeout(animTimer.current), []);
  const playAnim = (type) => {
    setAnim(type);
    clearTimeout(animTimer.current);
    animTimer.current = setTimeout(() => setAnim(''), 650);
  };
  const wishAnim = anim === 'wish' ? 'animate-[wish-pop_0.6s_ease-in-out]' : '';
  const cartAnim = anim === 'cart' ? 'animate-[cart-pop_0.55s_ease-in-out]' : '';

  const onWishlist = async (e) => {
    e.preventDefault();
    if (!wished && !requireLogin(user, navigate, 'Please login to save items to your wishlist')) return;
    const action = wished ? removeWishlist(productId) : addWishlist({ productId, product });
    const res = await dispatch(action);
    if (res.meta.requestStatus === 'fulfilled') { if (!wished) playAnim('wish'); }
    else toast.error(res.payload || 'Wishlist update failed');
  };

  const onAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const hasColors = Array.isArray(product.colors) && product.colors.filter(Boolean).length > 0;
    const needsOptions = hasColors || /personal/i.test(product.category?.name || product.category || '') || /personal/i.test(product.name || '');
    if (needsOptions) { window.location.href = `/product/${product.slug}`; return; }
    if (!requireLogin(user, navigate, 'Please login to add items to your cart')) return;
    const res = await dispatch(addToCart({ productId, quantity: 1, product }));
    if (res.meta.requestStatus === 'fulfilled') playAnim('cart');
    else toast.error(res.payload || 'Could not add to cart');
  };

  const onDec = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!cartItem) return;
    if (qty <= 1) await dispatch(removeCartItem(cartItem._id));
    else await dispatch(updateCartItem({ itemId: cartItem._id, quantity: qty - 1 }));
  };

  const onInc = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (cartItem) {
      const maxQty = Number(cartItem.product?.stock || product.stock || 0) || 99;
      if (qty >= maxQty) { toast.error('Insufficient stock'); return; }
      await dispatch(updateCartItem({ itemId: cartItem._id, quantity: qty + 1 }));
    } else await onAddToCart(e);
  };

  const renderQtyControl = ({ className = '', small = false } = {}) => qty > 0 ? (
    <div className={`inline-flex shrink-0 items-center rounded-full bg-ink text-white shadow-lg ${cartAnim} ${className}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
      <button onClick={onDec} aria-label="Decrease quantity" className={`grid shrink-0 place-items-center hover:text-accent ${small ? 'h-7 w-7 sm:h-8 sm:w-8' : 'h-9 w-9'}`}><Minus size={small ? 13 : 15} /></button>
      <span className={`text-center font-semibold leading-none ${small ? 'min-w-[14px] text-[11px] sm:min-w-4 sm:text-xs' : 'min-w-4 text-sm'}`}>{qty}</span>
      <button onClick={onInc} aria-label="Increase quantity" className={`grid shrink-0 place-items-center hover:text-accent ${small ? 'h-7 w-7 sm:h-8 sm:w-8' : 'h-9 w-9'}`}><Plus size={small ? 13 : 15} strokeWidth={2.5} /></button>
    </div>
  ) : null;

  if (overlay) {
    return (
      <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-line/80 bg-white p-1.5 shadow-card transition duration-500 hover:-translate-y-1.5 hover:border-accent/30 hover:shadow-soft sm:rounded-[1.5rem]">
        <div className="relative aspect-[4/3.95] overflow-hidden rounded-[1rem] bg-surface sm:aspect-[4/4.1] sm:rounded-[1.15rem]">
          <Link to={`/product/${product.slug}`} className="absolute inset-0 z-0" aria-label={`View ${product.name}`}><img src={cloudinaryUrl(image, { width: 900 })} srcSet={cloudinarySrcSet(image)} sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 25vw" width="900" height="945" alt={product.name} className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]" loading="lazy" decoding="async" onError={handleImgError} /></Link>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-90 transition duration-500 group-hover:opacity-100" />
          <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex max-w-[72%] flex-wrap gap-1.5">
            {product.badge && <span className="rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink backdrop-blur-md">{product.badge}</span>}
            {product.isNew && !product.badge && <span className="rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink backdrop-blur-md">New</span>}
            {off > 0 && <span className="rounded-full bg-ink/90 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md">{off}% off</span>}
          </div>
          <button aria-label="Add to wishlist" onClick={onWishlist} className={`absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full border border-white/50 backdrop-blur-md transition duration-300 ${wishAnim} ${wished ? 'bg-accent text-ink' : 'bg-white/85 text-ink hover:bg-white hover:text-accent'}`}>
            <Heart size={14} className={wished ? 'fill-current' : ''} />
          </button>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-2.5 pr-12 translate-y-3 opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 sm:p-3 sm:pr-14">
            {category && <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/70">{category}</p>}
            <p className="mt-1 font-body font-medium text-[1.05rem] leading-tight text-white line-clamp-2 sm:text-[1.2rem]">{product.name}</p>
            <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-white/85 sm:text-[11px]">
              <Star size={11} className="fill-accent text-accent" />
              <span className="font-semibold">{(product.ratingAvg || product.rating || 0)}</span>
              <span className="text-white/60">({reviews})</span>
            </div>
          </div>
          {qty > 0 ? (
            renderQtyControl({ className: 'absolute bottom-2.5 right-2.5 z-10', small: true })
          ) : (
            <button onClick={onAddToCart} aria-label="Add to cart" className="absolute bottom-2.5 right-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-ink text-white shadow-lg transition duration-300 hover:bg-accent hover:text-ink group-hover:scale-105 sm:h-9 sm:w-9">
              <Plus size={15} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </article>
    );
  }

  if (trending) {
    return (
      <article className="group flex h-full flex-col overflow-hidden rounded-[1rem] border border-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-soft">
        <div className="relative aspect-[4/3.75] overflow-hidden bg-surface">
          <Link to={`/product/${product.slug}`} className="absolute inset-0" aria-label={`View ${product.name}`}><img src={cloudinaryUrl(image, { width: 900 })} srcSet={cloudinarySrcSet(image)} sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 25vw" width="900" height="844" alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" decoding="async" onError={handleImgError} /></Link>
          <button aria-label="Add to wishlist" onClick={onWishlist} className={`absolute right-2 top-2 z-10 grid h-6 w-6 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition ${wishAnim} ${wished ? 'text-accent' : 'text-ink hover:text-accent'}`}>
            <Heart size={12} className={wished ? 'fill-current' : ''} />
          </button>
          <div className="absolute inset-x-2 bottom-2 z-10 translate-y-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            {qty > 0 ? (
              <div className="flex justify-center">{renderQtyControl({ small: true })}</div>
            ) : (
              <button onClick={onAddToCart} className="flex w-full items-center justify-center gap-1 rounded-full bg-white/95 px-2 py-1.5 text-[11px] font-medium text-ink shadow-sm backdrop-blur-sm transition hover:bg-ink hover:text-white">
                <ShoppingBag size={12} /> Add
              </button>
            )}
          </div>
        </div>
        <div className="p-2">
          <Link to={`/product/${product.slug}`} className="block truncate font-body font-medium text-[0.88rem] text-ink transition hover:text-accent sm:text-[0.95rem]">{product.name}</Link>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="text-[12px] font-semibold text-ink sm:text-[13px]">{formatINR(displayPrice)}</span>
            {displayCompare > displayPrice && <span className="text-[10px] text-muted line-through sm:text-[11px]">{formatINR(displayCompare)}</span>}
          </div>
        </div>
      </article>
    );
  }

  const renderImg = ({ ratio = 'aspect-[4/4.2]', rounded = 'rounded-[1.25rem]' } = {}) => (
    <div className={`relative ${ratio} overflow-hidden ${rounded} bg-surface`}>
      <Link to={`/product/${product.slug}`} className="absolute inset-0" aria-label={`View ${product.name}`}><img src={cloudinaryUrl(image, { width: 900 })} srcSet={cloudinarySrcSet(image)} sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 25vw" width="900" height="945" alt={product.name} className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]" loading="lazy" decoding="async" onError={handleImgError} /></Link>
      <div className={`pointer-events-none absolute z-10 flex max-w-[72%] flex-wrap ${compact ? 'left-2 top-2 gap-1' : 'left-3 top-3 gap-1.5'}`}>
        {product.badge && <span className={`whitespace-nowrap rounded-full bg-white/90 font-semibold uppercase tracking-[0.12em] text-ink backdrop-blur-md ${compact ? 'px-1.5 py-0.5 text-[8px] leading-none sm:px-2 sm:text-[9px]' : bestseller || personalized || value ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10px]'}`}>{product.badge}</span>}
        {off > 0 && <span className={`whitespace-nowrap rounded-full bg-ink/90 font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-md ${compact ? 'px-1.5 py-0.5 text-[8px] leading-none sm:px-2 sm:text-[9px]' : bestseller || personalized || value ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[10px]'}`}>{off}% off</span>}
      </div>
      <button aria-label="Add to wishlist" onClick={onWishlist} className={`absolute right-2.5 top-2.5 z-10 grid place-items-center rounded-full border border-white/50 backdrop-blur-md transition duration-300 ${bestseller || personalized || value ? 'h-7 w-7' : 'h-9 w-9'} ${wishAnim} ${wished ? 'bg-accent text-ink' : 'bg-white/85 text-ink hover:bg-white hover:text-accent'}`}>
        <Heart size={bestseller || personalized || value ? 13 : 16} className={wished ? 'fill-current' : ''} />
      </button>

    </div>
  );

  if (compact) {
    return (
      <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line/80 bg-white p-1.5 shadow-card transition duration-500 hover:-translate-y-1.5 hover:border-accent/30 hover:shadow-soft sm:p-2">
        {renderImg({ ratio: 'aspect-[4/4.2] sm:aspect-[4/4.1]', rounded: 'rounded-[1rem]' })}
        <div className="flex flex-1 flex-col px-1 pb-1 pt-2.5">
          <Link to={`/product/${product.slug}`} className="block font-body text-[0.86rem] font-medium leading-snug text-ink transition duration-300 hover:text-accent sm:text-[0.98rem]"><span className="line-clamp-2">{product.name}</span></Link>
          <div className="mt-1.5 flex items-center gap-1 text-[10px] text-muted sm:text-[11px]"><Star size={11} className="fill-accent text-accent" /><span className="font-medium text-ink">{(product.ratingAvg || product.rating || 0).toFixed(1)}</span><span>({reviews})</span></div>
          <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
            <div className="flex min-w-0 flex-col items-start">
              {displayCompare > displayPrice && <span className="text-[10px] leading-none text-muted line-through sm:text-xs">{formatINR(displayCompare)}</span>}
              <span className="text-[0.92rem] font-semibold tracking-tight text-ink sm:text-base">{formatINR(displayPrice)}</span>
            </div>
            {qty > 0 ? renderQtyControl({ small: true }) : (
              <button onClick={onAddToCart} aria-label="Add to cart" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-white shadow-lg transition duration-300 hover:bg-accent hover:text-ink sm:h-8 sm:w-8">
                <Plus size={14} strokeWidth={2.5} />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line/80 bg-white shadow-card transition duration-500 hover:-translate-y-1.5 hover:border-accent/30 hover:shadow-soft ${bestseller || personalized || value || premium ? 'p-1.5 sm:p-2' : 'p-2.5'}`}>
      {renderImg({ ratio: bestseller ? 'aspect-[4/3.85]' : personalized || value || premium ? 'aspect-[4/4]' : 'aspect-[4/4.2]' })}
      <div className={`flex flex-1 flex-col px-1.5 pb-1 ${bestseller || personalized || value || premium ? 'pt-2.5 min-h-[3.25rem]' : 'pt-4'}`}>
        <Link to={`/product/${product.slug}`} className={`block font-body font-medium leading-tight text-ink transition duration-300 hover:text-accent ${bestseller || personalized || value || premium ? 'text-[0.9rem] sm:text-[1rem]' : 'text-[0.95rem] sm:text-[1.05rem]'}`}><span className="line-clamp-2">{product.name}</span></Link>
        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-muted sm:text-[11px]">
          <Star size={11} className="fill-accent text-accent" />
          <span className="font-medium text-ink">{Number(product.ratingAvg || product.rating || 0).toFixed(1)}</span>
          <span>({reviews})</span>
        </div>
        <div className={`mt-auto flex items-end justify-between gap-2 sm:gap-3 ${bestseller || personalized || value || premium ? 'pt-2.5' : 'pt-3'}`}>
          <div className="min-w-0">
            {!bestseller && <p className={`uppercase tracking-[0.16em] text-muted ${personalized || value || premium ? 'text-[10px]' : 'text-[11px]'}`}>Price</p>}
            <div className={`${bestseller ? '' : 'mt-1'} flex flex-col items-start`}>
              {displayCompare > displayPrice && <span className={`leading-none text-muted line-through ${personalized || value || premium ? 'text-[10px] sm:text-xs' : 'text-xs sm:text-sm'}`}>{formatINR(displayCompare)}</span>}
              <span className={`font-semibold tracking-tight text-ink ${bestseller || personalized || value || premium ? 'text-[0.95rem] sm:text-base' : 'text-base sm:text-lg'}`}>{formatINR(displayPrice)}</span>
            </div>
          </div>
          {qty > 0 ? renderQtyControl({ small: true }) : (
            <button onClick={onAddToCart} aria-label="Add to cart" className={`grid shrink-0 place-items-center rounded-full bg-ink text-white shadow-lg transition duration-300 hover:bg-accent hover:text-ink ${bestseller || personalized || value || premium ? 'h-7 w-7 sm:h-8 sm:w-8' : 'h-9 w-9 sm:h-10 sm:w-10'}`}>
              <Plus size={bestseller || personalized || value || premium ? 14 : 16} strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
