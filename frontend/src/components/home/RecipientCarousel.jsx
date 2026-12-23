import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

import RecipientCard from './RecipientCard';
import CarouselPagination from './CarouselPagination';
import boyfriendImage from '../../images/RECIPIENT/boyfriend.png';
import bestFriendsImage from '../../images/RECIPIENT/bestfriends.png';
import brotherImage from '../../images/RECIPIENT/brother.png';
import girlfriendImage from '../../images/RECIPIENT/girlfriend.png';
import husbandImage from '../../images/RECIPIENT/husband.png';
import kidsImage from '../../images/RECIPIENT/kids.png';
import parentsImage from '../../images/RECIPIENT/parents.png';
import sisterImage from '../../images/RECIPIENT/sister.png';
import wifeImage from '../../images/RECIPIENT/wife.png';

const RECIPIENTS = [
  { name: 'Boyfriend', slug: 'boyfriend', image: boyfriendImage },
  { name: 'Girlfriend', slug: 'girlfriend', image: girlfriendImage },
  { name: 'Husband', slug: 'husband', image: husbandImage },
  { name: 'Wife', slug: 'wife', image: wifeImage },
  { name: 'Parents', slug: 'parents', image: parentsImage },
  { name: 'Best Friend', slug: 'best-friends', image: bestFriendsImage },
  { name: 'Kids', slug: 'kids', image: kidsImage },
  { name: 'Brother', slug: 'brother', image: brotherImage },
  { name: 'Sister', slug: 'sister', image: sisterImage },
];

const mod = (n, m) => ((n % m) + m) % m;
const wrapOffset = (index, active, length) => {
  let diff = index - active;
  if (diff > length / 2) diff -= length;
  if (diff < -length / 2) diff += length;
  return diff;
};

const cardMetrics = (abs, mobile, tablet) => {
  if (mobile) {
    if (abs === 0) return { w: 168, h: 232, y: 0, r: 0, s: 1, o: 1 };
    return { w: 132, h: 184, y: 24, r: 5, s: 0.9, o: 0.68 };
  }
  if (tablet) {
    if (abs === 0) return { w: 210, h: 292, y: 0, r: 0, s: 1, o: 1 };
    if (abs === 1) return { w: 185, h: 258, y: 28, r: 5, s: 0.92, o: 0.9 };
    return { w: 162, h: 228, y: 58, r: 8, s: 0.84, o: 0.72 };
  }
  if (abs === 0) return { w: 230, h: 320, y: 0, r: 0, s: 1, o: 1 };
  if (abs === 1) return { w: 205, h: 285, y: 30, r: 5, s: 0.9, o: 0.94 };
  if (abs === 2) return { w: 180, h: 250, y: 65, r: 9, s: 0.8, o: 0.82 };
  return { w: 160, h: 224, y: 94, r: 11, s: 0.72, o: 0.64 };
};

