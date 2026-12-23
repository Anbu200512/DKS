import { NavLink } from 'react-router-dom';
import logo from '../../assets/logo.png';
import { LayoutDashboard, Package, ShoppingCart, Users, TicketPercent, Settings, BarChart3, Boxes, CreditCard, Bell, ChevronLeft, ChevronRight, X, Image as ImageIcon, ClipboardList, Truck } from 'lucide-react';
import { handleImgError } from '../../utils/image';

const sections = [
  { title: 'OVERVIEW', items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  { title: 'STORE MANAGEMENT', items: [
    { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
    { to: '/admin/bulk-orders', label: 'Bulk Orders', icon: ClipboardList },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
    { to: '/admin/delivery', label: 'Delivery Management', icon: Truck },
    { to: '/admin/customers', label: 'Customers', icon: Users },
  ]},
  { title: 'SALES & MARKETING', items: [
    { to: '/admin/payments', label: 'Payments', icon: CreditCard },
    { to: '/admin/coupons', label: 'Coupons & Offers', icon: TicketPercent },
  ]},
  { title: 'BUSINESS', items: [
    { to: '/admin/reports', label: 'Analytics & Reports', icon: BarChart3 },
    { to: '/admin/content', label: 'Content / Popup', icon: ImageIcon },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell, badge: 'notifications' },
  ]},
  { title: 'SYSTEM', items: [
    { to: '/admin/settings', label: 'Store Settings', icon: Settings },
  ]},
];

function Item({ item, collapsed, onNavigate, badges }) {
  const { to, label, icon: Icon, end, badge } = item;
  const count = badge ? badges?.[badge] : 0;
  return (
    <NavLink end={end} to={to} onClick={onNavigate} title={collapsed ? label : undefined} className={({ isActive }) => `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-[#FFD700] text-[#222222] shadow-sm' : 'text-[#555] hover:bg-[#FFF8DC] hover:text-[#222222]'}`}>
      <Icon size={18} className="shrink-0" />
      {!collapsed && <span className="flex-1 truncate">{label}</span>}
      {!collapsed && count > 0 && <span className="rounded-full bg-[#DC2626] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">{count}</span>}
      {collapsed && count > 0 && <span className="absolute right-2 top-1 h-2 w-2 rounded-full bg-[#DC2626]" />}
    </NavLink>
  );
}

function SidebarContent({ collapsed, setCollapsed, onNavigate, badges }) {
  return (
    <div className="flex h-full flex-col">
      <div className={`flex items-center border-b border-[#EEEEEE] px-4 ${collapsed ? 'justify-center py-4' : 'h-[73px] justify-between'}`}>
        <div className={`flex min-w-0 ${collapsed ? 'justify-center' : 'flex-col items-start justify-center'}`}>
          {!collapsed && <img src={logo} alt="D-KartS" className="h-9 w-auto max-w-[132px] shrink-0 object-contain" onError={handleImgError} />}
          {!collapsed && <span className="mt-1 pl-0.5 text-[10px] font-semibold uppercase leading-none tracking-[0.22em] text-[#777777]">Admin Panel</span>}
        </div>
        {onNavigate ? <button onClick={onNavigate} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#777777] hover:bg-[#F8F9FA] lg:hidden"><X size={18} /></button>
          : <button onClick={() => setCollapsed(v => !v)} className="hidden h-8 w-8 shrink-0 place-items-center self-center rounded-lg text-[#777777] hover:bg-[#F8F9FA] lg:grid">{collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}</button>}
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {sections.map((sec) => (
          <div key={sec.title} className="mb-5">
            {!collapsed && <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.08em] text-[#999]">{sec.title}</p>}
            <div className="space-y-1">
              {sec.items.map((item) => (
                <div key={item.key || item.to + item.label}><Item item={item} collapsed={collapsed} onNavigate={onNavigate} badges={badges} /></div>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}

export default function AdminSidebar({ mobileOpen = false, onClose, collapsed, setCollapsed, badges }) {
  return (
    <>
      <aside className={`hidden shrink-0 border-r border-[#EEEEEE] bg-white transition-all duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${collapsed ? 'w-[76px]' : 'w-[260px]'}`}>
        <SidebarContent collapsed={collapsed} setCollapsed={setCollapsed} badges={badges} />
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={onClose} />
          <aside className="absolute left-0 top-0 h-full w-[280px] max-w-[85%] bg-white shadow-xl">
            <SidebarContent collapsed={false} setCollapsed={setCollapsed} onNavigate={onClose} badges={badges} />
          </aside>
        </div>
      )}
    </>
  );
}
