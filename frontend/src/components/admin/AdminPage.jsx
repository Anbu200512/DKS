export default function AdminPage({ title, subtitle, action, children }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight text-[#222222] sm:text-2xl lg:text-[28px]">{title}</h2>
          {subtitle && <p className="mt-1 text-sm leading-6 text-[#777777]">{subtitle}</p>}
        </div>
        {action && <div className="w-full shrink-0 lg:w-auto">{action}</div>}
      </div>
      {children}
    </div>
  );
}
