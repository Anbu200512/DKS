const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const bulkOrderCtrl = require('../controllers/bulkOrderController');
const galleryCtrl = require('../controllers/galleryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));
router.get('/overview', ctrl.getOverview);
const deliveryCtrl = require('../controllers/deliveryController');
router.get('/delivery-pricing', deliveryCtrl.adminList);
router.put('/delivery-pricing', deliveryCtrl.adminSave);
router.put('/delivery-pricing/:id', deliveryCtrl.adminUpdateById);
router.get('/analytics', ctrl.getAnalytics);
router.get('/search', ctrl.search);

router.get('/products', ctrl.listProducts);
router.post('/products', ctrl.createProduct);
router.put('/products/:id', ctrl.updateProduct);
router.delete('/products/:id', ctrl.deleteProduct);

router.get('/categories', ctrl.listCategories);
router.post('/categories', ctrl.createCategory);
router.put('/categories/:id', ctrl.updateCategory);
router.delete('/categories/:id', ctrl.deleteCategory);

router.get('/orders', ctrl.listOrders);
router.get('/orders/:id', ctrl.getOrder);
router.patch('/orders/:id/status', ctrl.updateOrderStatus);

router.get('/bulk-orders', bulkOrderCtrl.list);
router.patch('/bulk-orders/:id', bulkOrderCtrl.update);
router.delete('/bulk-orders/:id', bulkOrderCtrl.remove);

router.get('/payments', ctrl.listPayments);
router.get('/inventory', ctrl.listInventory);
router.post('/inventory/:id/adjust', ctrl.adjustInventory);
router.get('/reviews', ctrl.listReviews);
router.patch('/reviews/:id', ctrl.updateReview);
router.delete('/reviews/:id', ctrl.deleteReview);
router.get('/notifications', ctrl.listNotifications);
router.delete('/notifications', ctrl.deleteAllNotifications);
router.delete('/notifications/:id', ctrl.deleteNotification);
router.post('/notifications', ctrl.createNotification);
router.patch('/notifications/:id/read', ctrl.markNotificationRead);
router.get('/notifications/insights', ctrl.getNotificationInsights);
router.post('/notifications/generate-alerts', ctrl.generateAdminAlerts);
router.get('/staff', ctrl.listStaff);

router.get('/campaigns', ctrl.listCampaigns);
router.post('/campaigns', ctrl.createCampaign);
router.put('/campaigns/:id', ctrl.updateCampaign);
router.delete('/campaigns/:id', ctrl.deleteCampaign);
router.get('/newsletter', ctrl.listNewsletter);

router.get('/customers', ctrl.listCustomers);
router.patch('/customers/:id/block', ctrl.toggleBlockCustomer);

router.get('/coupons', ctrl.listCoupons);
router.post('/coupons', ctrl.createCoupon);
router.put('/coupons/:id', ctrl.updateCoupon);
router.delete('/coupons/:id', ctrl.deleteCoupon);

router.get('/banners', ctrl.listBanners);
router.post('/banners', ctrl.createBanner);
router.put('/banners/:id', ctrl.updateBanner);
router.delete('/banners/:id', ctrl.deleteBanner);

router.get('/gallery', galleryCtrl.listGallery);
router.post('/gallery', galleryCtrl.createGalleryItem);
router.put('/gallery/:id', galleryCtrl.updateGalleryItem);
router.delete('/gallery/:id', galleryCtrl.deleteGalleryItem);

router.get('/settings', ctrl.getSettings);
router.put('/settings', ctrl.updateSettings);

module.exports = router;
