const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const mediaService = require('../services/mediaService');

exports.uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Image file required');
  const data = await mediaService.uploadImage(req.file, {
    req,
    folder: req.body.folder,
    type: req.body.type,
    category: req.body.category,
    placement: req.body.placement,
    section: req.body.section,
    name: req.body.name || req.file.originalname,
  });
  res.status(201).json({ success: true, data });
});

exports.uploadAudio = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Audio file required');
  const data = await mediaService.uploadAudio(req.file, {
    req,
    folder: req.body.folder,
    type: req.body.type || 'notification-sound',
    name: req.body.name || req.file.originalname,
  });
  res.status(201).json({ success: true, data });
});

exports.deleteProductImage = asyncHandler(async (req, res) => {
  const { publicId = '', url = '' } = req.body || {};
  if (publicId) {
    if (!String(publicId).startsWith(`${mediaService.ROOT}/products/`)) throw new ApiError(400, 'Only product images can be removed here');
    await mediaService.destroyImage(publicId);
  } else if (String(url).includes('/uploads/')) {
    await mediaService.destroyStoredImage({ url });
  }
  res.json({ success: true });
});
