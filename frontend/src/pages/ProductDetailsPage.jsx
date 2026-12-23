import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, ChevronRight, Star, Share2, Ruler, Check } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import ProductCard from '../components/product/ProductCard';

import api from '../services/api';
import { addToCart, removeCartItem, updateCartItem } from '../store/slices/cartSlice';
import { addWishlist, removeWishlist } from '../store/slices/wishlistSlice';
import { formatINR, discountPercent } from '../utils/format';
import { handleImgError, cloudinaryUrl, cloudinarySrcSet } from '../utils/image';
import { requireLogin } from '../utils/authGuard';


const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] } }),
};

function Reveal({ children, className = '', delay = 0 }) {
  return (
    <motion.div className={className} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15 }} custom={delay}>
      {children}
    </motion.div>
  );
}

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const wishlistItems = useSelector((s) => s.wishlist.items);
  const cartItems = useSelector((s) => s.cart.cart?.items || []);
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [giftWrap, setGiftWrap] = useState(false);
  const [greetingCard, setGreetingCard] = useState(false);
  const [message, setMessage] = useState('');
  const [descExpanded, setDescExpanded] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [error, setError] = useState('');
  const [anim, setAnim] = useState('');
  const animTimer = useRef(null);
  const actionRef = useRef(null);
  useEffect(() => () => clearTimeout(animTimer.current), []);
  const playAnim = (type) => {
    setAnim(type);
    clearTimeout(animTimer.current);
    animTimer.current = setTimeout(() => setAnim(''), 650);
  };
  const wishAnim = anim === 'wish' ? 'animate-[wish-pop_0.6s_ease-in-out]' : '';
  const cartAnim = anim === 'cart' ? 'animate-[cart-pop_0.55s_ease-in-out]' : '';


  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setLoadError('');
    api.get(`/products/${slug}`).then((r) => {
      if (!mounted) return;
      const p = r.data.data.product; const rel = r.data.data.related || [];
      setProduct(p); setRelated(rel); setActiveImg(0); setQty(1); setGiftWrap(false); setGreetingCard(false); setMessage(''); setDescExpanded(false); setSelectedColor(''); setError('');
      const key = 'dks_recent_slugs'; const recentList = JSON.parse(localStorage.getItem(key) || '[]').filter((s) => s !== p.slug);
      localStorage.setItem(key, JSON.stringify([p.slug, ...recentList].slice(0, 8)));
    }).catch((e) => {
      if (!mounted) return;
      setProduct(null);
      setLoadError(e.response?.status === 404 ? 'not-found' : (e.response?.data?.message || 'We couldn’t load this gift. Check your connection and try again.'));
    }).finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [slug, reloadKey]);



  const productId = product?._id || product?.id;
  const wished = wishlistItems.some((p) => (p._id || p.id) === productId);
  const effectiveColor = selectedColor || product?.colors?.[0] || '';
  const matchedCartItem = (cartItems || []).find((i) => (i.product?._id || i.product?.id) === productId && (i.color || '') === effectiveColor && !!i.giftWrap === !!giftWrap && !!i.greetingCard === !!greetingCard && (i.message || '') === (greetingCard ? (message || '') : ''));
  const cartQty = Number(matchedCartItem?.quantity || 0);
  const baseImages = (product?.images || []).map((img) => img?.url || img).filter(Boolean);
  const images = baseImages;
  const category = product?.category?.name || product?.category;
  const displayPrice = Number(product?.price || 0);
  const compareAt = Number(product?.compareAtPrice || 0);
  const off = discountPercent(displayPrice, compareAt);
  const displayStock = Number(product?.stock || 0);
  const productFeatures = String(product?.specifications?.features || '').split('\n').filter(Boolean);
  const dimensions = product?.dimensions || {};
  const productDetails = [
    ['SKU / Product Code', product?.sku],
    ['Material / Ingredients', product?.material],
    ['Size / Dimensions', product?.size],
    ['Net weight', product?.weight ? `${product.weight} g` : ''],
    ['Product dimensions', [dimensions.length && `${dimensions.length} cm`, dimensions.width && `${dimensions.width} cm`, dimensions.height && `${dimensions.height} cm`].filter(Boolean).join(' x ')],
    ['Shipping class', product?.shippingClass],
    ['Care', product?.fragile ? 'Fragile - handle with care' : ''],
  ].filter(([, value]) => value);

  if (loading) return <section className="section-space bg-[#fcfaf7]"><div className="container-premium"><div className="grid gap-10 lg:grid-cols-2"><div className="aspect-square animate-pulse rounded-[2rem] bg-surface" /><div className="space-y-4 py-4"><div className="h-4 w-24 animate-pulse rounded bg-surface" /><div className="h-12 w-3/4 animate-pulse rounded bg-surface" /><div className="h-24 animate-pulse rounded bg-surface" /></div></div></div></section>;

  if (!product) {
    const notFound = loadError === 'not-found';
    return <section className="section-space"><div role="alert" className="container-premium rounded-[2rem] border border-line bg-surface p-8 text-center sm:p-12"><h1 className="font-heading text-3xl text-ink sm:text-4xl">{notFound ? 'Product not found' : 'Unable to load this gift'}</h1><p className="mt-3 text-muted">{notFound ? 'The gift you’re looking for may have been moved.' : (loadError || 'Please try again.')}</p><div className="mt-6 flex flex-wrap justify-center gap-3">{!notFound && <Button variant="secondary" onClick={() => setReloadKey((key) => key + 1)}>Try again</Button>}<Button as={Link} to="/shop">Back to Shop</Button></div></div></section>;
  }

  const cartPayload = { productId, quantity: qty, color: effectiveColor, personalization: {}, giftWrap, greetingCard, message, product };
  const validate = () => {
    if (displayStock < 1) { setError('This product is currently out of stock.'); return false; }
    if ((product?.colors || []).length > 1 && !selectedColor) { setError('Please select a color.'); return false; }
    if (displayStock < qty) { setError('Insufficient stock'); return false; }
    setError(''); return true;
  };
  const onAdd = async () => { if (!validate()) return; if (!requireLogin(user, navigate, 'Please login to add items to your cart')) return; const res = await dispatch(addToCart(cartPayload)); if (res.meta.requestStatus === 'fulfilled') playAnim('cart'); else toast.error(res.payload || 'Could not add to cart'); };

  const onBuyNow = () => {
    if (!validate()) return;
    const buyNowItem = {
      productId,
      product: { _id: productId, id: productId, name: product.name, slug: product.slug, price: displayPrice, stock: displayStock, images: product.images || [], image: product.image || product.images?.[0]?.url || product.images?.[0] },
      quantity: qty,
      color: effectiveColor,
      giftWrap,
      greetingCard,
      message: greetingCard ? message : '',
    };
    try {
      sessionStorage.setItem('dks_buy_now', JSON.stringify(buyNowItem));
      navigate('/checkout?mode=buynow');
    } catch {
      toast.error('Could not start Buy Now checkout. Please try again.');
    }
  };

  const onWish = async () => { if (!wished && !requireLogin(user, navigate, 'Please login to save items to your wishlist')) return; const res = await dispatch(wished ? removeWishlist(productId) : addWishlist({ productId, product })); if (res.meta.requestStatus === 'fulfilled') { if (!wished) playAnim('wish'); } else toast.error(res.payload || 'Could not update wishlist'); };


  return (
    <section className="bg-[#fcfaf7] pb-10 pt-4 sm:pb-14 sm:pt-6">
      <div className="container-premium">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted sm:text-xs">
          <Link to="/" className="hover:text-accent">Home</Link><ChevronRight size={12} className="text-line" />
          <Link to="/shop" className="hover:text-accent">Shop</Link><ChevronRight size={12} className="text-line" />
          {category && <><Link to={`/shop?category=${encodeURIComponent(category)}`} className="hover:text-accent">{category}</Link><ChevronRight size={12} className="text-line" /></>}
          <span className="truncate text-ink">{product.name}</span>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="lg:sticky lg:top-24 lg:self-start">
            <div className="flex flex-col gap-3 lg:flex-row">
              {images.length > 1 && (
                <div className="order-2 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:order-1 lg:max-h-[34rem] lg:w-[74px] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:pb-0">
                  {images.map((img, i) => (
                    <button key={img + i} onClick={() => setActiveImg(i)} className={`group relative shrink-0 overflow-hidden rounded-xl border-2 bg-white transition ${i === activeImg ? 'border-accent shadow-sm' : 'border-line/70 hover:border-accent/50'}`}>
                      <img src={cloudinaryUrl(img, { width: 96, height: 96, crop: 'fill' })} srcSet={cloudinarySrcSet(img, [64, 96, 144])} sizes="68px" width="68" height="68" loading="lazy" decoding="async" alt={`${product.name} ${i + 1}`} className="h-16 w-16 object-cover sm:h-[68px] sm:w-[68px]" onError={handleImgError} />
                    </button>
                  ))}
                </div>
              )}
              <div className="order-1 min-w-0 flex-1 lg:order-2">
                <div className="group relative overflow-hidden rounded-2xl border border-line/70 bg-white shadow-card">
                  <AnimatePresence mode="wait">
                    <motion.img key={activeImg} src={cloudinaryUrl(images[activeImg] || images[0], { width: 1200 })} srcSet={cloudinarySrcSet(images[activeImg] || images[0], [480, 720, 960, 1200])} sizes="(max-width: 1024px) 100vw, 50vw" width="900" height="945" fetchPriority="high" decoding="async" alt={product.name} className="aspect-[4/4.2] w-full cursor-zoom-in object-cover transition duration-500 group-hover:scale-[1.03]" initial={{ opacity: 0.96 }} animate={{ opacity: 1 }} exit={{ opacity: 0.96 }} transition={{ duration: 0.25 }} onError={handleImgError} />
                  </AnimatePresence>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    {product.badge && <span className="rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-ink shadow-sm">{product.badge}</span>}
                    {product.isNew && <span className="rounded-full bg-[#1F5135] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white shadow-sm">New</span>}
                    {product.isBestseller && <span className="rounded-full bg-[#FFF6D8] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#74591B] shadow-sm">Bestseller</span>}
                    {off > 0 && <span className="rounded-full bg-[#CC0C39] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white">{off}% off</span>}
                  </div>
                  <button aria-label="Add to wishlist" onClick={onWish} className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border shadow-sm backdrop-blur transition ${wishAnim} ${wished ? 'border-accent bg-accent text-ink' : 'border-white/70 bg-white/90 text-ink hover:text-accent'}`}>
                    <Heart size={18} className={wished ? 'fill-current' : ''} />
                  </button>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-muted">
                  <span>Hover image to zoom</span>
                  {images.length > 1 && <span>{activeImg + 1} / {images.length}</span>}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }} className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">{category}</p>
            <h1 className="mt-2 text-xl font-semibold leading-snug text-[#222] sm:text-2xl lg:text-[1.7rem]">{product.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <div className="inline-flex items-center gap-1 rounded-md bg-green-700 px-2 py-0.5 text-xs font-semibold text-white">{Number(product.ratingAvg || 0).toFixed(1)} <Star size={11} className="fill-current" /></div>
              <span className="text-muted">{product.ratingCount || 0} ratings</span>
              <span className="text-line">|</span>
              <span className={`font-medium ${displayStock > 0 ? 'text-green-700' : 'text-red-600'}`}>{displayStock > 0 ? `${displayStock} in stock` : 'Out of stock'}</span>
            </div>

            <div className="mt-4 border-b border-line/70 pb-4">
              <div className="flex flex-wrap items-end gap-x-2 gap-y-1">
                {off > 0 && <span className="text-lg font-medium text-green-700">-{off}%</span>}
                <span className="text-3xl font-semibold tracking-tight text-[#222]">{formatINR(displayPrice)}</span>
              </div>
              {compareAt > displayPrice && <p className="mt-1 text-sm text-muted">M.R.P.: <span className="line-through">{formatINR(compareAt)}</span></p>}
              <p className="mt-1 text-xs text-muted">Inclusive of all taxes</p>
            </div>

            <div className="mt-4 rounded-xl border border-line/70 bg-white p-4">
              <p className="text-sm font-semibold text-[#222]">About this item</p>
              {(() => { const desc = (product.description || product.shortDescription || '').trim(); const long = desc.length > 90 || desc.includes('\n'); return (<>
                <div className={`mt-2 text-sm leading-6 text-[#444] ${!descExpanded ? '[display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden' : 'whitespace-pre-line'}`}>{desc}</div>
                {long && <button type="button" onClick={() => setDescExpanded(v => !v)} className="mt-1 text-xs font-semibold text-[#B8860B] hover:underline">{descExpanded ? 'Read less' : 'Read more'}</button>}
              </>); })()}
              {(product.personalizationOptions?.allowed || /personal/i.test(product.category?.name || product.category || '') || /personal/i.test(product.name || '')) && (
                <div className="mt-3 flex items-start gap-2 rounded-lg bg-green-50 px-3 py-2.5 text-xs leading-5 text-green-700">
                  <a href="https://wa.me/919876543210?text=Hi%2C%20I%20placed%20a%20personalized%20gift%20order.%20Sharing%20my%20payment%20screenshot%20and%20order%20details." target="_blank" rel="noreferrer" className="mt-0.5 shrink-0" aria-label="Chat on WhatsApp">
                    <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true"><path fill="#25D366" d="M16 .5C7.44.5.5 7.44.5 16c0 2.73.72 5.4 2.09 7.75L.5 31.5l7.95-2.04A15.43 15.43 0 0 0 16 31.5C24.56 31.5 31.5 24.56 31.5 16S24.56.5 16 .5Z"/><path fill="#FFF" d="M23.3 19.37c-.4-.2-2.37-1.17-2.74-1.3-.37-.14-.64-.2-.9.2-.27.39-1.04 1.3-1.28 1.57-.23.27-.47.3-.87.1-.4-.2-1.68-.62-3.2-1.98-1.19-1.06-1.99-2.37-2.22-2.77-.23-.4-.02-.62.18-.82.18-.18.4-.47.6-.7.2-.23.27-.4.4-.67.13-.27.07-.5-.03-.7-.1-.2-.9-2.17-1.24-2.98-.33-.79-.66-.68-.9-.69h-.77c-.27 0-.7.1-1.07.5-.37.4-1.4 1.37-1.4 3.34 0 1.97 1.44 3.87 1.64 4.14.2.27 2.84 4.33 6.88 6.07.96.42 1.71.66 2.29.85.96.31 1.84.26 2.53.16.77-.11 2.37-.97 2.7-1.9.34-.94.34-1.74.24-1.9-.1-.17-.37-.27-.77-.47Z"/></svg>
                  </a>
                  <p>For personalized gifts, please share your <span className="font-semibold">payment screenshot</span> and <span className="font-semibold">order details</span> on WhatsApp <a href="https://wa.me/919876543210" target="_blank" rel="noreferrer" className="font-semibold underline decoration-green-400 underline-offset-2 hover:text-green-800">+91 98765 43210</a>.</p>
                </div>
              )}
              {!!product.colors?.length && (
                <div className="mt-4 border-t border-line/60 pt-4">
                  <p className="text-xs font-medium text-[#555]">{product.colors.length > 1 ? 'Select Color' : 'Available Color'} {product.colors.length > 1 && <span className="text-red-500">*</span>}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.colors.map((c) => {
                      const active = selectedColor === c;
                      return <button type="button" key={c} onClick={() => { setSelectedColor(c); setError(''); }} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${active ? 'border-[#B8860B] bg-[#FFF8DC] text-[#222] ring-1 ring-[#B8860B]/30' : 'border-[#E5D8A8] bg-[#FFFDF3] text-[#333] hover:border-[#B8860B]'}`}><span className="h-2.5 w-2.5 rounded-full border border-black/10" style={{ backgroundColor: /^(#|rgb|hsl)/i.test(c) ? c : c.toLowerCase().replace(/\s+/g,'') }} />{c}</button>;
                    })}
                  </div>
                </div>
              )}
            </div>

            <div ref={actionRef} className="mt-4 rounded-xl border border-line/70 bg-white p-4 shadow-sm">
              {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

              <div className="border-b border-line/70 pb-4">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#333]">
                    <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} className="h-4 w-4 accent-[#B8860B]" />
                    <span className="font-medium">Add gift wrap <span className="text-xs font-normal text-muted">(+₹30/item)</span></span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#333]">
                    <input type="checkbox" checked={greetingCard} onChange={(e) => setGreetingCard(e.target.checked)} className="h-4 w-4 accent-[#B8860B]" />
                    <span className="font-medium">Include a personal message</span>
                  </label>
                  <div className="flex items-center gap-2 sm:ml-auto">
                    <p className="text-xs font-medium text-ink">Quantity</p>
                    <div className="inline-flex items-center rounded-lg border border-line bg-white">
                      <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-9 w-9 place-items-center text-muted hover:text-ink disabled:opacity-40" disabled={qty <= 1}><Minus size={15} /></button>
                      <span className="w-9 text-center text-sm font-semibold">{qty}</span>
                      <button aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(displayStock || 99, q + 1))} className="grid h-9 w-9 place-items-center text-muted hover:text-ink disabled:opacity-40" disabled={qty >= (displayStock || 99)}><Plus size={15} /></button>
                    </div>
                  </div>
                </div>
                <AnimatePresence>{greetingCard && <motion.textarea initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={200} placeholder="Write your message..." className="input mt-3 block w-full !min-h-[84px] !rounded-lg !text-sm" />}</AnimatePresence>
              </div>

              <div className="mt-4 flex items-stretch gap-2">
                {cartQty > 0 ? (
                  <div className={`flex flex-1 items-center justify-between rounded-lg border border-line bg-white px-3 py-2 ${cartAnim}`}>
                    <span className="text-sm font-medium text-ink">In cart</span>
                    <div className="inline-flex items-center rounded-lg border border-line bg-white">
                      <button aria-label="Decrease cart quantity" onClick={async()=>{ const next=cartQty-1; if(next<1) await dispatch(removeCartItem(matchedCartItem._id)); else await dispatch(updateCartItem({itemId:matchedCartItem._id, quantity:next})); }} className="grid h-10 w-10 place-items-center text-muted hover:text-ink"><Minus size={15} /></button>
                      <span className="w-10 text-center text-sm font-semibold">{cartQty}</span>
                      <button aria-label="Increase cart quantity" onClick={async()=>{ const max=displayStock||99; if(cartQty>=max){toast.error('Insufficient stock'); return;} await dispatch(updateCartItem({itemId:matchedCartItem._id, quantity:cartQty+1})); }} className="grid h-10 w-10 place-items-center text-muted hover:text-ink disabled:opacity-40" disabled={cartQty >= (displayStock || 99)}><Plus size={15} /></button>
                    </div>
                  </div>
                ) : (
                  <Button onClick={onAdd} variant="primary" className="flex-1 !rounded-lg !bg-ink !px-5 !py-3 !text-sm !font-semibold !text-white hover:!bg-accent hover:!text-ink" disabled={displayStock < 1}>Add to Cart</Button>
                )}
                <Button onClick={onBuyNow} variant="secondary" className="flex-1 !rounded-lg !border-[#B8860B] !bg-[#D6AD60] !px-4 !py-3 !text-sm !text-[#43091F] hover:!border-[#B8860B] hover:!bg-[#C99A3D] hover:!text-[#43091F]" disabled={displayStock < 1}>Buy Now</Button>
                <button type="button" aria-label="Share product" onClick={async()=>{const url=window.location.href; const title=product?.name||'DKS Gift'; try{ if(navigator.share){ await navigator.share({title,url}); } else { await navigator.clipboard.writeText(url); toast.success('Link copied'); } }catch{ try{ await navigator.clipboard.writeText(url); toast.success('Link copied'); }catch{ toast.error('Could not share'); } }}} className="inline-flex shrink-0 items-center justify-center rounded-lg border border-line px-4 py-3 text-ink transition hover:bg-surface disabled:opacity-40 sm:px-5" disabled={!product}><Share2 size={18} /></button>
              </div>
            </div>


          </motion.div>
        </div>

        {(productFeatures.length > 0 || productDetails.length > 0 || product.videoUrl) && <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {productFeatures.length > 0 && <section className="rounded-2xl border border-line/70 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center gap-2"><Check size={18} className="text-[#9B7B2B]"/><h2 className="font-heading text-2xl text-ink">Why you’ll love it</h2></div><ul className="mt-4 grid gap-3 sm:grid-cols-2">{productFeatures.map((feature,i)=><li key={`${feature}-${i}`} className="flex items-start gap-2 text-sm leading-6 text-[#444]"><Check size={15} className="mt-1 shrink-0 text-green-700"/>{feature}</li>)}</ul></section>}
          {productDetails.length > 0 && <section className="rounded-2xl border border-line/70 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center gap-2"><Ruler size={18} className="text-[#9B7B2B]"/><h2 className="font-heading text-2xl text-ink">Product details</h2></div><dl className="mt-4 divide-y divide-line/70">{productDetails.map(([label,value])=><div key={label} className="flex items-start justify-between gap-4 py-3 text-sm"><dt className="text-muted">{label}</dt><dd className="text-right font-medium text-ink">{value}</dd></div>)}</dl>{product.videoUrl && <a href={product.videoUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#8A6C24] hover:underline">Watch product video <Share2 size={14}/></a>}</section>}
          {!productDetails.length && product.videoUrl && <section className="rounded-2xl border border-line/70 bg-white p-5 shadow-sm sm:p-6"><h2 className="font-heading text-2xl text-ink">Product video</h2><a href={product.videoUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#8A6C24] hover:underline">Watch product video <Share2 size={14}/></a></section>}
        </div>}

        {related.length > 0 && (
          <div className="mt-14 border-t border-line/60 pt-10">
            <Reveal><p className="eyebrow">You May Also Like</p><h2 className="mt-2 font-heading text-3xl text-ink sm:text-4xl">Complete the moment.</h2></Reveal>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">{related.map((p, i) => <Reveal key={p._id || p.slug} delay={i * 0.05}><ProductCard product={p} variant="compact" /></Reveal>)}</div>
          </div>
        )}
      </div>
    </section>
  );
}
