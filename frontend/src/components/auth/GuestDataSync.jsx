import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, mergeGuestCart } from '../../store/slices/cartSlice';
import { fetchWishlist, mergeGuestWishlist } from '../../store/slices/wishlistSlice';
import { getGuestCart, getGuestWishlist } from '../../utils/guestStore';

export default function GuestDataSync() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    if (user) {
      const hasGuestCart = (getGuestCart().items || []).length > 0;
      const hasGuestWishlist = (getGuestWishlist() || []).length > 0;
      const run = async () => {
        if (hasGuestCart) await dispatch(mergeGuestCart());
        else dispatch(fetchCart());
        if (hasGuestWishlist) await dispatch(mergeGuestWishlist());
        else dispatch(fetchWishlist());
      };
      run();
    } else {
      dispatch(fetchCart());
      dispatch(fetchWishlist());
    }
  }, [dispatch, user]);

  return null;
}
