import { motion } from 'framer-motion';
import { handleImgError } from '../../utils/image';

export default function PerspectiveTunnelCard({
  item, index, isCenter, transform, reduceMotion, onClick, getImage, getTitle,
  opacity = 1, highlight = false, interactive = false, href,
}) {
  const title = getTitle(item, index);
  const image = getImage(item, index);
  const compact = transform.width <= 150;
  const hidden = opacity <= 0.01;

  return (
    <motion.a
      href={href}
      target={href ? '_blank' : undefined}
      rel={href ? 'noopener noreferrer' : undefined}
      initial={false}
      animate={{
        x: transform.x,
        y: transform.y,
        z: transform.z,
        rotateY: transform.rotateY,
        scale: transform.scale,
        opacity,
      }}
      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 20, mass: 0.9 }}
      whileHover={interactive && !hidden ? { scale: (transform.scale || 1) * 1.04 } : undefined}
      whileTap={interactive && !hidden ? { scale: (transform.scale || 1) * 0.97 } : undefined}
      style={{
        width: transform.width,
        height: transform.height,
        zIndex: transform.zIndex,
        transformStyle: 'preserve-3d',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        pointerEvents: hidden ? 'none' : 'auto',
        cursor: href ? 'pointer' : undefined,
      }}
      className={`absolute left-1/2 top-1/2 cursor-pointer overflow-hidden bg-[#E8DDD0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AD60] ${compact ? 'rounded-[12px] shadow-[0_10px_24px_rgba(34,12,20,0.14)]' : 'rounded-[10px] shadow-[0_20px_45px_rgba(34,12,20,0.18)]'} ${highlight && isCenter ? 'ring-2 ring-[#D6AD60] ring-offset-2 ring-offset-[#FFF9F3]' : ''}`}
      onClick={(event) => {
        if (href) {
          event.preventDefault();
          window.location.assign(href);
          return;
        }
        onClick?.(event);
      }}
      aria-label={title || `Gallery image ${index + 1}`}
      aria-current={isCenter ? 'true' : undefined}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
    >
      <img
        src={image}
        alt={title || 'Gallery image'}
        loading="lazy"
        draggable="false"
        className="h-full w-full object-cover"
        onError={handleImgError}
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className={`grid place-items-center rounded-full bg-black/20 text-white/90 backdrop-blur-[1px] ${compact ? 'h-8 w-8' : 'h-11 w-11'}`}>
          <svg width={compact ? 16 : 22} height={compact ? 16 : 22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
          </svg>
        </div>
      </div>
    </motion.a>
  );
}
