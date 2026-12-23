import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api';
import { getGuestCart, setGuestCart, clearGuestCart, calcGuestTotals, guestId } from '../../utils/guestStore';

const pick = (payload) => payload?.data || payload;
const asUser = (getState) => !!getState()?.auth?.user;

const productSnapshot = (p) => p ? ({
  _id: p._id || p.id, id: p._id || p.id, name: p.name, slug: p.slug, price: Number(p.price || 0),
  compareAtPrice: Number(p.compareAtPrice || p.compareAt || 0), stock: Number(p.stock || 0), images: p.images || (p.image ? [{ url: p.image }] : []),
  image: p.image || p.images?.[0]?.url || p.images?.[0],
}) : null;

const normalizeGuestItem = (item) => ({
  _id: item._id || guestId(),
  product: productSnapshot(item.product),
  quantity: Math.max(1, Number(item.quantity || 1)),
  color: item.color || '',
  personalization: item.personalization || {},
  giftWrap: !!item.giftWrap,
  greetingCard: !!item.greetingCard,
  message: item.message || '',
});

const guestState = () => {
  const cart = getGuestCart();
  const items = (cart.items || []).map(normalizeGuestItem);
  const normalized = { items };
  setGuestCart(normalized);
  return { cart: normalized, totals: calcGuestTotals(items) };
};

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { getState, rejectWithValue }) => {
  if (!asUser(getState)) return guestState();
  try { return (await api.get('/cart')).data; } catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const addToCart = createAsyncThunk('cart/add', async (payload, { getState, rejectWithValue }) => {
  if (!asUser(getState)) return rejectWithValue('Please login to add items to your cart');
  try { return (await api.post('/cart/items', payload)).data; } catch (e) { return rejectWithValue(e.response?.data?.message || 'Could not add to cart'); }
});

export const updateCartItem = createAsyncThunk('cart/update', async ({ itemId, quantity }, { getState, rejectWithValue }) => {
  if (!asUser(getState)) {
    const items = guestState().cart.items.map(normalizeGuestItem);
    const item = items.find((i) => i._id === itemId);
    if (!item) return rejectWithValue('Cart item not found');
    if (quantity < 1) { const idx = items.indexOf(item); items.splice(idx, 1); }
    else {
      const maxQty = Number(item.product?.stock || 0) || 99;
      if (Number(quantity) > maxQty) return rejectWithValue('Insufficient stock');
      item.quantity = Number(quantity);
    }
    const cart = { items }; setGuestCart(cart);
    return { data: { cart, totals: calcGuestTotals(items) } };
  }
  try { return (await api.patch(`/cart/items/${itemId}`, { quantity })).data; } catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const removeCartItem = createAsyncThunk('cart/remove', async (itemId, { getState, rejectWithValue }) => {
  if (!asUser(getState)) {
    const items = guestState().cart.items.filter((i) => i._id !== itemId);
    const cart = { items }; setGuestCart(cart);
    return { data: { cart, totals: calcGuestTotals(items) } };
  }
  try { return (await api.delete(`/cart/items/${itemId}`)).data; } catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const applyCartCoupon = createAsyncThunk('cart/applyCoupon', async (code, { getState, rejectWithValue }) => {
  if (!asUser(getState)) return rejectWithValue('Sign in to apply coupons');
  try { return (await api.post('/cart/coupon', { code })).data; } catch (e) { return rejectWithValue(e.response?.data?.message || 'Invalid coupon'); }
});

export const removeCartCoupon = createAsyncThunk('cart/removeCoupon', async (_, { getState, rejectWithValue }) => {
  if (!asUser(getState)) return guestState();
  try { return (await api.delete('/cart/coupon')).data; } catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const clearCart = createAsyncThunk('cart/clear', async (_, { getState, rejectWithValue }) => {
  if (!asUser(getState)) { clearGuestCart(); return { data: { cart: { items: [] }, totals: calcGuestTotals([]) } }; }
  try { return (await api.delete('/cart')).data; } catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const mergeGuestCart = createAsyncThunk('cart/mergeGuest', async (_, { getState, rejectWithValue }) => {
  if (!asUser(getState)) return guestState();
  const guest = getGuestCart();
  const items = (guest.items || []).map(normalizeGuestItem).filter((i) => i.product?._id);
  try {
    for (const item of items) {
      await api.post('/cart/items', {
        productId: item.product._id,
        quantity: item.quantity,
        color: item.color || '',
        personalization: item.personalization || {},
        giftWrap: !!item.giftWrap,
        greetingCard: !!item.greetingCard,
        message: item.message || '',
      });
    }
    clearGuestCart();
    return (await api.get('/cart')).data;
  } catch (e) { return rejectWithValue(e.response?.data?.message || 'Could not merge cart'); }
});

const slice = createSlice({
  name: 'cart',
  initialState: { cart: null, totals: { subtotal: 0, discount: 0, shipping: 0, total: 0, couponCode: '' }, status: 'idle', error: null },
  reducers: { resetCart: (s) => { s.cart = null; s.totals = { subtotal: 0, discount: 0, shipping: 0, total: 0, couponCode: '' }; s.status = 'idle'; } },
  extraReducers: (b) => {
    [fetchCart, addToCart, updateCartItem, removeCartItem, applyCartCoupon, removeCartCoupon, clearCart, mergeGuestCart].forEach((th) => {
      b.addCase(th.fulfilled, (s, a) => { const d = pick(a.payload); s.cart = d?.cart || null; s.totals = d?.totals || s.totals; s.status = 'succeeded'; s.error = null; });
      b.addCase(th.rejected, (s, a) => { s.status = 'failed'; s.error = a.payload; });
      b.addCase(th.pending, (s) => { s.status = 'loading'; });
    });
  },
});
export const { resetCart } = slice.actions;
export default slice.reducer;
