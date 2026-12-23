const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const GalleryItem = require('../models/GalleryItem');
const mediaService = require('../services/mediaService');

exports.getPublicGallery = asyncHandler(async (req, res) => {
  const items = await GalleryItem.find({ isActive: true }).sort({ displayOrder: 1, createdAt: -1 }).limit(12);
  res.json({ success: true, data: { items } });
});

exports.listGallery = asyncHandler(async (req, res) => {
  const items = await GalleryItem.find().sort({ displayOrder: 1, createdAt: -1 });
  res.json({ success: true, data: { items } });
});

exports.createGalleryItem = asyncHandler(async (req, res) => {
  const { imageUrl, publicId, caption, instagramUrl, likes, displayOrder, isActive, featured, folder, format } = req.body;
  if (!imageUrl) throw new ApiError(400, 'Image is required');
  const item = await GalleryItem.create({
    imageUrl, publicId: publicId || '', folder: folder || '', format: format || '', caption: caption || '', instagramUrl: instagramUrl || '',
    likes: Number(likes || 0), displayOrder: Number(displayOrder || 0), isActive: isActive !== false, featured: !!featured,
  });
  res.status(201).json({ success: true, data: { item } });
});

exports.updateGalleryItem = asyncHandler(async (req, res) => {
  const item = await GalleryItem.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Gallery item not found');
  const { imageUrl, publicId, caption, instagramUrl, likes, displayOrder, isActive, featured, folder, format } = req.body;
  if (imageUrl !== undefined) item.imageUrl = imageUrl;
  if (publicId !== undefined) item.publicId = publicId;
  if (folder !== undefined) item.folder = folder;
  if (format !== undefined) item.format = format;
  if (caption !== undefined) item.caption = caption;
  if (instagramUrl !== undefined) item.instagramUrl = instagramUrl;
  if (likes !== undefined) item.likes = Number(likes || 0);
  if (displayOrder !== undefined) item.displayOrder = Number(displayOrder || 0);
  if (isActive !== undefined) item.isActive = !!isActive;
  if (featured !== undefined) item.featured = !!featured;
  await item.save();
  res.json({ success: true, data: { item } });
});

exports.deleteGalleryItem = asyncHandler(async (req, res) => {
  const item = await GalleryItem.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Gallery item not found');
  await mediaService.destroyImage(item.publicId);
  await item.deleteOne();
  res.json({ success: true });
});
