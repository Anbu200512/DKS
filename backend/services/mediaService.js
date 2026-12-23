const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { cloudinary, cloudinaryConfigured } = require('../config/cloudinary');

const ROOT = 'DKS-DKARTS';
const safe = (v = '') => String(v).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60) || 'image';
const extFrom = (file = {}, result = {}) => (result.format || path.extname(file.originalname || '').replace('.', '') || 'jpg').toLowerCase();

const productFolder = (category = '') => {
  const c = safe(category);
  const map = {
    birthday: 'birthday', anniversary: 'anniversary', personalized: 'personalized', 'gift-hampers': 'gift-hampers', hampers: 'gift-hampers',
    jewelry: 'jewelry', jewellery: 'jewelry', chocolates: 'chocolates', chocolate: 'chocolates', flowers: 'flowers', flower: 'flowers',
    'home-decor': 'home-decor', decor: 'home-decor', accessories: 'accessories',
  };
  return `${ROOT}/products/${map[c] || c || 'general'}`;
};

const placementFolder = (placement = '') => {
  const p = String(placement).toLowerCase();
  if (p.includes('popup') || p.includes('offer')) return `${ROOT}/banners/offers`;
  if (p.includes('about')) return `${ROOT}/banners/about`;
  if (p.includes('occasion')) return `${ROOT}/banners/occasions`;
  return `${ROOT}/banners/homepage`;
};

function resolveFolder({ folder, type, category, placement, section } = {}) {
  if (folder && String(folder).startsWith(`${ROOT}/`)) return String(folder);
  const t = String(type || '').toLowerCase();
  if (t === 'logo' || folder === 'branding/logo') return `${ROOT}/branding/logo`;
  if (t === 'favicon' || folder === 'branding/favicon') return `${ROOT}/branding/favicon`;
  if (t === 'product') return productFolder(category);
  if (t === 'banner') return placementFolder(placement);
  if (t === 'category') return `${ROOT}/categories`;
  if (t === 'gift-finder-recipient' || t === 'recipient') return `${ROOT}/gift-finder/recipients`;
  if (t === 'gift-finder-occasion' || t === 'occasion') return `${ROOT}/gift-finder/occasions`;
  if (t === 'gift-finder-interest' || t === 'interest') return `${ROOT}/gift-finder/interests`;
  if (t === 'gift-finder-style' || t === 'gift-style') return `${ROOT}/gift-finder/gift-styles`;
  if (t === 'social-gallery' || t === 'gallery') return `${ROOT}/social-gallery`;
  if (t === 'review') return `${ROOT}/reviews`;
  if (t === 'notification-sound' || t === 'admin-notification-sound') return `${ROOT}/admin/notification-sounds`;
  if (t === 'personalization' || t === 'customer-upload') return `${ROOT}/customer-uploads/personalization`;
  if (t === 'homepage') return `${ROOT}/homepage/${safe(section || 'featured')}`;
  if (folder) return `${ROOT}/${String(folder).replace(/^\/+|\/+$/g, '')}`;
  return `${ROOT}/misc`;
}

