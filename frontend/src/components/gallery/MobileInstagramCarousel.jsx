import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PerspectiveTunnelCard from '../common/PerspectiveTunnelCard';

const mod = (n, m) => ((n % m) + m) % m;
const wrapOffset = (index, active, length) => {
  let diff = index - active;
  if (diff > length / 2) diff -= length;
  if (diff < -length / 2) diff += length;
  return diff;
};

const clamp = (min, max, value) => Math.min(max, Math.max(min, value));

const BASE_WIDTH = 360;
const PERSPECTIVE = 900;
const EDGE_MARGIN = 6;
const SLOT_Z = [0, -55, -76];
const SLOT_RY = [0, 16, 26];
const SLOT_SCALE = [1, 0.98, 0.95];
const SLOT_Y = [-6, -1, 3];

function buildGeometry(width) {
  const s = clamp(0.85, 1.25, width / BASE_WIDTH);
  const perspective = PERSPECTIVE * s;
  const cw = 76 * s;
  const ch = 172 * s;

  const slots = SLOT_Z.map((baseZ, i) => {
    const z = baseZ * s;
    const zScale = perspective / (perspective - z);
    const ry = SLOT_RY[i];
    const scale = SLOT_SCALE[i];
    const projectedW = cw * zScale * Math.cos((ry * Math.PI) / 180) * scale;
    return { z, zScale, ry, scale, y: SLOT_Y[i] * s, projectedW };
  });

  const totalW = slots[0].projectedW + 2 * slots[1].projectedW + 2 * slots[2].projectedW;
  const available = width - 2 * EDGE_MARGIN * s;
  const gap = Math.max(0.5 * s, (available - totalW) / 4);

  const dx = [0, slots[0].projectedW / 2 + gap + slots[1].projectedW / 2, 0];
  dx[2] = dx[1] + slots[1].projectedW / 2 + gap + slots[2].projectedW / 2;
  const slotsX = dx.map((d, i) => (i === 0 ? 0 : d / slots[i].zScale));

  return { s, perspective, cw, ch, slots, slotsX, height: Math.round(ch + 26 * s) };
}

function getPose(offset, geo) {
  const abs = Math.abs(offset);
  const dir = offset < 0 ? -1 : 1;
  const slot = geo.slots[Math.min(abs, 2)];
  const extra = Math.max(0, abs - 2);

  const x = geo.slotsX[Math.min(abs, 2)] + extra * 46 * geo.s;
  const y = slot.y + extra * 6 * geo.s;
  const z = slot.z - extra * 46 * geo.s;
  const ry = Math.min(52, slot.ry + extra * 9);
  const scale = Math.max(0.86, slot.scale - extra * 0.03);

  return {
    width: Math.round(geo.cw),
    height: Math.round(geo.ch),
    x: `calc(-50% + ${Math.round(x * dir)}px)`,
    y: `calc(-50% + ${Math.round(y)}px)`,
    z: Math.round(z),
    rotateY: -dir * ry,
    scale,
    zIndex: Math.max(1, 40 - abs),
    opacity: abs <= 2 ? 1 : 0,
  };
}

export default function MobileInstagramCarousel({ items = [], onOpen }) {
  const len = items.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 360);
  const [reduceMotion, setReduceMotion] = useState(false);
  const touch = useRef({ x: 0, y: 0, active: false });
  const resumeTimer = useRef(null);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    if (reduceMotion || paused || len < 2) return undefined;
    const id = setInterval(() => setIndex((i) => mod(i + 1, len)), 2600);
    return () => clearInterval(id);
  }, [reduceMotion, paused, len]);

  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  const pauseFor = (ms = 4000) => {
    setPaused(true);
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setPaused(false), ms);
  };

  const go = (step) => {
    setIndex((i) => mod(i + step, len));
    pauseFor();
  };

  if (!len) return null;

  const geo = buildGeometry(width);

  return (
    <div className="relative -mx-5 sm:hidden" data-mobile-gallery>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Moments worth sharing"
        className="relative w-full touch-pan-y overflow-hidden"
        style={{
          height: geo.height,
          perspective: `${geo.perspective}px`,
          perspectiveOrigin: '50% 50%',
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          touch.current = { x: t.clientX, y: t.clientY, active: true };
          pauseFor(4000);
        }}
        onTouchEnd={(e) => {
          if (!touch.current.active) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touch.current.x;
          const dy = t.clientY - touch.current.y;
          touch.current.active = false;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
        }}
      >
        <div className="pointer-events-none absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
          {items.map((item, i) => {
            const offset = wrapOffset(i, index, len);
            const transform = getPose(offset, geo);
            const { opacity } = transform;
            return (
              <PerspectiveTunnelCard
                key={item.id || item.slug || i}
                item={item}
                index={i}
                isCenter={offset === 0}
                transform={transform}
                opacity={opacity}
                highlight
                interactive={offset === 0}
                reduceMotion={reduceMotion}
                onClick={() => {
                  onOpen?.(i);
                }}
                getImage={(it) => it.imageUrl || it.image || it.src || ''}
                getTitle={(it) => it.caption || it.title || ''}
                href={item.instagramUrl}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-2 grid grid-cols-[auto_1fr_auto] items-center gap-3 px-5">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous image"
          className="grid h-9 w-9 place-items-center rounded-full border border-[#D6AD60]/50 bg-white text-[#720D36] shadow-sm transition hover:bg-[#FFF9F3]"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="flex min-w-0 items-center justify-center gap-0.5 overflow-hidden">
          {items.map((item, i) => (
            <button
              key={item.id || item.slug || i}
              type="button"
              onClick={() => { setIndex(i); pauseFor(); }}
              aria-label={`Go to slide ${i + 1}`}
              className="grid h-5 w-4 shrink-0 place-items-center"
            >
              <span className={`h-1.5 rounded-full transition-all ${i === index ? 'w-4 bg-[#D6AD60]' : 'w-1.5 bg-[#720D36]/25'}`} />
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next image"
          className="grid h-9 w-9 place-items-center rounded-full border border-[#D6AD60]/50 bg-white text-[#720D36] shadow-sm transition hover:bg-[#FFF9F3]"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
