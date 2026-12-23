import { Home, Heart, ShoppingBag, Store } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { cn } from '../../utils/cn';

const itemClass = ({ isActive }) => cn('flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition', isActive ? 'text-accent' : 'text-muted');

export default function MobileBottomNav() {
  const cartItems = useSelector((s) => s.cart.cart?.items || []);
  const wishlistItems = useSelector((s) => s.wishlist.items || []);
  const cartCount = cartItems.reduce((sum, i) => sum + (i.quantity || 0), 0);
  const wishlistCount = wishlistItems.length;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-line/80 bg-white/95 backdrop-blur lg:hidden" aria-label="Mobile bottom navigation">
      <div className="mx-auto flex h-[calc(4rem+env(safe-area-inset-bottom))] max-w-7xl items-stretch px-2 pb-[env(safe-area-inset-bottom)]">
        <NavLink to="/" end className={itemClass} aria-label="Home">
          <Home size={21} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/wishlist" className={itemClass} aria-label="Wishlist">
          <span className="relative">
            <Heart size={21} />
            {wishlistCount > 0 && <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-ink">{wishlistCount}</span>}
          </span>
          <span>Wishlist</span>
        </NavLink>
        <NavLink to="/cart" className={itemClass} aria-label="Cart">
          <span className="relative">
            <ShoppingBag size={21} />
            {cartCount > 0 && <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">{cartCount}</span>}
          </span>
          <span>Cart</span>
        </NavLink>
        <NavLink to="/shop" className={itemClass} aria-label="Shop">
          <Store size={21} />
          <span>Shop</span>
        </NavLink>
      </div>
    </nav>
  );
}
