import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { handleImgError } from '../../utils/image';

export default function RecipientCard({ recipient, animate, transition, style, selected, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={false}
      animate={animate}
      transition={transition}
      className="group absolute left-1/2 top-1/2 overflow-hidden rounded-[24px] text-left shadow-[0_14px_34px_rgba(67,9,31,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AD60] focus-visible:ring-offset-2 will-change-transform"
      style={{ ...style, transformOrigin: 'center bottom' }}
      aria-pressed={selected}
      aria-label={`Select ${recipient.name}`}
    >
      <img src={recipient.image} alt={recipient.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]" loading="lazy" onError={handleImgError} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1a050d]/88 via-[#43091F]/16 to-black/5" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/8 via-transparent to-transparent" />

      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
        <span className="rounded-full border border-[#D6AD60]/45 bg-[#43091F]/35 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FFF9F3] backdrop-blur-sm">Gift For</span>
        {selected && (
          <motion.span initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid h-8 w-8 place-items-center rounded-full border border-[#FFD700]/70 bg-[#720D36] text-[#FFD700] shadow-[0_0_0_4px_rgba(214,173,96,0.16)]">
            <Check size={15} strokeWidth={2.75} />
          </motion.span>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <p className="font-heading text-[1.55rem] font-semibold leading-none text-white drop-shadow sm:text-[1.9rem]">{recipient.name}</p>
        <div className="mt-3 flex items-center gap-3">
          <span className="h-px w-10 bg-[#D6AD60] transition-all duration-500 group-hover:w-14" />
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFF9F3]/75 transition duration-300 group-hover:text-[#FFD700]">Explore</span>
        </div>
      </div>

      <div className={`pointer-events-none absolute inset-0 rounded-[24px] transition duration-300 ${selected ? 'shadow-[0_0_24px_rgba(214,173,96,0.22)]' : ''}`} />
    </motion.button>
  );
}
