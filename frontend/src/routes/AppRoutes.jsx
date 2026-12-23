import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import ScrollToTop from '../components/common/ScrollToTop';
import ProtectedRoute from '../components/auth/ProtectedRoute';

const HomePage = lazy(() => import('../pages/HomePage'));
const ShopPage = lazy(() => import('../pages/ShopPage'));
const ProductDetailsPage = lazy(() => import('../pages/ProductDetailsPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage'));
const CartPage = lazy(() => import('../pages/CartPage'));
const WishlistPage = lazy(() => import('../pages/WishlistPage'));
const CheckoutPage = lazy(() => import('../pages/CheckoutPage'));
const AccountPage = lazy(() => import('../pages/AccountPage'));
const SharedWishlistPage = lazy(() => import('../pages/SharedWishlistPage'));
import AdminLayout from '../layouts/AdminLayout';
const AdminOverview = lazy(() => import('../pages/admin/AdminOverview'));
const AdminProducts = lazy(() => import('../pages/admin/AdminProducts'));
const AdminCategories = lazy(() => import('../pages/admin/AdminCategories'));
const AdminInventory = lazy(() => import('../pages/admin/AdminInventory'));
const AdminOrders = lazy(() => import('../pages/admin/AdminOrders'));
const AdminBulkOrders = lazy(() => import('../pages/admin/AdminBulkOrders'));
const AdminCustomers = lazy(() => import('../pages/admin/AdminCustomers'));
const AdminPayments = lazy(() => import('../pages/admin/AdminPayments'));
const AdminCoupons = lazy(() => import('../pages/admin/AdminCoupons'));
const AdminReports = lazy(() => import('../pages/admin/AdminReports'));
const AdminNotifications = lazy(() => import('../pages/admin/AdminNotifications'));
const AdminSettings = lazy(() => import('../pages/admin/AdminSettings'));
const AdminContent = lazy(() => import('../pages/admin/AdminContent'));
const AdminDelivery = lazy(() => import('../pages/admin/AdminDelivery'));
const PlaceholderPage = lazy(() => import('../pages/PlaceholderPage'));
const AboutPage = lazy(() => import('../pages/AboutPage'));
const BulkOrdersPage = lazy(() => import('../pages/BulkOrdersPage'));

const router = createBrowserRouter([
  {
    path: '/',
    element: <><ScrollToTop /><MainLayout /></>,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop', element: <ShopPage /> },
      { path: 'product/:slug', element: <ProductDetailsPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: 'wishlist', element: <WishlistPage /> },
      { path: 'wishlist/shared/:token', element: <SharedWishlistPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'checkout', element: <ProtectedRoute><CheckoutPage /></ProtectedRoute> },
      { path: 'about', element: <AboutPage /> },
      { path: 'bulk-orders', element: <BulkOrdersPage /> },
      { path: 'account', element: <ProtectedRoute><AccountPage /></ProtectedRoute> },
      { path: '*', element: <PlaceholderPage title="Page Not Found" description="The page you're looking for has been moved or does not exist." /> },
    ],
  },
  {
    path: '/admin',
    element: <ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <AdminOverview /> },
      { path: 'products', element: <AdminProducts /> },
      { path: 'categories', element: <AdminCategories /> },
      { path: 'inventory', element: <AdminInventory /> },
      { path: 'delivery', element: <AdminDelivery /> },
      { path: 'orders', element: <AdminOrders /> },
      { path: 'bulk-orders', element: <AdminBulkOrders /> },
      { path: 'customers', element: <AdminCustomers /> },
      { path: 'payments', element: <AdminPayments /> },
      { path: 'coupons', element: <AdminCoupons /> },
      { path: 'reports', element: <AdminReports /> },
      { path: 'notifications', element: <AdminNotifications /> },
      { path: 'content', element: <AdminContent /> },
      { path: 'settings', element: <AdminSettings /> },
    ],
  },
]);

export default function AppRoutes() {
  return <Suspense fallback={<div role="status" aria-live="polite" aria-busy="true" className="container-premium grid min-h-[50vh] content-start gap-6 py-10 sm:grid-cols-2"><span className="sr-only">Loading page</span><div className="aspect-[4/3] animate-pulse rounded-2xl bg-surface"/><div className="space-y-4 py-2"><div className="h-5 w-1/3 animate-pulse rounded bg-surface"/><div className="h-9 w-4/5 animate-pulse rounded bg-surface"/><div className="h-24 w-full animate-pulse rounded bg-surface"/><div className="h-11 w-1/2 animate-pulse rounded-full bg-surface"/></div></div>}><RouterProvider router={router} /></Suspense>;
}

