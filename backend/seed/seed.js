require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');
const User = require('../models/User');
const Coupon = require('../models/Coupon');

const categories = [
  'Birthday Gifts','Anniversary Gifts','Personalized Gifts','Corporate Gifts','Home Decor','Soft Toys','Jewellery','Gift Hampers','Wedding Gifts','Kids Gifts','Festival Gifts','Premium Gifts'
].map((name, i) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g,'-'), order: i, isActive: true }));

async function run() {
  await connectDB();
  await Promise.all([Category.deleteMany({}), Product.deleteMany({}), Coupon.deleteMany({})]);
  const createdCats = await Category.insertMany(categories);
  const byName = Object.fromEntries(createdCats.map((c) => [c.name, c._id]));
  const base = [
    ['Personalized Memory Frame','personalized-memory-frame','Personalized Gifts',1499,1999,18,'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80',['Anniversary','Birthday'],['Gold'],true,true,true],
    ['Artisan Celebration Hamper','artisan-celebration-hamper','Gift Hampers',2499,3199,12,'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=1200&q=80',['Festive','Thank You'],['Brown'],true,false,true],
    ['Golden Petal Jewellery Box','golden-petal-jewellery-box','Jewellery',1899,2299,20,'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80',['Wedding','Anniversary'],['Gold'],false,true,true],
    ['Serene Ceramic Vase Set','serene-ceramic-vase-set','Home Decor',1299,1599,25,'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',['Housewarming'],['White'],false,false,false],
    ['Cuddle Bloom Soft Toy','cuddle-bloom-soft-toy','Soft Toys',899,1199,30,'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=1200&q=80',['Birthday'],['Pink'],true,false,false],
    ['Midnight Aura Perfume Gift Set','midnight-aura-perfume-gift-set','Premium Gifts',2999,3699,11,'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=80',['Anniversary','Birthday'],['Black'],true,true,true],
  ];
  await Product.insertMany(base.map(([name,slug,cat,price,compareAt,stock,img,occasions,colors,best,isNew,featured]) => ({
    name, slug, description: `${name} by DKS Gifts, crafted for memorable gifting moments.`, category: byName[cat], price, compareAtPrice: compareAt, stock,
    images: [{ url: img }], occasions, colors, tags: [best?'bestseller':'gift', featured?'premium':'curated'], isBestseller: best, isNew, isFeatured: featured, isActive: true
  })));
  await Coupon.create({ code:'WELCOME10', type:'percentage', value:10, minPurchase:999, maxDiscount:500, expiresAt:new Date(Date.now()+1000*60*60*24*60), usageLimit:500, isActive:true });
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@dksgifts.com';
  const adminPass = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
  const existing = await User.findOne({ email: adminEmail });
  if (!existing) await User.create({ name:'DKS Admin', email:adminEmail, password:adminPass, role:'admin', isVerified:true });
  console.log(`Seed complete. Admin: ${adminEmail}`);
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });
