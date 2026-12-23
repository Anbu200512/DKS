import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PerspectiveTunnelCard from './PerspectiveTunnelCard';

const mod = (n, m) => ((n % m) + m) % m;
const wrapOffset = (index, active, length) => {
  let diff = index - active;
  if (diff > length / 2) diff -= length;
  if (diff < -length / 2) diff += length;
  return diff;
};

const CFG = {
  desktop: {
    height: 660, perspective: 1100, maxVisible: 3,
    slots: [
      { w: 120, h: 360, x: 0,   y: 0,  z: -520, ry: 0,  s: 1 },
      { w: 155, h: 400, x: 145, y: -4, z: -390, ry: 15, s: 1 },
      { w: 195, h: 440, x: 315, y: -8, z: -230, ry: 35, s: 1 },
      { w: 235, h: 480, x: 500, y: -12,z: -80,  ry: 55, s: 1 },
    ],
  },
  tablet: {
    height: 590, perspective: 1000, maxVisible: 2,
    slots: [
      { w: 130, h: 370, x: 0,   y: 0,  z: -420, ry: 0,  s: 1 },
      { w: 170, h: 410, x: 170, y: -5, z: -260, ry: 28, s: 1 },
      { w: 210, h: 450, x: 355, y: -10,z: -90,  ry: 48, s: 1 },
    ],
  },
  smallTablet: {
    height: 430, perspective: 950, maxVisible: 2,
    slots: [
      { w: 112, h: 320, x: 0,   y: 0,  z: -260, ry: 0,  s: 1 },
      { w: 128, h: 340, x: 118, y: -3, z: -170, ry: 20, s: 1 },
      { w: 140, h: 355, x: 235, y: -6, z: -90,  ry: 34, s: 1 },
    ],
  },
  mobile: {
    height: 320, perspective: 900, maxVisible: 1,
    slots: [
      { w: 122, h: 210, x: 0,  y: 0, z: -70, ry: 0,  s: 1 },
      { w: 100, h: 194, x: 96, y: 0, z: -45, ry: 14, s: 1 },
    ],
  },
};

