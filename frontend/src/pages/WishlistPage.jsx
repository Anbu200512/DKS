import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingBag, Trash2, Share2, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import api from '../services/api';
import { fetchWishlist, removeWishlist, moveWishlistToCart } from '../store/slices/wishlistSlice';
import { fetchCart } from '../store/slices/cartSlice';
import { formatINR } from '../utils/format';
import { handleImgError } from '../utils/image';
import { requireLogin } from '../utils/authGuard';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { items } = useSelector((s) => s.wishlist);
  useEffect(() => { dispatch(fetchWishlist()); }, [dispatch, user]);

  const onMove = async (p) => {
    if (!requireLogin(user, navigate, 'Please login to move items to your cart')) return;
    const id = p._id || p.id;
    const res = await dispatch(moveWishlistToCart(id));
    if (res.meta.requestStatus === 'fulfilled') dispatch(fetchCart());
    else toast.error(res.payload || 'Could not move item');
  };
  const onRemove = async (id) => { const res = await dispatch(removeWishlist(id)); if (res.meta.requestStatus !== 'fulfilled') toast.error(res.payload || 'Could not remove item'); };
  const share = async () => {
    if (!user) { toast.error('Sign in to share your wishlist'); return; }
    try { const r = await api.post('/wishlist/share'); const url = `${window.location.origin}/wishlist/shared/${r.data.data.shareToken}`; await navigator.clipboard?.writeText(url); toast.success('Share link copied'); } catch { toast.error('Could not create share link'); }
  };

  return (
    <section className="section-space bg-[#fcfaf7]">
      <div className="container-premium">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Wishlist</p>
            <h1 className="mt-3 font-heading text-3xl text-ink sm:text-5xl">Gifts you love</h1>
            <p className="mt-2 text-sm text-muted">{items.length} saved item{items.length === 1 ? '' : 's'}</p>
          </div>
          <Button variant="secondary" className="w-full sm:w-auto !px-4 !py-2.5 text-sm" onClick={share} disabled={!items.length}><Share2 size={15}/> Share Wishlist</Button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6">
          {items.length ? items.map((p) => {
            const id = p._id || p.id; const image = p.images?.[0]?.url || p.image; const compareAt = p.compareAtPrice || p.compareAt;
            const rawCat = p.category?.name || p.category;
            const categoryLabel = typeof rawCat === 'string' && !/^[a-f0-9]{24}$/i.test(rawCat) ? rawCat : 'Gift';
            return (
              <article key={id} className="group flex h-full flex-col overflow-hidden rounded-xl border border-line/70 bg-white shadow-sm transition hover:shadow-card">
                <div className="relative">
                  <Link to={`/product/${p.slug}`} className="block aspect-[4/4.2] bg-surface overflow-hidden">
                    <img src={image} alt={p.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" loading="lazy" onError={handleImgError} />
                  </Link>
                  <button onClick={() => onRemove(id)} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-muted shadow-sm transition hover:text-red-600" aria-label="Remove from wishlist">
                    <Trash2 size={13}/>
                  </button>
                </div>
                <div className="flex flex-1 flex-col p-2.5">
                  <p className="line-clamp-1 text-[10px] uppercase tracking-[0.14em] text-muted">{categoryLabel}</p>
                  <Link to={`/product/${p.slug}`} className="mt-1 block font-heading text-[0.95rem] leading-tight text-ink hover:text-accent sm:text-base">
                    <span className="line-clamp-2 min-h-[2.3em]">{p.name}</span>
                  </Link>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span className="text-[13px] font-semibold text-ink sm:text-sm">{formatINR(p.price)}</span>
                    {compareAt > p.price && <span className="text-[11px] text-muted line-through">{formatINR(compareAt)}</span>}
                  </div>
                  <Button className="mt-auto w-full !px-2 !py-1.5 !text-[11px] pt-2.5" onClick={() => onMove(p)}>
                    <ShoppingBag size={12}/> Move to Cart
                  </Button>
                </div>
              </article>
            );
          }) : (
            <div className="col-span-full rounded-2xl border border-line bg-white p-10 text-center shadow-sm">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#FFF8DC] text-[#B8860B]"><Heart size={24} /></div>
              <p className="mt-4 font-heading text-2xl text-ink">Your wishlist is empty</p>
              <p className="mt-2 text-sm text-muted">Save gifts you love and come back anytime.</p>
              <Link to="/shop" className="mt-5 inline-flex rounded-full bg-[#FFD700] px-5 py-2.5 text-sm font-medium text-[#222] hover:bg-[#e6c200]">Discover gifts</Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
