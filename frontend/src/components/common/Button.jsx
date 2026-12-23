import { cn } from '../../utils/cn';

const variants = {
  primary: 'bg-ink text-white hover:bg-accent hover:text-ink',
  secondary: 'bg-white text-ink border border-line hover:border-accent hover:text-accent',
  ghost: 'bg-transparent text-ink hover:text-accent',
};

export default function Button({ as: Comp = 'button', variant = 'primary', className, children, ...props }) {
  return (
    <Comp
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  );
}
