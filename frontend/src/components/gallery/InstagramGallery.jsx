import { useEffect, useState } from 'react';
import { Heart, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SectionHeading from '../common/SectionHeading';
import PerspectiveTunnelCarousel from '../common/PerspectiveTunnelCarousel';
import MobileInstagramCarousel from './MobileInstagramCarousel';
import { handleImgError } from '../../utils/image';
import instagramImage from '../../images/instgram/1.png';
import instagramImage2 from '../../images/instgram/2.png';
import instagramImage3 from '../../images/instgram/3.png';
import instagramImage4 from '../../images/instgram/4.png';
import instagramImage5 from '../../images/instgram/5.png';
import instagramImage6 from '../../images/instgram/6.png';
import instagramImage7 from '../../images/instgram/7.png';

const demoItems = [
  { id: 1, imageUrl: instagramImage, caption: 'A little inspiration from DKS.', likes: 248, instagramUrl: 'https://www.instagram.com/reel/DgP0lMOz23O/?fqnt=MXhodHV1cDU2Y3cwaw==' },
  { id: 2, imageUrl: instagramImage2, caption: 'Thoughtful moments, beautifully shared.', likes: 312, instagramUrl: 'https://www.instagram.com/reel/DeZYD1dTRsI/?evlk=d3AwbWlvZ2E5Z243' },
  { id: 3, imageUrl: instagramImage3, caption: 'A thoughtful surprise, beautifully delivered.', likes: 196, instagramUrl: 'https://www.instagram.com/reel/Db0jBXVTRjU/?avpt=MTlyaDc2ZWE2bDFycQ==' },
  { id: 4, imageUrl: instagramImage4, caption: 'Making every celebration feel special.', likes: 421, instagramUrl: 'https://www.instagram.com/reel/DbirmG_zrnE/?lqvp=czczcHB0aTE0MmEx' },
  { id: 5, imageUrl: instagramImage5, caption: 'Personalized keepsakes made to be remembered.', likes: 284, instagramUrl: 'https://www.instagram.com/reel/DXZTrnQk1oC/?lqvp=MTZ1emgwb2c0aGhpeg==' },
  { id: 6, imageUrl: instagramImage6, caption: 'A little joy, ready to share.', likes: 357, instagramUrl: 'https://www.instagram.com/reel/DfuAPKZzbJx/?knvt=OXB2cHhxZGNqYjA0' },
  { id: 7, imageUrl: instagramImage7, caption: 'Beautiful moments from DKS.', likes: 265, instagramUrl: 'https://www.instagram.com/reel/DXJ01M-k-J_/?dmpr=d2x3a3FuNHZ3cDZv' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] } }),
};

function InstaIcon({ size = 16, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function InstagramGallery() {
  const [active, setActive] = useState(null);
  const items = demoItems;

  useEffect(() => {
    if (active === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setActive(null);
      if (e.key === 'ArrowRight') setActive((i) => (i + 1) % items.length);
      if (e.key === 'ArrowLeft') setActive((i) => (i - 1 + items.length) % items.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [active, items.length]);

  const current = active !== null ? items[active] : null;

  return (
    <section className="relative overflow-hidden bg-[#FFF9F3] py-12 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute left-8 top-16 h-24 w-24 rounded-full border border-[#D6AD60]/30" />
      <div className="pointer-events-none absolute -right-10 bottom-20 h-36 w-36 rounded-full bg-[#D6AD60]/10 blur-2xl" />

      <div className="mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }} variants={fadeUp}>
          <SectionHeading
            eyebrow="FOLLOW OUR JOURNEY"
            title="Moments Worth Sharing."
            copy="A little inspiration from the world of DKS. From thoughtful surprises to unforgettable celebrations, discover the beautiful moments that make gifting special."
            align="center"
            className="!mb-5 sm:!mb-12"
            actions={
              <a href="https://www.instagram.com/dks.enterprise?gwpx=Z3U4MmZhZHl3andt" target="_blank" rel="noreferrer" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#D6AD60]/60 bg-white px-5 py-2.5 text-sm font-medium text-[#720D36] transition hover:border-[#D6AD60] hover:bg-[#FFF9F3] sm:w-auto">
                <InstaIcon size={16} /> Follow Us on Instagram
              </a>
            }
          />
        </motion.div>

        <MobileInstagramCarousel items={items} />
        <div className="hidden sm:block">
          <PerspectiveTunnelCarousel
            items={items}
            getImage={(it) => it.imageUrl}
            getTitle={(it) => it.caption}
            getCategory={() => 'DKS MOMENTS'}
            getDescription={() => 'Thoughtful surprises, beautifully crafted for unforgettable celebrations.'}
            className="mt-0 px-2 lg:px-4"
          />
        </div>


      </div>

      <AnimatePresence>
        {current && (
          <motion.div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1a0810]/85 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActive(null)} role="dialog" aria-modal="true" aria-label="Gallery image preview">
            <motion.div className="relative w-full max-w-5xl overflow-hidden rounded-3xl bg-[#FFF9F3] shadow-2xl" initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }} transition={{ duration: 0.3 }} onClick={(e) => e.stopPropagation()}>
              <button onClick={() => setActive(null)} aria-label="Close" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#43091F] shadow hover:bg-white"><X size={18} /></button>
              <div className="grid md:grid-cols-[minmax(0,1fr)_320px]">
                <div className="relative flex min-h-[280px] items-center justify-center bg-[#14070d] sm:min-h-[420px]">
                  <img src={current.imageUrl} alt={current.caption} className="max-h-[75vh] w-full object-contain"  onError={handleImgError} />
                  <button onClick={() => setActive((i) => (i - 1 + items.length) % items.length)} aria-label="Previous image" className="absolute left-3 top-1/2 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#43091F] hover:bg-white"><ChevronLeft size={18} /></button>
                  <button onClick={() => setActive((i) => (i + 1) % items.length)} aria-label="Next image" className="absolute right-3 top-1/2 -translate-y-1/2 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-[#43091F] hover:bg-white"><ChevronRight size={18} /></button>
                </div>
                <div className="flex flex-col justify-between p-6 sm:p-7">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#720D36]">DKS Moments</p>
                    <p className="mt-4 text-base leading-7 text-[#3f2a33]">{current.caption}</p>
                    <div className="mt-5 flex items-center gap-2 text-sm font-medium text-[#720D36]"><Heart size={15} className="fill-[#D6AD60] text-[#D6AD60]" />{current.likes} likes</div>
                  </div>
                  <a href={current.instagramUrl} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center justify-center gap-2 rounded-full border border-[#D6AD60] px-5 py-3 text-sm font-medium text-[#720D36] transition hover:bg-[#720D36] hover:text-white">
                    <InstaIcon size={16} /> View on Instagram
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