export default function RecipientCarousel() {
  const navigate = useNavigate();
  const [active, setActive] = useState(2);
  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1280);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const mobile = width < 640;
  const tablet = width >= 640 && width < 1024;
  const layout = useMemo(() => {
    if (mobile) return { maxVisible: 1, gap: 96, height: 290 };
    if (tablet) return { maxVisible: 2, gap: 138, height: 410 };
    return { maxVisible: 3, gap: 164, height: 450 };
  }, [mobile, tablet]);

  const len = RECIPIENTS.length;
  const select = useCallback((index) => setActive(mod(index, len)), [len]);

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => setActive((a) => mod(a + 1, len)), 3200);
    return () => clearInterval(id);
  }, [reduceMotion, len]);

  const onNext = () => {
    const selected = RECIPIENTS[active];
    navigate(`/shop?recipient=${encodeURIComponent(selected.slug)}`);
  };

  const selected = RECIPIENTS[active];

  return (
    <section className="relative overflow-hidden bg-[#FFF9F3] py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(214,173,96,0.12),transparent_34%),radial-gradient(circle_at_bottom,rgba(114,13,54,0.05),transparent_38%)]" />
      <svg className="pointer-events-none absolute bottom-2 left-2 h-24 w-24 text-[#720D36]/[0.07] sm:h-36 sm:w-36" viewBox="0 0 120 120" fill="none"><rect x="18" y="28" width="84" height="74" rx="10" stroke="currentColor" strokeWidth="3"/><path d="M60 28v74M18 52h84" stroke="currentColor" strokeWidth="3"/><path d="M60 28c-10-14-28-16-34-6-5 9 5 20 34 20 29 0 39-11 34-20-6-10-24-8-34 6Z" stroke="#D6AD60" strokeOpacity=".45" strokeWidth="3"/></svg>
      <svg className="pointer-events-none absolute bottom-2 right-2 h-24 w-24 text-[#720D36]/[0.07] sm:h-36 sm:w-36" viewBox="0 0 120 120" fill="none"><rect x="16" y="34" width="88" height="70" rx="10" stroke="currentColor" strokeWidth="3"/><path d="M60 34v70M16 56h88" stroke="currentColor" strokeWidth="3"/><path d="M60 34c-9-13-25-15-30-6-5 8 4 18 30 18s35-10 30-18c-5-9-21-7-30 6Z" stroke="#D6AD60" strokeOpacity=".45" strokeWidth="3"/></svg>

        <div id="recipient-carousel" className="relative outline-none" aria-roledescription="carousel" aria-label="Gift by recipient carousel">
        <div className="container-premium">
          <div className="mb-5 text-center sm:mb-10 lg:mb-12">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#720D36] sm:text-xs sm:tracking-[0.28em]">GIFT BY RECIPIENT</p>
            <h2 className="mt-2 font-heading text-[1.65rem] font-semibold leading-tight text-[#43091F] sm:mt-3 sm:text-4xl lg:text-5xl">Who Are You Shopping For?</h2>
            <p className="mx-auto mt-2 max-w-md text-[13px] leading-6 text-[#43091F]/65 sm:mt-4 sm:max-w-2xl sm:text-base sm:leading-7 lg:text-lg">A little something for everyone you love.</p>
          </div>
        </div>

        <div className="relative mx-auto mt-2 max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="relative mx-auto overflow-hidden select-none" style={{ height: layout.height }}>
            <div className="absolute inset-x-[12%] bottom-10 h-16 rounded-[100%] bg-[#43091F]/[0.06] blur-2xl sm:inset-x-[22%]" />
            {RECIPIENTS.map((recipient, index) => {
              const offset = wrapOffset(index, active, len);
              const abs = Math.abs(offset);
              if (abs > layout.maxVisible) return null;
              const m = cardMetrics(abs, mobile, tablet);
              const x = offset * layout.gap;
              const y = m.y;
              const rotate = offset < 0 ? -m.r : offset > 0 ? m.r : 0;
              const zIndex = 30 - abs;
              return (
                <RecipientCard
                  key={recipient.slug}
                  recipient={recipient}
                  selected={offset === 0}
                  onClick={() => select(index)}
                  animate={{
                    x: `calc(-50% + ${x}px)`,
                    y: `calc(-50% + ${y}px)`,
                    rotate,
                    scale: m.s,
                    opacity: m.o,
                  }}
                  transition={{ type: 'tween', duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  style={{ width: m.w, height: m.h, zIndex }}
                />
              );
            })}
          </div>
        </div>

        <div className="mt-2"><CarouselPagination items={RECIPIENTS} activeIndex={active} onSelect={select} /></div>

        <div className="container-premium mt-6 flex justify-center pb-2 sm:mt-8">
          <motion.button type="button" onClick={onNext} whileHover={{ y: -2 }} whileTap={{ scale: 0.985 }} className="group inline-flex w-full max-w-xs items-center justify-center gap-2.5 rounded-full bg-[#720D36] px-6 py-3.5 text-[13px] font-semibold tracking-[0.06em] text-white shadow-[0_16px_35px_rgba(114,13,54,0.28)] transition-colors duration-300 hover:bg-[#D6AD60] hover:text-[#43091F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AD60] focus-visible:ring-offset-2 sm:w-auto sm:max-w-none sm:gap-3 sm:px-8 sm:py-4 sm:text-sm sm:tracking-[0.08em]">
            Find a gift for {selected.name}
            <ArrowRight size={17} className="transition duration-300 group-hover:translate-x-1" />
          </motion.button>
        </div>
        <p className="pb-1 text-center text-[11px] tracking-[0.1em] text-[#43091F]/55 sm:text-xs sm:tracking-[0.12em]">Selected: <span className="font-semibold text-[#720D36]">{selected.name}</span></p>
      </div>
    </section>
  );
}
