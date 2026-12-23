const CART_KEY = 'dks_guest_cart';
const WISHLIST_KEY = 'dks_guest_wishlist';

const read = (key, fallback) => {
  try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v ?? fallback; } catch { return fallback; }
};
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

export const getGuestCart = () => read(CART_KEY, { items: [] });
export const setGuestCart = (cart) => write(CART_KEY, { items: cart?.items || [] });
export const clearGuestCart = () => { try { localStorage.removeItem(CART_KEY); } catch {} };

export const getGuestWishlist = () => read(WISHLIST_KEY, []);
export const setGuestWishlist = (items) => write(WISHLIST_KEY, Array.isArray(items) ? items : []);
export const clearGuestWishlist = () => { try { localStorage.removeItem(WISHLIST_KEY); } catch {} };

export const guestId = () => `guest_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

export const calcGuestTotals = (items = [], coupon = null) => {
  const GIFT_WRAP_FEE = 30;
  const subtotal = items.reduce((s, i) => s + Number(i.product?.price || 0) * i.quantity + (i.giftWrap ? GIFT_WRAP_FEE * i.quantity : 0), 0);
  let discount = 0;
  if (coupon) {
    discount = coupon.type === 'percentage' ? (subtotal * coupon.value) / 100 : coupon.value;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    discount = Math.min(discount, subtotal);
  }
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 79;
  const total = Math.max(0, subtotal - discount + shipping);
  return { subtotal, giftWrapFee: items.reduce((s, i) => s + (i.giftWrap ? GIFT_WRAP_FEE * i.quantity : 0), 0), discount, shipping, total, couponCode: coupon?.code || '' };
};

export const cartItemKey = (i) => JSON.stringify({
  productId: i.product?._id || i.product?.id || i.productId,
  color: i.color || '',
  personalization: i.personalization || {},
  giftWrap: !!i.giftWrap,
  greetingCard: !!i.greetingCard,
  message: i.message || '',
});