export default function PerspectiveTunnelCarousel({
  items = [],
  activeIndex,
  onChange,
  onActiveClick,
  getImage = (it) => it.image || it.imageUrl || it.src || '',
  getTitle = (it) => it.title || it.name || it.caption || '',
  autoPlayMs = 2600,
  desktopOnMobile = false,
  className = '',
}) {
  const len = items.length;
  const [internal, setInternal] = useState(0);
  const active = len ? mod((activeIndex ?? internal), len) : 0;
  const setActive = useCallback((v) => {
    if (!len) return;
    const next = mod(typeof v === 'function' ? v(active) : v, len);
    if (activeIndex === undefined) setInternal(next);
    onChange?.(next);
  }, [active, activeIndex, len, onChange]);

  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1280);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const drag = useRef({ down: false, x: 0, moved: false });
  const containerRef = useRef(null);
  const [containerW, setContainerW] = useState(1200);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setContainerW(el.clientWidth || 1200);
    update();
    const ro = new ResizeObserver(([entry]) => setContainerW(entry.contentRect.width || el.clientWidth || 1200));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const up = () => setReduceMotion(mq.matches);
    up();
    mq.addEventListener?.('change', up);
    return () => mq.removeEventListener?.('change', up);
  }, []);

  useEffect(() => {
    if (reduceMotion || paused || len < 2 || !autoPlayMs) return;
    const id = setInterval(() => setActive((a) => a + 1), autoPlayMs);
    return () => clearInterval(id);
  }, [reduceMotion, paused, len, autoPlayMs, setActive]);

  const cfg = desktopOnMobile ? CFG.desktop : (width < 481 ? CFG.mobile : width < 768 ? CFG.smallTablet : width < 1024 ? CFG.tablet : CFG.desktop);
  const maxVisible = Math.min(cfg.maxVisible, Math.floor((len - 1) / 2));

  const fit = useMemo(() => {
    const outer = cfg.slots[maxVisible];
    const pad = width < 768 ? 16 : 40;
    const needed = outer.x * 2 + outer.w + pad;
    return Math.min(1, containerW / needed);
  }, [cfg, containerW, maxVisible, width]);

  const getTransform = useCallback((offset) => {
    const abs = Math.abs(offset);
    const dir = Math.sign(offset);
    const slot = cfg.slots[Math.min(abs, maxVisible)];
    return {
      width: Math.round(slot.w * fit),
      height: Math.round(slot.h * fit),
      x: `calc(-50% + ${Math.round(slot.x * fit) * dir}px)`,
      y: `calc(-50% + ${Math.round(slot.y * fit)}px)`,
      z: Math.round(slot.z * fit),
      rotateY: -dir * slot.ry,
      scale: slot.s,
      zIndex: 40 - abs,
    };
  }, [cfg, fit, maxVisible]);

  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    drag.current = { down: true, x: e.clientX, moved: false };
  };
  const onPointerMove = (e) => {
    if (!drag.current.down) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 8) drag.current.moved = true;
    if (dx > 50) { setActive((a) => a - 1); drag.current.x = e.clientX; drag.current.moved = true; }
    if (dx < -50) { setActive((a) => a + 1); drag.current.x = e.clientX; drag.current.moved = true; }
  };
  const onPointerUp = () => { drag.current.down = false; };
  const onWheel = (e) => {
    if (Math.abs(e.deltaX) < 20 && Math.abs(e.deltaY) < 20) return;
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (d > 0) setActive((a) => a + 1); else setActive((a) => a - 1);
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setActive((a) => a + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setActive((a) => a - 1); }
  };

  if (!len) return null;

 

  return (
    <div className={`relative ${className}`}>
      <div
        ref={containerRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="3D perspective tunnel carousel"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onWheel={onWheel}
        className={`relative mx-auto w-full max-w-[1320px] overflow-hidden outline-none select-none touch-pan-y ${width < 768 ? 'px-1' : 'px-8'}`}
        style={{ height: Math.round(cfg.height * fit), perspective: `${cfg.perspective}px`, perspectiveOrigin: '50% 50%' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => { setPaused(false); drag.current.down = false; }}
      >
        <div className="pointer-events-none absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
          {items.map((item, index) => {
            const offset = wrapOffset(index, active, len);
            const abs = Math.abs(offset);
            if (abs > maxVisible) return null;
            const transform = getTransform(offset);
            return (
              <PerspectiveTunnelCard
                key={item.id || item.slug || index}
                item={item}
                index={index}
                isCenter={abs === 0}
                transform={transform}
                reduceMotion={reduceMotion}
                onClick={() => {
                  if (drag.current.moved) { drag.current.moved = false; return; }
                  if (onActiveClick) onActiveClick(item, index);
                  else if (abs === 0) onActiveClick?.(item, index);
                  else setActive(index);
                }}
                getImage={getImage}
                getTitle={getTitle}
                href={item.instagramUrl}
              />
            );
          })}
        </div>
      </div>

      <div className={`flex items-center justify-center ${width < 768 ? 'mt-3 gap-2' : 'mt-5 gap-3'}`}>
        <button aria-label="Previous" onClick={() => setActive((a) => a - 1)} className={`grid place-items-center rounded-full border border-[#D6AD60]/50 bg-white text-[#720D36] shadow-sm hover:bg-[#FFF9F3] ${width < 768 ? 'h-9 w-9' : 'h-9 w-9'}`}>&#8249;</button>
        <div className={`flex items-center gap-1 ${width < 768 ? 'max-w-[62vw] overflow-x-auto px-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : ''}`}>
          {items.map((_, i) => (
            <button key={i} aria-label={`Go to slide ${i + 1}`} onClick={() => setActive(i)} className={`grid shrink-0 place-items-center ${width < 768 ? 'h-8 w-8' : 'h-6 w-6'}`}>
              <span className={`h-1.5 rounded-full transition-all ${i === active ? 'w-5 bg-[#D6AD60]' : 'w-1.5 bg-[#720D36]/25'}`} />
            </button>
          ))}
        </div>
        <button aria-label="Next" onClick={() => setActive((a) => a + 1)} className={`grid place-items-center rounded-full border border-[#D6AD60]/50 bg-white text-[#720D36] shadow-sm hover:bg-[#FFF9F3] ${width < 768 ? 'h-9 w-9' : 'h-9 w-9'}`}>&#8250;</button>
      </div>
    </div>
  );
}
