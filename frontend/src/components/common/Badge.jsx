import { cn } from '../../utils/cn';

export default function Badge({ children, className }) {
  return (
    <span className={cn('inline-flex rounded-full bg-surface px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink', className)}>
      {children}
    </span>
  );
}
