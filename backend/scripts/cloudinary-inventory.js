require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');

const models = {
  Banner: require('../models/Banner'),
  Category: require('../models/Category'),
  Product: require('../models/Product'),
  GalleryItem: require('../models/GalleryItem'),
  User: require('../models/User'),
};

async function run() {
  await connectDB();
  const out = { generatedAt: new Date().toISOString(), assets: [] };
  const push = (asset) => out.assets.push(asset);

  for (const b of await models.Banner.find().select('image imagePublicId placement title')) {
    if (b.image) push({ source: 'db', model: 'Banner', id: String(b._id), field: 'image', url: b.image, publicId: b.imagePublicId || '', suggestedFolder: b.placement?.includes('popup') ? 'DKS-DKARTS/banners/offers' : 'DKS-DKARTS/banners/homepage' });
  }
  for (const c of await models.Category.find().select('image imagePublicId name type')) {
    if (c.image) push({ source: 'db', model: 'Category', id: String(c._id), field: 'image', url: c.image, publicId: c.imagePublicId || '', suggestedFolder: c.type === 'recipient' ? 'DKS-DKARTS/gift-finder/recipients' : 'DKS-DKARTS/categories' });
  }
  for (const p of await models.Product.find().select('images name category').populate('category','name slug')) {
    (p.images || []).forEach((img, i) => { if (img?.url) push({ source: 'db', model: 'Product', id: String(p._id), field: `images[${i}]`, url: img.url, publicId: img.publicId || '', suggestedFolder: `DKS-DKARTS/products/${(p.category?.slug || p.category?.name || 'general').toLowerCase().replace(/[^a-z0-9]+/g,'-')}` }); });
  }
  for (const g of await models.GalleryItem.find().select('imageUrl publicId')) {
    if (g.imageUrl) push({ source: 'db', model: 'GalleryItem', id: String(g._id), field: 'imageUrl', url: g.imageUrl, publicId: g.publicId || '', suggestedFolder: 'DKS-DKARTS/social-gallery' });
  }
  for (const u of await models.User.find({ avatar: { $ne: '' } }).select('avatar')) {
    if (u.avatar) push({ source: 'db', model: 'User', id: String(u._id), field: 'avatar', url: u.avatar, publicId: '', suggestedFolder: 'DKS-DKARTS/branding' });
  }

  const scanDirs = [path.resolve(__dirname, '../../frontend/public'), path.resolve(__dirname, '../../frontend/src/assets')];
  const exts = new Set(['.png','.jpg','.jpeg','.webp','.gif','.svg','.avif']);
  for (const dir of scanDirs) {
    if (!fs.existsSync(dir)) continue;
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
      const p = path.join(d, e.name);
      if (e.isDirectory()) return walk(p);
      if (!exts.has(path.extname(e.name).toLowerCase())) return;
      const rel = path.relative(path.resolve(__dirname, '../..'), p).replace(/\\/g,'/');
      const isLogo = /logo/i.test(e.name); const isFavicon = /favicon/i.test(e.name);
      push({ source: 'file', path: rel, suggestedFolder: isLogo ? 'DKS-DKARTS/branding/logo' : isFavicon ? 'DKS-DKARTS/branding/favicon' : 'DKS-DKARTS/homepage/featured', migrate: isLogo || isFavicon ? 'optional' : 'review' });
    });
    walk(dir);
  }

  const outPath = path.resolve(__dirname, '../reports/cloudinary-asset-inventory.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(`Wrote ${out.assets.length} assets to ${outPath}`);
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });