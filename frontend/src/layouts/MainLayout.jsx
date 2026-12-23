import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import AnnouncementBar from '../components/layout/AnnouncementBar';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import MobileBottomNav from '../components/layout/MobileBottomNav';
import SitePopup from '../components/common/SitePopup';
import GuestDataSync from '../components/auth/GuestDataSync';
import { fetchMe, logoutUser } from '../store/slices/authSlice';
import { store } from '../store/store';
import { connectSocket, disconnectSocket } from '../services/socket';

export default function MainLayout() {
  const dispatch = useDispatch();
  const { status, user } = useSelector((s) => s.auth);
  useEffect(() => { if (status === 'idle') dispatch(fetchMe()); }, [status, dispatch]);
  useEffect(() => {
    const onLogout = () => { if (store.getState().auth.user) dispatch(logoutUser()); };
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, [dispatch]);
  useEffect(() => {
    if (!user?._id) { disconnectSocket(); return undefined; }
    const socket = connectSocket();
    const onNotif = ({ item }) => { if (item?.title || item?.message) { toast.success(item.title || 'New notification'); window.dispatchEvent(new CustomEvent('user:notification', { detail: item })); } };
    socket.on('notification', onNotif);
    return () => { socket.off('notification', onNotif); disconnectSocket(); };
  }, [user?._id]);
  return (
    <div className="min-h-screen bg-white text-ink">
      <GuestDataSync />
      <AnnouncementBar />
      <Navbar />
      <main className="pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-0"><Outlet /></main>
      <Footer />
      <SitePopup />
      <MobileBottomNav />
    </div>
  );
}
