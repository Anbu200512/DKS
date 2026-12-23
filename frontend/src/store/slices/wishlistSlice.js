import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../services/api';
import { getGuestWishlist, setGuestWishlist, clearGuestWishlist } from '../../utils/guestStore';

const pickItems = (payload) => payload?.data?.wishlist?.products || [];
const asUser = (getState) => !!getState()?.auth?.user;
const idOf = (p) => (p?._id || p?.id || p || '').toString();

const productSnapshot = (p) => p ? ({
  _id: p._id || p.id, id: p._id || p.id, name: p.name, slug: p.slug, price: p.price,
  compareAtPrice: p.compareAtPrice || p.compareAt, compareAt: p.compareAt || p.compareAtPrice,
  stock: p.stock, images: p.images || (p.image ? [{ url: p.image }] : []), image: p.image || p.images?.[0]?.url || p.images?.[0],
  category: p.category, ratingAvg: p.ratingAvg, rating: p.rating, reviews: p.reviews, ratingCount: p.ratingCount, badge: p.badge, isNew: p.isNew,
}) : null;

const guestItems = () => (getGuestWishlist() || []).map(productSnapshot).filter(Boolean);
const saveGuest = (items) => setGuestWishlist(items.map(productSnapshot).filter(Boolean));

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { getState, rejectWithValue }) => {
  if (!asUser(getState)) return { data: { wishlist: { products: guestItems() } } };
  try { return (await api.get('/wishlist')).data; } catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const addWishlist = createAsyncThunk('wishlist/add', async (payload, { getState, rejectWithValue }) => {
  const productId = typeof payload === 'object' ? payload?.productId : payload;
  if (!asUser(getState)) return rejectWithValue('Please login to save items to your wishlist');
  try { return (await api.post('/wishlist', { productId })).data; } catch (e) { return rejectWithValue(e.response?.data?.message || 'Could not update wishlist'); }
});

export const removeWishlist = createAsyncThunk('wishlist/remove', async (productId, { getState, rejectWithValue }) => {
  if (!asUser(getState)) {
    const items = guestItems().filter((p) => idOf(p) !== idOf(productId));
    saveGuest(items);
    return { data: { wishlist: { products: items } } };
  }
  try { return (await api.delete(`/wishlist/${productId}`)).data; } catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const moveWishlistToCart = createAsyncThunk('wishlist/moveToCart', async (productId, { getState, rejectWithValue }) => {
  if (!asUser(getState)) return rejectWithValue('Please login to move items to your cart');
  try { return (await api.post(`/wishlist/${productId}/move-to-cart`)).data; } catch (e) { return rejectWithValue(e.response?.data?.message || 'Could not move to cart'); }
});

export const mergeGuestWishlist = createAsyncThunk('wishlist/mergeGuest', async (_, { getState, rejectWithValue }) => {
  if (!asUser(getState)) return { data: { wishlist: { products: guestItems() } } };
  const items = guestItems();
  try {
    for (const p of items) { if (idOf(p)) await api.post('/wishlist', { productId: idOf(p) }).catch(() => null); }
    clearGuestWishlist();
    return (await api.get('/wishlist')).data;
  } catch (e) { return rejectWithValue(e.response?.data?.message || 'Could not merge wishlist'); }
});

const slice = createSlice({
  name: 'wishlist',
  initialState: { items: [], status: 'idle' },
  reducers: { resetWishlist: (s) => { s.items = []; s.status = 'idle'; } },
  extraReducers: (b) => {
    [fetchWishlist, addWishlist, removeWishlist, moveWishlistToCart, mergeGuestWishlist].forEach((th) => {
      b.addCase(th.fulfilled, (s, a) => { s.items = pickItems(a.payload); s.status = 'succeeded'; });
    });
  },
});
export const { resetWishlist } = slice.actions;
export default slice.reducer;