const publicIdBase = ({ name, type, folder }) => {
  const base = safe(name) || safe(type) || safe(folder.split('/').pop()) || 'asset';
  return `${base}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
};

async function compressImageFile(file, { maxBytes = 220 * 1024, maxWidth = 1600, maxHeight = 1600 } = {}) {
  if (!file?.path || !file.mimetype?.startsWith('image/')) return file;
  if (file.mimetype === 'image/svg+xml' || file.mimetype === 'image/gif') return file;
  const input = file.path;
  const out = `${input}.opt.jpg`;
  let quality = 80;
  let width = maxWidth;
  let height = maxHeight;
  let buffer = null;
  for (let i = 0; i < 10; i += 1) {
    buffer = await sharp(input).rotate().resize({ width, height, fit: 'inside', withoutEnlargement: true }).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (buffer.length <= maxBytes || (quality <= 35 && width <= 900)) break;
    if (quality > 35) quality -= 8;
    else { width = Math.round(width * 0.85); height = Math.round(height * 0.85); }
  }
  if (!buffer) return file;
  if (buffer.length >= (file.size || buffer.length)) { try { fs.unlinkSync(out); } catch (_) {} return file; }
  await fs.promises.writeFile(out, buffer);
  try { fs.unlinkSync(input); } catch (_) {}
  file.path = out;
  file.filename = `${path.parse(file.filename || 'image').name}.jpg`;
  file.mimetype = 'image/jpeg';
  file.size = buffer.length;
  return file;
}

async function uploadImage(file, opts = {}) {
  if (!file) throw new Error('Image file required');
  file = await compressImageFile(file, opts.compress);
  const folder = resolveFolder(opts);
  if (cloudinaryConfigured) {
    const publicId = publicIdBase({ ...opts, folder });
    const result = await cloudinary.uploader.upload(file.path, {
      folder,
      public_id: publicId,
      resource_type: 'image',
      overwrite: false,
      unique_filename: false,
      transformation: [{ quality: 'auto:good', fetch_format: 'auto', width: 1600, height: 1600, crop: 'limit' }],
    });
    fs.unlink(file.path, () => {});
    return {
      url: result.secure_url,
      publicId: result.public_id,
      folder,
      format: result.format,
      width: result.width,
      height: result.height,
      bytes: result.bytes || file.size,
    };
  }
  const url = `${opts.req?.protocol || 'http'}://${opts.req?.get?.('host') || 'localhost:5000'}/uploads/${file.filename}`;
  return { url, publicId: '', folder, format: extFrom(file), width: null, height: null, bytes: file.size };
}

async function uploadAudio(file, opts = {}) {
  if (!file) throw new Error('Audio file required');
  const folder = resolveFolder(opts);
  if (cloudinaryConfigured) {
    const publicId = publicIdBase({ ...opts, folder });
    const result = await cloudinary.uploader.upload(file.path, {
      folder,
      public_id: publicId,
      resource_type: 'video',
      overwrite: false,
      unique_filename: false,
    });
    fs.unlink(file.path, () => {});
    return { url: result.secure_url, publicId: result.public_id, folder, format: result.format, duration: result.duration, bytes: result.bytes || file.size };
  }
  const url = `${opts.req?.protocol || 'http'}://${opts.req?.get?.('host') || 'localhost:5000'}/uploads/${file.filename}`;
  return { url, publicId: '', folder, format: extFrom(file), duration: null, bytes: file.size };
}

async function destroyAsset(publicId, resourceType = 'image') {
  if (!publicId || !cloudinaryConfigured) return;
  try { await cloudinary.uploader.destroy(publicId, { resource_type: resourceType }); } catch (_) {}
}

async function destroyImage(publicId) { return destroyAsset(publicId, 'image'); }

async function destroyStoredImage(image = {}) {
  if (image.publicId) return destroyImage(image.publicId);
  const url = String(image.url || '');
  if (!url.includes('/uploads/')) return;
  const filename = path.basename(new URL(url, 'http://localhost').pathname);
  if (!filename || filename.includes('..')) return;
  const uploadPath = path.resolve(__dirname, '../uploads', filename);
  const uploadRoot = path.resolve(__dirname, '../uploads') + path.sep;
  if (!uploadPath.startsWith(uploadRoot)) return;
  try { await fs.promises.unlink(uploadPath); } catch (error) { if (error.code !== 'ENOENT') throw error; }
}

const transformUrl = (url = '', { width, height, crop = 'limit', quality = 'auto', format = 'auto' } = {}) => {
  if (!url || !String(url).includes('/upload/')) return url;
  const parts = [`f_${format}`, `q_${quality}`];
  if (width) parts.push(`w_${width}`);
  if (height) parts.push(`h_${height}`);
  if (width || height) parts.push(`c_${crop}`);
  return String(url).replace('/upload/', `/upload/${parts.join(',')}/`);
};

module.exports = { ROOT, resolveFolder, uploadImage, uploadAudio, destroyImage, destroyStoredImage, destroyAsset, transformUrl };
