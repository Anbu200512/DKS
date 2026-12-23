require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const { cloudinary, cloudinaryConfigured } = require('../config/cloudinary');
const mediaService = require('../services/mediaService');
const Banner = require('../models/Banner');
const Category = require('../models/Category');
const Product = require('../models/Product');
const GalleryItem = require('../models/GalleryItem');

const args = new Set(process.argv.slice(2));
const apply = args.has('--apply');
const includeFiles = args.has('--include-files');
const report = { generatedAt: new Date().toISOString(), apply, includeFiles, migrated: [], skipped: [], errors: [] };

const isCloudinary = (url = '') => String(url).includes('res.cloudinary.com');
const isLocalUpload = (url = '') => /\/uploads\/|localhost:5000\/uploads\//.test(String(url));

async function uploadLocalOrRemote(url, opts) {
  if (!url) return null;
  if (isCloudinary(url)) return { skipped: 'already-cloudinary' };
  if (isLocalUpload(url)) {
    const filename = String(url).split('/uploads/').pop();
    const localPath = path.resolve(__dirname, '../uploads', filename);
    if (!fs.existsSync(localPath)) return { skipped: 'local-missing', localPath };
    if (!apply) return { planned: true, localPath };
    return mediaService.uploadImage({ path: localPath, originalname: filename, size: fs.statSync(localPath).size }, opts);
  }
  if (/^https?:\/\//.test(url)) {
    if (!apply) return { planned: true, remote: url };
    const publicId = `${mediaService.resolveFolder(opts).split('/').pop()}-${Date.now().toString(36)}`;
    const folder = mediaService.resolveFolder(opts);
    const res = await cloudinary.uploader.upload(url, { folder, public_id: publicId, resource_type: 'image', overwrite: false, unique_filename: false, transformation: [{ quality: 'auto', fetch_format: 'auto' }] });
    return { url: res.secure_url, publicId: res.public_id, folder, format: res.format };
  }
  return { skipped: 'unsupported-url' };
}

async function migrateDoc(Model, doc, field, opts, urlGetter, setter) {
  const url = urlGetter(doc);
  if (!url) return;
  try {
    const r = await uploadLocalOrRemote(url, { ...opts, name: opts.name || doc.name || doc.title || doc.caption || Model.modelName });
    if (!r || r.skipped) { report.skipped.push({ model: Model.modelName, id: String(doc._id), field, url, reason: r?.skipped || 'none' }); return; }
    if (r.planned) { report.migrated.push({ planned: true, model: Model.modelName, id: String(doc._id), field, url, to: mediaService.resolveFolder(opts) }); return; }
    setter(doc, r);
    await doc.save();
    report.migrated.push({ model: Model.modelName, id: String(doc._id), field, from: url, to: r.url, publicId: r.publicId });
  } catch (e) { report.errors.push({ model: Model.modelName, id: String(doc._id), field, url, error: e.message }); }
}

async function run() {
  await connectDB();
  if (apply && !cloudinaryConfigured) throw new Error('Cloudinary not configured');

  for (const b of await Banner.find()) {
    await migrateDoc(Banner, b, 'image', { type: 'banner', placement: b.placement }, d => d.image, (d, r) => { d.image = r.url; d.imagePublicId = r.publicId; d.imageFolder = r.folder; d.imageFormat = r.format; });
  }
  for (const c of await Category.find()) {
    await migrateDoc(Category, c, 'image', { type: c.type === 'recipient' ? 'gift-finder-recipient' : 'category' }, d => d.image, (d, r) => { d.image = r.url; d.imagePublicId = r.publicId; d.imageFolder = r.folder; d.imageFormat = r.format; });
  }
  for (const g of await GalleryItem.find()) {
    await migrateDoc(GalleryItem, g, 'imageUrl', { type: 'social-gallery' }, d => d.imageUrl, (d, r) => { d.imageUrl = r.url; d.publicId = r.publicId; d.folder = r.folder; d.format = r.format; });
  }
  for (const p of await Product.find().populate('category','name slug')) {
    let changed = false;
    for (let i = 0; i < (p.images || []).length; i++) {
      const img = p.images[i]; if (!img?.url) continue;
      const opts = { type: 'product', category: p.category?.slug || p.category?.name || 'general', name: p.name };
      const r = await uploadLocalOrRemote(img.url, opts);
      if (!r || r.skipped) { report.skipped.push({ model: 'Product', id: String(p._id), field: `images[${i}]`, url: img.url, reason: r?.skipped || 'none' }); continue; }
      if (r.planned) { report.migrated.push({ planned: true, model: 'Product', id: String(p._id), field: `images[${i}]`, url: img.url, to: mediaService.resolveFolder(opts) }); continue; }
      p.images[i] = { url: r.url, publicId: r.publicId, folder: r.folder, format: r.format }; changed = true;
      report.migrated.push({ model: 'Product', id: String(p._id), field: `images[${i}]`, from: img.url, to: r.url, publicId: r.publicId });
    }
    if (changed && apply) await p.save();
  }

  if (includeFiles) {
    const files = [
      ['frontend/src/assets/logo.png', { type: 'logo', name: 'dks-logo' }],
      ['frontend/public/favicon.svg', { type: 'favicon', name: 'dks-favicon' }],
    ];
    for (const [rel, opts] of files) {
      const abs = path.resolve(__dirname, '../../', rel);
      if (!fs.existsSync(abs)) { report.skipped.push({ source: 'file', path: rel, reason: 'missing' }); continue; }
      if (!apply) { report.migrated.push({ planned: true, source: 'file', path: rel, to: mediaService.resolveFolder(opts) }); continue; }
      try {
        const r = await mediaService.uploadImage({ path: abs, originalname: path.basename(abs), size: fs.statSync(abs).size }, opts);
        report.migrated.push({ source: 'file', path: rel, to: r.url, publicId: r.publicId, folder: r.folder });
      } catch (e) { report.errors.push({ source: 'file', path: rel, error: e.message }); }
    }
  }

  const out = path.resolve(__dirname, '../reports/cloudinary-migration-report.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(report, null, 2));
  console.log(`Report: ${out}`);
  console.log(`Migrated: ${report.migrated.length}, Skipped: ${report.skipped.length}, Errors: ${report.errors.length}`);
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });